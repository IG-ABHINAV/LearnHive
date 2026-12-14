import {createElement as h, useEffect, useState} from 'react'
import {prerequisites,planStudy,studyWeek,clockRemaining,courtyard,observePractice,clearPractice,lastPoint} from './studyCompass.mjs'
import './study-compass.css'

const action=(title,onClick,props={})=>h('button',{type:'button',onClick,...props},title)
const panel=(title,...children)=>h('details',{className:'lh-compass'},h('summary',null,title),...children)
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
const range=(value,set,title,min,max)=>h('label',null,title,
  h('input',{type:'number',inputMode:'numeric',value,min,max,step:1,onChange:e=>set(e.target.value)}))

export function Bridge({course,visit,sample}) {
  const required=prerequisites(course)
  const [checks,set]=useState([])
  const labels=required.length?required:['I understand the preview.','I can explain the main idea in my own words.']
  return panel('Prerequisite bridge',
    h('p',null,required.length?'From this course listing. Mark the ones you already know.':
      'No prerequisites listed. Try this self-check instead. It is not an entry requirement.'),
    h('ol',null,labels.map((item,i)=>h('li',{key:i},
      action((checks.includes(i)?'✓ ':'○ ')+item,()=>set(old=>old.includes(i)?old.filter(k=>k!==i):[...old,i]),
        {'aria-pressed':checks.includes(i)})))),
    h('p',{role:'status'},checks.length+' of '+labels.length+' checked. '+
      (checks.length===labels.length?'Ready to explore.':'You can review the preview or continue.')),
    !sample && action('Cross to course',()=>visit('/courses/'+encodeURIComponent(course._id))))
}

export function Planner({lessons}) {
  const [budget,time]=useState('90'), [count,size]=useState('6')
  const [estimate,length]=useState('20'), [extra,review]=useState('5')
  const [week,pick]=useState(1)
  const plan=planStudy({minutes:budget,count,estimate,review:extra,lessons})
  const active=plan ? Math.min(week,plan.weeks) : 1
  const rows=studyWeek(plan,active)
  const update=fn=>value=>{pick(1);fn(value)}
  if (Array.isArray(lessons) && !lessons.length) return null
  return panel('Study route planner',
    h('p',null,lessons?'Your unfinished lessons, in course order. Times are rounded up to whole minutes.':
      'Try a what-if schedule. These are editable estimates, not the course syllabus. Your passport can plan enrolled lessons.'),
    h('div',{className:'lh-week-fields'},
      range(budget,update(time),'Minutes per week',5,1680),
      !lessons && range(count,update(size),'Number of lessons',1,500),
      (!lessons || !plan || plan.estimated>0) && range(estimate,update(length),'Minutes per untimed lesson',1,600),
      range(extra,update(review),'Review per lesson (min)',0,120)),
    !plan ? h('p',{role:'status'},lessons?.length>500?'Plans support up to 500 lessons.':
      'Use whole numbers: 5–1,680 minutes weekly, 1–500 lessons, 1–600 minutes each and 0–120 for review.') :
    h('div',null,
      h('p',{role:'status'},plan.total+' min over '+plan.weeks+' week'+(plan.weeks===1?'':'s')+
        ' · '+plan.estimated+' estimated lesson lengths'),
      h('div',{className:'lh-compass-nav'},
        action('Previous',()=>pick(active-1),{disabled:active===1}),
        h('strong',null,'Week '+active),action('Next',()=>pick(active+1),{disabled:active>=plan.weeks})),
      h('ol',null,rows.map((row,i)=>h('li',{key:i},row.title+(row.continued?' (continued)':'')+
        ' · '+row.minutes+' min'+(row.carries?' · continues next week':''))))))
}

export function Courtyard() {
  const [rows,refresh]=useState(courtyard)
  useEffect(()=>observePractice(()=>refresh(courtyard())),[])
  return panel('Progress courtyard',
    h('p',null,'Practice room results on this page only. No course credit. A reload clears them.'),
    h('ul',{'aria-live':'polite'},rows.map(row=>h('li',{key:row.name},h('strong',null,row.name),' · '+row.state))),
    action('Clear practice results',clearPractice,{disabled:rows.every(row=>row.state==='Not tried')}))
}

export function QuietTimer({name}) {
  const [minutes,choose]=useState(10),[left,tick]=useState(600),[end,run]=useState(0)
  useEffect(()=>{
    if (!end) return
    function sync() {
      const seconds=clockRemaining(end,Date.now())
      tick(seconds)
      if (!seconds || document.hidden) run(0)
    }
    sync()
    const id=setInterval(sync,500)
    document.addEventListener('visibilitychange',sync)
    return ()=>{clearInterval(id);document.removeEventListener('visibilitychange',sync)}
  },[end])
  function reset(n) {run(0);choose(n);tick(n*60)}
  function toggle() {
    if(end){tick(clockRemaining(end,Date.now()));run(0)}
    else {const seconds=left||minutes*60;tick(seconds);run(Date.now()+seconds*1000)}
  }
  return h('section',{className:'lh-compass','aria-label':'Quiet study timer'},
    h('strong',null,'Quiet study · '+name),
    h('div',{className:'lh-compass-nav'},
      h('select',{'aria-label':'Focus duration',value:minutes,disabled:!!end,onChange:e=>reset(Number(e.target.value))},
        [1,5,10,15,25].map(n=>h('option',{value:n,key:n},n+' min'))),
      h('span',{role:'timer'},clock(left)),
      action(end?'Pause':left===0?'Again':left<minutes*60?'Resume':'Start',toggle),
      action('Reset',()=>reset(minutes))),
    h('small',{role:'status'},left===0?'Session complete. Take a break.':
      'Silent. Switching tabs pauses the timer. Leaving this lesson resets it.'))
}

// Only mounted inside a successfully unlocked notebook. Reuse its encrypted
// note store, not a second copy of a learner's history or the media URL.
export function Checkpoint({lines,lesson,save,seek,busy}) {
  const row=lastPoint(lines,lesson)
  return panel('Checkpoint bench',
    h('p',null,'Save the current video position, with your draft as its note. No autoplay.'),
    action('Save checkpoint',save,{disabled:busy}),
    row ? h('div',null,h('p',null,row.body),action('Return to '+clock(row.time),()=>seek(row.time),{disabled:busy})):
      h('p',null,'No saved position in this lesson yet.'))
}
