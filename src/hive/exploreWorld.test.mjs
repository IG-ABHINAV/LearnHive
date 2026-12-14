import {readFile} from 'node:fs/promises'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCampus} from './ExploreWorld.js'
import {sectorAt} from './explorePlan.mjs'
const noop=()=>{}
global.document={createElement:()=>({getContext:()=>({
  createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData:noop,fillRect:noop,strokeRect:noop,fillText:noop,
  createRadialGradient:()=>({addColorStop:noop}),
})})}
function cam(x,z,dx,dz){
  const c=new T.PerspectiveCamera(68,1.5,.1,65)
  c.position.set(x,1.6,z);c.lookAt(x+dx,1.6,z+dz);c.updateMatrixWorld();return c
}
const visibleBatches=scene=>{let n=0;scene.traverseVisible(o=>{if(o.isInstancedMesh)n++});return n}
test('frustum culling submits a strict subset of world zones and refreshes after turns',()=>{
  const world=makeCampus(false)
  try{
    let p={x:2,z:5},here=sectorAt(p.x,p.z)
    const results=[[0,-1],[1,0],[0,1],[-1,0]].map(([x,z])=>world.update(cam(p.x,p.z,x,z),here,p))
    assert.ok(results.every(n=>n>0&&n<5))
    p={x:0,z:-11};here=sectorAt(p.x,p.z)
    assert.equal(world.update(cam(p.x,p.z,0,-1),here,p),1)
    const front=visibleBatches(world.scene)
    assert.ok(front>0 && front<35)
    assert.ok(world.update(cam(p.x,p.z,0,1),here,p)<5)
  }finally{world.dispose()}
})
test('prop instances are not allocated until approaching a wing',()=>{
  const world=makeCampus(true)
  const zone=world.scene.children.find(o=>o.isGroup&&o.position.x===-13)
  const group=zone.children.find(o=>o.isGroup)
  try{
    assert.equal(group.children.length,0)
    world.update(cam(-6,0,-1,0),sectorAt(-6,0),{x:-6,z:0})
    assert.ok(group.children.length>0)
  }finally{world.dispose()}
})
test('screening room publishes complete geometry atomically and pending work is cancelable',()=>{
  const queue=new Map(),saved=[globalThis.requestIdleCallback,globalThis.cancelIdleCallback]
  let id=0,precomputed=false
  globalThis.requestIdleCallback=f=>{queue.set(++id,f);return id}
  globalThis.cancelIdleCallback=token=>queue.delete(token)
  let world
  try{
    world=makeCampus(true)
    assert.equal(queue.size,1)
    world.dispose()
    assert.equal(queue.size,0)
    world=makeCampus(true,{onWarm:function*(group){
      assert.equal(group.visible,false)
      precomputed=true
      yield
    }})
    world.update(cam(3.11,5,0,-1),sectorAt(3.11,5),{x:3.11,z:5})
    const room=world.propLayer('classroom')
    assert.equal(room.visible,false)
    let steps=0
    while(queue.size){
      const [token,f]=queue.entries().next().value
      queue.delete(token)
      f({timeRemaining:()=>1})
      assert.ok(++steps<300)
      assert.equal(room.visible,false)
    }
    assert.equal(precomputed,true)
    world.update(cam(0,-10,0,-1),sectorAt(0,-10),{x:0,z:-10})
    let triangles=0
    room.traverseVisible(o=>{
      if(o.userData.theatre&&!o.userData.plate)triangles+=o.geometry.index.count/3
    })
    assert.equal(triangles,13208)
  }finally{
    world?.dispose()
    for(const [i,key] of ['requestIdleCallback','cancelIdleCallback'].entries()){
      if(saved[i]===undefined)delete globalThis[key]
      else globalThis[key]=saved[i]
    }
  }
})
test('the Sketchfab model is self-contained, licensed and weighs less than 360 KiB',async()=>{
  const b=await readFile(new URL('../../public/explore/adventurer.glb',import.meta.url))
  assert.equal(b.subarray(0,4).toString(),'glTF')
  assert.ok(b.length<360*1024)
  const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString())
  assert.deepEqual(g.animations.map(a=>a.name).sort(),['idle','run','walk'])
  assert.match(g.asset.extras.license,/CC-BY-4.0/)
  assert.ok(g.images.every(a=>a.bufferView!=null))
})

import {chooseEdition,setLens} from './exploreLens.mjs'
test('close-ups use high detail only with a high-tier budget, and pressure overrides it',()=>{
  assert.equal(chooseEdition('high',.2,true),'macro')
  assert.equal(chooseEdition('high',2,false),'near')
  assert.equal(chooseEdition('high',5,false),'mobile')
  assert.equal(chooseEdition('balanced',.2,true),'near')
  for(const q of ['lite','balanced','high']){
    assert.equal(chooseEdition(q,.1,true,true),'mobile')
  }
})
test('a third-person camera cannot clip through a wall and reading does not move the player',()=>{
  const player={x:2,z:7.65,heading:0}
  const g={player,third:true,focus:null,yaw:0,pitch:0}
  const camera=cam(2,7.65,0,-1)
  assert.equal(setLens(camera,g),false)
  player.z=5
  assert.equal(setLens(camera,g),true)
  for(const aspect of [.45,1.6]){
    camera.aspect=aspect
    for(const k of [0,1,2]){
      g.focus=k;assert.equal(setLens(camera,g),false)
      const point=new T.Vector3(-12.60,.61,-2.84)
      camera.updateMatrixWorld();point.project(camera)
      assert.ok(Math.abs(point.x)<.45&&Math.abs(point.y)<.5&&point.z<1)
      assert.deepEqual(player,{x:2,z:5,heading:0})
    }
  }
})
test('both guide GLBs are self-contained, feature skeletal animation, and meet transfer budgets',async()=>{
  for(const [level,budget] of [['mobile',665000],['near',1100000]]){
    const bytes=await readFile(new URL('../../public/explore/scholar-'+level+'.glb',import.meta.url))
    assert.ok(bytes.length<budget)
    const model=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString())
    assert.ok(model.images.every(a=>a.bufferView!=null))
    assert.deepEqual(model.animations.map(a=>a.name).sort(),['idle','walk'])
    assert.ok(model.skins.length>0)
    assert.ok(model.meshes.some(m=>m.primitives.some(p=>p.targets?.length===4)))
  }
})
