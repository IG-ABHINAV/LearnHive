import {stools} from './studySeats.mjs'
export const cells = [
  {id:'library', title:'Course Library', detail:'Find your next subject in the stacks.', x:-13,z:0, portal:[-8,0],path:'/catalog',color:'#b36a41'},
  {id:'studio', title:'Teaching Studio', detail:'See where instructors turn ideas into lessons.',x:13,z:0,portal:[8,0],path:'/signup?role=instructor',color:'#c28e57'},
  {id:'classroom',title:'Screening Room',detail:'Find a classroom in the course catalog.',x:0,z:-13,portal:[0,-8],path:'/catalog',color:'#8f5141'},
  {id:'garden', title:'Sun Court', detail:'A quiet courtyard beneath the open lantern.',x:0,z:13,portal:[0,8],color:'#718367'},
]
export const atrium={id:'atrium',title:'Atrium',detail:'Follow the brass inlays to any of the four wings.',x:0,z:0,color:'#b47a57'}
export const sectors=[atrium,...cells]
export const spawn={x:2,z:5,heading:0}
// Portrait aims through the north doorway without sending forward input
// straight into the fountain. On desktop the original wide view is retained.
export const campusEntry=portrait=>portrait?{...spawn,x:3.11,yaw:.25}:{...spawn,yaw:0}
export const obstacles={
  atrium:[[0,0,1.3,1.3],[-5.1,-5.1,1.2,1.2],[5.1,5.1,1.2,1.2]],
  library:[[-17.2,0,.45,1.55],[-16,-3,.5,1.8],[-16,3,.5,1.8],[-13,-3,1.9,.55],[-13,3,1.9,.55]],
  studio:[[15,-2,1.05,.65],[15,2,1.05,.65],[16.7,0,.3,2]],
  classroom:[[-2,-15,1.4,.45],[2,-15,1.4,.45],[-2,-13,1.4,.45],[2,-13,1.4,.45]],
  garden:[[-2.65,13,1,2],[2.65,13,1,2],[0,16.96,1.2,.6]],
}
export function sectorAt(x,z){
  if(Math.abs(x)<8 && Math.abs(z)<8) return atrium
  return cells.find(c=>Math.abs(x-c.x)<5 && Math.abs(z-c.z)<5) || atrium
}
const inside=(x,z,r=0)=>
  (Math.abs(x)<=8-r && Math.abs(z)<=8-r) ||
  cells.some(c=>Math.abs(x-c.x)<=5-r && Math.abs(z-c.z)<=5-r) ||
  cells.some(c=>Math.abs(c.x)>0
    ? Math.abs(x-c.portal[0])<.8 && Math.abs(z)<1.55-r
    : Math.abs(z-c.portal[1])<.8 && Math.abs(x)<1.55-r)
// Keep collision-only volumes separate: furniture generation consumes the
// visible obstacles, and these round plinths already have their own meshes.
const boxes=Object.values(obstacles).flat().slice(1)
export function canStand(x,z,r=.3){
  if(!inside(x,z,r)||x*x+z*z<(1.30+r)**2)return false
  // Leave room for the inset projection screen and the side-wall light boxes.
  if(z < -8.5 && (z < -17.08+r || Math.abs(x) > 4.23-r))return false
  if(z>17.50-r)return false
  for(const [a,b] of plinths)if((x-a)**2+(z-b)**2<(.36+r)**2)return false
  for(const seat of stools)if((x-seat.x)**2+(z-seat.z)**2<(.275+r)**2)return false
  for(const rect of boxes){
    const [a,b,w,d]=rect
    const clearance=rect===obstacles.garden[2]?Math.max(r,.63):r
    if(Math.abs(x-a)<w+clearance&&Math.abs(z-b)<d+clearance)return false
  }
  return true
}
export function movePlayer(p,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12))
  let {x,z}=p
  for(let i=0;i<n;i++){
    if(canStand(x+dx/n,z)) x+=dx/n
    if(canStand(x,z+dz/n)) z+=dz/n
  }
  return {x,z}
}
export function stepInput(x,z,yaw,dt,running){
  const length=Math.max(1,Math.hypot(x,z)), speed=(running?4.65:3.05)*Math.min(.06,Math.max(0,dt))/length
  return [speed*(x*Math.cos(yaw)+z*Math.sin(yaw)),speed*(-x*Math.sin(yaw)+z*Math.cos(yaw))]
}

