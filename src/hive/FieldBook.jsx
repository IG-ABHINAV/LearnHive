import {useEffect,useId,useRef,useState} from 'react'
import {topics} from './practiceModels.mjs'
import {Diagram} from './PracticeRoom.jsx'

export const books=[
  {title:'The Living Page',illustration:'botany',pages:[
    ['The first fork','Find the main vein on a leaf. Follow it until it forks, then pick just one of the smaller paths. How many forks can you trace before you lose the line?'],
    ['A second journey','Water reaches a leaf through vessels in its veins. A branching network brings those vessels close to many small patches of the leaf without needing a separate stem for every patch.'],
    ['Draw from memory','Close the book. Sketch a leaf in three strokes: the outline, a central vein and one branching path. Reopen the book. Which tiny bend did your memory straighten out?'],
  ]},
  {title:'Clockwork Skies',illustration:'astronomy',pages:[
    ['A sideways fall','Imagine rolling a ball across a table. Faster rolls carry it farther before it lands. Now imagine that the ground curves away beneath it.'],
    ['Always missing','In an orbit, gravity bends the path of an object that already has sideways speed. Instead of landing, the object keeps falling around the planet. No invisible string is required.'],
    ['Make a prediction','Draw a dot for a moon and one arrow for its motion. Now remove gravity. The moon would continue in a straight line tangent to its old orbit. Does your arrow point that way?'],
  ]},
  ...topics.map((t,topic)=>({title:t.title,topic,pages:t.frames.map((frame,i)=>[
    [t.project,'Change one variable','What would you choose?'][i],
    [i===0?t.intro:'',frame[1],i===2?t.takeaway:''].filter(Boolean).join(' '),
  ])}))
]

function Glove({side}){
  const id=useId()
  return <svg className={'lh-grip lh-'+side} aria-hidden="true" viewBox="0 0 152 182">
    <defs>
      <linearGradient id={id} x1="0" x2="1" y1="1" y2="0">
        <stop stopColor="#7c3825"/><stop offset=".55" stopColor="#be6842"/><stop offset="1" stopColor="#eda975"/>
      </linearGradient>
    </defs>
    <g fill={'url(#'+id+')'} stroke="#612e20" strokeWidth="2" strokeLinejoin="round">
      <path d="M6 163L34 126Q33 113 38 87L48 34Q51 19 64 24L73 48L70 113Q69 124 58 140L36 180Z"/>
      <path d="M50 34Q57 20 69 22L76 25L72 42L63 41L58 60Q47 64 44 54Z"/>
      <path d="M40 59Q45 43 59 44L73 47L71 63L56 63L51 80Q37 81 36 73Z"/>
      <path d="M36 80Q42 67 56 67L69 70L67 85H53L48 102Q35 102 33 95Z"/>
      <path d="M36 101Q40 91 48 90L62 91L60 104L51 108L47 121Q34 121 33 113Z"/>
      <path d="M46 123Q47 91 65 72L78 54L99 24Q105 14 114 19Q123 25 117 36L101 66Q94 93 83 112Q72 129 57 136" />
      <path d="M103 23Q108 17 114 22Q119 26 114 34L108 42Q101 40 97 34Z" fill="#e9b08c" stroke="#a96347"/>
      <path d="M85 58Q94 59 98 64M78 68Q85 69 89 74M46 124Q60 126 67 120" fill="none" stroke="#995138"/>
      <path d="M28 129L68 147L51 181H0V162Z" fill="#eac589"/>
      <path d="M21 136L64 157L50 182H0V160Z" fill="#214c47" stroke="#182e2b"/>
      <path d="M19 143L59 162" stroke="#bb9058" fill="none"/>
    </g>
  </svg>
}

function leaves(text){
  const pieces=[]
  let rest=text
  while(rest.length>390){
    const split=rest.lastIndexOf(' ',390)
    const n=split>220?split:390
    pieces.push(rest.slice(0,n));rest=rest.slice(n).trimStart()
  }
  pieces.push(rest)
  return pieces.map((piece,i)=>['Part '+(i+1),piece])
}

export function FieldBook({title,pages,illustration,topic,text,kind='LearnHive editions'}){
  const [page,set]=useState(0)
  const book=useRef(null)
  const contents=pages||leaves(text)
  const [heading,body]=contents[page]
  function turn(n){set(Math.max(0,Math.min(contents.length-1,n)))}
  useEffect(()=>{
    const el=book.current
    function arrow(e){
      if(/SELECT|INPUT|TEXTAREA/.test(e.target.tagName)||e.altKey||e.metaKey||e.ctrlKey)return
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();turn(page+(e.key==='ArrowRight'?1:-1))
      }
    }
    const modal=el.closest('dialog')
    modal.addEventListener('keydown',arrow)
    return ()=>modal.removeEventListener('keydown',arrow)
  },[page,contents.length])
  return <section className="lh-volume" aria-label={title} ref={book}>
    <div className="lh-spread">
      <div className="lh-verso">
        <small>{kind}</small><h3>{title}</h3>
        {illustration?<img alt="" src={'/explore/art/library-'+illustration+'.webp'} onError={e=>{e.currentTarget.hidden=true}}/>:
          topic!==undefined?<Diagram topic={topic} values={topics[topic].frames[page][0]}/>:<div aria-hidden="true">✦</div>}
      </div>
      <article className="lh-recto" key={page} aria-live="polite">
        <h4>{heading}</h4><p>{body}</p><small>{page+1} / {contents.length}</small>
      </article>
      <Glove side="left"/><Glove side="right"/>
    </div>
    {contents.length>1&&<nav aria-label="Turn pages">
      <button disabled={!page} onClick={()=>turn(page-1)}>Previous page</button>
      <button disabled={page===contents.length-1} onClick={()=>turn(page+1)}>Next page</button>
    </nav>}
  </section>
}
