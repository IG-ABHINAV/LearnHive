// The classroom screen and two pre-existing Sun Court lessons are separate.
// Each list follows the atlas in reading order; null means a physical feature
// (projection screen, sunlight exhibit or library hero) occupies that panel.
const prints={
  'prints-classroom':['The compass rose','An orbit in ink','Roots of a book','Inside the clock'],
  'prints-studio':['Stage light','The projector','Listening in stereo','A sequence of frames'],
  'prints-garden':['Water in motion','Ferns and fossils',null,null],
  'prints-library':['Moonlit volumes','The golden quill','River atlas','A closer look'],
  'room-library':['The insect cabinet','A moving shelf','Writing in the stars',null,null,'A map of flight','A voyage at sea','Navigation by the stars','The reading lamp'],
  'room-screening':[null,null,null,'Shadow theatre','The clapperboard','A tuning fork','Curtain call','The wireless set','In the spotlight'],
  'room-studio':['Bookbinding','The potter’s wheel','Cutting cloth','Drafting tools','The filament','Light and mass','A gear train','A tiled rosette','Paper crane'],
  'room-sun':['The fern','Inside a seed','Telling time',null,'Terraced land',null,'Upstream','The honeycomb','Following the flock']
}
const prompts={
  'prints-library':'Start with the smallest detail. Why might an illustrator choose that detail for a book cover?',
  'prints-garden':'Find a pattern that repeats. Where else in nature would you expect to see it?',
  'prints-studio':'Imagine the next shot. Which detail would you bring into focus to tell the story?',
  'prints-classroom':'If this illustration opened a lesson, what would be your first question?',
  'room-library':'Choose a search term for this print. What second word could narrow your search to one shelf?',
  'room-screening':'Imagine this on the big screen. How would the scene sound before the picture appeared?',
  'room-studio':'Try sketching the largest shapes first. What is the smallest detail you need to make the object recognisable?',
  'room-sun':'Find a detail that changes with time. Would the difference show up in an hour, a season or a century?'
}
export function printStudy(src,tile,count,center){
  const key=src.split('/').pop().replace(/(-lite)?\.webp$/,'')
  const title=prints[key]?.[tile]
  if(!title)return null
  return {src,tile,count,title,note:prompts[key],x:center.x,z:center.z}
}

// Only re-evaluate on HUD position/heading changes, not every WebGL frame.
// Select the closest alignment rather than the closest frame by distance.
export function aimedStudy(studies,p){
  if(!studies||!Number.isFinite(p.yaw))return null
  const dx=-Math.sin(p.yaw),dz=-Math.cos(p.yaw)
  let best=.928,item=null
  for(const study of studies){
    const x=study.x-p.x,z=study.z-p.z,d2=x*x+z*z
    if(d2>12.96||d2<.01)continue
    const alignment=(x*dx+z*dz)/Math.sqrt(d2)
    if(alignment>best){best=alignment;item=study}
  }
  return item
}
