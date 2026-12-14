import test from 'node:test'
import assert from 'node:assert/strict'
import {prerequisites,planStudy,studyWeek,clockRemaining,remainingLessons,recordPractice,
  courtyard,observePractice,clearPractice,lastPoint} from './studyCompass.mjs'

test('bridge lists stated requirements only',()=>{
  assert.deepEqual(prerequisites({description:'Advanced CSS'}),[])
  assert.deepEqual(prerequisites({description:'Intro\nPre-requisites: HTML and CSS'}),['HTML and CSS'])
  assert.deepEqual(prerequisites({prerequisites:['SQL',null,' SQL ','JS']}),['SQL','JS'])
})
test('unfinished lesson plan respects teaching order and unknown durations',()=>{
  const lessons=remainingLessons([{id:'a',title:'A',complete:true},{id:'b',title:'B'},{id:'c',title:'C'}],
    {courseContent:[{subSection:[{_id:'a',timeDuration:999},{_id:'b',timeDuration:'601'},{_id:'c',timeDuration:'?'}]}]})
  const plan=planStudy({minutes:10,lessons,estimate:12,review:2})
  assert.equal(plan.estimated,1)
  assert.equal(plan.total,27)
  assert.equal(plan.weeks,3)
  assert.deepEqual(studyWeek(plan,2),[{title:'B',minutes:3,continued:true,carries:false},
    {title:'C',minutes:7,continued:false,carries:true}])
  assert.equal(studyWeek(plan,3)[0].minutes,7)
  assert.deepEqual(studyWeek(plan,4),[])
})
test('strict bounds, no overbooking or lost work, including partial weeks',()=>{
  for(const minutes of [5,17,100,1680]){
    const plan=planStudy({minutes,count:'19',estimate:'23',review:0})
    let sum=0
    for(let i=1;i<=plan.weeks;i++){
      const cost=studyWeek(plan,i).reduce((n,row)=>n+row.minutes,0)
      assert.ok(cost>0 && cost<=minutes)
      sum+=cost
    }
    assert.equal(sum,19*23)
  }
  for(const count of [0,-1,501,Infinity,1.5,'3n',null]) {
    assert.equal(planStudy({minutes:90,count,estimate:10,review:1}),null)
  }
})
test('timer uses remaining wall time, not callbacks',()=>{
  assert.equal(clockRemaining(60000,22001),38)
  assert.equal(clockRemaining(60000,60100),0)
})
test('practice is explicit, bounded and clearable, not progress credit',()=>{
  let signals=0
  const stop=observePractice(()=>signals++)
  assert.ok(courtyard().every(row=>row.state==='Not tried'))
  assert.equal(recordPractice('Unknown',true),false)
  assert.equal(recordPractice('Grid layout','true'),false)
  assert.equal(signals,0)
  recordPractice('Queue timing',false)
  assert.equal(courtyard()[1].state,'Try again')
  recordPractice('Queue timing',true)
  assert.equal(courtyard()[1].state,'Last check passed')
  assert.equal(signals,2)
  stop();clearPractice()
  assert.equal(signals,2)
  assert.ok(courtyard().every(row=>row.state==='Not tried'))
})
test('newest valid time in this unlocked lesson only, including zero',()=>{
  const input=[{lesson:'other',time:12},{lesson:'current',time:null},{lesson:'current',time:0},{lesson:'current',time:10}]
  assert.equal(lastPoint(input,{_id:'current'}).time,0)
  assert.equal(lastPoint(input,{_id:'missing'}),undefined)
})
