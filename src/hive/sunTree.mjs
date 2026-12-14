import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {obstacles,cells} from './explorePlan.mjs'

const garden=cells.find(s=>s.id==='garden')
const [x,z,w,d]=obstacles.garden[2]
const models=new Set(['olive','gold','shade'])

export function disposeTree(scene){
  const resources=new Set(),images=new Set()
  scene?.traverse(o=>{
    if(o.geometry)resources.add(o.geometry)
    for(const material of [o.material].flat()) if(material){
      resources.add(material)
      for(const value of Object.values(material))if(value?.isTexture){
        resources.add(value)
        if(value.image?.close)images.add(value.image)
      }
    }
  })
  resources.forEach(item=>item.dispose())
  images.forEach(image=>image.close())
}

export function fitTree(scene,shadows){
  const bounds=new T.Box3().setFromObject(scene,true)
  const {min,max}=bounds,h=max.y-min.y
  if(!(h>0&&min.x<0&&max.x>0&&min.z<0&&max.z>0))throw Error('Invalid tree bounds')
  // The base of each export is at the origin. Keep its trunk on the existing
  // raised bed. No new collision box, camera offset or projector is needed.
  const sx=Math.min((w-.035)/Math.max(-min.x,max.x),2.48/h)
  const sz=Math.min((d+.2)/max.z,(d+.38)/-min.z,sx)
  const sy=Math.min(2.48/h,sx*1.37)
  if(!(sx>0&&sy>0&&sz>0))throw Error('Invalid tree size')
  const root=new T.Group()
  root.name='Sun Court tree'
  root.scale.set(sx,sy,sz)
  root.position.set(x-garden.x,.375-min.y*sy,z-garden.z)
  root.add(scene)
  root.traverse(o=>{if(o.isMesh){o.castShadow=shadows;o.receiveShadow=shadows}})
  return root
}

async function readTree(key,signal){
  const response=await fetch('/explore/sun-court/sun-'+key+'.glb',{signal})
  if(!response.ok)throw Error('Unavailable tree')
  const bytes=await response.arrayBuffer()
  if(signal.aborted||bytes.byteLength<20||new DataView(bytes).getUint32(0,true)!==0x46546c67)throw Error('Bad tree')
  const loader=new GLTFLoader()
  return (await loader.parseAsync(bytes,'')).scene
}

// Keep the original potted plant until the chosen file is parsed and fitted.
// One request per selection; stale assets are disposed even after parse starts.
export function makeTreePreview(world,shadows,wake,report,load=readTree){
  let task=null,tree=null,selected=null,attempted=false,closed=false
  const reset=()=>{
    task?.abort();task=null
    world.sunPlant(true)
    if(tree){tree.removeFromParent();disposeTree(tree);tree=null}
    attempted=false
  }
  function update(key,here,saveData=false){
    if(closed)return
    if(!models.has(key)||saveData)key='off'
    if(key!==selected){
      reset();selected=key;report(key==='off'?'original':'waiting')
    }
    if(key==='off'||attempted||here!=='garden')return
    attempted=true
    const controller=task=new AbortController()
    report('loading')
    load(key,controller.signal).then(scene=>{
      if(closed||task!==controller){disposeTree(scene);return}
      try{
        tree=fitTree(scene,shadows)
        world.propLayer('garden').add(tree)
        world.sunPlant(false);report(key);wake()
      }catch(error){tree?.removeFromParent();tree=null;disposeTree(scene);throw error}
    }).catch(()=>{
      if(!closed&&task===controller){world.sunPlant(true);report('failed');wake()}
    })
  }
  return {update,dispose(){closed=true;reset()}}
}
