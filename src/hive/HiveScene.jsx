import { useEffect, useRef } from 'react'
import * as T from 'three'
import { sceneContext } from './graphicsPolicy.mjs'
import { createHiveWorld, rooms } from './HiveWorld'

const vec = (x, y, z) => new T.Vector3(x, y, z)
const clamp = T.MathUtils.clamp
const mix = T.MathUtils.lerp

// Preserve verticals with optical lens shift. The workspace sits beside the
// view on desktop, below it on phones; no second scene or screen-space crop.
function shot(room, aspect, mobile) {
  const portal = rooms[room]
  if (!portal) {
    return {
      eye: vec(-2.4, 3.84, 22),
      aim: vec(mobile ? 2.1 : 0, mobile ? 6.8 : 6.58, 0),
      field: mobile ? clamp(7.3 / (22 * aspect), .34, .88) : clamp(13.35 / (22 * aspect), .266, .444),
      x: .5, y: .5, approach: 0,
    }
  }
  const [x, y, r] = portal
  const distance = mobile ? 10 : 7.16
  return {
    eye: vec(x + (x > 0 ? -.49 : .49), y - .38, distance),
    aim: vec(x, y, 0),
    field: mobile ? Math.max(r / (.85 * aspect), r * .87 / .288) / distance
      : Math.max(r / (.414 * aspect), r * .87 / .78) / distance,
    x: mobile ? .5 : .222, y: mobile ? .18 : .5, approach: 1,
  }
}

function move(from, to, t) {
  const k = t * t * (3 - 2 * t)
  const eye = from.eye.clone().lerp(to.eye, k)
  // Pull back before moving laterally through the atrium, never through a wall.
  if (from.approach || to.approach) eye.z += Math.sin(Math.PI * k) * (from.approach && to.approach ? 4.4 : .7)
  return {
    eye, aim: from.aim.clone().lerp(to.aim, k),
    field: mix(from.field, to.field, k), x: mix(from.x, to.x, k), y: mix(from.y, to.y, k),
    approach: mix(from.approach, to.approach, k),
  }
}

function project(camera, pose, aspect) {
  camera.position.copy(pose.eye)
  camera.lookAt(pose.aim)
  camera.aspect = aspect
  camera.fov = T.MathUtils.radToDeg(2 * Math.atan(pose.field))
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[8] = 1 - 2 * pose.x
  camera.projectionMatrix.elements[9] = 2 * pose.y - 1
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  camera.updateMatrixWorld(true)
}

