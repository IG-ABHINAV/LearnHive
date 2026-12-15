import {lazy,Suspense,useCallback,useEffect,useRef,useState} from 'react'
import {Link,useLocation,useNavigate} from 'react-router-dom'
import {cells,sectors,obstacles,discoveries,campusEntry,sectorAt,movePlayer,stepInput,lookDelta,arrivals,cueAt,gallery,libraryArt} from './explorePlan.mjs'
import {browserGraphics,dataSaver,readGraphicsPreference} from './graphicsPolicy.mjs'
import {aimedStudy} from './printStudies.mjs'
import './hive-explore.css'
import CampusJournal from './CampusJournal.mjs'
import PracticeRoom from './PracticeRoom.jsx'
import {nearestSeat} from './studySeats.mjs'
import {StudyTools,wingActions} from './StudyTools.jsx'

function Illustration({art}){
  if(!art.count)return <img className="explore-art" src={art.src} alt={art.title}/>
  const n=art.count,x=art.tile%n,y=Math.floor(art.tile/n)
  // Only mount when the reader opens the note. Reuse the exact sheet and
  // size loaded by the world, including its Save-Data edition.
  return <div role="img" aria-label={art.title} className="explore-art" style={{
    height:'min(52dvh, 34rem)',aspectRatio:n===2?'1 / 2':'5 / 7',
    backgroundImage:`url(${art.src})`,backgroundSize:`${100*n}% ${100*n}%`,
    backgroundPosition:`${100*x/(n-1)}% ${100*y/(n-1)}%`,backgroundRepeat:'no-repeat'
  }}/>
}

const treeChoices={off:'Original planter',olive:'Mediterranean Olive',gold:'Golden Trumpet',shade:'Monterey Cypress'}
function treeChoice(search){
  const value=new URLSearchParams(search).get('sun-tree')
  // No parameter uses the campus tree. Explicit opt-out and malformed links
  // show the original planter without triggering an extra network request.
  if(value===null)return 'shade'
  return Object.hasOwn(treeChoices,value)?value:'off'
}
const Stage=lazy(()=>import('./ExploreStage'))
const SoftwareStage=lazy(()=>import('./ExploreSoftware.jsx'))
const asset='https://sketchfab.com/3d-models/male-adventurer-3f5f7d12c07445fe9b8c4958935970e2'
// Back from the catalog or instructor signup returns to this history entry,
// never changing the default landing page or a fresh Explore session.
let lastVisit=null
const keys={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]}
const entrance=()=>campusEntry(matchMedia('(orientation: portrait)').matches)
function campusMap(p,large,visited){
  return <>
    <defs><pattern id={large?'walk-grid':'walk-mini'} width="2" height="2" patternUnits="userSpaceOnUse"><path d="M 2 0 H0 V2" fill="none" stroke="#ffd8a1" strokeWidth=".04" opacity=".6"/></pattern></defs>
    {sectors.map(s=>{const a=s.id==='atrium'?8:5
      return <g key={s.id}>
        <rect x={s.x-a} y={s.z-a} width={2*a} height={2*a} rx=".38" fill={s.color} stroke="#f5c889" strokeWidth=".16"/>
        <rect x={s.x-a} y={s.z-a} width={2*a} height={2*a} rx=".38" fill={`url(#walk-${large?'grid':'mini'})`}/>
        {obstacles[s.id].map(([x,z,w,d],i)=><rect key={i} x={x-w} y={z-d} width={2*w} height={2*d} rx=".2" fill="#382a23" opacity=".61"/>)}
        {large&&<text textAnchor="middle" x={s.x} y={s.z-3.5} fill="#fff1d4" fontSize=".91" fontWeight="700" stroke="#34231c" strokeWidth=".075" paintOrder="stroke">{s.title}</text>}
        {!large&&visited.has(s.id)&&<circle cx={s.x} cy={s.z} r=".48" fill="#ffda9a"/>}
      </g>
    })}
    {cells.map(s=><path key={s.id} d={s.x?`M${s.portal[0]} -1.4v2.8`:`M-1.4 ${s.portal[1]}h2.8`} stroke="#ffe0a4" strokeWidth=".42"/>)}
    <g transform={`translate(${p.x} ${p.z}) rotate(${-p.yaw*57.2958})`}>
      <circle r=".75" fill="#f4d092" opacity=".35"/>
      <path d="M0 -.65 .47 .5 0 .23 -.47 .5Z" fill="#fff6d5" stroke="#35271d" strokeWidth=".1"/>
    </g>
  </>
}

