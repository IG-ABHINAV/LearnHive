// Original 16 mm demonstration projector. All dimensions in metres. Each
// assembly is packed by finish, not one draw call per screw or spoke.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const PI=Math.PI,H=PI/2
const palette={
  black:['#202428',.37,.36], steel:['#39615f',.48,.39], bronze:['#bc8748',.74,.29],
  brass:['#edbd72',.69,.28], cloth:['#9e3837',.03,.92], piping:['#bd6753',.04,.87],
  trim:['#542324',.05,.68], lens:['#8fcbc0',.18,.14], light:['#fff1ba',0,.32,1]
}
function assembly(parent,name){
  const group=new T.Group(),groups=new Map()
  group.name=name;parent.add(group)
  function add(color,g,x,y,z,rx=0,ry=0,rz=0){
    if(rx)g.rotateX(rx)
    if(ry)g.rotateY(ry)
    if(rz)g.rotateZ(rz)
    g.translate(x,y,z)
    if(!groups.has(color))groups.set(color,[])
    g.deleteAttribute('uv')
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
    groups.get(color).push(g)
  }
  function pack(animated=false){
    for(const [name,set] of groups){
      const [color,metalness,roughness,on]=palette[name]
      const mat=on?new T.MeshBasicMaterial({color,toneMapped:false}):
        new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity:.69})
      const mesh=new T.Mesh(mergeGeometries(set,false),mat)
      mesh.userData.theatre=true;mesh.userData.rotor=animated
      mesh.name=name;mesh.castShadow=!on;mesh.receiveShadow=!on
      group.add(mesh)
      for(const g of set)g.dispose()
    }
    groups.clear();return group
  }
  return {add,pack,group}
}

export function screeningRoom(parent,{gpu=false,lite=true,high=false}={}){
  const q=lite?0:high?2:1
  const n=[16,32,64][q],tube=[4,6,10][q],curve=[1,2,4][q]
  const ring=(r,w)=>new T.TorusGeometry(r,w,tube,n)
  const round=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,curve,r)
  const rod=(r,h,s=n)=>new T.CylinderGeometry(r,r,h,s)
  const box=(w,h,d)=>new T.BoxGeometry(w,h,d)
  const bar=(u,v,r)=>new T.TubeGeometry(new T.LineCurve3(new T.Vector3(...u),new T.Vector3(...v)),1,r,tube,false)
  const unit=assembly(parent,'Frame study • projector')
  const A=unit.add, rotors=[]
  unit.group.position.set(0,.774,1.45)
  // Rubber feet, seam, painted housing, louvered cooling vents and handle.
  for(const s of [-1,1])for(const d of [-1,1])A('black',rod(.018,.025,8),s*.082,.012,d*.151)
  A('black',round(.262,.034,.421,.01),0,.041,0)
  A('bronze',round(.263,.009,.422,.004),0,.052,0)
  A('steel',round(.219,.298,.348,.033),0,.204,.008)
  A('black',round(.014,.238,.292,.007),.112,.21,.013)
  A('steel',round(.017,.221,.28,.006),.115,.21,.013)
  for(const x of [-.11,.123]){
    for(let i=0;i<9;i++)A('black',box(.005,.09,.005),x,.233,.035+i*.010)
    for(const u of [-1,1])for(const v of [-1,1])A('brass',rod(.005,.009,8),x,.21+.095*u,.013+.123*v,0,0,H)
  }
  for(let i=0;i<6;i++)A('black',box(.124,.008,.007),0,.15+i*.018,.182)
  for(const s of [-1,1])A('bronze',rod(.007,.049,8),-.052,.369,.065*s)
  A('black',round(.027,.023,.145,.009),-.052,.399,0)
  // Lens barrel, focus collar, knurl, glass and warm filament.
  const tilt=.248
  function optic(color,g,d){
    A(color,g,.035,.25+Math.sin(tilt)*d,-.165-Math.cos(tilt)*d,-H+tilt)
  }
  optic('black',rod(.071,.081),.020)
  optic('bronze',rod(.063,.083),.078)
  optic('black',rod(.058,.075),.124)
  for(const d of [.062,.076,.108,.15])optic('brass',rod(.064,.005),d)
  if(!lite)for(let j=0;j<36;j++){
    const a=j*PI/18
    A('steel',box(.003,.003,.025),.035+.058*Math.cos(a),.282+.056*Math.sin(a),-.29+.014*Math.sin(a),tilt)
  }
  optic('black',rod(.046,.008),.162)
  optic('lens',rod(.039,.004),.168)
  optic('light',rod(.027,.003),.171)
  for(const side of [-1,1]){
    const z=side*.151
    A('black',bar([.087,.302,side*.045],[.087,.49,z],.017),0,0,0)
    A('bronze',bar([.102,.305,side*.045],[.102,.49,z],.006),0,0,0)
    A('black',rod(.024,.066),.102,.49,z,0,0,H)
    const reel=assembly(unit.group,'Film transport')
    reel.group.position.set(.128,.49,z)
    const R=reel.add,w=side===1?.096:.073
    R('black',rod(w,.019),0,0,0,0,0,H)
    R('bronze',rod(.028,.047),0,0,0,0,0,H)
    R('brass',rod(.013,.057,10),0,0,0,0,0,H)
    for(const s of [-1,1]){
      R('brass',ring(.131,.005),s*.013,0,0,0,H)
      R('bronze',ring(.123,.004),s*.013,0,0,0,H)
      for(let i=0;i<6;i++){
        const a=(i/3+.05)*PI
        R('brass',box(.005,.106,.018),s*.013,.075*Math.cos(a),.075*Math.sin(a),a)
        if(!lite)R('black',rod(.003,.007,8),s*.014,.105*Math.cos(a),.105*Math.sin(a),0,0,H)
      }
    }
    if(!lite)for(let i=0;i<6;i++)R('bronze',ring(w-.009*i,.0009),.010,0,0,0,H)
    rotors.push(reel.pack(true))
    const stop=side*.112-.013
    A('black',bar([.13,.49,z+side*w],[.13,.135,stop+side*.025],.0035),0,0,0)
    A('black',rod(.028,.019),.137,.135,stop,0,0,H)
    A('brass',rod(.023,.021),.137,.135,stop,0,0,H)
    A('black',rod(.009,.024),.137,.135,stop,0,0,H)
  }
  A('black',box(.016,.003,.226),.133,.106,-.013)
  for(const [y,z,r] of [[.253,-.073,.032],[.179,-.04,.017],[.188,-.116,.012]]){
    A('black',rod(r,.023),.135,y,z,0,0,H)
    A('brass',rod(r*.75,.024),.136,y,z,0,0,H)
    A('black',box(.003,.007,r),.149,y,z-r*.24)
  }
  const machine=unit.pack()
  if(gpu&&!lite){
    const practical=new T.PointLight('#ffda88',.33,1.25,1.75)
    practical.position.set(.362,.48,-.14);machine.add(practical)
    const spill=new T.PointLight('#8dbdeb',2.7,5.2,1.7)
    spill.position.set(0,2.22,-3.71);parent.add(spill)
  }
  const pod=assembly(parent,'Auditorium • row')
  const P=pod.add
  P('black',box(2.68,.085,.28),0,.29,0)
  for(const x of [-1.01,1.01]){
    P('black',box(.07,.32,.19),x,.16,0)
    P('bronze',box(.16,.025,.50),x,.021,0)
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.671
    P('trim',round(.586,.756,.129,.06),x,.727,.258,-.124)
    P('cloth',round(.547,.624,.142,.069),x,.745,.189,-.124)
    P('cloth',round(.584,.132,.492,.064),x,.439,-.065,.052)
    if(!lite){
      P('piping',round(.49,.168,.168,.073),x,.969,.165,-.124)
      for(const d of [-1,1])P('trim',rod(.016,.012,10),x+.113*d,.764,.113,H)
      P('bronze',box(.13,.034,.012),x,.97,.296,-.124)
      for(let k=0;k<=i;k++)P('trim',box(.009,.015,.015),x+.019*(k-i*.5),.969,.302,-.124)
    }
  }
  for(let i=0;i<=4;i++){
    const x=(i-2)*.671
    P('black',box(.055,.34,.12),x,.47,.015)
    P('bronze',box(.078,.044,.495),x,.614,-.03)
    P('trim',round(.103,.055,.511,.024),x,.660,-.03)
    if(i===0||i===4){
      P('bronze',rod(.057,.078,12),x,.48,.014,0,0,H)
      P('light',box(.087,.018,.027),x,.604,.22)
    }
  }
  const row=pod.pack()
  for(const [i,[x,z]] of [[-2,-2],[2,-2],[-2,0],[2,0]].entries()){
    const section=i?row.clone():row
    section.position.set(x,0,z);if(i)parent.add(section)
  }
  return {rotors}
}

