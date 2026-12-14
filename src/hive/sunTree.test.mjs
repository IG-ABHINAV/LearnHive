import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {makeTreePreview,fitTree,disposeTree} from './sunTree.mjs'
import {obstacles,discoveries} from './explorePlan.mjs'

const tick=()=>new Promise(resolve=>setImmediate(resolve))
function fixture(){
  const layer=new T.Group(),states=[]
  let fallback=true,wakes=0
  const world={sunPlant:flag=>{fallback=flag},propLayer:id=>{assert.equal(id,'garden');return layer}}
  return {layer,states,get fallback(){return fallback},get wakes(){return wakes},
    make:load=>makeTreePreview(world,false,()=>wakes++,value=>states.push(value),load)}
}
function dummy(){
  const tex=new T.Texture(),geometry=new T.BoxGeometry(2,4,2),material=new T.MeshBasicMaterial({map:tex})
  geometry.translate(0,2,0)
  const seen=[]
  tex.image={close:()=>seen.push('closed')}
  for(const item of [tex,material,geometry])item.addEventListener('dispose',()=>seen.push(item))
  const scene=new T.Group()
  scene.add(new T.Mesh(geometry,material),new T.Mesh(geometry,material))
  return {scene,seen}
}
test('Original, invalid inputs and data saver never load a model. Only a selected garden visit does.',async()=>{
  const f=fixture(),calls=[],model=dummy()
  const preview=f.make(async key=>{calls.push(key);return model.scene})
  for(const key of [null,'off','bogus','../gold','constructor','toString'])preview.update(key,'garden')
  preview.update('olive','garden',true)
  for(const place of ['library','atrium','studio'])preview.update('olive',place)
  assert.deepEqual(calls,[])
  preview.update('olive','garden')
  assert.ok(f.fallback)
  await tick()
  assert.equal(f.layer.children.length,1)
  assert.equal(f.fallback,false)
  for(const place of ['garden','garden','atrium','garden'])preview.update('olive',place)
  assert.deepEqual(calls,['olive'])
  assert.equal(f.wakes,1)
  preview.update('off','garden')
  assert.ok(f.fallback)
  assert.deepEqual(f.layer.children,[])
  assert.equal(model.seen.length,4)
  preview.dispose()
  assert.equal(model.seen.length,4)
})
test('Switching and leaving during parse aborts stale work, disposing all of its resources',async()=>{
  const f=fixture(),waiting=[],a=dummy(),b=dummy()
  const preview=f.make((key,signal)=>new Promise(done=>waiting.push({key,signal,done})))
  preview.update('olive','garden')
  preview.update('gold','garden')
  assert.equal(waiting[0].signal.aborted,true)
  waiting[0].done(a.scene)
  await tick()
  assert.equal(a.seen.length,4)
  assert.ok(f.fallback)
  assert.equal(f.layer.children.length,0)
  preview.dispose()
  assert.equal(waiting[1].signal.aborted,true)
  waiting[1].done(b.scene)
  await tick()
  assert.equal(b.seen.length,4)
  assert.equal(f.layer.children.length,0)
  assert.equal(f.wakes,0)
})
test('Network and bad geometry failures keep the original visible without a per-frame retry',async()=>{
  const f=fixture(),bad=dummy()
  let n=0
  bad.scene.position.x=8
  const preview=f.make(async key=>{n++;if(key==='gold')throw Error('network');return bad.scene})
  for(const key of ['gold','shade']){
    preview.update(key,'garden')
    await tick()
    preview.update(key,'garden')
    assert.equal(f.states.at(-1),'failed')
    assert.ok(f.fallback)
    assert.deepEqual(f.layer.children,[])
  }
  assert.equal(n,2)
  assert.equal(bad.seen.length,4)
  preview.dispose()
})
test('All three edited exports are self-contained, lightweight and fit the existing rear bed',async()=>{
  // Node has no image decoder; inspect PNG/JPEG buffer references and exercise
  // real GLTF geometry through Three. Actual textures are tested in the browser.
  const saved=[globalThis.self,globalThis.createImageBitmap]
  globalThis.self=globalThis
  globalThis.createImageBitmap=async()=>({width:128,height:128,close(){}})
  try{
    assert.deepEqual(obstacles.garden[2],[0,16.96,1.2,.6])
    assert.deepEqual(discoveries.garden.at,[0,13.8])
    for(const key of ['olive','gold','shade']){
      const file=await readFile(new URL('../../public/explore/sun-court/sun-'+key+'.glb',import.meta.url))
      assert.ok(file.length<420*1024)
      assert.equal(file.readUInt32LE(0),0x46546c67)
      assert.equal(file.readUInt32LE(8),file.length)
      const doc=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString())
      assert.ok([...doc.buffers,...doc.images].every(asset=>!asset.uri))
      const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
      let tris=0,draws=0
      const model=fitTree(scene,false)
      model.traverse(item=>{if(item.isMesh){draws++;tris+=(item.geometry.index?.count??item.geometry.attributes.position.count)/3;assert.equal(item.castShadow,false)}})
      assert.ok(tris>0&&tris<6000&&draws<=3)
      const bounds=new T.Box3().setFromObject(model,true)
      assert.ok(bounds.min.x>=-1.2&&bounds.max.x<=1.2)
      assert.ok(bounds.min.z+13>=15.97&&bounds.max.z+13<=17.77)
      assert.ok(Math.abs(bounds.min.y-.375)<.001&&bounds.max.y<=2.856)
      assert.deepEqual(model.position.toArray().map(a=>Math.round(a*1000)),[0,375,3960])
      disposeTree(model)
    }
  }finally{[globalThis.self,globalThis.createImageBitmap]=saved}
})
