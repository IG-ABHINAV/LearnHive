import * as T from 'three'

// Coordinates in metres. Each stop is a real opening in the same clay wall.
export const rooms = {
  catalog:  [-10.0, 3.8, 3.18],
  learning: [-10.0, 9.85, 3.18],
  info:     [-4.43, 8.02, 2.38],
  course:   [-3.35, 2.05, 2.72],
  cart:     [2.65, 0.39, 2.68],
  teach:    [9.12, 10.08, 3.26],
  lesson:   [9.12, 3.78, 3.26],
  account:  [15.16, 6.94, 3.08],
}

const tau = 2 * Math.PI
const vector = (x, y, z) => new T.Vector3(x, y, z)
const brass = '#be8543'
const walnut = '#704126'
const ink = '#382622'
const paper = '#ffeac6'
const clay = '#ce7850'

function polygon(x, y, radius, sides = 6, offset = 0) {
  return Array.from({ length: sides }, (_, i) => {
    const a = offset + tau * i / sides
    return new T.Vector2(x + Math.cos(a) * radius, y + Math.sin(a) * radius)
  })
}

// Seeded continuous grain in several frequencies, including pores in the clay.
// Baked once into a small repeating surface instead of running noise per pixel.
function makePlaster(ctx, w, h, random) {
  const pixels = ctx.createImageData(w, h)
  const field = new Float32Array(w * h)
  for (let n = 4; n <= w; n *= 2) {
    const lattice = Float32Array.from({ length: n * n }, () => random() - .5)
    const at = (x, y) => lattice[(y % n) * n + (x % n)]
    const power = 16 + n / w * 34
    for (let y = 0; y < h; y++) {
      const b = Math.floor(y * n / h), t = y * n / h - b
      for (let x = 0; x < w; x++) {
        const a = Math.floor(x * n / w), s = x * n / w - a
        field[y * w + x] += power * (
          (at(a, b) * (1 - s) + at(a + 1, b) * s) * (1 - t) +
          (at(a, b + 1) * (1 - s) + at(a + 1, b + 1) * s) * t)
      }
    }
  }
  for (let i = 0; i < field.length; i++) {
    const value = 210 + field[i] - (random() < .025 ? random() * 75 : 0)
    pixels.data.set([value, value, value, 255], i * 4)
  }
  ctx.putImageData(pixels, 0, 0)
}

