import {createContext,useContext,useEffect,useRef,useState} from 'react'
import {useSelector} from 'react-redux'
import {courseEndpoints,profileEndpoints} from '../services/apis'
import {ACCOUNT_TYPE} from '../utils/constants'
import {directory,enrollment,textOf} from './campusStudy.mjs'
import {useRemote} from './CampusJournal.mjs'
import {seats} from './studySeats.mjs'
import {lessonShelf,sourceFor} from './projectorSources.mjs'
import {FieldBook,books} from './FieldBook.jsx'
import WingTools from './WingTools.jsx'
import './study-tools.css'

export const wingActions={
  classroom:{id:'projector',label:'Use projector'},
  library:{id:'shelf',label:'Read a book'},
  studio:{id:'workshop',label:'Plan lesson'},
  garden:{id:'retreat',label:'Quiet study'},
}

function Seating({room,seat,sit}){
  const cinema=room==='classroom'
  return <section className="lh-places">
    <h2>{seat?'Change seat':'Where would you like to sit?'}</h2>
    {cinema&&<p className="lh-screen-edge">Screen</p>}
    <div className={cinema?'lh-banks':'lh-stools'}>
      {seats.filter(s=>s.room===room).map(s=>
        <button key={s.id} type="button" aria-pressed={s.id===seat?.id} onClick={()=>sit(s)}>{s.id}</button>)}
    </div>
    <p>{cinema?'Row A is closest to the screen. ':''}Stand up to return to your walking spot.</p>
  </section>
}

const Screen=createContext(null)
function Projection({source,title}){
  const [failed,fail]=useState(false)
  const project=useContext(Screen)
  const [onScreen,toggle]=useState(false)
  return <section className={'lh-projection'+(onScreen?' lh-theater':'')}>
    <h3>{title}</h3>
    {project&&<button type="button" className="lh-project" onClick={()=>{
      project(!onScreen);toggle(!onScreen)
    }}>{onScreen?'Player settings':'Project on screen'}</button>}
    {source.type==='video'?
      <video controls playsInline preload="metadata" src={source.url} aria-label={title} onError={()=>fail(true)}/>:
      <iframe title={source.type+' · '+title} src={source.url} referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-presentation" allow="fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen/>}
    {failed&&<p role="alert">This video could not play. Check the link, file format or sharing permissions.</p>}
    {source.type!=='video'&&<small>Playback depends on the owner allowing embeds on {source.type}.</small>}
  </section>
}

function CustomScreen(){
  const [source,change]=useState(null)
  const [invalid,error]=useState(false)
  return source?<><button type="button" onClick={()=>change(null)}>Change video</button>
    <Projection source={source} title="Your screening"/></>:
    <form className="lh-custom" onSubmit={e=>{
      e.preventDefault()
      const next=sourceFor(e.currentTarget.elements.address.value)
      error(!next);change(next)
    }}>
      <label>Video URL<input name="address" type="url" inputMode="url" autoComplete="off" required
        placeholder="https://…" maxLength={4096} onChange={()=>error(false)}/></label>
      <p>Use an HTTPS YouTube or Vimeo link, or a direct MP4, WebM, M4V, MOV or OGV file. Your browser connects to the video host only when you load it.</p>
      {invalid&&<p role="alert">Unsupported URL. Paste a video link, not a channel, playlist or webpage.</p>}
      <button type="submit">Load video</button>
    </form>
}

function Directory({reading,visit}){
  const list=useRemote(courseEndpoints.GET_ALL_COURSE_API)
  const [id,pick]=useState('')
  const courses=directory([],list.data)[0].courses
  const course=courses.find(c=>c._id===id)
  if(list.waiting)return <p role="status">Opening the course directory…</p>
  if(!list.data)return <p role="status">The live directory is unavailable. <button onClick={list.retry}>Retry</button></p>
  if(!courses.length)return <p>No published courses yet.</p>
  return <>
    <label>Published course<select value={course?._id||''} onChange={e=>pick(e.target.value)}>
      <option value="">Choose a course</option>
      {courses.map(c=><option key={c._id} value={c._id}>{c.courseName}</option>)}
    </select></label>
    {course&&<>
      <button type="button" onClick={()=>visit('/courses/'+encodeURIComponent(id))}>Open course details</button>
      {reading?<FieldBook key={id} title={course.courseName} text={textOf(course.description)||'No description yet.'} kind="Course preview"/>:
        <><p>{textOf(course.description)}</p><small>Open My lessons to play a course you’re enrolled in.</small></>}
    </>}
  </>
}

