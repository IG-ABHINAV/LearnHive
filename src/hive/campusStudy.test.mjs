import assert from 'node:assert/strict'
import test from 'node:test'
import {
  directory, enrollment, passport, wordExercise, sampleLessons,
  dialAngle, targetPath, readMark, writeMark, markKey
} from './campusStudy.mjs'

const live = {_id:'a',courseName:'Practical statistics',category:'cat',status:'Published'}
const demo = {_id:'demo-b',courseName:'Preview',isDemo:true}
const draft = {_id:'b',courseName:'Draft',status:'Draft'}

test('join live subjects using both category forms; exclude draft, demo and bad rows',()=>{
  const known=directory([{_id:'cat',name:'C++ & R'},null],[
    null,live,{...live,_id:'c',category:{_id:'cat'}},draft,demo
  ])
  assert.equal(known.length,2)
  assert.equal(known[0].courses.length,2)
  assert.equal(known[1].courses.length,2)
  assert.equal(targetPath(known[0]),'/catalog')
  assert.equal(targetPath(known[1]),'/catalog/C%2B%2B%20%26%20R')
  assert.equal(directory(null,[live])[0].courses[0],live)
  assert.equal(directory([],[])[0].courses.length,0)
})
test('sample tracks stay labelled and do not enter enrollment',()=>{
  assert.equal(sampleLessons.length,8)
  for(const s of sampleLessons) {
    assert.equal(s.sample,true)
    assert.equal(targetPath(s),'/catalog/'+encodeURIComponent(s.name)+'?sample=1')
    assert.equal(enrollment(s.courses).length,0)
    assert.equal(directory([],s.courses)[0].courses.length,0)
    assert.ok(wordExercise(s.courses[0]).answer.length)
  }
})
test('bounded subject dial and course-specific, Unicode-safe exercises',()=>{
  assert.equal(dialAngle(0,1),0)
  assert.equal(dialAngle(0,7),-68)
  assert.equal(dialAngle(6,7),68)
  assert.equal(wordExercise(live).answer,'statistics')
  assert.equal(wordExercise({description:'हम सीखेंगे'}).prompt,'हम ____')
  assert.equal(wordExercise({}),null)
})
const detail = {courseDetails:{...live,studentsEnrolled:[{_id:'u'}],
  courseContent:[{_id:'s',subSection:[{_id:'one',title:'Start'},{_id:'two'},
    {_id:'two'},{_id:'demo-hidden'},{_id:'../invalid'},null]}]},
  completedVideos:['two','two','ghost','demo-hidden','../invalid']}
test('server-confirmed stamps intersect current distinct lessons; continue path is exact',()=>{
  const result=passport(detail,'a','u')
  assert.equal(result.length,2)
  assert.equal(result[0].complete,false)
  assert.equal(result[1].complete,true)
  assert.equal(result[0].path,'/view-course/a/section/s/sub-section/one')
  assert.equal(passport({...detail,completedVideos:[]},'a','u').some(r=>r.complete),false)
  assert.equal(passport({...detail,courseDetails:{...detail.courseDetails,courseContent:[],progressPercentage:100}},'a','u').length,0)
})
test('reject stale identity, wrong course, missing proof, draft and preview',()=>{
  assert.equal(passport(detail,'a','other'),null)
  assert.equal(passport(detail,'other','u'),null)
  assert.equal(passport({...detail,completedVideos:null},'a','u'),null)
  for(const c of [demo,draft]) {
    assert.equal(passport({...detail,courseDetails:{...detail.courseDetails,...c}},c._id,'u'),null)
  }
})
test('bookmark stores only an identifier and fails safely in restricted storage',()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const db=new Map(), mock={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}
  const set=value=>Object.defineProperty(globalThis,'localStorage',{configurable:true,value})
  try {
    set(mock)
    assert.equal(writeMark('u','a'),true)
    assert.equal(db.get(markKey('u')),'a')
    assert.equal(readMark('v'),'')
    assert.equal(writeMark('u','demo-x'),false)
    assert.equal(readMark('u'),'a')
    assert.equal(writeMark('u',''),true)
    assert.equal(readMark('u'),'')
    set(null)
    assert.equal(writeMark('u','a'),false)
    assert.equal(readMark('u'),'')
  } finally {
    if(old) Object.defineProperty(globalThis,'localStorage',old)
    else delete globalThis.localStorage
  }
})
