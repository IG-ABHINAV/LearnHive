import {createElement as h, useState, useRef} from 'react'
import {bookScope, createLine, unlockBook, saveBook, timeLabel} from './localStudyBook.mjs'
import './study-trails.css'
import {Checkpoint} from './StudyStation.mjs'

const action=(label,fn,disabled=false)=>h('button',{type:'button',disabled,onClick:fn},label)

export function Notebook({userId,course,lesson,video}) {
  const scope=bookScope(userId,course)
  if(!scope)return null
  return h(LockedBook,{key:scope+':'+(lesson?._id || ''),scope,lesson,video})
}

function LockedBook(props) {
  const [open,toggle]=useState(false)
  return h('div',{className:'trail-book'},
    h('button',{type:'button','aria-expanded':open,onClick:()=>toggle(!open)},
      open?'Close notebook · discard draft':'Personal notebook'),
    open && h(Book,props))
}

function Book({scope,lesson,video}) {
  const [book,opened]=useState(null), [busy,wait]=useState(false)
  const [message,say]=useState(''),[draft,type]=useState(''),[stamp,setTime]=useState(null)
  const [remove,ask]=useState(-1)
  const password=useRef(null)
  async function unlock(e) {
    e.preventDefault()
    if(busy)return
    const secret=password.current.value
    password.current.value=''
    wait(true);say('Unlocking on this device…')
    try {
      const current=await unlockBook(scope,secret)
      opened(current);say(current.raw?'Notebook unlocked.':'New notebook. Nothing is stored until you save a note.')
    } catch { say('Could not unlock. Check your notebook passphrase, browser storage and secure connection.') }
    finally {wait(false)}
  }
  function lock() {
    opened(null);type('');setTime(null);ask(-1);say('Locked. Unsaved drafts were discarded.')
  }
  async function persist(lines,adding) {
    if(busy)return
    wait(true);say('')
    try {
      const next=await saveBook(book,lines)
      opened(next);ask(-1)
      if(adding){type('');setTime(null)}
      say(adding?'Saved on this device.':'Note deleted.')
    } catch { say('Could not confirm the save. Check storage or reopen if another tab changed the notebook. Copy your draft first.') }
    finally {wait(false)}
  }
  function add(e) {
    e.preventDefault()
    const row=createLine(draft,lesson,stamp)
    if(!row){say('Write a note first.');return}
    if(book.lines.length>=120){say('Notebook full. Delete a note before saving another.');return}
    persist([row,...book.lines],true)
  }
  function checkpoint() {
    const v=video?.current
    if (!v || v.readyState<1 || !Number.isFinite(v.duration) ||
        !Number.isFinite(v.currentTime) || v.currentTime<0 || v.currentTime>v.duration) {
      say('Wait for the lesson video to load.');return
    }
    if(book.lines.length>=120){say('Notebook full. Delete a note first.');return}
    const row=createLine(draft.trim() || 'Resume here',lesson,v.currentTime)
    if (!row){say('Could not create that checkpoint.');return}
    persist([row,...book.lines],true)
  }
  function capture() {
    const v=video?.current
    if(!v || v.readyState<1 || !Number.isFinite(v.currentTime) || v.currentTime<0){say('Wait for the video to load.');return}
    setTime(Math.floor(v.currentTime));say('')
  }
  function seek(t) {
    const v=video?.current
    if(!v || v.readyState<1 || !Number.isFinite(v.duration) || t>v.duration){say('That position is unavailable.');return}
    try {v.currentTime=t;v.focus();say('Moved to '+timeLabel(t)+'.')} catch {say('Could not move to that position.')}
  }
  return h('section',{'aria-label':'Private course notes'},
    h('p',null,'Encrypted in this browser only. No sync or recovery. Use a separate notebook passphrase, never your account password.'),
    !book ? h('form',{onSubmit:unlock,autoComplete:'off'},
      h('label',null,'Create or unlock · at least 10 characters',
        h('input',{ref:password,type:'password',required:true,minLength:10,maxLength:200,
          autoComplete:'new-password',disabled:busy})),
      h('button',{disabled:busy,type:'submit'},'Create or unlock')) :
    h('div',null,
      action('Lock and discard draft',lock,busy),
      lesson && h(Checkpoint,{lines:book.lines,lesson,save:checkpoint,seek,busy}),
      h('form',{onSubmit:add},
        h('label',null,'Note for this course',h('textarea',{value:draft,maxLength:1500,rows:3,required:true,
          disabled:busy,spellCheck:false,onChange:e=>type(e.target.value)})),
        lesson && action('Mark current time',capture,busy),
        stamp!==null && action('Clear '+timeLabel(stamp),()=>setTime(null),busy),
        h('button',{type:'submit',disabled:busy},'Save note locally'))),
    h('p',{role:'status'},message),
    book && h('ol',null,book.lines.map((row,i)=>h('li',{key:i+':'+row.created},
      h('time',{dateTime:new Date(row.created).toISOString()},new Date(row.created).toLocaleString()),
      row.title && h('strong',null,' · '+row.title),
      row.time!==null && (row.lesson===lesson?._id ?
        action('Go to '+timeLabel(row.time),()=>seek(row.time),busy):h('span',null,' · '+timeLabel(row.time))),
      h('p',null,row.body),
      remove!==i ? action('Delete',()=>ask(i),busy) :
        h('div',null,action('Confirm deletion',()=>persist(book.lines.filter((_,j)=>j!==i),false),busy),
          action('Cancel',()=>ask(-1),busy))))))
}
