import {useEffect,useRef} from 'react'
import * as T from 'three'
import {sceneContext} from './graphicsPolicy.mjs'
import {sectorAt} from './explorePlan.mjs'
import {makeCampus} from './ExploreWorld'
import {buildCast} from './exploreLens.mjs'
import {makeTreePreview} from './sunTree.mjs'

function studioFill(){
  // Procedural linear HDR radiance: sky, two clerestories, warm bounced floor.
  // The PMREM is rendered once by Three and re-used by PBR glass/cloth/skin.
  const w=128,h=64,data=new Float32Array(w*h*4)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=i/w,v=j/h
    const window=(Math.abs(u-.24)<.086||Math.abs(u-.75)<.047)&&v>.43&&v<.83
    const key=window?2.26:0,b=v>.53?.22:.11
    const i0=4*(j*w+i)
    data.set([b*1.32+key,b*.93+key*.91,b*.68+key*.86,1],i0)
  }
  const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
  t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t
}
function attach(canvas, game, quality, report){
  const low=quality==='lite', high=quality==='high'
  const gl=sceneContext(canvas,!low)
  if(!gl)throw new Error('WebGL 2 unavailable')
  const r=new T.WebGLRenderer({canvas,context:gl});r.setClearColor('#bd8d6b')
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12
  const world=makeCampus(low,{gpu:true,high,sunPreview:!!game.sunTree,onTexture:()=>game.wake()})
  const preview=game.sunTree?makeTreePreview(world,!low,()=>game.wake(),value=>{
    canvas.dataset.sunTree=value;game.reportSunTree?.(value)
  }):null
  const cam=new T.PerspectiveCamera(65,1,.075,65)
  const cast=buildCast(world,game,quality,report,true)
  const sun=world.scene.children.find(x=>x.isDirectionalLight)
  const hdr=!low&&gl.getExtension('EXT_color_buffer_float')?studioFill():null
  if(hdr)world.scene.environment=hdr
  if(!low){
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
    sun.castShadow=true;sun.shadow.mapSize.setScalar(high?2048:1024)
    Object.assign(sun.shadow.camera,{near:.5,far:38,left:-11,right:11,top:11,bottom:-11})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.bias=-.00012;sun.shadow.normalBias=.013
  }
  const maxSide=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),r.capabilities.maxTextureSize)
  let dispose=false,failed=false,ready=false,slow=0,lastQuality=0,lastScale=1
  const fail=()=>{if(!dispose&&!failed){failed=true;report(false)}}
  r.debug.onShaderError=fail
  const resize=()=>{
    const a=Math.max(1,canvas.clientWidth),b=Math.max(1,canvas.clientHeight)
    const tight=a<850||matchMedia('(pointer: coarse)').matches
    const pixels=low?565000:high?(tight?1296000:2359296):tight?800000:1180000
    const dpr=Math.min(devicePixelRatio||1,low?1.17:high?2:1.45,Math.sqrt(pixels/(a*b)),maxSide/Math.max(a,b))*lastScale
    r.setDrawingBufferSize(a,b,dpr)
    cam.aspect=a/b;cam.updateProjectionMatrix();game.wake()
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize()
  const render=(g,dt)=>{
    if(dispose||failed)return
    try{draw(g,dt)}catch{fail()}
  }
  function draw(g,dt){
    const p=g.player,here=g.focus>=3?sectorAt(0,-13):g.focus!=null?sectorAt(-13,-2.84):sectorAt(p.x,p.z)
    cast.update(cam,g,dt,lastScale<.76)
    if(!low){
      // Keep the actual shadow texels on the current wing, not an entire city.
      const {x,z}=here
      sun.position.set(x-6,15,z+8);sun.target.position.set(x,0,z)
    }
    const count=world.update(cam,here,p,g.filmTime)
    preview?.update(g.sunTree,here.id,g.saveData)
    r.render(world.scene,cam)
    if(failed)return
    canvas.dataset.zones=String(count)
    canvas.dataset.edition=cast.edition
    if(!ready){ready=true;report(true)}
    if(!(g.interacting??(g.moving||g.drag))) slow=0
    else if(dt>.038)slow++
    else slow=Math.max(0,slow-1)
    const now=performance.now()
    if(slow>=(low?5:8)&&lastScale>.58&&(!lastQuality||now-lastQuality>1400)){
      slow=0;lastQuality=now;lastScale*=dt>.064?.73:.84;resize()
      if(lastScale<.76)r.shadowMap.enabled=false
    }
  }
  game.supportsThird=true;game.draw=render;game.wake()
  canvas.addEventListener('webglcontextlost',fail)
  return ()=>{
    dispose=true;observer.disconnect()
    canvas.removeEventListener('webglcontextlost',fail)
    if(game.draw===render){game.draw=null;game.supportsThird=false}
    preview?.dispose();cast.dispose();world.dispose();hdr?.dispose();r.dispose()
  }
}
export default function ExploreStage({game,quality,report}){
  const canvas=useRef()
  useEffect(()=>{
    try{return attach(canvas.current,game,quality,report)}catch{report(false)}
  },[game,quality,report])
  return <canvas ref={canvas} className="explore-canvas" aria-label="3D campus view" />
}
