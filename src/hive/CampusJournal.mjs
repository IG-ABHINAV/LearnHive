import { createElement as h, useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { axiosInstance } from '../services/apiconnector'
import { courseEndpoints, profileEndpoints } from '../services/apis'
import { ACCOUNT_TYPE } from '../utils/constants'
import {
  directory, enrollment, passport, readMark, writeMark, targetPath,
  wordExercise, sampleLessons, textOf, dialAngle
} from './campusStudy.mjs'
import './campus-journal.css'
import {Bridge, Planner, Courtyard, QuietTimer} from './StudyStation.mjs'
import {remainingLessons} from './studyCompass.mjs'
import { TrailFold, OutcomeMap, Shelves, MisconceptionWall } from './StudyTrailsUI.mjs'
import { Notebook } from './StudyNotebook.mjs'

const pages = {dial:'Sun Court sundial', desk:'Reading desk', passport:'Campus passport'}
const button = (label, onClick, props={}) => h('button', {type:'button', onClick, ...props},label)
const status = text => h('p', {role:'status'}, text)

// Scope every request to its inputs. Late responses cannot reveal a previous
// student's stamp list or replace a newer selection.
export function useRemote(url,token='',courseId='') {
  const [attempt,retry] = useState(0)
  const [result,set] = useState(null)
  useEffect(() => {
    if (!url) { set(null); return }
    const ac = new AbortController()
    const options = {signal:ac.signal,timeout:8000}
    if (token) options.headers = {Authorization:'Bearer '+token}
    const finish = data => {
      if (!ac.signal.aborted) set({url,token,courseId,attempt,data})
    }
    const request = courseId
      ? axiosInstance.post(url,{courseId},options)
      : axiosInstance.get(url,options)
    request.then(({data}) => {
      const valid = courseId ? !!data?.data?.courseDetails : Array.isArray(data?.data)
      finish(data?.success===true && valid ? data.data : null)
    },()=>finish(null))
    return () => ac.abort()
  },[url,token,courseId,attempt])
  const current = result?.url===url && result?.token===token &&
    result?.courseId===courseId && result?.attempt===attempt
  return {data:current ? result.data : null, waiting:!!url && !current, retry:()=>retry(n=>n+1)}
}

function Dial({subjects,index,select}) {
  const last = subjects.length-1, current = subjects[index]
  return h('div',{className:'cj-dial'},
    h('svg',{viewBox:'0 0 220 110','aria-hidden':true,focusable:false},
      h('path',{d:'M10 104a100 100 0 0 1 200 0Z',fill:'#bf874a',stroke:'#ffda97',strokeWidth:2}),
      h('path',{d:'M26 104a84 84 0 0 1 168 0Z',fill:'#3c3026',stroke:'#fde4b6'}),
      Array.from({length:17},(_,i) => h('path',{key:i,d:'M110 8v'+(i%4?6:11),
        transform:'rotate('+((i-8)*10)+' 110 104)',stroke:'#442b1c',strokeWidth:2})),
      h('g',{className:'cj-hand',style:{transform:'rotate('+dialAngle(index,subjects.length)+'deg)'}},
        h('path',{d:'M109 104L107 25L129 100Z',fill:'#181512'}),
        h('path',{d:'M110 104L110 19L100 104Z',fill:'#ffcd79'}),
        h('circle',{cx:110,cy:20,r:5,fill:'#fff4ba'})),
      h('circle',{cx:110,cy:104,r:5,fill:'#ffda97'})),
    h('label',null,'Turn the shadow to a subject',
      h('input',{type:'range',min:0,max:last,step:1,value:index,disabled:last===0,
        'aria-valuetext':current.name,onChange:e=>select(Number(e.target.value))})),
    h('select',{'aria-label':'Choose a subject',value:index,onChange:e=>select(Number(e.target.value))},
      subjects.map((s,i)=>h('option',{value:i,key:s.id},s.name))))
}

function Exercise({course}) {
  const [answer,set] = useState(''), [checked,check] = useState(false)
  const quiz = wordExercise(course)
  if (!quiz) return null
  const correct = answer.trim().normalize().toLowerCase()===quiz.answer.normalize().toLowerCase()
  return h('form',{className:'cj-quiz',onSubmit:e=>{e.preventDefault();check(true)}},
    h('label',null,'Memory check · Fill in the missing word',
      h('span',null,quiz.prompt),
      h('input',{type:'text',value:answer,required:true,autoComplete:'off',maxLength:150,
        onChange:e=>{set(e.target.value);check(false)}})),
    h('button',{type:'submit'},'Check word'),
    checked && status(correct?'That’s it! Practice only, no lesson stamp.':'Look again for “'+quiz.answer+'”. Try another round.'))
}

function Passport({user, token, visit, show}) {
  const allowed = user?._id && token && user.accountType===ACCOUNT_TYPE.STUDENT
  const list = useRemote(allowed ? profileEndpoints.GET_USER_ENROLLED_COURSES_API : '',token)
  const [id,choose] = useState('')
  const courses = enrollment(list.data)
  const course = courses.find(c=>c._id===id)
  const full = useRemote(course ? courseEndpoints.GET_FULL_COURSE_DETAILS_AUTHENTICATED : '',token,course?._id || '')
  const rows = course && passport(full.data,course._id,user._id)
  const earned = rows?.filter(row=>row.complete)
  const next = rows?.find(row=>!row.complete)
  return h('section',null,
    h('p',null,'Your route: choose a subject in Sun Court, try it at the desk, then continue an enrolled lesson.'),
    h('div',{className:'cj-actions'},button('1 · Discover',()=>show('dial')),button('2 · Practise',()=>show('desk'))),
    h(Courtyard),
    h('h3',null,'3 · Lesson stamps'),
    h('p',null,'Only completed lessons confirmed by LearnHive count. Visiting a room earns no stamp.'),
    !allowed ? (token ? status('Lesson stamps are available to student accounts.') :
      button('Sign in for lesson stamps',()=>visit('/login'))) :
    list.waiting ? status('Checking enrollment…') :
    !list.data ? h('div',null,status('Could not verify enrollment.'),button('Retry enrollment',list.retry)) :
    !courses.length ? h('div',null,status('No published enrollments found.'),button('Browse courses',()=>visit('/catalog'))) :
    h('div',null,
      h('label',null,'Enrolled course',
        h('select',{value:course?._id || '',onChange:e=>choose(e.target.value)},
          h('option',{value:''},'Choose a course'),
          courses.map(c=>h('option',{value:c._id,key:c._id},c.name)))),
      course && (full.waiting ? status('Checking completed lessons…') :
        !rows ? h('div',null,status('Progress unavailable. No stamps inferred.'),button('Retry progress',full.retry)) :
        !rows.length ? status('This course has no lessons yet.') :
        h('div',null,
          status(earned.length+' of '+rows.length+' lessons completed'),
          h(Planner,{key:course._id,lessons:remainingLessons(rows,full.data.courseDetails)}),
          next && button('Continue · '+next.title,()=>visit(next.path)),
          h('ul',{className:'cj-stamps'},earned.map(row=>h('li',{key:row.id},
            button('✓ '+row.title,()=>visit(row.path),{'aria-label':'Completed: '+row.title+'. Review lesson'}))))))))
}

export default function CampusJournal(props) {
  const user=useSelector(s=>s.profile.user), token=useSelector(s=>s.auth.token)
  return h(Journal,{...props,user,token,key:token && user?._id || 'guest'})
}

function Journal({start,visit,focusWing,user,token}) {
  const [page,setPage]=useState(start)
  const heading=useRef(null)
  const [discover,enable]=useState(start!=='passport')
  const categories=useRemote(discover?courseEndpoints.COURSE_CATEGORIES_API:'')
  const courses=useRemote(discover?courseEndpoints.GET_ALL_COURSE_API:'')
  const [subject,setSubject]=useState('*'), [basket,choose]=useState('')
  const [mark,setMark]=useState(()=>readMark(user?._id))
  const [feedback,note]=useState('')
  const [samples,toggle]=useState(false)
  const sample=samples || (!courses.waiting && !courses.data)
  const subjects=sample?sampleLessons:directory(categories.data,courses.data)
  const index=Math.max(0,subjects.findIndex(s=>s.id===subject))
  const topic=subjects[index]
  const all=sample?[]:subjects[0].courses
  const saved=all.find(c=>c._id===mark)
  const active=topic.courses.find(c=>c._id===basket) || topic.courses.find(c=>c._id===mark) || topic.courses[0]
  useEffect(()=>{heading.current?.focus()},[page])
  function show(next) {
    if (next!=='passport') enable(true)
    setPage(next); focusWing(next); note('')
  }
  function pick(i) { setSubject(subjects[i].id); choose(''); note('') }
  function save(id) {
    const ok=writeMark(user?._id,id)
    if (ok) setMark(id)
    note(!ok?'Storage is unavailable. Your bookmark did not change.':
      id?'Bookmarked on this device.':'Bookmark removed.')
  }
  function toggleMode(on) {
    toggle(on);setSubject('*');choose('');note('')
  }
  return h('section',{className:'cj'},
    h('h2',{ref:heading,tabIndex:-1},pages[page]),
    h('nav',{'aria-label':'Campus tools'},Object.keys(pages).map((key,i)=>
      button(['Sundial','Desk','Passport'][i],()=>show(key),{key,'aria-pressed':key===page}))),
    page==='passport' ? h(Passport,{user,token,visit,show}) :
    h('div',null,
      !samples && courses.waiting && h('div',null,status('Opening the live library…'),button('Use samples now',()=>toggleMode(true))),
      !courses.waiting && (!courses.data || (!categories.waiting && !categories.data)) &&
        h('div',null,status(!courses.data?'Live courses are unavailable.':'Subject names could not load.'),
          button('Retry directory',()=>{toggleMode(false);courses.retry();categories.retry()})),
      !!courses.data && button(samples?'Return to live courses':'Try sample lessons',()=>toggleMode(!samples)),
      (sample || courses.data) && h('div',null,
        sample && status('Sample practice only · no enrollment, bookmarks or stamps.'),
        page==='dial' ? h('div',null,
          !sample && h(TrailFold,{name:'Map by outcome'},h(OutcomeMap,{subjects,visit})),
          h(Dial,{subjects,index,select:pick}),
          !sample && status(topic.courses.length+' published courses · '+topic.name),
          h('div',{className:'cj-actions'},
            !!topic.courses.length && button('Take to reading desk',()=>show('desk')),
            button(sample?'Open sample track':'Open course library',()=>visit(targetPath(topic))))) :
        h('div',null,
          h('h3',null,topic.name),
          saved && button('Return to bookmark · '+saved.courseName,()=>{setSubject('*');choose(mark);note('')}),
          !sample && mark && !saved && button('Remove unavailable bookmark',()=>save('')),
          !!topic.courses.length && h('label',null,'Choose a preview',
            h('select',{value:active._id,onChange:e=>{choose(e.target.value);note('')}},
              topic.courses.map(c=>h('option',{key:c._id,value:c._id},c.courseName)))),
          active ? h('article',null,
            h('h3',null,active.courseName),
            h('details',{key:active._id,open:true},h('summary',null,'Read, then fold this page to practise'),
              h('p',null,textOf(active.description) || 'No description yet. Preview the course title below.')),
            h('div',{className:'cj-actions'},
              button(sample?'Open sample track':'View course',()=>visit(sample?targetPath(topic):'/courses/'+encodeURIComponent(active._id))),
              !sample && button(mark===active._id?'Remove bookmark':'Bookmark course',()=>save(mark===active._id?'':active._id),
                {'aria-pressed':mark===active._id})),
            feedback && status(feedback),
            h(Bridge,{key:'bridge:'+active._id,course:active,visit,sample}),
            h(Planner,{key:'route:'+active._id}),
            h(QuietTimer,{key:'quiet:'+active._id,name:active.courseName}),
            !sample && h(TrailFold,{name:'Compare two shelves',key:'compare:'+active._id},
              h(Shelves,{active,courses:all,visit})),
            h(TrailFold,{name:'Misconception wall',key:'wall:'+active._id+':'+topic.id},
              h(MisconceptionWall,{course:active,topic:topic.name})),
            !sample && (token && user?._id ? h(Notebook,{userId:user._id,course:active}) :
              button('Sign in for a personal notebook',()=>visit('/login'))),
            h(Exercise,{key:active._id,course:active})) :
            h('div',null,status('No courses listed here yet.'),button('Choose another subject',()=>show('dial')))))))
}