// One authored projection transparency; the plate is shared by the renderer
// and the canvas fallback. It never reaches the network or an external CDN.
export function eclipsePlate(high,lite){
  const image=document.createElement('canvas')
  const width=image.width=high?1024:lite?384:640,height=image.height=Math.round(width*.448)
  const ctx=image.getContext('2d')
  ctx.fillStyle='#0c1824';ctx.fillRect(0,0,width,height)
  const cx=.5*width,cy=.43*height,r=.21*height
  const g=ctx.createRadialGradient(cx,cy,r*.97,cx,cy,r*2.6)
  g.addColorStop(0,'#fff7dd');g.addColorStop(.025,'#f9ce8e');g.addColorStop(.11,'#a66442')
  g.addColorStop(.45,'#39313c');g.addColorStop(1,'#0c1824')
  ctx.fillStyle=g;ctx.fillRect(0,0,width,height)
  let seed=2382
  const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  ctx.fillStyle='#c6dcec'
  for(let i=0;i<360;i++){
    const x=rnd()*width,y=rnd()*height,a=Math.max(.72,width*.001*rnd()*1.4)
    if((x-cx)**2+(y-cy)**2>r*r*2)ctx.fillRect(x,y,a,a)
  }
  if(ctx.arc){
    ctx.beginPath();ctx.arc(cx-r*.022,cy+r*.014,r*.975,0,2*PI)
    ctx.fillStyle='#101522';ctx.fill()
    const arc=ctx.createRadialGradient(cx+.82*r,cy-.56*r,0,cx+.82*r,cy-.56*r,r*.55)
    arc.addColorStop(0,'#ffffff');arc.addColorStop(.14,'#ffdf97bb');arc.addColorStop(1,'#ffbc8b00')
    ctx.fillStyle=arc;ctx.fillRect(cx,cy-r*1.4,1.5*r,1.5*r)
    ctx.fillStyle='#edcc9b';ctx.textAlign='center'
    ctx.font='500 '+height*.055+'px Georgia';ctx.fillText('T O T A L I T Y',cx,height*.82)
    ctx.fillStyle='#7d9bb8';ctx.fillRect(cx-width*.096,height*.872,width*.192,1)
  }
  const tex=new T.CanvasTexture(image);tex.colorSpace=T.SRGBColorSpace
  tex.flipY=false
  const plane=new T.PlaneGeometry(5.45,2.44)
  const uv=plane.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i))
  const plate=new T.Mesh(plane,new T.MeshBasicMaterial({map:tex,toneMapped:false}))
  plate.position.set(0,2.45,-4.13);plate.userData.theatre=true;plate.userData.plate=true
  return plate
}
