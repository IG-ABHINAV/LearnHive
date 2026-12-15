import React, { useEffect, useRef, useState } from 'react'
import { topics, readout, assess } from './practiceModels.mjs'
import { recordPractice } from './studyCompass.mjs'
import './practice-room.css'

const screens = ['Preview theater', 'Lab bench', 'Concept thread', 'Practice vending machine', 'Project workshop', 'Graduate gallery']

export function Diagram({ topic, values }) {
  const [n, size] = values
  const m = readout(topic, values)
  const ink = ['#f5cb84', '#8cd6bd', '#f59778', '#d5b7fa', '#e9b483']
  const seq = count => Array.from({ length:count }, (_, i) => i)
  return <figure className="lhp-frame">
    <svg viewBox="0 0 360 128" aria-hidden="true" focusable="false">
      {topic === 0 && seq(6).map(i => {
        const x = (i % n) * (m.width + size), y = Math.floor(i / n) * 120 / m.rows + 4
        const height = 120 / m.rows - 5
        return <g key={i}>
          <rect x={x} y={y} width={m.width} height={height} rx="4" fill={ink[i % 3]} />
          <circle cx={x + m.width / 2} cy={y + height / 2} r={Math.min(12,height * .35)} fill="#382319" />
          <text x={x + m.width / 2} y={y + height / 2 + 3.5} fontSize="10" textAnchor="middle" fill="#fff1d8">{i + 1}</text>
        </g>
      })}
      {topic === 1 && <>
        {seq(n).map(i => <text key={i} x="6" y={8 + (i + .5) * 107 / n} textAnchor="start" fontSize="12" fill={ink[i]}>P{i+1}</text>)}
        {seq(12).map(i => {
          const step = 312 / m.rounds, row = 107 / n
          return <rect key={i} x={34 + Math.floor(i / n) * step} y={3 + i % n * row}
            width={step - 4} height={row - 4} rx="4" fill={ink[i % n]}/>
        })}
        <text x="34" y="124" fontSize="12" fill="#ffecd1">0 s</text>
        <text x="342" y="124" fontSize="12" textAnchor="end" fill="#ffecd1">{m.seconds} s</text>
      </>}
      {topic === 2 && <>
        {seq(n).map(i => <g key={i}>
          <rect x={14 + 42 * i} y="12" width="34" height="51" rx="3" fill={ink[i % 3]}/>
          <path d={`M${21 + 42 * i} 12v51m4-36h16m-16 6h10`} stroke="#33231b" fill="none"/>
        </g>)}
        <rect x="14" y="79" width="330" height="24" rx="3" fill="#61483b"/>
        <rect x="14" y="79" width={m.kb * .165} height="24" rx="3" fill={m.kb > 500 ? ink[2] : ink[1]}/>
        <path d="M96.5 71v39" stroke="#fffbf4" strokeWidth="2" strokeDasharray="3 2" />
        <text x="96.5" y="123" fontSize="12" textAnchor="middle" fill="#fff1df">500 KB</text>
      </>}
    </svg>
    <figcaption>{m.text}</figcaption>
  </figure>
}

function Theater({ topic, go }) {
  const frames = topics[topic].frames
  const [frame, setFrame] = useState(0)
  const [playing, play] = useState(false)
  useEffect(() => {
    if (!playing) return
    const pauseHidden = () => { if (document.hidden) play(false) }
    const timer = setTimeout(() => {
      if (frame === frames.length - 1) play(false)
      else setFrame(frame + 1)
    }, 7000)
    document.addEventListener('visibilitychange', pauseHidden)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', pauseHidden) }
  }, [playing, frame, frames])
  function seek(i){ play(false); setFrame(i) }
  return <>
    <p>21 s · Silent visual lesson with transcript. Choose Play or step through it yourself.</p>
    <Diagram topic={topic} values={frames[frame][0]} />
    <div className="lhp-line">
      <button type="button" onClick={() => {
        if (!playing && frame === frames.length - 1) setFrame(0)
        play(!playing)
      }}>{playing ? 'Pause' : frame === frames.length - 1 ? 'Replay' : 'Play'}</button>
      <button type="button" disabled={!frame} onClick={() => seek(frame-1)}>Previous</button>
      <button type="button" disabled={frame === frames.length-1} onClick={() => seek(frame+1)}>Next</button>
    </div>
    <h4>Transcript</h4>
    {frames.map(([,text],i) => <button key={i} type="button" className="lhp-frame-line"
      aria-current={frame === i ? 'step' : undefined} onClick={() => seek(i)}>
      <b>0:{String(i * 7).padStart(2, '0')}</b> {text}
    </button>)}
    <button type="button" onClick={() => go(1,frames[frame][0])}>Experiment with this frame</button>
  </>
}

