import { useEffect, useRef, useState } from 'react'
import { QuietTimer } from './StudyStation.mjs'
import './wing-tools.css'

const beats = [
  ['Question', 'What problem will the class solve?'],
  ['Demonstration', 'Explain it with a concrete example.'],
  ['Check', 'What could someone try on their own?'],
]
const example = [
  'Why does a photo take longer to open than a thumbnail?',
  'A 2000 × 1000 image has two million pixels. Halve both dimensions and you get 1000 × 500, or just half a million pixels.',
  'If you halve the width and height again, how many pixels remain? Explain your answer.',
]

function downloadLesson(cards) {
  const content = cards.map((value, i) => (i + 1) + '. ' + beats[i][0] + '\n' + value.trim()).join('\n\n')
  const link = document.createElement('a')
  link.download = 'learnhive-lesson.txt'
  link.href = URL.createObjectURL(new Blob([content + '\n'], { type: 'text/plain;charset=utf-8' }))
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

function Storyboard() {
  const [cards, edit] = useState(['', '', ''])
  const [index, show] = useState(null)
  const filled = cards.filter(value => value.trim()).length
  const title = useRef(null)
  const fields = useRef([])
  const last = useRef(null)
  useEffect(() => {
    if (index != null) title.current?.focus()
    else if (last.current != null) fields.current[last.current]?.focus()
    last.current = index
  }, [index])
  return <>
    <h2>Three-card lesson</h2>
    {index == null ? <>
      <p>Plan a short explanation. Download it before leaving this room to keep your draft.</p>
      {!filled && <button type="button" onClick={() => edit(example)}>Try an example</button>}
      <div className="wing-cards">
        {beats.map(([label, hint], i) => <label key={label}>
          <span>{i + 1} · {label}</span>
          <textarea ref={node => { fields.current[i] = node }} rows={4} maxLength={500} value={cards[i]}
            placeholder={hint} onChange={event => edit(cards.map((value, k) => i === k ? event.target.value : value))}/>
        </label>)}
      </div>
      <small role="status">{filled} of 3 cards ready{filled === 3 ? '.' : '. Fill all three to rehearse.'}</small>
    </> : <article className="wing-paper">
      <h3 ref={title} tabIndex={-1}>Card {index + 1} of 3 · {beats[index][0]}</h3>
      <p>{cards[index]}</p>
    </article>}
    <div className="wing-actions">
      {index == null ? <button type="button" disabled={filled !== 3} onClick={() => show(0)}>Rehearse</button> :
        <>
          <button type="button" disabled={!index} onClick={() => show(index - 1)}>Previous</button>
          <button type="button" onClick={() => show((index + 1) % 3)}>{index === 2 ? 'Start over' : 'Next card'}</button>
          <button type="button" onClick={() => show(null)}>Edit cards</button>
        </>}
      <button type="button" disabled={!filled} onClick={() => downloadLesson(cards)}>Download text</button>
    </div>
  </>
}

const exercises = [
  ['Image sizes', 'How does halving both dimensions change the pixel count?',
    'Multiply width by height. A 1200 × 800 image has 960,000 pixels. At 600 × 400 it has 240,000 pixels: one quarter as many.'],
  ['Queues', 'Who leaves a first-in, first-out queue first?',
    'The earliest arrival leaves first. If Riya joins before Kabir, Riya is served first, even when another person joins the line.'],
  ['Grid spacing', 'How do you find the remaining width for three equal columns?',
    'Subtract the two gaps, then divide by three. With 630 pixels of usable width and two 15-pixel gaps, each column gets 200 pixels.'],
]

function Recall() {
  const [index, choose] = useState(0)
  const [phase, setPhase] = useState('study')
  const [answer, write] = useState('')
  const field = useRef(null)
  const heading = useRef(null)
  const [name, question, note] = exercises[index]
  useEffect(() => {
    if (phase === 'recall') field.current?.focus()
    else if (phase === 'compare' || index !== 0) heading.current?.focus()
  }, [phase, index])
  function next() {
    choose((index + 1) % exercises.length)
    write('')
    setPhase('study')
  }
  return <>
    <h2>Sun Court study break</h2>
    <p>Read the note, then hide it and explain the idea in your own words. Use the timer if you like.</p>
    <QuietTimer name="Sun Court"/>
    <article className="wing-paper">
      <h3 ref={heading} tabIndex={-1}>{index + 1} of 3 · {name}</h3>
      <p>{question}</p>
      {phase !== 'study' && <label>Your explanation
        <textarea ref={field} value={answer} rows={3} maxLength={1000} onChange={event => write(event.target.value)}/>
      </label>}
      {phase !== 'recall' && <p>{phase === 'compare' && <strong>Compare with the note: </strong>}{note}</p>}
    </article>
    <div className="wing-actions">
      {phase === 'study' && <button type="button" onClick={() => setPhase('recall')}>Hide note &amp; recall</button>}
      {phase === 'recall' && <button type="button" onClick={() => setPhase('compare')}>{answer.trim() ? 'Compare' : 'Show note'}</button>}
      {phase === 'compare' && <button type="button" onClick={() => { write(''); setPhase('recall') }}>Try again</button>}
      <button type="button" onClick={next}>Next idea</button>
    </div>
    <small>Self-check only. Your explanation clears on the next idea or when you close this panel.</small>
  </>
}

export default function WingTools({ room }) {
  return <section className="wing-tools">{room === 'studio' ? <Storyboard/> : <Recall/>}</section>
}
