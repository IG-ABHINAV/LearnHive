import {passport, textOf} from './campusStudy.mjs'

// Client-only playback. Never turn an arbitrary URL into a frame, send it
// through our API, or persist it (a shared media URL can contain a signature).
export function sourceFor(value){
  const raw=textOf(value)
  if(!/^https:\/\//i.test(raw)||raw.length>4096||/[\s\\]/.test(raw))return null
  let url
  try{url=new URL(raw)}catch{return null}
  if(url.protocol!=='https:'||url.username||url.password||url.port)return null
  const host=url.hostname,path=url.pathname
  const yt=['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com','youtu.be']
  if(yt.includes(host)){
    const id=host==='youtu.be'?path.slice(1):path==='/watch'?url.searchParams.get('v'):
      path.match(/^\/(?:embed|shorts|live)\/([\w-]{11})\/?$/)?.[1]
    return id&&/^[\w-]{11}$/.test(id)
      ? {type:'YouTube',url:'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1'}
      :null
  }
  if(['vimeo.com','www.vimeo.com','player.vimeo.com'].includes(host)){
    const id=path.match(/^\/(?:video\/)?(\d{1,14})\/?$/)?.[1]
    return id?{type:'Vimeo',url:'https://player.vimeo.com/video/'+id+'?dnt=1'}:null
  }
  if(!/^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/.test(host)||/\.(local|localhost|internal|home|lan|arpa)$/.test(host))return null
  if(!/\.(mp4|m4v|webm|ogv|mov)$/i.test(path))return null
  return {type:'video',url:url.href}
}

export function lessonShelf(data,courseId,userId){
  const rows=passport(data,courseId,userId)
  if(!rows)return null
  const lessons=new Map()
  for(const section of data.courseDetails.courseContent){
    if(!Array.isArray(section?.subSection))continue
    for(const item of section.subSection){
      if(item?._id&&!lessons.has(item._id))lessons.set(item._id,item)
    }
  }
  return rows.map(row=>{
    const lesson=lessons.get(row.id)
    return {...row,source:sourceFor(lesson?.videoUrl),notes:textOf(lesson?.description)}
  })
}