export default function Explore({reducedMotion=false}){
  const location=useLocation()
  const tree=treeChoice(location.search)
  const [treeStatus,reportTree]=useState('waiting')
  const [arrival]=useState(()=>lastVisit?.key===location.key?lastVisit:{p:entrance(),pitch:.02,seen:['atrium']})
  const game=useRef(null)
  if(!game.current)game.current={player:arrival.p,yaw:arrival.p.yaw,pitch:arrival.pitch,filmTime:0,third:false,moving:false,running:false,draw:null,
    sunTree:tree,reportSunTree:reportTree,wake:()=>{},joy:[0,0],drag:false,focus:null,saveData:dataSaver()}
  const g=game.current
  useEffect(()=>{g.reducedMotion=reducedMotion;g.wake()},[g,reducedMotion])
  const navigate=useNavigate()
  useEffect(()=>{g.sunTree=tree;g.wake()},[g,tree])
  function switchTree(e){
    const search=new URLSearchParams(location.search)
    // Entering the court wakes the renderer immediately. Pass it the new
    // selection before the route effect so it never fetches the old tree first.
    g.sunTree=e.target.value
    search.set('sun-tree',g.sunTree)
    navigate({pathname:location.pathname,search:'?'+search,hash:location.hash},{replace:true})
    enter('garden')
  }
  const [quality]=useState(()=>{
    try{if(readGraphicsPreference(localStorage)==='lite')return 'lite'}catch{}
    return browserGraphics()
  })
  const [mode,setMode]=useState('loading'),[third,setThird]=useState(false),[map,setMap]=useState(false),[modelError,setModelError]=useState(false)
  const seenRef=useRef(new Set(arrival.seen))
  const [state,setState]=useState(()=>({p:{...g.player,yaw:g.yaw},id:sectorAt(g.player.x,g.player.z).id,seen:new Set(arrival.seen)}))
  const [stick,setStick]=useState([0,0])
  const [found,setFound]=useState(()=>{
    try{return JSON.parse(localStorage.getItem('hive-field-notes-v1')||'[]').filter(k=>discoveries[k])}
    catch{return []}
  })
  const [entry,setEntry]=useState(null)
  const [seat,setSeat]=useState(null)
  const tools=['seats','projector','shelf','workshop','retreat'].includes(entry)
  const artwork=typeof entry==='object'?entry:gallery.find(item=>item.id===entry)||libraryArt.find(item=>item.id===entry)
  const [angle,setAngle]=useState(0)
  function changeAngle(i){g.focus=i;setAngle(i);g.wake()}
  const isLens=(entry==='classroom'||entry==='library'||(entry==='projector'&&g.focus===6))&&mode!=='map'
  useEffect(()=>{
    if(entry){
      releaseInputs();g.wake()
      const note=document.querySelector('.explore-note')
      if(note&&!note.open)note.showModal()
    }
  },[entry,g])
  function peekDesk(){
    setMap(false);changeAngle(0);setEntry('library')
  }
  function inspect(id){
    setFound(list=>{
      if(list.includes(id))return list
      const next=[...list,id]
      try{localStorage.setItem('hive-field-notes-v1',JSON.stringify(next))}catch{}
      return next
    })
    if(id==='library'&&mode!=='map')changeAngle(0)
    if(id==='classroom'&&mode!=='map')changeAngle(3)
    setMap(false)
    setEntry(id)
  }
  const controls=useRef({keys:new Set(),joy:null,look:null})
  const view=useRef()
  const safeReport=useCallback((ok,n)=>{
    if(n==='software'){setMode(ok?'software':'map');return}
    if(n==='model-error'){g.third=false;g.supportsThird=false;setThird(false);setModelError(true);g.wake();return}
    setMode(ok?'real':'software-loading')
  },[g])
  const changeView=()=>{
    g.third=!g.third;setThird(g.third);g.wake()
  }
  const reset=()=>{
    stand()
    g.player=entrance();g.yaw=g.player.yaw;g.pitch=.02
    setState(v=>({...v,id:'atrium',p:{...g.player,yaw:g.yaw}}));g.wake()
  }
  function releaseInputs(){
    const k=controls.current;k.keys.clear();k.joy=null;k.look=null
    g.joy=[0,0];g.drag=false;setStick([0,0])
  }
  function enter(id){
    stand()
    releaseInputs()
    const stop=arrivals[id]
    g.player={x:stop.x,z:stop.z,heading:stop.yaw+Math.PI}
    g.yaw=stop.yaw;g.pitch=stop.pitch
    seenRef.current.add(id)
    setState({id,p:{...g.player,yaw:g.yaw},seen:new Set(seenRef.current)})
    setMap(false);g.wake();view.current?.focus()
  }
  function visit(path){
    const walk=g.beforeSeat||g
    lastVisit={key:location.key,p:{...walk.player,yaw:walk.yaw},pitch:walk.pitch,seen:[...seenRef.current]}
    navigate(path,{state:{fromExplore:true}})
  }
  function stand(){
    if(!g.seat)return
    releaseInputs()
    Object.assign(g,g.beforeSeat,{seat:null,beforeSeat:null})
    setSeat(null);setThird(g.third)
    g.wake();view.current?.focus()
  }
  function sit(at){
    if(!at||sectorAt(g.player.x,g.player.z).id!==at.room)return
    releaseInputs()
    if(!g.seat)g.beforeSeat={player:g.player,yaw:g.yaw,pitch:g.pitch,third:g.third}
    g.seat=at;g.focus=null;g.third=false
    g.player={x:at.x,z:at.z,heading:at.yaw+Math.PI}
    g.yaw=at.yaw;g.pitch=at.pitch
    setSeat(at);setThird(false);setMap(false)
    view.current?.querySelector('.explore-note[open]')?.close()
    g.wake();view.current?.focus()
  }
  function openTools(which){
    releaseInputs();setMap(false);g.focus=null;g.wake()
    setEntry(which)
  }
  const journal=['dial','desk','passport'].includes(entry)
  function focusWing(page){
    const here=sectorAt(g.player.x,g.player.z).id
    if(page==='dial'&&here!=='garden')enter('garden')
    if(page==='desk'&&here!=='library')enter('library')
    g.focus=page==='desk'&&mode!=='map'?1:null
    g.wake()
  }
  function openJournal(page){
    releaseInputs()
    setMap(false)
    focusWing(page)
    setEntry(page)
  }
  function activate(cue){
    if(cue.kind==='dial')openJournal('dial')
    if(cue.kind==='door')enter(cue.id)
    if(cue.kind==='art')setEntry(cue.id)
    if(cue.kind==='inspect')inspect(cue.id)
    if(cue.kind==='visit')visit(cue.path)
  }
  useEffect(()=>{
    document.title='Explore the Hive · LearnHive'
    view.current?.focus()
    let frame=null,last=null,paint=0,done=false,idle=null
    const k=controls.current
    const seen=seenRef.current
    const wake=()=>{if(frame==null&&!done&&!document.hidden)frame=requestAnimationFrame(tick)}
    g.wake=wake
    function tick(now){
      frame=null
      const dt=last==null?.017:Math.min(.1,(now-last)/1000)
      last=now
      let [x,z]=g.joy
      for(const key of k.keys){const d=keys[key];if(d){x+=d[0];z+=d[1]}}
      if(g.seat)x=z=0
      const spin=Number(k.keys.has('KeyL'))-Number(k.keys.has('KeyJ'))
      if(spin)g.yaw-=spin*dt*1.65
      const old=g.player
      const rush=k.keys.has('ShiftLeft')||k.keys.has('ShiftRight')
      const [dx,dz]=stepInput(x,z,g.yaw,dt,rush)
      const next=movePlayer(old,dx,dz)
      g.moving=Math.hypot(next.x-old.x,next.z-old.z)>.0002;g.running=rush
      const face=g.moving?Math.atan2(next.x-old.x,next.z-old.z):old.heading
      const turn=Math.atan2(Math.sin(face-old.heading),Math.cos(face-old.heading))
      g.player={...next,heading:old.heading+turn*Math.min(1,dt*18)}
      const here=sectorAt(next.x,next.z),changed=!seen.has(here.id)
      if(changed)seen.add(here.id)
      if(changed||now-paint>44||!(x||z||spin||g.drag)){
        paint=now
        setState(v=>{
          if(v.id===here.id&&v.p.x===next.x&&v.p.z===next.z&&v.p.yaw===g.yaw)return v
          return {id:here.id,p:{...g.player,yaw:g.yaw},seen:new Set(seen)}
        })
      }
      g.interacting=!!(x||z||spin||g.drag)
      const rolling=!g.reducedMotion&&(g.focus===3||g.focus===4||(g.focus==null&&here.id==='classroom'))
      if(rolling)g.filmTime+=dt
      g.draw?.(g,dt)
      clearTimeout(idle)
      if(g.moving||spin)wake()
      else if(g.interacting)last=null
      else if(g.draw&&!g.software&&!g.reducedMotion&&(rolling||(g.third&&g.focus==null))){
        // Data saver reduces texture cost and cadence, not the projector animation.
        idle=setTimeout(wake,quality==='lite'?95:50)
      }
      else last=null
    }
    function keydown(e){
      if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return
      if(e.repeat&&k.keys.has(e.code))return
      if((e.target instanceof HTMLElement)&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return
      if(keys[e.code]||['KeyJ','KeyL','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();k.keys.add(e.code);wake()}
      else if(e.code==='KeyV'&&!e.repeat&&!g.seat&&g.supportsThird){g.third=!g.third;setThird(g.third);wake()}
      else if(e.code==='KeyE'&&!e.repeat){view.current?.querySelector('.explore-room button, .lh-study-action')?.click()}
      else if(e.code==='Escape'){
        if(view.current?.querySelector('.explore-minimap'))setMap(false)
        else stand()
        view.current?.focus()
      }
    }
    const up=e=>{k.keys.delete(e.code);wake()}
    const clear=()=>{
      k.keys.clear(); k.look=null;k.joy=null;g.joy=[0,0];g.drag=false;setStick([0,0]);last=null
      if(document.hidden){cancelAnimationFrame(frame);frame=null}
      else wake()
    }
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',up)
    window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear)
    wake()
    return ()=>{done=true;clearTimeout(idle);cancelAnimationFrame(frame);window.removeEventListener('keydown',keydown)
      window.removeEventListener('keyup',up); window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',clear)}
  },[g,navigate,quality])
  function dragStart(e){
    if(e.button!==0||controls.current.look!=null)return
    controls.current.look={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};
    e.currentTarget.setPointerCapture(e.pointerId);g.drag=true;g.wake()
  }
  function drag(e){
    const k=controls.current.look
    if(k?.id!==e.pointerId)return
    if(Math.hypot(e.clientX-k.startX,e.clientY-k.startY)>6)k.moved=true
    const [yaw,pitch]=lookDelta(g.yaw,g.pitch,e.clientX-k.x,e.clientY-k.y)
    g.yaw=yaw;g.pitch=pitch
    k.x=e.clientX;k.y=e.clientY;g.wake()
  }
  function dragEnd(e){
    const k=controls.current.look
    if(k?.id!==e.pointerId)return
    controls.current.look=null;g.drag=false;g.wake()
    if(e.type!=='pointerup'||k.moved||Math.hypot(e.clientX-k.startX,e.clientY-k.startY)>6||
       map||entry||!['real','software'].includes(mode))return
    const r=e.currentTarget.getBoundingClientRect()
    const hit=g.pickStudy?.(sectorAt(g.player.x,g.player.z).id,
      2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height)
    if(typeof hit==='object')sit(hit)
    else if(hit)openTools(wingActions[hit]?.id||hit)
  }
  function joystick(e){
    const r=e.currentTarget.getBoundingClientRect(),max=r.width*.35
    const x=(e.clientX-r.left-r.width/2)/max,z=(e.clientY-r.top-r.height/2)/max
    const scale=Math.max(1,Math.hypot(x,z))
    g.joy=[x/scale,z/scale].map(a=>Math.abs(a)<.09?0:a)
    setStick(g.joy);g.wake()
  }
  function release(e){
    if(controls.current.joy!==e.pointerId)return
    controls.current.joy=null;g.joy=[0,0];setStick(g.joy);g.wake()
  }
  const room=sectors.find(s=>s.id===state.id)
  const activity=wingActions[room.id]
  const near=!seat&&activity&&nearestSeat(room.id,state.p)
  const fallback=cueAt(state.p)
  const study=(mode==='real'||mode==='software')&&aimedStudy(g.studies?.[room.id],state.p)
  const cue=study&&fallback?.kind!=='door'?{kind:'art',id:study,label:study.title}:fallback ??
    (room.id==='garden'?{kind:'dial',label:'Turn the sundial'}:null)
  return <main className="explore-world" data-mode={mode} data-focus={isLens?'reading':'walk'} tabIndex={-1} ref={view} aria-label="Explore the Terracotta Hive">
    <div className="explore-view" onPointerDown={dragStart} onPointerMove={drag} onPointerUp={dragEnd} onPointerCancel={dragEnd} onLostPointerCapture={dragEnd}>
      {!['real','software'].includes(mode)&&<div className="explore-atlas">
        <svg viewBox="-19 -19 38 38" role="img" aria-label="Interactive floor plan">{campusMap(state.p,true,state.seen)}</svg>
        <p role="status">{mode!=='map'?'Preparing the 3D campus…':'Map mode · 3D isn’t available here. You can still walk between rooms.'}</p>
      </div>}
      {['real','loading'].includes(mode)&&<Suspense fallback={null}><Stage game={g} quality={quality} report={safeReport}/></Suspense>}
      {['software','software-loading'].includes(mode)&&<Suspense fallback={null}><SoftwareStage game={g} report={safeReport}/></Suspense>}
    </div>
    <header className="explore-top">
      <Link to="/" className="explore-pill">Exit Explore</Link>
      <div className="explore-brand"><span>LEARNHIVE</span><strong>Explore</strong>{mode==='software'&&<small>Lightweight 3D</small>}</div>
      <button className="explore-pill" onClick={()=>setMap(v=>!v)} aria-expanded={map}>Map</button>
    </header>
    {map&&<aside className="explore-minimap" aria-label="Campus map">
      <svg viewBox="-19 -19 38 38" aria-label="Current position" role="img">{campusMap(state.p,false,state.seen)}</svg>
      <p>{cells.filter(s=>state.seen.has(s.id)).length} of {cells.length} wings visited</p>
      <p>{found.length} of 4 field notes found</p>
      <div className="explore-destinations">{cells.map(s=><button className="explore-dest" key={s.id} onClick={()=>enter(s.id)}>{s.title}</button>)}</div>
      <div className="explore-tree">
        <label>Sun Court · tree
          <select value={mode==='real'&&!g.saveData?tree:'off'} onChange={switchTree} disabled={mode!=='real'||g.saveData}>
            {Object.entries(treeChoices).map(([key,label])=><option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <p role="status">{g.saveData?'Original planter · data saver':mode!=='real'?'Original planter · lightweight view':treeStatus==='failed'?'Tree unavailable · original planter':treeStatus==='loading'?'Loading tree…':treeStatus==='waiting'?'Visit Sun Court to load':'Showing '+treeChoices[tree]}</p>
        <a href="/explore/sun-court/credits.txt" target="_blank" rel="noreferrer">Tree credits</a>
      </div>
      <button className="explore-notelink" onClick={()=>{setMap(false);setEntry('practice')}}>Projection lab · sample lessons</button>
      <button className="explore-notelink" onClick={()=>openJournal('dial')}>Sun Court sundial</button>
      <button className="explore-notelink" onClick={()=>openJournal('desk')}>Course previews at the desk</button>
      <button className="explore-notelink" onClick={()=>openJournal('passport')}>Campus passport</button>
      {mode!=='map'&&<button className="explore-notelink" onClick={peekDesk}>View reading desk</button>}
      {mode!=='map'&&<button className="explore-notelink" onClick={()=>{setMap(false);changeAngle(3);setEntry('classroom')}}>View film projector</button>}
      {found.map(id=><button key={id} className="explore-notelink" onClick={()=>inspect(id)}>{discoveries[id].title}</button>)}
    </aside>}
    {['real','software'].includes(mode)&&!third&&<div className="explore-target" aria-hidden="true"/>}
    <div className="explore-room" role="group" aria-label={room.title} aria-live="polite">
      {!map&&!entry&&near&&!cue?<button className="explore-visit" onClick={()=>sit(near)}>
        <kbd className="explore-desktop-key" aria-hidden="true">E</kbd> Sit · {near.id}
      </button>:cue&&!seat&&!map&&!entry&&<button className={'explore-visit'+(cue.kind==='inspect'?' explore-discovery':'')} onClick={()=>activate(cue)}>
        <kbd className="explore-desktop-key" aria-hidden="true">E</kbd> <b className="explore-tap-cue" aria-hidden="true">Tap</b> {cue.label}
      </button>}
    </div>
    {activity&&!map&&!entry&&<nav className="lh-wing-actions" aria-label="Room activities">
      <button className="explore-pill lh-study-action" onClick={()=>openTools(activity.id)}>{activity.label}</button>
      <button className="explore-pill" onClick={()=>openTools('seats')}>{seat?'Seat · '+seat.id:'Choose seat'}</button>
      {seat&&<button className="explore-pill" onClick={stand}>Stand up</button>}
    </nav>}
    <div className="explore-controls">
      {!seat&&<div className="explore-joystick" aria-label="Touch joystick"
        onPointerDown={e=>{if(controls.current.joy!=null)return;controls.current.joy=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);joystick(e)}}
        onPointerMove={e=>{if(controls.current.joy===e.pointerId)joystick(e)}} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
        <span style={{transform:`translate(${stick[0]*24}px,${stick[1]*24}px)`}}/>
      </div>}
      <p className="explore-keyboard">{seat?<><kbd>Esc</kbd> Stand up</>:<><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move</>} <span>·</span> Drag to look</p>
      <div className="explore-actions">
        {!seat&&['real','software'].includes(mode)&&!modelError&&<button className="explore-pill" onClick={changeView}>{third?'First person':'Third person'}</button>}
        <button className="explore-pill" onClick={()=>document.querySelector('.explore-help:not(.explore-note)').showModal()}>Controls</button>
      </div>
    </div>
    <dialog className={'explore-help explore-note'+(tools?' lh-study-dialog':isLens?' explore-book':journal?' cj-dialog':entry==='practice'?' lhp-dialog':'')} aria-label={tools?(entry==='seats'?'Choose seat':activity?.label):entry==='practice'?'Projection lab':journal?'Campus journal':artwork?.title||discoveries[entry]?.title} onClose={()=>{g.focus=null;g.wake();setEntry(null);setAngle(0);view.current?.focus()}}
      onKeyDown={e=>{if(e.code==='KeyE'&&!e.repeat&&entry==='classroom'&&angle===5){e.preventDefault();visit('/catalog')}}}>
      {tools&&<StudyTools room={room.id} entry={entry} visit={visit} seat={seat} sit={sit}
        project={mode==='map'?null:on=>changeAngle(on?6:null)}
        openPractice={()=>setEntry('practice')}/>}
      {journal&&<>
        <form method="dialog"><button className="explore-pill">Back to campus</button></form>
        <CampusJournal start={entry} visit={visit} focusWing={focusWing}/>
      </>}
      {entry==='practice'&&<>
        <form className="lhp-close" method="dialog"><button className="explore-pill">Back to campus</button></form>
        <PracticeRoom/>
      </>}
      {!tools&&!journal&&entry!=='practice'&&(artwork?<><h2>{artwork.title}</h2><Illustration art={artwork}/><p>{artwork.note}</p></>:
       entry&&<><span>FIELD NOTE · {found.length} / 4</span><h2>{discoveries[entry].title}</h2><p>{discoveries[entry].note}</p></>)}
      {entry==='garden'&&<button className="explore-pill" onClick={()=>openJournal('dial')}>Turn the sundial</button>}
      {entry==='library'&&<button className="explore-pill" onClick={()=>openJournal('desk')}>Course previews</button>}
      {entry==='library'&&<button className="explore-pill" onClick={()=>{if(room.id!=='library')enter('library');openTools('shelf')}}>Read a book</button>}
      {entry==='classroom'&&<button className="explore-pill" onClick={()=>{if(room.id!=='classroom')enter('classroom');openTools('projector')}}>Use projector</button>}
      {entry==='library'&&mode!=='map'&&<div className="explore-lenses" aria-label="Book views">
        {['Cover','Pages','Spine'].map((label,i)=><button className="explore-pill" aria-pressed={angle===i} onClick={()=>changeAngle(i)} key={label}>{label}</button>)}
      </div>}
      {entry==='classroom'&&mode!=='map'&&<div className="explore-lenses" aria-label="Screening room views">
        {['Projector','Lens','Screen'].map((label,i)=><button className="explore-pill" aria-pressed={angle===3+i} onClick={()=>changeAngle(3+i)} key={label}>{label}</button>)}
      </div>}
      {entry==='classroom'&&angle===5&&<button className="explore-visit explore-catalog" onClick={()=>visit('/catalog')}><kbd className="explore-desktop-key" aria-hidden="true">E</kbd> Browse courses</button>}
      {entry==='classroom'&&<button className="explore-pill" onClick={()=>{g.focus=null;g.wake();setEntry('practice')}}>Projection lab</button>}
      {!tools&&!journal&&entry!=='practice'&&<form method="dialog"><button className="explore-pill">Keep exploring</button></form>}
    </dialog>
    <dialog className="explore-help" onClose={()=>view.current?.focus()}>
      <span>FIELD GUIDE</span><h2>Walk the Hive</h2>
      <p>Use <strong>WASD</strong> or the arrow keys to walk, <strong>Shift</strong> to run, and drag or press <strong>J/L</strong> to turn. On touchscreens, move with the joystick and drag the scene to look.</p>
      <p>Use <strong>Map</strong> to jump to a wing. Walk up to a door, object or screen and <strong>tap the action button</strong> near the top. With a keyboard, press <strong>E</strong>. Use the camera button or <strong>V</strong> to switch views.</p>
      <p>Tap a chair or use <strong>Choose seat</strong>. Your view drops to sitting height. Drag to look around. Press <strong>Esc</strong> or <strong>Stand up</strong> to return to your walking spot. Tap the shelves, projector, studio monitor or bell to use them.</p>
      <p>Campus guide: <a href="/explore/character-license.txt" target="_blank" rel="noreferrer">Microsoft Rocketbox · adapted by Rohit Biradar, MIT</a>. Backup: <a href={asset} target="_blank" rel="noreferrer">Male Adventurer by manoeldarochadeoliveira</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Optimized for LearnHive. Library bookcase: <a href="https://sketchfab.com/3d-models/antique-wooden-bookcase-game-model-75aa9519195647d99cf1e2d4863dbe87" target="_blank" rel="noreferrer">Lorenzo Drago</a>, CC BY 4.0; textures resized. Poly Haven: <a href="https://polyhaven.com/a/potted_plant_04" target="_blank" rel="noreferrer">Potted Plant 04, James Ray Cock</a> and <a href="https://polyhaven.com/a/planter_pot_clay" target="_blank" rel="noreferrer">Planter Pot Clay, Amal Kumar</a> (CC0).</p>
      <button className="explore-pill" onClick={()=>{reset();document.querySelector('.explore-help:not(.explore-note)').close()}}>Return to spawn</button>{' '}
      <form method="dialog" style={{display:'inline'}}><button autoFocus className="explore-pill">Resume</button></form>
    </dialog>
  </main>
}