// One small resolve pass: diffuse only the brightest edges, retain dark mortar
// and brass detail, and apply a restrained optical vignette before display.
function lens(renderer, mobile) {
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  const buffer = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType, samples: mobile ? 0 : Math.min(2, renderer.capabilities.maxSamples),
  })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const material = new T.ShaderMaterial({
    uniforms: { film: { value: buffer.texture }, stepUV: { value: new T.Vector2() } },
    depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      varying vec2 vUv;
      #include <common>
      #include <dithering_pars_fragment>
      uniform sampler2D film;
      uniform vec2 stepUV;
      void main() {
        vec3 original = texture2D(film, vUv).rgb;
        vec2 d = stepUV;
        vec3 blur = (texture2D(film,vUv+d).rgb + texture2D(film,vUv-d).rgb
          + texture2D(film,vUv+vec2(d.x,-d.y)).rgb + texture2D(film,vUv+vec2(-d.x,d.y)).rgb)*.25;
        vec2 p = vUv * 2.0 - 1.0;
        vec3 graded = original + .084 * max(vec3(0.), blur - .72);
        gl_FragColor = vec4(graded*(1.0-.12*dot(p,p)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <dithering_fragment>
      }`,
    dithering: true,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  scene.add(quad)
  return {
    resize(w, h) {
      buffer.setSize(w, h)
      material.uniforms.stepUV.value.set(1.35 / w, 1.35 / h)
    },
    draw(world, eye) {
      renderer.setRenderTarget(buffer)
      renderer.render(world, eye)
      renderer.setRenderTarget(null)
      renderer.render(scene, camera)
    },
    dispose() { buffer.dispose(); material.dispose(); quad.geometry.dispose() },
  }
}

// A canvas and any post target share one bounded resolution. A wide screen
// in landscape must not promote a phone to desktop render budgets.
function pixelRatio(quality, portable, width, height, hardwareLimit) {
  const rich = quality === 'high'
  const pixels = portable ? (rich ? 1080000 : 540000) : (rich ? 2300000 : 1250000)
  const limit = Math.min(hardwareLimit, portable ? 2048 : 3200)
  const ceiling = rich ? (portable ? 1.8 : 1.55) : 1.2
  return Math.min(window.devicePixelRatio || 1, ceiling, limit / Math.max(width, height),
    Math.sqrt(pixels / (width * height)))
}

// RAF cadence is a measure of delivered frames, not GPU timing. Sample only a
// continuous camera move after its warm-up. An isolated slow frame cannot trip
// this guard, and an idle or background gap starts a fresh observation window.
function pressureMonitor(quality, report) {
  const slow = quality === 'high' ? 42 : 56
  let previous = null, reported = false
  let severeRun = 0, lastSevere = 0
  const samples = []
  function reset(keepSevere = false) {
    if (!keepSevere) severeRun = 0
    previous = null
    samples.length = 0
  }
  return {
    reset,
    measure(now) {
      if (reported) return
      if (previous == null) { previous = now; return }
      const elapsed = now - previous
      previous = now
      if (elapsed <= 0 || elapsed > 1200) { reset(); return }
      // At 2–4 fps a single flight may expose only one or two intervals.
      // Carry only consecutive confirmed stalls into the next nearby flight;
      // never count the time *between* flights as a rendered frame.
      if (elapsed > 200) {
        severeRun = now - lastSevere < 8000 ? severeRun + 1 : 1
        lastSevere = now
      } else severeRun = 0
      samples.push(elapsed)
      if (samples.length > 12) samples.shift()
      const stalled = severeRun >= 3 || (samples.length >= 4 && samples.slice(-4).every(delta => delta >= 100))
      const sustained = samples.length >= 8 &&
        samples.filter(delta => delta > slow).length >= .75 * samples.length &&
        samples.reduce((sum, delta) => sum + delta, 0) >= 360
      if (stalled || sustained) {
        reported = true
        report()
      }
    },
  }
}

function mount(canvas, props) {
  const context = sceneContext(canvas)
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context })
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(42, 1, .08, 100)
  const hardwareLimit = Math.min(renderer.capabilities.maxTextureSize,
    context.getParameter(context.MAX_RENDERBUFFER_SIZE))
  const portable = canvas.clientWidth < 900 || window.matchMedia?.('(any-pointer: coarse)').matches
  let world, post, observer, frame, failed = false, ready = false, disposed = false
  let width = 0, height = 0, mobile = false, aspect = 1, current, origin, destination, started
  let room = props.current.room
  let quality, pressure, arriving = false, resolution = 1
  const request = () => {
    if (frame == null && !failed && !disposed && !document.hidden) frame = requestAnimationFrame(draw)
  }
  function fail(error) {
    if (failed || disposed) return
    failed = true
    cancelAnimationFrame(frame)
    canvas.style.opacity = '0'
    props.current.onError?.(error)
  }
  function visibility() {
    pressure.reset()
    if (document.hidden) {
      cancelAnimationFrame(frame)
      frame = null
    } else request()
  }
  function draw(now) {
    frame = null
    if (!width || !height || failed || disposed || document.hidden) return
    try {
      // The first room formerly had no camera motion until a link was clicked.
      // Make one short approach, then return to on-demand rendering. Start the
      // clock after the first draw so shader compilation cannot skip the move.
      if (!current && room === 'home' && !props.current.reducedMotion) {
        arriving = true
        origin = { ...destination, eye: vec(-3.15, 3.48, 24.1) }
      }
      if (started == null) started = now
      const instant = !origin || props.current.reducedMotion
      const t = instant ? 1 : clamp((now - started) / 980, 0, 1)
      current = t === 1 ? destination : move(origin, destination, t)
      project(camera, current, aspect)
      if (world.frame(room, current.approach)) renderer.shadowMap.needsUpdate = true
      if (post) post.draw(scene, camera)
      else renderer.render(scene, camera)
      if (failed || disposed) return
      if (!ready) {
        ready = true
        if (arriving) started = null
        canvas.style.opacity = '1'
        props.current.onReady?.()
      } else if (!instant && !arriving && now - started > 110 && !document.hidden) {
        pressure.measure(now)
      }
      if (t < 1) request()
      else { origin = null; arriving = false; pressure.reset(!instant) }
    } catch (error) { fail(error) }
  }
  function resize() {
    if (failed || disposed) return
    try {
      width = canvas.clientWidth
      height = canvas.clientHeight
      pressure.reset()
      if (!width || !height) return
      mobile = width < 900
      aspect = width / height
      const dpr = pixelRatio(quality, portable || mobile, width, height, hardwareLimit)
      // Avoid a transient full-DPR allocation on the previous viewport size.
      renderer.setDrawingBufferSize(width, height, dpr * resolution)
      post?.resize(canvas.width, canvas.height)
      destination = shot(room, aspect, mobile)
      request()
    } catch (error) { fail(error) }
  }
  function changeTier(next) {
    quality = next
    ready = false
    resolution = 1
    pressure = pressureMonitor(quality, () => {
      // One stressed flight should not permanently disable an otherwise
      // healthy integrated GPU. Try a smaller target before dropping WebGL.
      if (quality === 'balanced') {
        resolution = .76
        pressure = pressureMonitor(quality, () => props.current.onPressure?.())
        resize()
      } else props.current.onPressure?.()
    })
    post?.dispose()
    post = null
    if (quality === 'high') post = lens(renderer, portable)
    world.setQuality(quality)
    renderer.shadowMap.needsUpdate = true
    resize()
  }
  const ray = new T.Raycaster()
  const mouse = new T.Vector2()
  function hit(event) {
    if (room !== 'home' || !ready || (origin && !arriving)) return null
    const rect = canvas.getBoundingClientRect()
    mouse.set((event.clientX - rect.left) * 2 / rect.width - 1, 1 - (event.clientY - rect.top) * 2 / rect.height)
    ray.setFromCamera(mouse, camera)
    return ray.intersectObjects(world.routeHits, false)[0]?.object.userData.route
  }
  function hover(event) {
    if (event.pointerType === 'mouse') canvas.style.cursor = hit(event) ? 'pointer' : ''
  }
  function enter(event) {
    const key = hit(event)
    if (key) props.current.onEnter?.(key)
  }
  function dispose() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frame)
    observer?.disconnect()
    document.removeEventListener('visibilitychange', visibility)
    canvas.removeEventListener('webglcontextlost', fail)
    canvas.removeEventListener('pointermove', hover)
    canvas.removeEventListener('click', enter)
    world?.dispose()
    post?.dispose()
    renderer.dispose()
  }
  try {
    renderer.debug.onShaderError = () => fail(new Error('WebGL shading unavailable'))
    world = createHiveWorld(scene, portable, props.current.quality)
    changeTier(props.current.quality)
    observer = new ResizeObserver(resize)
    observer.observe(canvas)
    document.addEventListener('visibilitychange', visibility)
    canvas.addEventListener('webglcontextlost', fail)
    canvas.addEventListener('pointermove', hover)
    canvas.addEventListener('click', enter)
  } catch (error) {
    dispose()
    throw error
  }
  return {
    update() {
      if (failed || disposed) return
      if (props.current.quality !== quality) {
        try { changeTier(props.current.quality) }
        catch (error) { fail(error); return }
      }
      if (room !== props.current.room) {
        pressure.reset(!props.current.reducedMotion)
        room = props.current.room
        arriving = false
        origin = current
        destination = shot(room, aspect, mobile)
        started = performance.now()
        canvas.style.cursor = ''
      }
      request()
    },
    dispose,
  }
}

export default function HiveScene({
  room = 'home', quality = 'balanced', reducedMotion, onEnter, onReady, onError, onPressure,
}) {
  const canvas = useRef(null)
  const engine = useRef(null)
  const props = useRef(null)
  const tier = quality === 'high' ? 'high' : 'balanced'
  props.current = { room, reducedMotion, quality: tier, onEnter, onReady, onError, onPressure }
  useEffect(() => {
    try { engine.current = mount(canvas.current, props) }
    catch (error) { props.current.onError?.(error) }
    return () => { engine.current?.dispose(); engine.current = null }
  }, [])
  useEffect(() => { engine.current?.update() }, [room, reducedMotion, tier])
  return <canvas ref={canvas} aria-hidden="true" style={{
    position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block',
    opacity: 0, touchAction: 'pan-y pinch-zoom', transition: reducedMotion ? 'none' : 'opacity 260ms ease',
  }} />
}
