import {printStudy} from './printStudies.mjs'
import * as T from 'three'

// Each gateway has four illustrated folios, in viewer order. The same physical
// plane and top-left UV convention serve WebGL and our software rasterizer.
export const entrances=['classroom','studio','garden','library']
export const sheetFor=wing=>'/explore/art/prints-'+wing+'.webp'
export function tileFor(side,k){
  const along=(side<2?1:-1)*k
  return along<0?(along < -4.5 ? 0:1):(along < 4.5?2:3)
}
export function wallPosition(mesh,side,k,y,dep){
  if(side%2)mesh.position.set(dep,y,k)
  else mesh.position.set(k,y,dep)
  mesh.rotation.y=[0,-Math.PI/2,Math.PI,Math.PI/2][side]
}

// A small gilt rosette instead of a blank canvas while a print is decoding
// or if the browser is offline. Match the atlas grid even when a load fails.
function backing(n){
  const c=document.createElement('canvas');c.width=n*120;c.height=n*240
  const ctx=c.getContext('2d')
  for(let i=0;i<n*n;i++){
    const x=(i%n)*120,y=Math.floor(i/n)*240
    ctx.fillStyle=['#43334a','#374d42','#17494d','#792c29'][i%4]
    ctx.fillRect(x,y,120,240);ctx.strokeStyle='#d6ab68';ctx.lineWidth=2
    ctx.strokeRect(x+5,y+5,110,230)
    if(!ctx.beginPath)continue
    ctx.save();ctx.translate(x+60,y+120)
    for(let j=0;j<12;j++){
      ctx.beginPath();ctx.moveTo(0,-5)
      ctx.quadraticCurveTo(17,-32,0,-48)
      ctx.quadraticCurveTo(-17,-32,0,-5)
      ctx.stroke();ctx.rotate(Math.PI/6)
    }
    ctx.restore()
  }
  return c
}
export function galleryWalls({lite,saveData,onTexture,textures,signs}){
  let alive=true
  const prints=[],sheets=new Map(),names=[],studies=new Map()
  const scratch=new T.Vector3(),position=new T.Vector3(),normal=new T.Vector3()
  function texture(img){
    const t=new T.Texture(img)
    t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=lite?1:4;t.needsUpdate=true
    textures.push(t);return t
  }
  const loading=new Map()
  function print(root,side,k,y,dep,w,h,src,tile,title='',count=2,preview=null){
    if(count>1&&(lite||saveData))src=src.replace('.webp','-lite.webp')
    if(!loading.has(count))loading.set(count,texture(backing(count)))
    if(!sheets.has(src)){
      const mat=new T.MeshBasicMaterial({map:loading.get(count),toneMapped:false})
      sheets.set(src,{mat,preview,pending:false})
    }
    const page=sheets.get(src),geom=new T.PlaneGeometry(w,h)
    const uv=geom.attributes.uv
    for(let i=0;i<uv.count;i++){
      // Keep the sample footprint inside its tile on both raster paths.
      uv.setXY(i,((tile%count)+.008+uv.getX(i)*.984)/count,
        (Math.floor(tile/count)+.008+(1-uv.getY(i))*.984)/count)
    }
    const image=new T.Mesh(geom,page.mat)
    image.userData.studyArt=true;image.userData.sheet=src;image.userData.tile=tile
    image.name=title||src.split('/').pop()+' • '+(tile+1)
    wallPosition(image,side,k,y,dep)
    root.add(image);signs.push([geom,page.mat])
    image.updateWorldMatrix(true,false)
    const bounds=new T.Box3().setFromObject(image)
    const center=bounds.getCenter(new T.Vector3())
    const study=printStudy(src,tile,count,center)
    if(study){
      if(!studies.has(root))studies.set(root,[])
      studies.get(root).push(study)
    }
    prints.push({root,page,src,preview,bounds,center,
      normal:new T.Vector3(0,0,1).applyQuaternion(image.quaternion)})
  }
  function request(page,src,preview=false){
    if(!alive||typeof Image==='undefined'||page.complete)return
    const flag=preview?'previewStarted':'pending'
    if(page[flag])return
    page[flag]=true
    const img=new Image()
    img.decoding='async'
    img.onload=()=>{
      // A delayed preview must never overwrite the finished painting.
      if(!alive||page.complete)return
      if(!preview)page.complete=true
      let surface=img
      if((lite||saveData)&&img.height>1008){
        const c=document.createElement('canvas')
        c.height=1008;c.width=Math.round(img.width*c.height/img.height)
        c.getContext('2d').drawImage(img,0,0,c.width,c.height)
        surface=c
      }
      page.mat.map=texture(surface)
      onTexture()
    }
    img.onerror=()=>{
      // Direct arrivals may have skipped the preview entirely.
      if(!preview&&page.preview)request(page,page.preview,true)
    }
    img.src=src
  }
  // Keep type within architecture: if the main lintel is cropped, select
  // the complete directional plaque below the visible pair, never a floating
  // HUD label and never half of a word at the edge of the viewport.
  function readable(mesh,camera){
    const {width,height}=mesh.userData.campusSign
    mesh.getWorldPosition(position)
    normal.set(0,0,1).applyQuaternion(mesh.quaternion)
    if(normal.dot(scratch.subVectors(camera.position,position).normalize())<.24)return false
    scratch.copy(position).project(camera)
    if(Math.abs(scratch.x)>.98||Math.abs(scratch.y)>.96||Math.abs(scratch.z)>1)return false
    for(const scale of [1,.84,.72,.60,.48,.39,.32]){
      let fits=true
      for(const x of [-.51,.51])for(const y of [-.51,.51]){
        scratch.set(x*width*scale,y*height*scale,0).applyQuaternion(mesh.quaternion).add(position).project(camera)
        if(Math.abs(scratch.x)>.98||Math.abs(scratch.y)>.96||Math.abs(scratch.z)>1)fits=false
      }
      if(fits){mesh.scale.setScalar(scale);return true}
    }
    return false
  }
  function update(camera,frustum,here,atriumRoot){
    for(const row of names){
      let shown=false
      for(const plaque of row){
        plaque.visible=!shown&&here.id===plaque.userData.campusSign.sector&&readable(plaque,camera)
        if(plaque.visible)shown=true
      }
    }
    for(const {root,page,src,preview,bounds,center,normal} of prints){
      if(page.pending||!root.visible||!frustum.intersectsBox(bounds))continue
      // The two Sun Court lessons are visible through the arch. Only the
      // tiny WebPs are needed across the atrium and at Save Data arrival.
      if(preview){
        if(here.id==='atrium'){
          const eye=camera.position
          const t=(8-eye.z)/(center.z-eye.z)
          if(t>=0&&t<=1&&Math.abs(eye.x+t*(center.x-eye.x))<=1.55+t*.85)request(page,preview,true)
        }else if(here.id==='garden'&&camera.position.z<center.z){
          if(saveData&&camera.position.z<=11)request(page,preview,true)
          else request(page,src)
        }
        continue
      }
      // Don't request pictures for wings seen only through opaque partitions.
      if(root===atriumRoot){
        if(here.id!=='atrium')continue
      }else if(root.position.x!==here.x||root.position.z!==here.z){
        if(here.id!=='atrium')continue
        const doorX=Math.sign(root.position.x)*8,doorZ=Math.sign(root.position.z)*8
        if(Math.hypot(camera.position.x-doorX,camera.position.z-doorZ)>(saveData?3.4:4.8))continue
      }
      scratch.subVectors(camera.position,center)
      if(normal.dot(scratch)<.04)continue
      if(saveData&&root===atriumRoot&&scratch.lengthSq()>128)continue
      if(saveData&&here.id==='garden'&&camera.position.z<11)continue
      request(page,src)
    }
  }
  return {print,names,studies,update,dispose(){alive=false}}
}

