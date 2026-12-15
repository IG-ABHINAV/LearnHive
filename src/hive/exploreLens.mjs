// All distances are metres. Camera, animation clips and the reading desk are
// shared by the WebGL and software renderers, not a flat picture in a modal.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {canStand} from './explorePlan.mjs'
import {seats} from './studySeats.mjs'

// Ray-test only on a tap, against the same camera and world coordinates
// used by both renderers. Chair cushions and backs are separate so a ray
// through the gaps can reach the next row.
const targets=[]
function target(room,action,x,y,z,w,h,d){
  const box=new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,h,d))
  targets.push({room,action,box})
}
for(const seat of seats){
  const {x,z,room}=seat
  if(room==='classroom'){
    target(room,seat,x,.46,z,.655,.25,.54)
    target(room,seat,x,.735,z+.29,.64,.77,.25)
  }else target(room,seat,x,.29,z,.545,.52,.545)
}
// Separate the plinth, camera body and raised film reels. A single tall
// pedestal box would intercept nearby chair taps on a narrow screen.
target('classroom','projector',0,.39,-11.55,.67,.78,.67)
target('classroom','projector',0,.97,-11.6,.29,.4,.53)
target('classroom','projector',.11,1.25,-11.55,.15,.35,.64)
target('classroom','projector',0,2.45,-17.14,5.55,2.5,.07)
target('library','shelf',-17.2,1.45,0,1.4,2.9,3.65)
for(const s of [-1,1]){
  target('library','shelf',-15.9,1.35,s*3,1.35,2.7,3.6)
  target('library','shelf',-13,.62,s*3,3.8,.21,.91)
  target('studio','studio',15,.88,s*2,1.1,.73,.25)
}
target('garden','garden',0,.9,13.8,.69,.49,.69)
export function pickStudy(camera,room,x,y){
  const caster=new T.Raycaster(),hit=new T.Vector3()
  caster.setFromCamera({x,y},camera)
  let result,nearest=Infinity
  for(const t of targets){
    if(t.room!==room||!caster.ray.intersectBox(t.box,hit))continue
    const distance=caster.ray.origin.distanceTo(hit)
    if(distance<nearest){result=t.action;nearest=distance}
  }
  return result
}

export const book={x:-12.60,y:.596,z:-2.84}
export const lamp={x:-12.93,y:.596,z:-3.04}
export const angles=[
  [.085,.355,.223], [.285,.100,.103], [-.233,.095,.185]
]
export function chooseEdition(q,d,inspect,pressured=false){
  if(q==='lite'||pressured)return 'mobile'
  if(q==='high'&&(inspect||d<1.23))return 'macro'
  return inspect||d<3.6?'near':'mobile'
}

