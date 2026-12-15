import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {canStand,sectorAt,arrivals} from './explorePlan.mjs'
import {seats,nearestSeat} from './studySeats.mjs'
import {setLens,pickStudy} from './exploreLens.mjs'
import {sourceFor,lessonShelf} from './projectorSources.mjs'

test('all 24 physical seats are distinct, have a walking approach, and place eyes above the cushion',()=>{
  assert.equal(new Set(seats.map(s=>s.id)).size,24)
  assert.equal(seats.filter(s=>s.room==='classroom').length,16)
  for(const s of seats){
    assert.equal(sectorAt(s.x,s.z).id,s.room)
    assert.ok(!canStand(s.x,s.z))
    assert.ok(Array.from({length:32},(_,i)=>i*Math.PI/16).some(a=>{
      const player={x:s.x+Math.sin(a)*.95,z:s.z+Math.cos(a)*.95}
      return canStand(player.x,player.z)&&nearestSeat(s.room,player)===s
    }),s.id)
    const game={...s,player:{x:s.x,z:s.z},focus:null,seat:s,third:false}
    for(const aspect of [.47,1.77]){
      const camera=new T.PerspectiveCamera(65,aspect,.075,65)
      assert.equal(setLens(camera,game),false)
      assert.equal(camera.position.y,1.25)
      camera.updateMatrixWorld()
      if(s.room==='classroom'){
        const center=new T.Vector3(0,2.45,-17.14).project(camera)
        assert.ok(Math.hypot(center.x,center.y)<.001)
        assert.equal(pickStudy(camera,s.room,0,0),'projector')
      }
    }
  }
})

test('picking a physical chair hits its own cushion, not another seat or an adjacent wing',()=>{
  for(const s of seats){
    const camera=new T.PerspectiveCamera(65,1,.075,65)
    camera.position.set(s.x,1.64,s.z+.89)
    camera.lookAt(s.x,.48,s.z);camera.updateMatrixWorld()
    assert.equal(pickStudy(camera,s.room,0,0),s)
    assert.equal(pickStudy(camera,'atrium',0,0),undefined)
  }
  const camera=new T.PerspectiveCamera(65,1,.075,65)
  setLens(camera,{player:arrivals.classroom,...arrivals.classroom})
  camera.updateMatrixWorld()
  camera.aspect=375/812
  camera.updateProjectionMatrix()
  assert.equal(pickStudy(camera,'classroom',2*95/375-1,1-2*473/812)?.id,'B4')
  const q=new T.Vector3(0,1.12,-11.55).project(camera)
  assert.equal(pickStudy(camera,'classroom',q.x,q.y),'projector')
})

test('embed links are rebuilt on allowlisted origins; media stays on HTTPS video elements',()=>{
  const yt='https://www.youtube-nocookie.com/embed/aBcDeF_-123?playsinline=1'
  for(const url of ['https://youtu.be/aBcDeF_-123?t=3','https://www.youtube.com/watch?v=aBcDeF_-123&list=xyz',
    'https://youtube.com/shorts/aBcDeF_-123',yt])assert.deepEqual(sourceFor(url),{type:'YouTube',url:yt})
  assert.equal(sourceFor('https://vimeo.com/1234').url,'https://player.vimeo.com/video/1234?dnt=1')
  const file='https://example.com/files/movie.MP4?exp=123'
  assert.deepEqual(sourceFor(file),{type:'video',url:file})
  for(const invalid of ['','javascript:x','https://youtube.com.evil.test/watch?v=aBcDeF_-123',
    'file:///tmp/a.mp4','https://youtu.be/aBcDeF_-123/extra','https://vimeo.com/123abc/?a=2',
    'http://example.com/a.mp4','https://some.test/movie.mp4.html','https://user@some.test/v.mp4',
    'https://127.0.0.1/a.webm','https://[::1]/a.mp4','https://localhost/a.mp4','https://random.test/iframe']){
    assert.equal(sourceFor(invalid),null,invalid)
  }
})

test('projector and reader only resolve an authenticated student’s actual lessons',()=>{
  const data={completedVideos:[],courseDetails:{_id:'one',courseName:'Published',studentsEnrolled:['me'],
    courseContent:[{_id:'a',subSection:[{_id:'b',description:'  Notes  ',videoUrl:'https://example.com/a.mp4'}]}]}}
  assert.equal(lessonShelf(data,'one','other'),null)
  assert.equal(lessonShelf(data,'other','me'),null)
  const rows=lessonShelf(data,'one','me')
  assert.equal(rows[0].notes,'Notes')
  assert.equal(rows[0].source.type,'video')
  assert.equal(rows[0].path,'/view-course/one/section/a/sub-section/b')
  data.courseDetails.status='Draft'
  assert.equal(lessonShelf(data,'one','me'),null)
})

test('projected frame fits the physical proscenium in portrait and landscape without moving the player',()=>{
  const player={...arrivals.classroom}
  for(const aspect of [.46,.93,1.55,2.1]){
    const camera=new T.PerspectiveCamera(65,aspect,.075,65)
    setLens(camera,{player,...player,focus:6})
    camera.updateMatrixWorld()
    const top=new T.Vector3(2.725,3.67,-17.13).project(camera)
    const frameWidth=Math.min(.932,1.332/aspect)
    assert.ok(Math.abs(frameWidth-top.x)<.003)
    assert.ok(Math.abs(frameWidth*aspect*2.44/5.45-top.y)<.003)
    assert.deepEqual(player,arrivals.classroom)
  }
})
