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

import {arrivals,campusEntry,canStand,cueAt} from './explorePlan.mjs'
import {aimedStudy} from './printStudies.mjs'

test('study atlases cover every plaque, with reachable viewpoints and no entry hijack',()=>{
  const world=makeCampus(true)
  try{
    const sizes=Object.fromEntries(Object.entries(world.studies).map(([key,rows])=>[key,rows.length]))
    assert.deepEqual(sizes,{atrium:14,library:7,garden:7,classroom:6,studio:9})
    for(const p of [campusEntry(false),campusEntry(true),...Object.values(arrivals)]){
      assert.equal(aimedStudy(world.studies[sectorAt(p.x,p.z).id],p),null)
    }
    for(const [room,list] of Object.entries(world.studies)){
      for(const item of list){
        assert.match(item.src,/-lite\.webp$/)
        let seen=false
        for(let range=1.5;range<3.6&&!seen;range+=.4){
          for(let t=0;t<32;t++){
            const yaw=t*Math.PI/16
            const x=item.x+range*Math.sin(yaw),z=item.z+range*Math.cos(yaw)
            if(!canStand(x,z)||sectorAt(x,z).id!==room||cueAt({x,z})?.kind==='door')continue
            if(aimedStudy(list,{x,z,yaw})===item){seen=true;break}
          }
        }
        assert.ok(seen,item.title)
      }
    }
  }finally{world.dispose()}
})

test('the photographed pair and the Library title use complete in-frame artwork in portrait',()=>{
  const saved=globalThis.Image,urls=[]
  globalThis.Image=class{set src(url){urls.push(url)}}
  let world
  try{
    world=makeCampus(true)
    const panels=[]
    world.scene.traverse(o=>{if(o.userData.sheet?.includes('/prints-'))panels.push(o)})
    assert.equal(panels.length,16)
    const shot=(x,z,yaw,pitch,w,h)=>{
      const camera=new T.PerspectiveCamera(65,w/h,.075,65)
      setLens(camera,{player:{x,z},yaw,pitch,focus:null,third:false})
      world.update(camera,sectorAt(x,z),{x,z})
      world.scene.updateMatrixWorld(true)
      const visible=[]
      world.scene.traverseVisible(o=>{
        if(!o.userData.campusSign)return
        visible.push(o.userData.campusSign.title)
        const pos=o.geometry.attributes.position
        for(let i=0;i<pos.count;i++){
          const pt=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).project(camera)
          assert.ok(Math.abs(pt.x)<1&&Math.abs(pt.y)<1)
        }
      })
      return visible
    }
    for(const [x,tile] of [[-3.65,2],[-5.7,3]]){
      const panel=panels.find(o=>o.position.x===x&&o.position.z>7)
      assert.equal(panel.userData.tile,tile)
      assert.match(panel.userData.sheet,/prints-garden-lite.webp$/)
      const uv=panel.geometry.attributes.uv
      assert.ok(uv.getY(0)>.5&&uv.getY(0)<uv.getY(2)&&uv.getX(0)<uv.getX(1))
    }
    for(const [w,h] of [[922,1630],[390,844],[844,390]]){
      assert.ok(shot(1.61,1.032,2.485,.2623,w,h).some(s=>s.includes('SUN COURT')))
      assert.ok(shot(-4.8,0,Math.PI/2,.265,w,h).includes('COURSE LIBRARY'))
      assert.ok(shot(-10.2,.1,2.6,.11,w,h).includes('COURSE LIBRARY'))
    }
    assert.equal(urls.filter(s=>s.endsWith('prints-garden-lite.webp')).length,1)
    assert.ok(urls.some(s=>s.endsWith('library-botany.webp')))
    assert.ok(urls.some(s=>s.endsWith('library-astronomy.webp')))
    assert.ok(!urls.some(s=>s.endsWith('sun-memory.webp')))
  }finally{
    world?.dispose()
    if(saved==null)delete globalThis.Image
    else globalThis.Image=saved
  }
})

test('Sun Court: fill both frames through the arch, defer full lessons and ignore late previews',async()=>{
  const original=globalThis.Image,connection=Object.getOwnPropertyDescriptor(navigator,'connection')
  const requested=new Map()
  globalThis.Image=class{
    set src(url){
      if(!requested.has(url))requested.set(url,[])
      requested.get(url).push(this)
    }
  }
  let world
  try{
    Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:true}})
    world=makeCampus(true)
    const boards=[]
    world.scene.traverse(o=>{if(o.userData.sheet?.includes('/sun-'))boards.push(o)})
    assert.equal(boards.length,2)
    const look=(z,dir=1)=>world.update(cam(0,z,0,dir),sectorAt(0,z),{x:0,z})
    look(2,-1)
    assert.ok(![...requested.keys()].some(url=>url.includes('/sun-')))
    look(2)
    const [left,right]=boards
    for(const b of boards){
      const preview=b.userData.sheet.replace('.webp','-preview.webp')
      const bytes=await readFile(new URL('../../public'+preview,import.meta.url))
      assert.equal(bytes.toString('ascii',8,12),'WEBP')
      assert.ok(bytes.length<6500)
      assert.equal(requested.get(preview)?.length,1)
      assert.ok(!requested.has(b.userData.sheet))
    }
    const preview=b=>requested.get(b.userData.sheet.replace('.webp','-preview.webp'))[0]
    preview(left).onload()
    assert.equal(left.material.map.image,preview(left))
    look(9.45);look(9.45)
    assert.ok(!boards.some(b=>requested.has(b.userData.sheet)))
    assert.ok(![...requested.keys()].some(url=>url.includes('room-sun')))
    look(11.5);look(11.5)
    const full=b=>requested.get(b.userData.sheet)[0]
    assert.ok(boards.every(b=>requested.get(b.userData.sheet)?.length===1))
    full(left).onerror()
    assert.equal(left.material.map.image,preview(left))
    full(right).onload();preview(right).onload()
    assert.equal(right.material.map.image,full(right))
    // A direct non-Save Data map jump skips previews unless a full image fails.
    world.dispose();requested.clear()
    navigator.connection.saveData=false
    world=makeCampus(false)
    look(9.45)
    const direct=world.scene.getObjectByName(left.name)
    const url=direct.userData.sheet
    assert.equal(requested.get(url)?.length,1)
    assert.ok(!requested.has(url.replace('.webp','-preview.webp')))
    full(direct).onerror()
    preview(direct).onload()
    assert.equal(direct.material.map.image,preview(direct))
  }finally{
    world?.dispose()
    if(connection)Object.defineProperty(navigator,'connection',connection)
    else delete navigator.connection
    if(original==null)delete globalThis.Image
    else globalThis.Image=original
  }
})