export const discoveries={
  library:{title:'The Margin Notebook',at:[-12.6,-2.84],note:'Try this on your next lesson: turn one highlighted sentence into a question. Close the page and answer it in your own words.'},
  studio:{title:'The Maker’s Slate',at:[12.9,-1.25],note:'Start a lesson with something students can make in five minutes. Explain the theory after they have something to ask about.'},
  classroom:{title:'The Frame Study',at:[0,-11.55],note:'Pause after a worked example and predict the next step before you press play. Compare your reasoning, not just your final answer.'},
  garden:{title:'The Quiet Bell',at:[0,13.8],note:'Before you leave, pick one idea to revisit tomorrow. A short review after a break is more useful than rereading it immediately.'},
}

const plinths=['studio','classroom','garden'].map(id=>discoveries[id].at)

// Arrivals face the actual objects, rather than a menu at the center of a wing.
export const arrivals={
  library:{x:-10.2,z:.1,yaw:2.60,pitch:.11},
  studio:{x:10.3,z:.1,yaw:-1.17,pitch:-.12},
  classroom:{x:.72,z:-9.52,yaw:.34,pitch:-.12},
  garden:{x:0,z:9.45,yaw:Math.PI,pitch:0},
}
export const gallery=[
  {id:'memory',x:2.65,title:'How We Remember',src:'/explore/art/sun-memory.webp',
   note:'Look away and recall three details in this picture. Look back to check. Try again tomorrow, before you open your notes.'},
  {id:'question',x:-2.65,title:'Follow a Question',src:'/explore/art/sun-question.webp',
   note:'Pick one detail that surprised you. What would you ask about it? Turn your question into a prediction, then look for evidence that might change your mind.'}
]
export const libraryArt=[
  {id:'botany',title:'The Living Page',src:'/explore/art/library-botany.webp',
    note:'Trace one branch from its base to a leaf. Which pattern repeats at a smaller scale? Sketch it from memory, then compare.'},
  {id:'astronomy',title:'Clockwork Skies',src:'/explore/art/library-astronomy.webp',
    note:'Follow the path of one planet around the centre. How would you explain an orbit using just a pencil and string?'}
]
const objectLabels={library:'Read field notebook',classroom:'Inspect projector',studio:'Read the maker’s slate',garden:'Read the quiet bell'}
export function cueAt(p){
  const room=sectorAt(p.x,p.z)
  if(room===atrium){
    const page=p.z>4.50&&p.x<-2.65&&p.x>-6.74?libraryArt[p.x<-4.675?1:0]:null
    if(page)return {kind:'art',id:page.id,label:page.title}
    const gate=cells.find(s=>Math.hypot(p.x-s.portal[0],p.z-s.portal[1])<=3.35)
    return gate?{kind:'door',id:gate.id,label:'Enter '+gate.title}:null
  }
  if(room.id==='library'&&p.z>1.2&&p.x>-14.2&&p.x<-9){
    const page=libraryArt[p.x>-11.675?0:1]
    return {kind:'art',id:page.id,label:page.title}
  }
  if(room.id==='garden'){
    const picture=gallery.find(piece=>Math.hypot(p.x-piece.x,p.z-17.6)<3.1)
    if(picture)return {kind:'art',id:picture.id,label:picture.title}
  }
  if(room.id==='classroom'&&p.z<=-13.93)
    return {kind:'visit',label:'Browse courses',path:room.path}
  const clue=discoveries[room.id]
  if(Math.hypot(p.x-clue.at[0],p.z-clue.at[1])<2.45)
    return {kind:'inspect',id:room.id,label:objectLabels[room.id]}
  if(room.id==='library'||room.id==='studio')
    return {kind:'visit',label:room.id==='library'?'Browse courses':'Teach with LearnHive',path:room.path}
  return null
}

export function lookDelta(yaw,pitch,dx,dy){
  // Rightward and downward swipes look right and down respectively.
  return [yaw-dx*.006,Math.min(1.12,Math.max(-1.05,pitch-dy*.005))]
}