function MyLessons({user,token,visit,reading}){
  const student=!!token&&!!user?._id&&user.accountType===ACCOUNT_TYPE.STUDENT
  const list=useRemote(student?profileEndpoints.GET_USER_ENROLLED_COURSES_API:'',token)
  const courses=enrollment(list.data)
  const [id,select]=useState(''),[lesson,choose]=useState('')
  const course=courses.find(c=>c._id===id)
  const full=useRemote(course?courseEndpoints.GET_FULL_COURSE_DETAILS_AUTHENTICATED:'',token,course?._id||'')
  const lessons=course&&lessonShelf(full.data,id,user._id)
  const current=lessons?.find(row=>row.id===lesson)||lessons?.find(row=>!row.complete)||lessons?.[0]
  if(!student)return token?<p>Lesson playback is available to student accounts.</p>:
    <button type="button" onClick={()=>visit('/login')}>Sign in for enrolled lessons</button>
  if(list.waiting)return <p role="status">Checking your enrollments…</p>
  if(!list.data)return <p role="status">Could not check enrollment. <button onClick={list.retry}>Retry</button></p>
  if(!courses.length)return <p>No published enrollments. <button onClick={()=>visit('/catalog')}>Browse courses</button></p>
  return <>
    <label>My courses<select value={course?._id||''} onChange={e=>{select(e.target.value);choose('')}}>
      <option value="">Choose a course</option>
      {courses.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}
    </select></label>
    {course&&(full.waiting?<p role="status">Opening lessons…</p>:
      !lessons?<p role="status">Lesson access could not be verified. <button onClick={full.retry}>Retry</button></p>:
      !current?<p>No lessons in this course yet.</p>:<>
        <label>Lesson<select aria-label="Lesson" value={current.id} onChange={e=>choose(e.target.value)}>
          {lessons.map(row=><option key={row.id} value={row.id}>{row.title}</option>)}
        </select></label>
        {reading?(current.notes?<FieldBook key={id+':'+current.id} title={current.title} text={current.notes} kind="Lesson notes"/>:
          <p>This lesson has no written notes.</p>):current.source?
          <Projection key={id+':'+current.id} source={current.source} title={current.title}/>:
          <p>This lesson has no compatible projector video.</p>}
        <button onClick={()=>visit(current.path)}>Open lesson &amp; progress</button>
      </>)}
  </>
}

function Collection({reading,openPractice,visit}){
  const user=useSelector(s=>s.profile.user),token=useSelector(s=>s.auth.token)
  const options=[reading?'Books':'Video URL','My lessons','All courses']
  const [tab,select]=useState(0)
  const [book,pick]=useState(0)
  return <section className="lh-collection">
    <h2>{reading?'Course library':'Screening room'}</h2>
    <nav aria-label="Source">
      {options.map((label,i)=><button key={label} aria-pressed={tab===i} onClick={()=>select(i)}>{label}</button>)}
      {!reading&&<button onClick={openPractice}>Sample lessons</button>}
    </nav>
    {tab===0&&(reading?<><label>Choose a book<select value={book} onChange={e=>pick(Number(e.target.value))}>
      {books.map((b,i)=><option key={b.title} value={i}>{b.title}</option>)}
    </select></label><FieldBook key={book} {...books[book]}/></>:<CustomScreen/>)}
    {tab===1&&<MyLessons key={user?._id||'guest'} user={user} token={token} reading={reading} visit={visit}/>}
    {tab===2&&<Directory reading={reading} visit={visit}/>}
  </section>
}

export function StudyTools({room,entry,seat,sit,visit,openPractice,project}){
  const root=useRef(null)
  useEffect(()=>{root.current.closest('dialog').scrollTop=0},[entry])
  return <div ref={root} className="lh-tools">
    <form method="dialog" className="lh-tools-bar">
      <span>{seat?'Seated · '+seat.id:'LearnHive'}</span>
      <button className="explore-pill">{seat?'Back to seat':'Back to campus'}</button>
    </form>
    {entry==='seats'?<Seating room={room} seat={seat} sit={sit}/>:
      entry==='shelf'||entry==='projector'?<Screen.Provider value={project}><Collection reading={entry==='shelf'} visit={visit} openPractice={openPractice}/></Screen.Provider>:
      <WingTools room={room} visit={visit}/>}
  </div>
}
