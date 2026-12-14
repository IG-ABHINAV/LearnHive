import {createElement as h, useEffect, useState} from 'react'
import {axiosInstance} from '../services/apiconnector'
import {courseEndpoints} from '../services/apis'
import {outcomeRoutes, comparison, comparisonQuery, wallCards} from './studyTrails.mjs'
import './study-trails.css'

const btn=(text,click,props={})=>h('button',{type:'button',onClick:click,...props},text)
const hint=message=>h('p',{role:'status'},message)
const marker=(idx)=>h('span',{className:'trail-step','aria-hidden':true},String(idx+1).padStart(2,'0'))

export function TrailFold({name,children}) {
  const [open,toggle]=useState(false)
  return h('div',{className:'trail-fold'},
    btn(name,()=>toggle(!open),{'aria-expanded':open}),open && children)
}

export function OutcomeMap({subjects,visit}) {
  const [name,choose]=useState('')
  const goals=outcomeRoutes(subjects)
  const goal=goals.find(g=>g.name===name) || goals[0]
  return h('section',{className:'trail-map','aria-label':'Map by outcome'},
    h('p',null,'Follow a goal to a course or subject. Suggestions match public listing terms, not guaranteed outcomes.'),
    !goal ? hint('No published courses are listed yet.') :
    h('div',null,
      h('div',{className:'cj-actions'},goals.map(item=>
        btn(item.name,()=>choose(item.name),{key:item.name,'aria-pressed':goal===item}))),
      hint(goal.name+' · '+goal.links.length+' routes'),
      h('ol',{className:'trail-path'},goal.links.map((link,i)=>h('li',{key:link.type+link.path},
        marker(i),btn(link.type+' · '+link.label,()=>visit(link.path)))))))
}

export function Shelves({active,courses,visit}) {
  const others=courses.filter(c=>c._id!==active._id)
  const [id,choose]=useState('')
  const [result,set]=useState(null)
  const [attempt,retry]=useState(0)
  const other=others.find(c=>c._id===id)
  const pair=comparisonQuery(active,other)
  useEffect(()=>{
    if(!pair){set(null);return}
    const ac=new AbortController()
    const finish=data=>{if(!ac.signal.aborted)set({pair,attempt,data})}
    axiosInstance.get(courseEndpoints.GET_ALL_COURSE_API,{
      params:{shelves:pair},signal:ac.signal,timeout:8000
    }).then(({data})=>{
      finish(data?.shelves===true && data.success===true && Array.isArray(data.data)?data.data:null)
    },()=>finish(null))
    return ()=>ac.abort()
  },[pair,attempt])
  const waiting=pair && (result?.pair!==pair || result?.attempt!==attempt)
  const extra=pair && !waiting ? result?.data : null
  return h('section',{'aria-label':'Compare two shelves'},
    h('p',null,'First shelf · '+active.courseName),
    !others.length ? hint('Two different published courses are needed.') :
    h('label',null,'Second shelf',
      h('select',{value:other?._id || '',onChange:e=>choose(e.target.value)},
        h('option',{value:''},'Choose another course'),
        others.map(c=>h('option',{key:c._id,value:c._id},c.courseName)))),
    waiting ? hint('Reading the two course outlines…') :
    other && h('div',null,
      !!pair && !extra && h('div',null,hint('Extra details unavailable. Showing published listings only.'),
        btn('Retry comparison',()=>retry(n=>n+1))),
      h('div',{className:'trail-shelves'},[active,other].map(c=>
        h('article',{key:c._id},h('h4',null,c.courseName),
          h('dl',null,comparison(c,extra?.find(row=>row?._id===c._id)).flatMap(([label,value])=>[
            h('dt',{key:label},label),h('dd',{key:label+'-value'},value)
          ])),btn('View '+c.courseName,()=>visit('/courses/'+encodeURIComponent(c._id))))))))
}

export function MisconceptionWall({course,topic}) {
  const [i,turn]=useState(0),[choice,answer]=useState(null)
  const cards=wallCards(course,topic)
  const card=cards[i%cards.length]
  return h('section',{className:'trail-wall','aria-label':'Misconception wall'},
    h('p',null,(course.isDemo?'Sample · ':'')+'Practice only. These examples do not enroll you, save answers or earn stamps.'),
    h('div',{key:i,'aria-live':'polite'},
      h('h4',null,'Tile '+(i%cards.length+1)+' of '+cards.length),
      h('p',null,card.example),h('strong',null,card.claim)),
    h('div',{className:'cj-actions'},[true,false].map(v=>btn(v?'Supported':'Not supported',()=>answer(v),
      {key:String(v),'aria-pressed':choice===v}))),
    choice!==null && hint((choice===card.answer?'Correct. ':'Not quite. ')+card.why),
    btn(i===cards.length-1?'Start again':'Next example',()=>{answer(null);turn((i+1)%cards.length)}))
}