export function setLens(camera,g){
  const p=g.player
  const sy=Math.sin(g.yaw),cy=Math.cos(g.yaw),c=Math.cos(g.pitch)
  const dx=-sy*c,dy=Math.sin(g.pitch),dz=-cy*c
  const inspecting=g.focus!=null
  const cinema=g.focus>=3
  const portrait=camera.aspect<.95
  // Face the 5.45 × 2.44 m plate head-on, at a distance of 5 m.
  // Keep the native video controls aligned at every aspect ratio.
  const fov=g.focus===6?2*Math.atan(Math.max(2.05,2.93/camera.aspect)/5)*180/Math.PI:
    cinema?(g.focus===5?(portrait?81:51):portrait?79:48):inspecting?Math.min(85,2*Math.atan(.475/Math.min(1,camera.aspect*1.28))*180/Math.PI):g.third?55:65
  if(fov!==camera.fov){
    camera.fov=fov;camera.near=inspecting?.016:.075;camera.updateProjectionMatrix()
  }
  if(cinema){
    if(g.focus===6){
      camera.position.set(0,2.45,-12.13)
      camera.lookAt(0,2.45,-17.13)
      return false
    }
    const view=g.focus===3?[.947,.49,-.324,.073,.298,0]:g.focus===4?[.322,.356,-.627,.056,.278,-.162]:null
    if(view){
      const [x,y,z,tx,ty,tz]=view,k=portrait?Math.max(1,.526/camera.aspect):1
      camera.position.set(tx+(x-tx)*k,.774+ty+(y-ty)*k,-11.55+tz+(z-tz)*k)
      camera.lookAt(tx,.774+ty,-11.55+tz)
    }else{
      camera.position.set(0,portrait?1.87:1.75,portrait?-10.15:-12.25)
      camera.lookAt(0,2.45,-17.14)
    }
    camera.rotateX(portrait?-.034:-.076)
    return false
  }
  if(inspecting){
    const [x,y,z]=angles[g.focus]
    camera.position.set(book.x+x,book.y+y,book.z+z)
    camera.lookAt(book.x,book.y+.019,book.z+(g.focus===0?.015:0))
    // Reserve lower space for the native lens switcher on short screens.
    camera.rotateX(camera.aspect>1?-.075:-.025)
    return false
  }
  if(g.seat){
    camera.position.set(p.x,1.25,p.z)
    camera.lookAt(p.x+dx,1.25+dy,p.z+dz)
    return false
  }
  if(g.third){
    let boom=.15
    for(let i=.26;i<2.94;i+=.135){
      if(!canStand(p.x-dx*i,p.z-dz*i,.16))break
      boom=i
    }
    if(boom>.55){
      camera.position.set(p.x-dx*boom,Math.max(.36,1.44-dy*boom+Math.min(1,boom)*.19),p.z-dz*boom)
      camera.lookAt(p.x+dx*.35,1.04+dy*1.78,p.z+dz*.35)
      return true
    }
  }
  camera.position.set(p.x,1.64,p.z)
  camera.lookAt(p.x+dx,1.64+dy,p.z+dz)
  return false
}
export function disposeAsset(g){
  if(!g)return
  const bags=new Set()
  g.traverse(o=>{
    if(!o.isMesh)return
    bags.add(o.geometry);bags.add(o.skeleton)
    for(const m of [].concat(o.material)){
      bags.add(m)
      Object.values(m).forEach(v=>{if(v?.isTexture)bags.add(v)})
    }
  })
  bags.forEach(a=>{a?.dispose();a?.image?.close?.()})
  g.removeFromParent()
}
// Camera modes expose a properly lit face. Avoid continuously downloading
// avatars or animation data to clients who never select third person.
export function buildCast(world,game,quality,report,gpu=true){
  game.studies=world.studies
  const loader=new GLTFLoader()
  const player=new T.Group()
  player.visible=false;world.scene.add(player)
  const desk=new T.Group()
  world.propLayer('library').add(desk)
  let mixer,actions,action,body,clock=0,stopped=false,requested=false
  let edition,desired,token=0,hasBook=false,library=null,bookcase=false
  const volumes=[], actorMesh=[],props=[],extra=[]
  let lightsLoaded=false,potsLoaded=false
  function bringFurniture(){
    const tier=quality==='high'?'near':'low'
    function load(name,placements){
      loader.load('/explore/'+name+'.glb',g=>{
        if(stopped){disposeAsset(g.scene);return}
        for(const [i,[id,x,y,z,scale]] of placements.entries()){
          const item=i?g.scene.clone(true):g.scene
          item.scale.setScalar(scale);item.position.set(x,y,z)
          item.traverse(o=>{
            if(!o.isMesh)return
            o.castShadow=o.receiveShadow=true
            o.material.envMapIntensity=.58
            if(!gpu)extra.push(o)
          })
          world.propLayer(id)?.add(item);props.push(item)
        }
        game.wake()
      },undefined,()=>{})
    }
    if(!lightsLoaded&&gpu&&quality!=='lite'){
      lightsLoaded=true
      load('pendant-'+(quality==='high'?'near':'mobile'),[
        ['atrium',-5,6.49,-5,1.50],['atrium',5,6.49,-5,1.50],
        ['atrium',-5,6.49,5,1.50],['atrium',5,6.49,5,1.50]
      ])
    }
    if(!potsLoaded){
      potsLoaded=true
      load('plant-'+tier,[
        ['atrium',-5.67,0,-4.77,2.57],['atrium',4.44,0,5.18,2.14],
        ['studio',1.23,.596,2,1.24],['library',1.50,.596,-3,1.38],
        ['garden',2.34,.47,1.41,2.13],['garden',-2.49,.47,1.48,1.88]
      ])
      load('clay-'+tier,[
        ['atrium',-4.62,0,-4.49,2.07],['atrium',5.02,0,4.32,1.68],
        ['garden',-3.03,.47,-1.38,1.64],['garden',3.07,.47,-1.39,1.74]
      ])
    }
  }
  let deskModels=[]
  const shadow=(obj,x,y,z,w,d)=>{
    if(!gpu)return
    const c=document.createElement('canvas');c.width=c.height=64
    const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(32,32,1,32,32,31)
    grad.addColorStop(0,'#210e05e0');grad.addColorStop(.52,'#28120883');grad.addColorStop(1,'#28120800')
    ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
    const s=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}))
    s.rotation.x=-Math.PI/2;s.position.set(x,y,z);obj.add(s)
  }
  shadow(player,0,.028,0,.83,.63)
  shadow(desk,book.x+13,book.y+.0003,book.z,.31,.38)
  shadow(desk,lamp.x+13,lamp.y+.0003,lamp.z,.34,.32)
  // A local pool of warm light over the cloth and enamel. Its light only
  // participates in a rendered scene while the library is in view.
  if(gpu){
    const light=new T.PointLight('#ffca8c',.27,1.28,1.7)
    light.position.set(lamp.x+13+.025,lamp.y+.268,lamp.z+.116);desk.add(light)
  }
  function actor(backup=false){
    if(stopped)return
    requested=true
    const file=backup?'adventurer':quality==='lite'?'scholar-mobile':'scholar-near'
    loader.load('/explore/'+file+'.glb',g=>{
      if(stopped){disposeAsset(g.scene);return}
      const model=g.scene
      model.traverse(n=>{
        if(!n.isMesh)return
        n.frustumCulled=false;n.castShadow=true;n.receiveShadow=true
        actorMesh.push(n)
        if(n.name==='Body')body=n
        const mat=n.material
        if(mat.map)mat.map.anisotropy=quality==='high'?4:2
        if(mat.normalScale)mat.normalScale.setScalar(n===body?.65:.86)
        if(mat.isMeshStandardMaterial){
          mat.envMapIntensity=n===body?.40:.28
          if(n===body)mat.roughness=.8
        }
      })
      player.add(model)
      mixer=new T.AnimationMixer(model)
      actions=Object.fromEntries(g.animations.map(a=>[a.name.toLowerCase(),mixer.clipAction(a)]))
      action=actions.idle;action.play();mixer.update(0)
      game.wake()
    },undefined,()=>{if(!stopped)backup?report(true,'model-error'):actor(true)})
  }
  function bringDesk(lod){
    if(desired===lod)return
    desired=lod
    const generation=++token
    if(edition===lod)return
    const pair=['field-notes','bankers-lamp'].map(name=>loader.loadAsync('/explore/'+name+'-'+lod+'.glb'))
    Promise.allSettled(pair).then(all=>{
      if(stopped||generation!==token||all.some(r=>r.status==='rejected')){
        for(const r of all)if(r.status==='fulfilled')disposeAsset(r.value.scene)
        if(!stopped&&generation===token&&lod!=='mobile')bringDesk('mobile')
        return
      }
      const [volume,lampG]=all.map(r=>r.value.scene)
      deskModels.forEach(disposeAsset);deskModels=[volume,lampG]
      volume.position.set(book.x+13,book.y,book.z);volume.rotation.y=-.1
      lampG.position.set(lamp.x+13,lamp.y,lamp.z);lampG.rotation.y=.25
      volumes.length=0
      for(const g of deskModels){
        g.traverse(n=>{
          if(!n.isMesh)return
          n.castShadow=n.receiveShadow=true
          n.material.envMapIntensity=.55
          volumes.push(n)
        })
        desk.add(g)
      }
      edition=lod;hasBook=true
      game.wake()
    })
  }
  function loadShelf(){
    bookcase=true
    loader.load('/explore/antique-bookcase.glb',g=>{
      if(stopped){disposeAsset(g.scene);return}
      const group=library=new T.Group()
      const b=new T.Box3().setFromObject(g.scene), inside=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3())
      const m=Math.min(2.85/size.y,3.05/size.x,1.13/Math.max(size.z,.01))
      const inner=new T.Group();inner.add(g.scene);g.scene.position.sub(inside);inner.position.y=size.y*.5
      group.add(inner);group.rotation.y=Math.PI/2
      group.scale.setScalar(m);group.position.set(-4.59,0,0)
      world.propLayer('library').add(group);game.wake()
    },undefined,()=>{})
  }
  return {
    actorMesh,volumes,player,desk,extra,
    get edition(){return hasBook?edition:'pending'},
    update(camera,g,dt,pressure=false){
      if(g.studyCamera!==camera){
        g.studyCamera=camera
        g.pickStudy=(room,x,y)=>pickStudy(camera,room,x,y)
      }
      const p=g.player, focus=g.focus!=null&&g.focus<3
      const show=setLens(camera,g)
      if(!potsLoaded&&!game.saveData)bringFurniture()
      if(!requested&&g.third)actor()
      player.visible=show
      player.position.set(p.x,.006,p.z);player.rotation.y=p.heading
      const d=Math.hypot(p.x-book.x,p.z-book.z)
      if(focus||d<5.25){
        const select=chooseEdition(quality,d,focus,pressure)
        // Retain the selected nearby asset on the way out; avoid ping-pong
        // downloads and repeated compilation around the LOD boundary.
        if(!desired||pressure||focus||d<1.2||(d<3.4&&desired==='mobile'))bringDesk(select)
      }
      desk.visible=focus||d<6.5
      if(gpu&&quality!=='lite'&&!bookcase&&Math.hypot(p.x+8,p.z)<5.3)loadShelf()
      if(!show||!mixer)return
      const next=(g.moving?(g.running?actions.run:actions.walk)||actions.walk:actions.idle)
      if(next!==action){action?.fadeOut(.20);next.reset().fadeIn(.20).play();action=next}
      clock+=dt
      if(next===actions.walk)next.setEffectiveTimeScale(g.running?1.68:1.12)
      mixer.update(dt)
      if(body?.morphTargetDictionary){
        const eyes=Math.max(0,1-Math.abs((clock%3.97)-3.67)/.105)
        for(const side of ['Left','Right']){
          body.morphTargetInfluences[body.morphTargetDictionary['eyeBlink'+side]]=eyes
          body.morphTargetInfluences[body.morphTargetDictionary['mouthSmile'+side]]=.115+Math.sin(clock*.87)*.04
        }
      }
    },
    dispose(){
      stopped=true;token++;mixer?.stopAllAction()
      for(const node of [desk,player,library,...props])disposeAsset(node)
    }
  }
}
