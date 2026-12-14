import {useEffect,useRef} from 'react'
import {rasterizer} from './exploreRaster.mjs'
import {loadCPUTextures} from './atriumMaterials.mjs'
import {adapter} from './softwareWorld.mjs'

export default function ExploreSoftware({game,report}){
  const canvas=useRef(null)
  useEffect(()=>{
    const el=canvas.current
    let world,draw,observer,mats,finished=false,last=0,rest=null,ready=false
    let settle=null,frameKey=null,refine=false
    try{
      mats=loadCPUTextures(()=>game.wake())
      world=adapter(mats.out,game,report)
      game.supportsThird=true;game.software=true
      draw=rasterizer(el,world.state)
      const render=(g)=>{
        if(finished)return
        const now=performance.now()
        const moving=g.interacting??(g.moving||g.drag)
        if(moving){
          clearTimeout(settle);settle=null;refine=false;frameKey=null
        }
        if(now-last<32&&moving){
          clearTimeout(rest);rest=setTimeout(()=>game.wake(),Math.max(1,33-(now-last)));return
        }
        const elapsed=last?Math.min(.12,(now-last)/1000):.017;last=now
        const w=el.clientWidth,h=el.clientHeight
        if(!w||!h)return
        try{
          // A software frame at reading resolution is expensive. On entry,
          // camera cuts and movement release, paint a preview immediately.
          // Coalesce texture/prop updates until a single idle refinement.
          const key=moving?null:[g.player.x,g.player.z,g.yaw,g.pitch,g.third,g.focus,w,h].join(':')
          const preview=!moving&&key!==frameKey
          if(!moving){
            if(preview){
              clearTimeout(settle);settle=null;refine=false;frameKey=key
            }
            if(!refine){
              if(settle===null)settle=setTimeout(()=>{
                settle=null;refine=true
                if(!finished)game.wake()
              },128)
              if(!preview)return
            }else refine=false
          }
          world.camera.aspect=w/h;world.camera.updateProjectionMatrix()
          const n=world.render(g,elapsed)
          el.dataset.zones=String(n);el.dataset.edition=world.cast.edition
          draw(w,h,moving,now,preview)
          world.paintPlaques(el)
          if(!ready){ready=true;report(true,'software')}
          clearTimeout(rest)
          // Pointer events, not idle RAF loops, schedule a stationary drag.
        }catch{report(false,'software')}
      }
      game.draw=render
      observer=new ResizeObserver(()=>game.wake());observer.observe(el);game.wake()
      return ()=>{finished=true;observer.disconnect();clearTimeout(rest);clearTimeout(settle);mats.dispose();world.dispose();if(game.draw===render){game.draw=null;game.supportsThird=false;game.software=false}}
    }catch{mats?.dispose();world?.dispose();report(false,'software')}
  },[game,report])
  return <canvas ref={canvas} className="explore-canvas" aria-label="Lightweight 3D campus view"/>
}