export function createHiveWorld(scene, mobile, quality = 'balanced') {
  let seed = 407
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  const resources = new Set()
  const tierResources = new Set()
  const tier = (resource) => { tierResources.add(resource); return resource }
  const releaseTier = () => {
    scene.environment = null
    tierResources.forEach(resource => resource.dispose())
    tierResources.clear()
  }
  const keep = (resource) => { resources.add(resource); return resource }
  const std = (params) => keep(new T.MeshStandardMaterial(params))
  const lit = (color) => keep(new T.MeshBasicMaterial({ color, toneMapped: false }))
  const group = (parent, x = 0, y = 0, z = 0) => {
    const object = new T.Group()
    object.position.set(x, y, z)
    parent.add(object)
    return object
  }
  const mesh = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const object = new T.Mesh(geometry, material)
    object.position.set(x, y, z)
    object.castShadow = object.receiveShadow = !material.isMeshBasicMaterial
    parent.add(object)
    return object
  }
  const texture = (w, h, draw, track = keep) => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    draw(canvas.getContext('2d'), w, h, random)
    const map = track(new T.CanvasTexture(canvas))
    map.colorSpace = T.SRGBColorSpace
    return map
  }
  // Surface descriptors are kept separate from the actual tier materials.
  // Switching quality never rebuilds the architecture or changes its random seed.
  const plaster = keep(new T.Texture())
  const earth = std({ color: '#ec9364', map: plaster, roughness: .91, bumpMap: plaster, bumpScale: .065 })
  const trim = std({ color: '#bf6336', map: plaster, roughness: .89, bumpMap: plaster, bumpScale: .04 })
  const limestone = std({ color: '#fed6ad', map: plaster, bumpMap: plaster, bumpScale: .025, roughness: .66 })
  const enamel = std({ color: '#fff1d2', metalness: .75, roughness: .28 })
  const lamp = lit('#ffe5a3')
  const windowLight = lit('#fff5e3')
  const matte = std({ roughness: .8 })
  const metal = std({ roughness: .28, metalness: .76 })
  const cube = keep(new T.BoxGeometry())
  const drum = keep(new T.CylinderGeometry(.5, .5, 1, 12))
  const simpleDrum = keep(new T.CylinderGeometry(.5, .5, 1, 7))
  const leaf = keep(new T.IcosahedronGeometry(.5, 0))
  const buckets = new Map()
  const makeBatch = (parent, geometry, material) => {
    const key = [parent.id, geometry.id, material.id].join('-')
    if (!buckets.has(key)) buckets.set(key, { parent, geometry, material, items: [] })
    return buckets.get(key).items
  }
  // Accumulate the static transforms directly. A bookcase or balcony costs
  // one draw call per material, irrespective of the number of individual books.
  function block(parent, color, x, y, z, width, height, depth, geometry = cube, material = matte) {
    const transform = new T.Object3D()
    transform.position.set(x, y, z)
    transform.scale.set(width, height, depth)
    makeBatch(parent, geometry, material).push({ transform, color })
    return transform
  }
  function finishBatches() {
    for (const { parent, geometry, material, items } of buckets.values()) {
      const batch = keep(new T.InstancedMesh(geometry, material, items.length))
      items.forEach(({ transform, color }, i) => {
        transform.updateMatrix()
        batch.setMatrixAt(i, transform.matrix)
        batch.setColorAt(i, new T.Color(color))
      })
      batch.castShadow = batch.receiveShadow = !material.isMeshBasicMaterial
      parent.add(batch)
    }
    buckets.clear()
  }
  function rod(parent, from, to, radius, color = brass, material = metal) {
    const p = from.clone().lerp(to, .5)
    const post = block(parent, color, p.x, p.y, p.z, radius * 2, from.distanceTo(to), radius * 2, drum, material)
    post.quaternion.setFromUnitVectors(vector(0, 1, 0), to.clone().sub(from).normalize())
  }
  const tube = (parent, points, radius, material) =>
    mesh(parent, keep(new T.TubeGeometry(new T.CatmullRomCurve3(points), points.length * 2, radius, 8)), material)
  function pierced(shape, cutouts, depth, bevel) {
    const face = new T.Shape(shape)
    for (const points of cutouts) face.holes.push(new T.Path(points))
    return keep(new T.ExtrudeGeometry(face, {
      depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
      bevelSegments: 2, steps: 1,
    }))
  }
  const quad = keep(new T.PlaneGeometry())
  function card(parent, material, x, y, z, w, h) {
    const object = mesh(parent, quad, material, x, y, z)
    object.scale.set(w, h, 1)
    return object
  }

  // A tiny static cubemap for polished surfaces on economy GPUs. This avoids
  // converting and prefiltering an HDR environment on devices using this path.
  function simpleProbe() {
    const faces = Array.from({ length: 6 }, (_, face) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 32
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = face === 2 ? '#ffedd1' : face === 3 ? '#6d4129' : '#a36348'
      ctx.fillRect(0, 0, 32, 32)
      if (face !== 2 && face !== 3) {
        ctx.fillStyle = '#fff0d2'
        ctx.fillRect(6, 8, 6, 13)
        ctx.fillRect(14, 8, 6, 13)
      }
      return canvas
    })
    const map = tier(new T.CubeTexture(faces))
    map.colorSpace = T.SRGBColorSpace
    map.generateMipmaps = false
    map.minFilter = T.LinearFilter
    map.needsUpdate = true
    return map
  }
  function fullProbe() {
    const map = texture(256, 128, (ctx, w, h) => {
      const band = ctx.createLinearGradient(0, 0, 0, h)
      const colors = ['#fff3cd', '#e5b48d', '#984729', '#542816', '#955432']
      colors.forEach((color, i) => band.addColorStop(i / 4, color))
      ctx.fillStyle = band
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 ? '#473127' : '#fffceb'
        ctx.fillRect(i * 29, 40, 16, 35)
      }
    }, tier)
    map.mapping = T.EquirectangularReflectionMapping
    scene.environment = map
    scene.environmentIntensity = .4
  }
  scene.background = new T.Color('#d38a56')
  const sun = new T.DirectionalLight('#ffe0b7', 4.6)
  sun.position.set(3.1, 18.5, -2)
  sun.target.position.set(-5, 2.5, 7.5)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: .5, far: 46 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -.00028
  sun.shadow.normalBias = .018
  sun.shadow.radius = 2.5
  const reflected = new T.DirectionalLight('#ffe6ce', 1.22)
  reflected.position.set(-7, 9, 14)
  const bounce = new T.HemisphereLight('#ffd9bc', '#cf885e', 1.32)
  scene.add(sun, sun.target, reflected, bounce)
  const pool = new T.PointLight('#ffc584', 96, 20, 2)
  pool.position.set(-3.7, 10.4, 4.3)
  scene.add(pool)

  const structure = group(scene)
  const openings = Object.values(rooms).map(([x, y, radius]) => polygon(x, y, radius))
  const wall = [new T.Vector2(-30, -6), new T.Vector2(30, -6), new T.Vector2(30, 18), new T.Vector2(-30, 18)]
  mesh(structure, pierced(wall, openings, 1.18, .15), earth, 0, 0, -1.18)
  const floorMat = std({ color: '#ecc7a2', metalness: .16, roughness: .32, map: plaster, bumpMap: plaster, bumpScale: .009 })
  const floor = card(structure, floorMat, 0, -.73, 16, 66, 32)
  floor.rotation.x = -Math.PI / 2
  floor.castShadow = false
  for (let i = -12; i <= 12; i++) {
    block(structure, '#ae6945', i * 2.4, -.722, 16, .023, .008, 32)
    if (i >= 0) block(structure, '#ae6945', 0, -.722, i * 2.4, 60, .009, .023)
  }
  // A real roof lantern, not a texture pasted onto the camera.
  const roof = group(structure, -3.52, 12.55, 3.63)
  const ceiling = mesh(roof, pierced(wall.map(p => new T.Vector2(p.x, p.y * 4)), [polygon(0, 0, 3.46, 8)], .64, .083), earth)
  ceiling.rotation.x = -Math.PI / 2
  // Suspended octagonal soffit frames the luminous glass and its glazing bars.
  const rim = mesh(roof, pierced(polygon(0, 0, 3.64, 8), [polygon(0, 0, 3.27, 8)], 1.06, .04), earth, 0, -1, 0)
  rim.rotation.x = -Math.PI / 2
  const sky = mesh(roof, keep(new T.CircleGeometry(3.41, 8)), windowLight, 0, -.58, 0)
  sky.rotation.x = Math.PI / 2
  for (const size of [3.28, 2.36]) {
    const points = polygon(0, 0, size, 8)
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length]
      const y = size > 3 ? -.975 : -.87
      rod(roof, vector(a.x, y, a.y), vector(b.x, y, b.y), .047)
      if (size > 3) rod(roof, vector(a.x, y, a.y), vector(0, -.68, 0), .038)
    }
  }

  const glow = texture(128, 128, ctx => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#ffffff')
    gradient.addColorStop(.36, '#ffffff88')
    gradient.addColorStop(1, '#ffffff00')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  })
  const haze = keep(new T.MeshBasicMaterial({
    map: glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    color: '#ffad4a', opacity: .35, toneMapped: false,
  }))
  const contact = keep(new T.MeshBasicMaterial({
    map: glow, transparent: true, depthWrite: false, color: '#291009', opacity: .84,
  }))
  const routeHits = []
  const targetMat = keep(new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }))
  function hotspot(room, geometry, x, y, z) {
    const hit = mesh(structure, geometry, targetMat, x, y, z)
    hit.userData.route = room
    hit.visible = false
    routeHits.push(hit)
    return hit
  }
  const bookColors = ['#814232', '#d2b785', '#654129', '#526849', '#3e3027', '#ae6333']
  function library(parent, x, z, width = 2.5) {
    block(parent, '#432817', x, 1.42, z, width, 2.84, .1)
    for (const d of [-1, 1]) block(parent, walnut, x + d * width / 2, 1.45, z + .23, .1, 2.9, .54)
    for (let row = 0; row < 5; row++) {
      block(parent, '#935430', x, .08 + row * .69, z + .22, width, .085, .57)
      if (row === 4) break
      let p = -.46 * width
      while (p < .42 * width) {
        const w = .085 + random() * .12, h = .32 + random() * .27
        block(parent, bookColors[Math.floor(random() * 6)], x + p, .12 + row * .69 + h / 2, z + .23, w, h, .31)
        if (random() > .6) block(parent, brass, x + p, .21 + row * .69, z + .388, w, .03, .008)
        p += w + .018
      }
    }
  }
  function stool(parent, x, z) {
    block(parent, '#9d5525', x, .53, z, .64, .1, .6)
    block(parent, '#93461e', x, .89, z + .29, .65, .54, .095)
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      block(parent, ink, x + a * .24, .26, z + b * .24, .045, .52, .045, drum)
    }
  }
  function bench(parent, x, z, width) {
    block(parent, '#bc7441', x, .92, z, width, .13, .84)
    for (const side of [-1, 1]) block(parent, walnut, x + side * (width / 2 - .15), .45, z, .13, .91, .66)
  }
  function leafy(parent, x, y, z, size = 1) {
    for (let i = 0; i < 9; i++) {
      const length = 2 + Math.floor(random() * 6)
      const off = x + (random() - .5) * size * 1.65
      for (let j = 0; j <= length; j++) {
        const leafSize = size * (.32 - j * .02)
        const piece = block(parent, ['#48622c', '#819044', '#334b25', '#96a34b'][j % 4],
          off + .075 * Math.sin(j * 2 + i), y - j * size * .178, z + size * random() * .21,
          leafSize, leafSize * 1.31, leafSize * .69, leaf)
        piece.rotation.set(random(), random(), random() * 1.5 - .75)
      }
    }
  }
  function pendant(parent, x, y, z) {
    block(parent, ink, x, (y + 5.5) / 2, z, .024, 5.5 - y, .024, drum)
    mesh(parent, keep(new T.CylinderGeometry(.09, .37, .32, 12)), enamel, x, y, z)
    mesh(parent, keep(new T.SphereGeometry(.165, 12, 8)), lamp, x, y - .15, z)
    card(parent, haze, x, y - .22, z + .2, 1.45, 1.45)
  }
  const wallLabels = {
    catalog: 'Course library', learning: 'My learning', teach: 'Teaching studio',
    lesson: 'Screening room', course: 'Course outline', info: 'Welcome desk', cart: 'Bookshop', account: 'My desk',
  }
  for (const [route, [x, y, r]] of Object.entries(rooms)) {
    const base = y - r * .866 + .1
    const g = group(scene, x, base, 0)
    const width = r * 1.94
    const height = r * 1.73
    // Recessed stone reveal, a fine brass lip and a room several metres deep.
    mesh(structure, pierced(polygon(x, y, r + .26), [polygon(x, y, r - .06)], .28, .045), trim, 0, 0, -.2)
    mesh(structure, pierced(polygon(x, y, r - .045), [polygon(x, y, r - .12)], .18, 0), enamel, 0, 0, -.65)
    hotspot(route, keep(new T.ShapeGeometry(new T.Shape(polygon(0, 0, r)))), x, y, .2)
    block(g, '#713723', 0, height * .5, -6, width, height, .15)
    block(g, '#bb845d', 0, -.07, -3, width, .16, 6)
    block(g, '#7b452b', 0, height - .1, -3, width, .14, 5.94)
    for (const d of [-1, 1]) {
      block(g, '#995536', d * width / 2, height * .5, -3, .12, height, 6)
      block(g, '#ffe8bf', d * width * .24, height - .2, -3, .034, .05, 5.68, cube, lamp)
    }
    if (route === 'lesson') {
      const slide = texture(512, 300, (ctx) => {
        const fill = ctx.createLinearGradient(0, 0, 410, 288)
        fill.addColorStop(0, '#b9785d')
        fill.addColorStop(1, '#755055')
        ctx.fillStyle = fill
        ctx.fillRect(0, 0, 512, 300)
        ctx.fillStyle = '#fff8eb'
        ctx.beginPath()
        ctx.moveTo(224, 99); ctx.lineTo(310, 150); ctx.lineTo(224, 201)
        ctx.fill()
      })
      block(g, ink, .4, 2.84, -5.8, 4.44, 2.71, .1)
      card(g, keep(new T.MeshBasicMaterial({ map: slide, toneMapped: false })), .4, 2.84, -5.72, 4.25, 2.5)
      for (let row = 0; row < 3; row++) {
        const z = -4 + row * 1.18
        bench(g, 0, z, 4.97)
        for (let j = -2; j <= 2; j++) stool(g, j * .98, z + .6)
      }
    } else {
      const view = card(g, windowLight, .92, height * .56, -5.87, 2.5, height * .7)
      for (let j = -1; j <= 1; j++) {
        block(g, walnut, .92 + j * .67, view.position.y, -5.82, .06, height * .72, .08)
        block(g, walnut, .92, view.position.y + j * .91, -5.8, 2.53, .065, .08)
      }
      library(g, -width * .27, -5.53, width * .37)
      bench(g, -.42, -3.12, 2.55)
      stool(g, -.53, -2.33)
      if (route === 'teach') {
        for (const side of [-1, 1]) rod(g, vector(1.14 + .69 * side, 0, -2.23), vector(1.14, 3.23, -2.65), .054)
        const sketch = texture(210, 280, (ctx) => {
          ctx.fillStyle = '#fff3cd'; ctx.fillRect(0, 0, 210, 280)
          ctx.lineWidth = 2.7; ctx.strokeStyle = '#894c31'
          ctx.beginPath()
          ctx.moveTo(20, 215); ctx.lineTo(72, 118); ctx.lineTo(97, 159); ctx.lineTo(131, 90); ctx.lineTo(190, 213)
          ctx.moveTo(20, 224); ctx.lineTo(191, 224); ctx.stroke()
          ctx.beginPath(); ctx.arc(58, 74, 20, 0, tau); ctx.stroke()
        })
        card(g, keep(new T.MeshBasicMaterial({ map: sketch })), 1.14, 1.94, -2.23, 1.36, 1.82)
      } else if (route === 'catalog' || route === 'cart') {
        library(g, 1.33, -3.3, 1.52)
        for (let j = 0; j < 5; j++) block(g, bookColors[j], -.7, 1.03 + j * .097, -3.07, .87, .085, .52).rotation.y = j * .14
      } else {
        block(g, ink, -.41, 1.47, -3.22, 1.31, .84, .1)
        block(g, '#db9b6c', -.41, 1.47, -3.15, 1.19, .71, .06)
        block(g, '#6a4835', -.41, 1.02, -2.89, 1.33, .056, .49)
      }
    }
    const plate = texture(512, 92, (ctx) => {
      ctx.fillStyle = '#512b1d'; ctx.fillRect(0, 0, 512, 92)
      ctx.fillStyle = '#ffdaa3'; ctx.textAlign = 'center'
      ctx.font = '600 56px Georgia, serif'; ctx.fillText(wallLabels[route], 256, 65, 466)
    })
    card(g, keep(new T.MeshBasicMaterial({ map: plate })), 0, height - .69, -1.54, 2.54, .46)
    pendant(g, -.71, height * .66, -2.44)
    if (route === 'teach' || route === 'learning' || route === 'lesson') leafy(g, -.8, .04, .32, 1.3)
    card(g, contact, 0, .021, -2.86, width, 4.1).rotation.x = -Math.PI / 2
  }

  // Winding treads, the open stringer and both handrails share one centreline.
  const stair = group(scene)
  const count = 37
  const foot = (t, r, offset = 0) => {
    const angle = 2.38 - t * 3.93
    return vector(-5.4 + Math.cos(angle) * r, 1.34 + t * 4.86 + offset, 7.38 + Math.sin(angle) * r)
  }
  const inner = 2.7, outer = 4.73
  for (let n = 0; n < count; n++) {
    const t = (n + .5) / count
    const p = foot(t, (inner + outer) / 2)
    const step = block(stair, '#f1ccab', p.x, p.y - .22, p.z, 2.08, .43, .51)
    step.rotation.y = t * 3.93 - 2.38
  }
  for (const r of [inner, outer]) {
    const rim = []
    const strings = []
    for (let i = 0; i <= count; i++) {
      const t = i / count
      const a = foot(t, r), b = foot(t, r, .94)
      rod(stair, a, b, .026)
      rim.push(b)
      strings.push(foot(t, r, -.34))
    }
    tube(stair, rim, .058, enamel)
    tube(stair, strings, .18, limestone)
  }
  block(stair, '#d9af91', -8.8, 5.98, 1.68, 9.55, .42, 3.36)
  for (let i = 0; i < 17; i++) {
    block(stair, brass, -13.45 + i * .42, 6.66, 3.25, .046, .98, .046, drum, metal)
  }
  rod(stair, vector(-13.45, 7.15, 3.25), vector(-6.72, 7.15, 3.25), .06)
  block(stair, clay, -9.86, .28, 12.25, 5.1, 1.98, 5.9)
  leafy(stair, -9.38, 6.08, 3.46, 1.65)
  leafy(stair, -7.47, 6.08, 3.4, .87)
  const stairsHit = hotspot('learning', keep(new T.TubeGeometry(
    new T.CatmullRomCurve3(Array.from({ length: count }, (_, n) => foot(n / count, 3.7, .2))), 44, .91, 6)), 0, 0, 0)
  const railGold = std({ color: '#ac6d37', metalness: .78, roughness: .28 })
  tube(stair, [vector(-7.3, 2.28, 9.31), vector(-5.75, 2.21, 11.06), vector(1, 2.14, 13.3),
    vector(9, 2.21, 14.2)], .087, railGold)
  for (let i = 0; i < 30; i++) {
    const t = i / 29
    block(stair, brass, -5.75 + t * 14.75, 1.53, 11.06 + (1 - (1 - t) ** 2) * 3.14,
      .056, 1.31, .056, drum, metal)
  }

  // Soft, depth-tested shafts slope through the physical roof opening.
  const beams = group(scene)
  const fineShafts = []
  const streak = texture(256, 256, (ctx, w, h) => {
    const pixels = ctx.createImageData(w, h)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = i * 4 + w * j * 4
      const x = i / w, y = j / h
      const edge = Math.pow(Math.max(0, Math.cos((x - .5) * Math.PI)), 2.1)
      const alpha = edge * (1 - y) ** .83 * (.89 + Math.sin(31 * x) * .09)
      pixels.data.set([255, 215, 148, alpha * 255], k)
    }
    ctx.putImageData(pixels, 0, 0)
  })
  for (const [x, w, brightness] of [[0, 4.5, .32], [-.91, .77, .17], [.68, 1.15, .21]]) {
    const shaft = card(beams, keep(new T.MeshBasicMaterial({
      map: streak, opacity: brightness, transparent: true, depthWrite: false,
      blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide,
    })), -5.4 + x, 7.05, 6.46, w, 14.25)
    if (x !== 0) fineShafts.push(shaft)
    shaft.rotation.order = 'ZXY'
    shaft.rotation.set(-.42, 0, -.31)
  }
  card(beams, haze, -4.09, 11.98, 4.1, 8.5, 6.12)
  card(beams, haze, -6.38, 2.18, 9.3, 6.2, 5.1)
  finishBatches()
  scene.updateMatrixWorld(true)
  const surfaces = []
  scene.traverse(node => {
    if (node.isMesh && node.material.isMeshStandardMaterial) {
      surfaces.push({ node, base: node.material, shape: node.geometry, casts: node.castShadow })
    }
  })

  let currentTier
  function setQuality(next) {
    if (currentTier === next) return
    currentTier = next
    const rich = next === 'high'
    releaseTier()
    // A material change does not automatically resize a cached shadow map.
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    sun.shadow.mapSize.setScalar(rich ? (mobile ? 1024 : 1536) : (mobile ? 512 : 768))
    pool.visible = rich
    reflected.intensity = rich ? 1.22 : 1.62
    bounce.intensity = rich ? 1.32 : 1.66
    fineShafts.forEach(shaft => { shaft.visible = rich })
    const side = rich ? 512 : 256
    seed = 407
    const grain = texture(side, side, makePlaster, tier)
    grain.wrapS = grain.wrapT = T.RepeatWrapping
    grain.repeat.set(.45, .45)
    grain.anisotropy = rich ? 4 : 1
    const cubeMap = rich ? null : simpleProbe()
    if (rich) fullProbe()
    const palette = new Map()
    for (const { node, base, shape, casts } of surfaces) {
      node.geometry = !rich && shape === drum ? simpleDrum : shape
      node.castShadow = casts && (rich || shape === cube || shape.type === 'ExtrudeGeometry')
      if (!palette.has(base)) {
        const map = base.map === plaster ? grain : base.map
        let material
        if (rich) {
          material = base.clone()
          material.map = map
          if (base.bumpMap === plaster) material.bumpMap = grain
        } else if (base.metalness > 0) {
          material = new T.MeshPhongMaterial({
            color: base.color, map, shininess: 32, specular: '#8e6542',
            envMap: cubeMap, combine: T.MixOperation, reflectivity: base.metalness * .24,
          })
        } else {
          material = new T.MeshLambertMaterial({ color: base.color, map })
        }
        palette.set(base, tier(material))
      }
      node.material = palette.get(base)
    }
  }

  setQuality(quality)
  return {
    routeHits,
    setQuality,
    frame(room, progress) {
      const overview = room === 'home' || progress < .53
      const changed = stair.visible !== overview
      stair.visible = overview
      beams.visible = overview
      stairsHit.userData.route = overview ? 'learning' : null
      return changed
    },
    dispose() {
      releaseTier()
      resources.forEach(resource => resource.dispose())
      sun.shadow.dispose()
      scene.clear()
    },
  }
}
