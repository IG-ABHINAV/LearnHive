import assert from 'node:assert/strict'
import test from 'node:test'
import {topics,readout,assess} from './practiceModels.mjs'

test('Theater captions and the actual model agree',() => {
  assert.deepEqual(topics[0].frames.map(([v]) => readout(0,v).width),[174,112,104])
  assert.deepEqual(topics[1].frames.map(([v]) => readout(1,v).seconds),[48,16,12])
  assert.deepEqual(topics[2].frames.map(([v]) => readout(2,v).kb),[600,300,450])
})
test('Every task starts incomplete and has a valid solution; the gallery uses its stretch solution',() => {
  assert.equal(topics.length,3)
  topics.forEach((t,i)=>{
    assert.equal(t.tasks.length,2)
    t.tasks.forEach(([,seed,solution],j)=>{
      assert.ok(assess(i,j,seed).some(([,ok])=>!ok))
      const checks=assess(i,j,solution)
      assert.equal(checks.length,3)
      assert.ok(checks.every(([,ok])=>ok))
    })
  })
})
test('Models respect boundaries, steps and a strict input shape',() => {
  for(const bad of [null, {}, [], [2], [1,12,3], [0,12], [6,31], [3,15], [NaN,12], ['2',12]]){
    assert.equal(readout(0,bad),null)
    assert.deepEqual(assess(0,0,bad),[])
  }
  assert.deepEqual(assess(2,9,[6,75]),[])
  assert.equal(readout(2,[4,125]).kb,500)
  assert.equal(readout(1,[5,4]).rounds,3)
  assert.equal(readout(2,[3,72]),null)
})
test('Every integer control combination yields finite output and a three-criterion rubric',() => {
  topics.forEach((t,i)=>{
    const [[,x,xx,dx],[,y,yy,dy]]=t.knobs
    for(let a=x;a<=xx;a+=dx) for(let b=y;b<=yy;b+=dy){
      assert.doesNotMatch(readout(i,[a,b]).text,/NaN|Infinity|undefined/)
      for(let j=0;j<2;j++) assert.equal(assess(i,j,[a,b]).length,3)
    }
  })
})
