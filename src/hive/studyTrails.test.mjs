import test from 'node:test'
import assert from 'node:assert/strict'
import {directory,sampleLessons} from './campusStudy.mjs'
import {outcomeRoutes,comparison,comparisonQuery,wallCards} from './studyTrails.mjs'
import {bookScope,timeLabel,createLine,unlockBook,saveBook} from './localStudyBook.mjs'

const a={_id:'1'.repeat(24),courseName:'Interfaces',category:'cat',status:'Published'}
const b={...a,_id:'2'.repeat(24),courseName:'Databases',description:'Learn SQL.'}
test('outcomes link to real subject and course paths only',()=>{
  const groups=directory([{_id:'cat',name:'CSS & HTML'}],[a,b,{...a,_id:'x',status:'Draft'}])
  const routes=outcomeRoutes(groups)
  assert.equal(routes[0].links[0].path,'/catalog/CSS%20%26%20HTML')
  assert.equal(routes[0].links[1].path,'/courses/'+a._id)
  assert.equal(routes.find(g=>g.name==='Explain data').links[0].path,'/courses/'+b._id)
  assert.equal(routes.some(g=>g.links.some(v=>v.path==='/courses/x')),false)
  assert.equal(outcomeRoutes(sampleLessons).length,0)
  assert.equal(outcomeRoutes([]).length,0)
})
test('a pair is distinct, explicitly published and never sample',()=>{
  assert.equal(comparisonQuery(a,b),a._id+','+b._id)
  for(const bad of [null,a,{...b,_id:'?bad'},{...b,status:'Draft'},{...b,isDemo:true},{...b,status:null}])
    assert.equal(comparisonQuery(a,bad),'')
})
test('missing and mismatched details do not become guessed attributes',()=>{
  const unavailable=comparison({...a,instructions:'Open the app.'},b)
  assert.equal(unavailable.every(row=>row[1]==='Unavailable'),true)
  const details=comparison(a,{...a,syllabus:['Intro','Proof'],durationSeconds:3670,prerequisites:['Algebra']})
  assert.equal(details.map(r=>r[1]).join('|'),'Intro · Proof|Unavailable|1h 1m 10s|Algebra')
  assert.equal(comparison(a,{...a,durationSeconds:0,totalDuration:'NaNs'})[2][1],'Unavailable')
})
test('wall has grounded explanations and resets without persistent progress',()=>{
  for(const group of sampleLessons){
    const cards=wallCards(group.courses[0],group.name)
    assert.ok(cards.length>=3)
    assert.ok(cards.every(c=>c.example && c.claim && c.why && typeof c.answer==='boolean'))
    cards[0].answer=null
    assert.equal(typeof wallCards(group.courses[0],group.name)[0].answer,'boolean')
  }
  assert.equal(wallCards({courseName:'Unrelated'}).length,2)
})
test('notebook guards account, course, lesson, text, sample and time',()=>{
  assert.equal(bookScope(null,a),'')
  assert.equal(bookScope('u',sampleLessons[0].courses[0]),'')
  assert.ok(bookScope('u',a)!==bookScope('v',a) && bookScope('u',a)!==bookScope('u',b))
  assert.equal(createLine('  ',null,null),null)
  assert.equal(createLine('Hi',null,2),null)
  assert.equal(createLine('Hi',{_id:'x'},Infinity),null)
  assert.equal(createLine('Hi',{_id:'demo-example'},5),null)
  assert.equal(timeLabel(createLine('Hi',{_id:'s'},65.95).time),'1:05')
  assert.equal(timeLabel(0),'0:00')
  assert.equal(timeLabel(null),'')
})
test('storage denial is explicit; no in-memory success is faked',async()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:null})
  try {await assert.rejects(unlockBook(bookScope('u',a),'temporary test phrase'))}
  finally {
    if(old)Object.defineProperty(globalThis,'localStorage',old)
    else delete globalThis.localStorage
  }
})
test('native encrypted roundtrip, account binding, wrong passphrase and concurrent changes',async()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const vault=new Map()
  const storage={getItem:k=>vault.get(k)??null,setItem:(k,v)=>vault.set(k,v)}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage})
  try {
    const scope=bookScope('student',a), pass='synthetic test phrase'
    const opened=await unlockBook(scope,pass)
    assert.equal(vault.size,0)
    const written=await saveBook(opened,[createLine('Sample private text',{_id:'one',title:'Graphs'},72)])
    assert.equal(vault.get(scope).includes('Sample private text'),false)
    assert.equal((await unlockBook(scope,pass)).lines[0].time,72)
    await assert.rejects(unlockBook(scope,'another test phrase'))
    vault.set(bookScope('other',a),vault.get(scope))
    await assert.rejects(unlockBook(bookScope('other',a),pass))
    await assert.rejects(saveBook(opened,[]))
    await saveBook(written,[])
    assert.equal((await unlockBook(scope,pass)).lines.length,0)
  } finally {
    if(old)Object.defineProperty(globalThis,'localStorage',old)
    else delete globalThis.localStorage
  }
})
