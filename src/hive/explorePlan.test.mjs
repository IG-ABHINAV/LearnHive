import test from 'node:test'
import assert from 'node:assert/strict'
import {cells,spawn,canStand,movePlayer,sectorAt,stepInput} from './explorePlan.mjs'
import {arrivals,gallery,cueAt} from './explorePlan.mjs'
test('door cues and map arrivals are valid; no room banner at spawn',()=>{
  assert.equal(cueAt(spawn),null)
  for(const wing of cells){
    const [x,z]=wing.portal
    assert.deepEqual(cueAt({x:x*.86,z:z*.86}),{kind:'door',id:wing.id,label:'Enter '+wing.title})
    const stop=arrivals[wing.id]
    assert.ok(canStand(stop.x,stop.z))
    assert.equal(sectorAt(stop.x,stop.z).id,wing.id)
  }
  assert.equal(cueAt(arrivals.library).path,'/catalog')
  assert.equal(cueAt(arrivals.studio).path,'/signup?role=instructor')
  assert.equal(cueAt(arrivals.classroom).kind,'inspect')
})
test('four study prompts, screen route and both illustrated boards are reachable',()=>{
  for(const [id,x,z] of [['library',-12.6,-1.8],['studio',12,-1],['classroom',0,-10.6],['garden',0,12.8]]){
    assert.ok(canStand(x,z))
    assert.equal(cueAt({x,z}).kind,'inspect')
    assert.equal(cueAt({x,z}).id,id)
  }
  assert.equal(cueAt({x:0,z:-15.4}).path,'/catalog')
  for(const piece of gallery){
    const p={x:piece.x,z:16}
    assert.ok(canStand(p.x,p.z))
    assert.equal(cueAt(p).id,piece.id)
    assert.equal(cueAt(p).kind,'art')
    assert.ok(!canStand(p.x,17.5))
    const aisle=movePlayer({x:Math.sign(p.x),z:14.25},0,1.26)
    assert.ok(Math.abs(movePlayer(aisle,p.x-aisle.x,0).x-p.x)<1e-5)
  }
})
test('screening wall, screen and aisle clearances protect the lens',()=>{
  assert.equal(canStand(0,-17.12),false)
  assert.equal(canStand(4.4,-10.65),false)
  assert.equal(canStand(0,-16.70),true)
})
test('every wing is reachable on foot through its open doorway',()=>{
  for(const r of cells){
    const [x,z]=r.portal
    const p=movePlayer({x:x*.65,z:z*.65},x*.78,z*.78)
    assert.equal(sectorAt(p.x,p.z).id,r.id)
    assert.equal(sectorAt(movePlayer(p,-x*.86,-z*.86).x,movePlayer(p,-x*.86,-z*.86).z).id,'atrium')
  }
})
test('walls and furnishings still block at large steps',()=>{
  assert.equal(canStand(spawn.x,spawn.z),true)
  assert.equal(canStand(0,0),false)
  assert.ok(movePlayer({x:5,z:4},10,0).x<=7.7)
  assert.ok(movePlayer({x:3,z:0},-8,0).x>=1.6)
})
test('camera-relative movement clamps the interval and normalizes diagonal speed',()=>{
  const facing=stepInput(0,-1,Math.PI/2,.016,false)
  assert.ok(facing[0]<0 && Math.abs(facing[1])<1e-8)
  assert.ok(Math.hypot(...stepInput(1,1,0,100,false))<.184)
})
import {discoveries} from './explorePlan.mjs'
test('field-note plinths stop the body and camera without blocking inspection',()=>{
  for(const id of ['studio','classroom','garden']){
    const [x,z]=discoveries[id].at
    for(const r of [.16,.30]){
      assert.equal(canStand(x,z,r),false)
      assert.equal(canStand(x-.42,z,r),false)
    }
    // Walking in from a clear side must leave the visitor in the note radius.
    const start=[[-1,0],[1,0],[0,-1],[0,1]].find(([dx,dz])=>canStand(x+dx,z+dz))
    assert.ok(start)
    const [dx,dz]=start
    const result=movePlayer({x:x+dx,z:z+dz},-2*dx,-2*dz)
    const distance=Math.hypot(x-result.x,z-result.z)
    assert.ok(distance>=.66&&distance<2.45)
  }
  assert.equal(canStand(0,15.77,.16),false)
  assert.equal(canStand(1.20,1.20),true)
})

import {campusEntry,lookDelta} from './explorePlan.mjs'
test('portrait entry walks straight past the fountain and into projector range',()=>{
  for(const hz of [10,30,60,120])for(const run of [false,true]){
    let p=campusEntry(true)
    const [dx,dz]=stepInput(0,-1,p.yaw,1/hz,run)
    for(let frame=0;frame<10*hz&&p.z>-10.07;frame++){
      const old=p
      p=movePlayer(old,dx,dz)
      assert.ok(p.z<old.z)
    }
    assert.equal(sectorAt(p.x,p.z).id,'classroom')
    assert.ok(Math.hypot(p.x,p.z+11.55)<2.45)
  }
})
test('right/down drag looks right/down; forward movement follows the view',()=>{
  for(const sign of [-1,1]){
    const [y,p]=lookDelta(0,0,sign*65,sign*65)
    assert.ok(-Math.sin(y)*sign>0)
    assert.ok(Math.sin(p)*sign<0)
    assert.ok(stepInput(0,-1,y,1/60,false)[0]*sign>0)
  }
})

test('both facsimiles open their matching study near the Sun Court entrance and in the Library',()=>{
  for(const [x,z,id] of [[-3.65,5,'botany'],[-5.7,5,'astronomy'],[-10.35,2,'botany'],[-13,1.68,'astronomy']]){
    assert.ok(canStand(x,z))
    assert.equal(cueAt({x,z}).kind,'art')
    assert.equal(cueAt({x,z}).id,id)
  }
  assert.equal(cueAt(arrivals.library).path,'/catalog')
})
