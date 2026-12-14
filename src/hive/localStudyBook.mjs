// Local-only, explicit unlock. Neither notes nor the notebook passphrase
// are sent to LearnHive. A separate key space and authenticated data bind
// ciphertext to an account and course. Never fall back to plaintext.
const valid=v=>typeof v==='string' && /^[a-z0-9_-]{1,128}$/i.test(v) && !/^(demo-|guest$)/i.test(v)
export function bookScope(user,course) {
  return valid(user) && valid(course?._id) && !course.isDemo && !course.sample &&
    (!course.status || course.status==='Published') ? 'lh-note:v1:'+user+':'+course._id : ''
}
export function timeLabel(s) {
  return Number.isSafeInteger(s) && s>=0 ? Math.floor(s/60)+':'+String(s%60).padStart(2,'0') : ''
}
export function createLine(body,lesson,seconds,now=Date.now()) {
  const text=typeof body==='string'?body.trim():''
  if(!text || text.length>1500 || !Number.isSafeInteger(now) || now<0 || now>8.64e15)return null
  if(lesson && (!valid(lesson._id) || lesson.isDemo))return null
  if(seconds!=null && (!lesson || !Number.isFinite(seconds) || seconds<0 || seconds>1e7))return null
  return {body:text,created:now,lesson:lesson?._id || '',
    title:typeof lesson?.title==='string'?lesson.title.slice(0,160):'',
    time:seconds==null?null:Math.floor(seconds)}
}
const encode=v=>new TextEncoder().encode(v)
const toHex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
function bytes(s,n) {
  if(typeof s!=='string' || !s.length || s.length%2 || (n && s.length!==n*2) ||
      s.length>2400000 || /[^a-f0-9]/.test(s))throw Error('Invalid notebook.')
  const buffer=new Uint8Array(s.length/2)
  for(let i=0;i<s.length;i+=2)buffer[i/2]=parseInt(s.slice(i,i+2),16)
  return buffer
}
function checked(lines) {
  if(!Array.isArray(lines) || lines.length>120)throw Error('Invalid notebook.')
  return lines.map(row=>{
    const clean=createLine(row?.body,row?.lesson?{_id:row.lesson,title:row.title}:null,row?.time,row?.created)
    if(!clean || !Number.isSafeInteger(row.created))throw Error('Invalid note.')
    return clean
  })
}

export async function unlockBook(scope,pass) {
  if(!scope || typeof pass!=='string' || pass.length<10 || pass.length>200)throw Error('Choose a notebook passphrase.')
  const raw=localStorage.getItem(scope)
  if(raw && raw.length>2500000)throw Error('Notebook is too large.')
  const packet=raw===null ? null : JSON.parse(raw)
  if(raw!==null && packet?.v!==1)throw Error('Invalid notebook.')
  const salt=packet ? bytes(packet.salt,16) : crypto.getRandomValues(new Uint8Array(16))
  const base=await crypto.subtle.importKey('raw',encode(pass),'PBKDF2',false,['deriveKey'])
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},
    base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  let lines=[]
  if(packet) {
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(packet.iv,12),additionalData:encode(scope)},key,bytes(packet.data))
    lines=checked(JSON.parse(new TextDecoder().decode(plain)))
  }
  return {scope,key,salt:toHex(salt),raw,lines}
}

export async function saveBook(book,items) {
  const lines=checked(items)
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encode(book.scope)},
    book.key,encode(JSON.stringify(lines)))
  const raw=JSON.stringify({v:1,salt:book.salt,iv:toHex(iv),data:toHex(new Uint8Array(encrypted))})
  if(raw.length>2400000)throw Error('Notebook is too large.')
  if(localStorage.getItem(book.scope)!==book.raw)throw Error('Notebook changed.')
  localStorage.setItem(book.scope,raw)
  if(localStorage.getItem(book.scope)!==raw)throw Error('Save failed.')
  return {...book,raw,lines}
}