function Bench({ topic, initial, tier, workshop, go }) {
  const t = topics[topic]
  const [values, set] = useState(initial)
  const [checked, check] = useState(false)
  const checks = assess(topic,tier,values)
  const passed = checks.length === 3 && checks.every(([,ok]) => ok)
  function change(i,value) {
    const next = [...values]
    next[i] = value
    if (readout(topic, next)) { set(next); check(false) }
  }
  return <>
    {workshop && <p><b>{tier ? 'Stretch' : 'Starter'} · </b>{t.tasks[tier][0]}</p>}
    <Diagram topic={topic} values={values} />
    <p>{t.formula}</p>
    {t.knobs.map(([label,min,max,step,unit],i) => <label key={label}>
      {label} · <strong>{values[i]} {unit}</strong>
      <input type="range" min={min} max={max} step={step} value={values[i]} aria-label={label}
        aria-valuetext={values[i] + ' ' + unit} onChange={e => change(i,Number(e.target.value))}/>
    </label>)}
    {workshop && <section>
      <h4>Acceptance checks</h4>
      <ul>{checks.map(([text,ok]) => <li key={text}><b>{checked ? ok ? 'Pass · ' : 'Revise · ' : '○ '}</b>{text}</li>)}</ul>
      <p role="status">{checked && (passed ? 'All three checks pass. No course credit is recorded.' :
        checks.filter(([,ok])=>ok).length + ' of 3 pass. Adjust the sliders and try again.')}</p>
    </section>}
    <div className="lhp-line">
      {workshop ? <button type="button" onClick={() => {
        check(true)
        recordPractice(t.title,passed)
      }}>Check locally</button> :
        <button type="button" onClick={() => go(3)}>Pick a challenge</button>}
      <button type="button" onClick={() => {set(initial); check(false)}}>Reset values</button>
      {workshop && <button type="button" onClick={() => go(0)}>Revisit lesson</button>}
    </div>
  </>
}

export default function PracticeRoom(){
  const [topic, choose] = useState(0)
  const [tier, setTier] = useState(0)
  const [{page,seed}, setPage] = useState({page:0,seed:null})
  const heading = useRef(null)
  const t = topics[topic]
  useEffect(() => {heading.current?.focus()},[page])
  function go(page, seed = null) { setPage({page,seed}) }
  function workshop(level){
    setTier(level)
    go(4, t.tasks[level][1])
  }
  return <section className="lhp" aria-label="Screening room practice">
    <p className="lhp-kicker">LearnHive originals · sample exercises</p>
    <h2>Projection lab</h2>
    <label>Topic
      <select value={topic} onChange={e => {
        choose(Number(e.target.value)); setTier(0); go(page)
      }}>{topics.map((item,i) => <option key={item.title} value={i}>{item.title}</option>)}</select>
    </label>
    <nav className="lhp-tabs" aria-label="Practice tools">
      {['Theater','Lab','Thread','Challenges','Workshop','Gallery'].map((title,i) =>
        <button type="button" key={title} disabled={i === page} aria-current={i === page ? 'page' : undefined}
          onClick={() => go(i)}>{title}</button>)}
    </nav>
    <h3 ref={heading} tabIndex={-1}>{screens[page]}</h3>
    <p>{t.intro}</p>
    {page === 0 && <Theater key={topic} topic={topic} go={go}/>}
    {(page === 1 || page === 4) && <Bench key={topic+':'+page+':'+tier} topic={topic} tier={tier}
      workshop={page === 4} initial={seed || (page === 4 ? t.tasks[tier][1] : t.frames[0][0])} go={go}/>}
    {page === 2 && <>
      <p>Follow one concept from the first example to a design constraint.</p>
      <button type="button" onClick={() => go(0)}>1 · Learn: {t.frames[0][1]}</button>
      <button type="button" onClick={() => go(1,t.frames[1][0])}>2 · Experiment: {t.formula}</button>
      <button type="button" onClick={() => workshop(1)}>3 · Apply: {t.tasks[1][0]}</button>
    </>}
    {page === 3 && <>
      <p>Choose a topic above, then pick a five-minute exercise. There’s no countdown.</p>
      {t.tasks.map(([brief],i) => <button type="button" key={brief} onClick={() => workshop(i)}>
        {i ? 'Stretch' : 'Starter'} · {brief}
      </button>)}
    </>}
    {page === 5 && <>
      <p>Illustrative project, not a student submission. Change the topic to see another example.</p>
      <h4>{t.project}</h4>
      <Diagram topic={topic} values={t.tasks[1][2]}/>
      <p>{t.takeaway}</p>
      <div className="lhp-line">
        <button type="button" onClick={() => go(1,t.tasks[1][2])}>Inspect settings</button>
        <button type="button" onClick={() => go(0)}>Watch the technique</button>
        <button type="button" onClick={() => workshop(1)}>Rebuild the project</button>
      </div>
    </>}
  </section>
}
