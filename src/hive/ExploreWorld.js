import * as T from 'three'
import {dataSaver} from './graphicsPolicy.mjs'
import {galleryWalls,entrances,sheetFor,tileFor,wallPosition} from './galleryWalls.mjs'
import {assembleScreeningRoom,eclipsePlate} from './screeningRoom.mjs'
import {stools} from './studySeats.mjs'
import {sectors,obstacles,discoveries,gallery,libraryArt} from './explorePlan.mjs'
import {surfaceScale,roofLight} from './atriumMaterials.mjs'

const wall='#b37858', mortar='#7a492f', edge='#e0a474', ground='#574234'
const cream='#f4c494', gold='#cc9553', wood='#5e3426', jade='#718661'
const box=new T.BoxGeometry(1,1,1)
const cylinder=new T.CylinderGeometry(1,1,1,12)
const hex=new T.CylinderGeometry(1,1,1,6)
const oct=new T.CylinderGeometry(1,1,1,8)
const fluted=new T.CylinderGeometry(1,1,1,12)
const archSlab=new T.BoxGeometry(1,1,1)
const floral=new T.IcosahedronGeometry(1,0)
const floorClay='#b36f51', wallBase='#b98769', frieze='#946047', rimStone='#edb279'
const ribPts=Array.from({length:11},(_,i)=>i*Math.PI/10)
const archRib=new T.Shape()
for(let i=0;i<ribPts.length;i++){
  const a=ribPts[i],p=[Math.cos(a)*1.97,Math.sin(a)*1.28]
  if(i===0)archRib.moveTo(...p);else archRib.lineTo(...p)
}
for(const a of [...ribPts].reverse())archRib.lineTo(Math.cos(a)*1.61,Math.sin(a)*.96)
archRib.closePath()
const ribGeom=new T.ExtrudeGeometry(archRib,{depth:.31,bevelEnabled:true,bevelThickness:.018,bevelSize:.024,bevelSegments:1})
const panel=new T.CylinderGeometry(1,1,1,6)
const darkTile='#47382f', oliveTile='#596c5b', ivoryTile='#e6c293', terraTile='#a35a3f'
const sphere=new T.SphereGeometry(1,10,7)
const vesselProfile=[[.54,0],[.58,.025],[.67,.065],[.75,.19],[.86,.37],[.91,.59],[.86,.73],[.79,.82],[.82,.90],[.89,.925],[.89,.98],[.82,1.00],[.77,.95],[.75,.79],[.67,.60]]
const vessel=new T.LatheGeometry(vesselProfile.map(([x,y])=>new T.Vector2(x,y)),20)
function sculptLeaf(){
  const points=[],normals=[],indices=[],uv=[]
  const N=8
  for(let j=0;j<=N;j++){
    const v=j/N,s=Math.sin(Math.PI*v)
    for(let i=0;i<3;i++){
      points.push((i-1)*s*.46,s*.155+(i===1?s*.065:0),v)
      normals.push(0,1,0);uv.push(i/2,v)
    }
  }
  for(let j=0;j<N;j++)for(let i=0;i<2;i++){
    const a=j*3+i
    indices.push(a,a+3,a+1,a+1,a+3,a+4)
    indices.push(a,a+1,a+3,a+1,a+4,a+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices)
  return g
}
const foliage=sculptLeaf()
const stem=new T.CylinderGeometry(.018,.034,1,7)
const shadeProfile=[[.24,0],[.33,.03],[.335,.07],[.32,.14],[.26,.25],[.155,.31],[.13,.33],[.13,.37],[.10,.37],[.10,.32],[.14,.30],[.24,.23],[.294,.12],[.30,.06]]
const pendantShade=new T.LatheGeometry(shadeProfile.map(([x,y])=>new T.Vector2(x,y)),18)
// Wet verdigris, spun brass and limestone. A pair of shared meshes is
// instanced radially so the fountain keeps its profile on the CPU path too.
const turn=pts=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),36)
const bowl=turn([[.23,.45],[.31,.46],[.315,.50],[.20,.56],[.185,.60],[.15,.71],[.19,.75],[.29,.77],[.37,.82],[.44,.93],[.47,.94],[.47,.98],[.42,.986],[.36,.91],[.23,.84],[.08,.83],[.076,1.15],[.11,1.21],[.132,1.23],[.12,1.25],[.08,1.29],[.05,1.39],[0,1.43]])
const waterCourse=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(.11,1.23,0),new T.Vector3(.66,1.59,0),new T.Vector3(.806,.46,0)),16,.009,5,false)
const bezel=new T.TorusGeometry(1,.022,5,36)
const stamp=new T.Object3D()
const archShape=new T.Shape()
archShape.moveTo(-.34,-.5);archShape.lineTo(.34,-.5);archShape.lineTo(.5,.5);archShape.lineTo(-.5,.5);archShape.closePath()
const keystone=new T.ExtrudeGeometry(archShape,{depth:1,bevelEnabled:false});keystone.translate(0,0,-.5)
const titles={library:'COURSE LIBRARY',studio:'TEACHING STUDIO',classroom:'SCREENING ROOM',garden:'SUN COURT'}
export function makeCampus(lite,{gpu=false,high=false,sunPreview=false,onTexture=()=>{},onWarm=()=>{}}={}) {
  const scene=new T.Scene()
  scene.background=new T.Color('#b4d9df')
  scene.fog=new T.FogExp2('#d6ae85',.017)
  scene.add(new T.HemisphereLight('#d9e9ff','#ba8361',1.59))
  const sun=new T.DirectionalLight('#ffe5bf',2.46)
  sun.position.set(-6,15,8);scene.add(sun,sun.target)
  const fill=new T.DirectionalLight('#e2e4ff',.53)
  fill.position.set(7,5,-12);scene.add(fill)
  const materials=new Map(), textures=[], signs=[]
  const plaster=document.createElement('canvas');plaster.width=64;plaster.height=64
  const pc=plaster.getContext('2d'),grain=pc.createImageData(64,64)
  let seed=1229
  for(let i=0;i<grain.data.length;i+=4){
    seed=(1664525*seed+1013904223)>>>0
    const tone=219+(seed>>>27)
    grain.data.set([tone,tone,tone,255],i)
  }
  pc.putImageData(grain,0,0)
  const plasterTex=new T.CanvasTexture(plaster);plasterTex.colorSpace=T.SRGBColorSpace
  textures.push(plasterTex)
  const shade=document.createElement('canvas');shade.width=shade.height=64
  const sc=shade.getContext('2d'),fall=sc.createRadialGradient(32,32,2,32,32,32)
  fall.addColorStop(0,'#53351c9a');fall.addColorStop(1,'#53351c00');sc.fillStyle=fall;sc.fillRect(0,0,64,64)
  const shadowTex=new T.CanvasTexture(shade);textures.push(shadowTex)
  const shadowGeo=new T.PlaneGeometry(1,1);shadowGeo.rotateX(-Math.PI/2)
  const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
  signs.push([shadowGeo,shadowMat])
  const byId={}
  const originals=[]
  let plantVisible=true
  let projector=null
  const shared={}
  let alive=true
  const saveData=dataSaver()
  const walls=galleryWalls({lite,saveData,onTexture,textures,signs})
  const materialKey=c=>c===floorClay?'floor':[wall,wallBase,frieze].includes(c)?'wall':
    [wood,'#5b3426','#a07147',darkTile,'#673d27','#553222'].includes(c)?'wood':[edge,cream,rimStone,ivoryTile].includes(c)?'stone':null
  function map(kind){
    if(shared[kind])return shared[kind]
    const tex=shared[kind]=new T.CanvasTexture(plaster)
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=lite?2:4;textures.push(tex)
    const img=new Image()
    img.onload=()=>{if(alive){tex.image=img;tex.needsUpdate=true;onTexture()}}
    img.src='/explore/mats/'+kind+'.webp'
    return tex
  }
  function mat(color){
    if(materials.has(color))return materials.get(color)
    const kind=materialKey(color)
    const material=color.startsWith('!')?new T.MeshBasicMaterial({color:color.slice(1)}):
      new T.MeshPhongMaterial({color,map:gpu&&kind?map(kind):null,shininess:kind==='floor'?24:kind==='wood'?32:12,
        specular:kind==='floor'?'#39302b':kind==='wood'?'#3e2820':'#241d17'})
    material.userData.surface=kind
    if(gpu&&kind){
      if(!lite){
        material.bumpMap=map(kind)
        material.bumpScale=kind==='floor'?.016:kind==='wood'?.008:.012
      }
      material.onBeforeCompile=shader=>{
        shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vec4 atriumP = vec4(position,1.);
          vec3 atriumN = normal;
          #ifdef USE_INSTANCING
            atriumP = instanceMatrix * atriumP;
            atriumN = mat3(instanceMatrix) * atriumN;
          #endif
          atriumP = modelMatrix * atriumP;
          atriumN = abs(mat3(modelMatrix) * atriumN);
          vMapUv = ${surfaceScale[kind].toFixed(8)} * (atriumN.y>=atriumN.x && atriumN.y>=atriumN.z
            ? atriumP.xz : (atriumN.x>atriumN.z?atriumP.zy:atriumP.xy));
          #ifdef USE_BUMPMAP
            vBumpMapUv = vMapUv;
          #endif
        `)
      }
      // Ambient contact gradients in the same metric UVs as the CPU path.
      if(kind==='wall'||kind==='floor'){
        const vertex=material.onBeforeCompile
        material.onBeforeCompile=shader=>{
          vertex(shader)
          const lighting=kind==='wall'?`
            vec2 pos = abs(vMapUv*4.8);
            float fall = min(pos.y,6.6-pos.y);
            diffuseColor.rgb *= mix(.43,1.,smoothstep(0.,1.7,fall));
            vec2 s = (pos-vec2(2.17,2.14))*vec2(3.,1.87);
            diffuseColor.rgb += vec3(.42,.19,.060)/(1.+dot(s,s));
          `:`
            vec2 pos = abs(vMapUv*2.10);
            float edge = max(pos.x,pos.y);
            if(edge < 8.01) diffuseColor.rgb *= mix(1.,.47,smoothstep(4.,8.,edge));
          `
          shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{'+lighting+'}')
        }
      }
      material.customProgramCacheKey=()=>kind
    }
    materials.set(color,material);return material
  }
  function zone(sector){
    const root=new T.Group(), props=new T.Group()
    root.position.set(sector.x,0,sector.z)
    const a=sector.id==='atrium'?8:5
    const bounds=new T.Box3(new T.Vector3(sector.x-a-.35,-.5,sector.z-a-.35),new T.Vector3(sector.x+a+.35,7.5,sector.z+a+.35))
    scene.add(root);root.add(props)
    const sets=[new Map(),new Map()]
    const planter=sunPreview&&sector.id==='garden'?new Map():null
    let inPlanter=false
    const set=(alt,geo,color,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>{
      const key=color+geo.id,m=inPlanter?planter:sets[+alt]
      if(!m.has(key)) m.set(key,{color,geo,data:[]})
      stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.rotation.set(rx,ry,rz,'YXZ');stamp.updateMatrix()
      m.get(key).data.push(stamp.matrix.clone())
    }
    const shell=(...args)=>set(false,box,...args)
    const decor=(...args)=>set(true,box,...args)
    const round=(...args)=>set(true,cylinder,...args)
    const honey=(...args)=>set(true,hex,...args)
    const leaf=(...args)=>set(true,sphere,...args)
    const sideBox=(fn,side,color,along,y,depth,alongSize,h,d)=>{
      if(side===0||side===2)fn(color,along,y,depth,alongSize,h,d)
      else fn(color,depth,y,along,d,h,alongSize)
    }
    function sign(side,title,y,depth,width=2.8,along=0){
      const c=document.createElement('canvas');c.width=768;c.height=160
      const ctx=c.getContext('2d');ctx.fillStyle='#47291e';ctx.fillRect(0,0,768,160)
      ctx.strokeStyle='#b9844c';ctx.lineWidth=5;ctx.strokeRect(6,6,756,148)
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 76px Georgia';ctx.fillStyle='#ffdfa8';ctx.fillText(title,384,85,706)
      const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex)
      const g=new T.PlaneGeometry(width,.66),m=new T.MeshBasicMaterial({map:tex,toneMapped:false})
      const mesh=new T.Mesh(g,m)
      wallPosition(mesh,side,along,y,depth)
      root.add(mesh);signs.push([g,m])
      mesh.userData.campusSign={title,width,height:.66,sector:sector.id}
      return mesh
    }
    const interiorName={garden:'sun',classroom:'screening',studio:'studio',library:'library'}[sector.id]
    const interior='/explore/art/room-'+interiorName+'.webp'
    let wallRow=-1
    const H=sector.id==='atrium'?6.6:4.5
    if(sector.id==='atrium'&&!lite){
      const g=document.createElement('canvas');g.width=64;g.height=128
      const ctx=g.getContext('2d'),ga=ctx.createRadialGradient(32,45,1,32,50,64)
      ga.addColorStop(0,'#ffe2ab85');ga.addColorStop(.45,'#ffd2932b');ga.addColorStop(1,'#ffd99800')
      ctx.fillStyle=ga;ctx.fillRect(0,0,64,128)
      const tex=new T.CanvasTexture(g);tex.colorSpace=T.SRGBColorSpace;textures.push(tex)
      const mesh=new T.Mesh(new T.PlaneGeometry(4.25,8.4),new T.MeshBasicMaterial({map:tex,
        transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
      mesh.position.set(-1.64,3,-.88);mesh.rotation.set(-.18,-.26,-.45)
      signs.push([mesh.geometry,mesh.material]);root.add(mesh)
    }
    const colors=['#ba7750','#c99062','#c1865d','#cf986c']
    shell(ground,0,-.16,0,a*2,.26,a*2)
    const tiles=sector.id==='atrium'?8:5
    if(sector.id==='atrium'){
      shell(floorClay,0,-.029,0,16,.055,16)
      if(gpu){
        const b=document.createElement('canvas');b.width=b.height=128
        const ctx=b.getContext('2d'),data=ctx.createImageData(128,128)
        for(let z=0;z<128;z++)for(let x=0;x<128;x++){
          const i=(z*128+x)*4
          const strength=roofLight(x/127*11-5.5,z/127*11-5.5)
          data.data[i]=255;data.data[i+1]=209;data.data[i+2]=153;data.data[i+3]=strength*.44*255
        }
        ctx.putImageData(data,0,0)
        const img=new T.CanvasTexture(b);img.colorSpace=T.SRGBColorSpace;textures.push(img)
        const geom=new T.PlaneGeometry(11,11);geom.rotateX(-Math.PI/2)
        const m=new T.MeshBasicMaterial({map:img,transparent:true,depthWrite:false,polygonOffset:true,
          polygonOffsetFactor:-1,blending:T.AdditiveBlending})
        const patch=new T.Mesh(geom,m);patch.position.y=.007
        signs.push([geom,m]);root.add(patch)
      }
      for(const sign of [-1,1]){
        shell(frieze,sign*7.56,.008,0,.51,.019,15.1)
        shell(frieze,0,.009,sign*7.56,15.6,.019,.51)
        shell(ivoryTile,sign*7.32,.019,0,.036,.011,15)
        shell(ivoryTile,0,.020,sign*7.32,15,.011,.036)
      }
    }
    if(sector.id!=='atrium'){
      shell(sector.id==='garden'?floorClay:'#673d27',0,-.029,0,a*2,.055,a*2)
      // Continuous floorboards with staggered end grain and a perimeter inlay.
      for(let j=0;j<25;j++){
        const offset=-4.8+j*.4
        if(sector.id!=='garden'){
          shell('#553222',offset,.0003,0,.008,.003,10)
          for(let i=0;i<3;i++)shell('#553222',offset+.2,.0005,-4.7+i*3.2+(j%5)*.52,.39,.003,.008)
        }
      }
      for(const u of [-1,1]){shell(wood,u*4.69,.0025,0,.18,.006,9.6);shell(wood,0,.0027,u*4.69,9.62,.006,.18)}
    }
    // Brass inlays tie together all four wings like the original atrium.
    shell(gold,0,.004,0,.055,.008,2*a)
    shell(gold,0,.004,0,2*a,.008,.055)
    if(sector.id==='atrium'){
      // Compass-rose mosaic inlaid into the terracotta rather than painted over it.
      for(let ring=0;ring<2;ring++) for(let i=0;i<40;i++){
        const t=i*Math.PI*.05,r=1.93+ring*.47
        set(false,archSlab,[darkTile,ivoryTile,oliveTile,terraTile][(i+ring*2)%4],
          Math.sin(t)*r,.012,Math.cos(t)*r,.27,.016,.23,t)
      }
      for(const s of [-1,1]) for(const x of [-5.5,-3.7,3.7,5.5]){
        shell(terraTile,x,.003,s*6.65,1.12,.008,.37)
        shell(ivoryTile,x,.007,s*6.65,.74,.007,.075)
      }
    }
    for(let side=0;side<4;side++){
      const dep=(side===0||side===3?-1:1)*a
      const connected=sector.id==='atrium'||(sector.x<0&&side===1)||(sector.x>0&&side===3)||(sector.z<0&&side===2)||(sector.z>0&&side===0)
      const band=(fn,c,at,y,w,h,d,shift=0)=>sideBox(fn,side,c,at,y,dep+shift,w,h,d)
      if(connected){
        const span=a-1.55
        for(const s of [-1,1]){
          band(shell,sector.id==='atrium'?wallBase:wall,s*(a+1.55)/2,H/2,span,H,.23)
          band(shell,mortar,s*(a+1.55)/2,.19,span,.38,.29)
          band(shell,edge,s*1.65,1.37,.23,2.74,.42)
          band(shell,gold,s*1.56,1.24,.035,2.45,.45)
        }
        band(shell,wall,0,(2.65+H)/2,3.19,H-2.65,.23)
        band(shell,edge,0,2.73,3.42,.27,.42)
        band(shell,gold,0,2.56,3.16,.06,.4)
        const face=dep-Math.sign(dep)*.17
        if(side===0||side===2)set(false,keystone,cream,0,2.77,face,.48,.29,.22)
        else set(false,keystone,cream,face,2.77,0,.48,.29,.22,Math.PI/2)
        for(const i of [-1,1]){
          band(shell,wood,i*2.17,2.03,.19,.33,.34,-Math.sign(dep)*.18)
          band(shell,'!#ffd9a2',i*2.17,2.05,.11,.18,.35,-Math.sign(dep)*.24)
        }
        if(sector.id==='atrium'){
          const step=dep-Math.sign(dep)*.26
          if(side===0||side===2)set(false,ribGeom,rimStone,0,2.37,step,1,1,1)
          else set(false,ribGeom,rimStone,step,2.37,0,1,1,1,Math.PI/2)
          // Frieze leaves a continuous oak-and-terracotta line around the room.
          for(const direction of [-1,1]){
            const a0=direction*4.92,sg=-Math.sign(dep)
            band(shell,frieze,a0,1.07,5.7,1.30,.11,sg*.16)
            band(shell,rimStone,a0,1.73,5.73,.12,.24,sg*.21)
            band(shell,wood,a0,.41,5.74,.11,.25,sg*.21)
            for(let k=0;k<13;k++){
              const at=direction*(2.16+k*.435)
              band(shell,k%2?cream:terraTile,at,1.26,.09,.34,.11,sg*.24)
              band(shell,gold,at,1.51,.105,.035,.12,sg*.245)
            }
          }
          for(let i=-5;i<=5;i++){
            const a0=i*1.12
            const fixed=dep-Math.sign(dep)*.28
            if(side===0||side===2)set(false,panel,i%2?edge:frieze,a0,5.51,fixed,.41,.16,.39,0,Math.PI/2)
            else set(false,panel,i%2?edge:frieze,fixed,5.51,a0,.41,.16,.39,Math.PI/2,Math.PI/2)
          }
          const wing=entrances[side],depth=dep-Math.sign(dep)*.58
          const dir=side<2?1:-1
          walls.names.push([
            sign(side,titles[wing],3.17,depth,3.16),
            sign(side,'← '+titles[wing],2.21,depth,3.28,4.675*dir),
            sign(side,titles[wing]+' →',2.21,depth,3.28,-4.675*dir)
          ])
          // Deep carved stone arcade with individual fan-set voussoirs.
          for(let k=0;k<11;k++){
            const a=k*Math.PI/10, x=Math.cos(a)*1.96, y=2.6+Math.sin(a)*1.25
            const inset=dep-Math.sign(dep)*.28
            const color=k===5?gold:[cream,edge,'#dda479'][k%3]
            // Rotate each block around the front plane’s normal.
            const arr=[color,x,y,inset,.43,.38,.25,0,0,Math.atan2(Math.cos(a)*1.22,Math.sin(a)*1.96)]
            if(side===1||side===3){arr[1]=inset;arr[3]=x;arr[7]=Math.PI/2}
            set(false,archSlab,...arr)
          }
          for(const w of [-5.7,-3.65,3.65,5.7]){
            const inward=-Math.sign(dep)
            band(shell,wood,w,3.93,1.36,2.55,.14,inward*.16)
            band(shell,gold,w,3.93,1.22,2.38,.06,inward*.265)
            band(shell,edge,w,2.72,1.51,.13,.37,inward*.21)
            const tile=tileFor(side,w)
            walls.print(root,side,w,3.93,dep+inward*.323,1.16,2.29,sheetFor(wing),tile,
              wing==='garden'&&tile>=2?libraryArt[tile-2].title:'')
          }
        }
      }else{
        band(shell,wall,0,H/2,a*2,H,.24)
        band(shell,mortar,0,.19,a*2,.38,.29)
        const inner=-Math.sign(dep)
        wallRow++
        // The cinema's real projector and articulated acoustic walls get
        // their own mounting coordinates; don't draw hidden art behind them.
        if(sector.id!=='classroom')for(const k of [-2.65,0,2.65]){
          band(shell,wood,k,2.15,1.95,2.64,.33,inner*.06)
          band(shell,gold,k,2.18,1.84,2.52,.085,inner*.302)
          band(shell,'#e2c38e',k,2.18,1.74,2.42,.04,inner*.355)
          band(shell,edge,k,.91,2.12,.13,.43,inner*.10)
          const lesson=sector.id==='garden'&&side===2&&gallery.find(item=>item.x===k)
          if(lesson){
            walls.print(root,side,k,2.18,dep+inner*.39,1.7,2.38,lesson.src,0,lesson.title,1,
              lesson.src.replace('.webp','-preview.webp'))
            continue
          }
          const col=1+Math.sign(k)*(side<2?1:-1)
          const page=sector.id==='library'&&side===2&&k>=0?libraryArt[col]:null
          if(page)walls.print(root,side,k,2.18,dep+inner*.39,1.7,2.38,page.src,0,page.title,1)
          else if(!(sector.id==='studio'&&side===1&&k===0))
            walls.print(root,side,k,2.18,dep+inner*.39,1.7,2.38,interior,wallRow*3+col,'',3)
        }
        if(sector.id==='library'&&side===2)
          walls.names.push([sign(side,titles.library,3.87,dep+inner*.44,3.18)])
      }
      band(shell,edge,0,H-.11,a*2,.3,.46)
    }
    // Finished ceilings on all wings. The atrium and Sun Court have real
    // apertures with depth and rafters so visitors can look straight up.
    if(sector.id==='atrium'||sector.id==='garden'){
      const hole=sector.id==='atrium'?3.15:3.45, span=a-hole
      for(const s of [-1,1]){
        shell(cream,s*(a+hole)/2,H,0,span,.22,2*a)
        shell(cream,0,H,s*(a+hole)/2,2*hole,.22,span)
        shell(wood,s*hole,H+.2,0,.13,.7,hole*2)
        shell(wood,0,H+.2,s*hole,hole*2,.7,.13)
      }
      if(sector.id==='atrium') for(let j=-2;j<=2;j++){
        shell(wood,0,H+.56,j*1.2,2*hole,.16,.08)
        shell(wood,j*1.2,H+.55,0,.08,.14,2*hole)
      }
    }else{
      shell(cream,0,H,0,a*2,.22,a*2)
      for(let j=-2;j<=2;j++) shell(wood,j*2,H-.19,0,.12,.22,a*2)
    }
    function pendant(x,z){
      if(gpu&&!lite&&sector.id==='atrium')return
      round('#3e322b',x,H-.43,z,.022,.84,.022)
      round(gold,x,H-.08,z,.126,.071,.126)
      set(true,pendantShade,'#724b2f',x,H-1.17,z,1.21,.96,1.21)
      round(gold,x,H-1.143,z,.375,.028,.375)
      round('!#ffe6b7',x,H-1.178,z,.298,.025,.298)
      round('#4c2a21',x,H-.82,z,.109,.07,.109)
    }
    function plant(x,z,y=0,size=1){
      const k=size*.41
      set(true,vessel,'#9a5034',x,y,z,k,.62*size,k)
      round('#59392b',x,y+.52*size,z,k*.66,.055*size,k*.66)
      round('#ba7550',x,y+.41*size,z,k*.83,.032*size,k*.83)
      round('#5e4931',x,y+.525*size,z,k*.60,.02*size,k*.60)
      set(true,stem,'#647045',x,y+.88*size,z,size,.78*size,size)
      const count=lite?11:19
      for(let i=0;i<count;i++){
        const r=i*2.399
        const length=(.39+(i%4)*.095)*size
        const high=y+(.69+i/count*.61)*size
        const lean=(i%4)*.13-.32, width=(.46+(i%3)*.085)*size
        set(true,foliage,['#4d623e','#637744','#788555','#3f624c'][i%4],x,high,z,width,1.2*size,length,r,lean)
      }
    }
    function bench(x,z,w){
      for(const s of [-1,1]) decor(wood,x+s*w*.35,.25,z,.14,.49,.55)
      decor('#a07147',x,.53,z,w,.13,.91)
      decor(gold,x,.465,z+.37,w,.026,.06)
    }
    for(const seat of stools)if(seat.room===sector.id){
      const x=seat.x-sector.x,z=seat.z-sector.z
      for(const s of [-1,1])for(const t of [-1,1]){
        decor(wood,x+s*.143,.21,z+t*.143,.047,.42,.047)
        decor(gold,x+s*.143,.035,z+t*.143,.049,.048,.049)
      }
      round(wood,x,.39,z,.265,.063,.265)
      round(gold,x,.425,z,.269,.014,.269)
      round(seat.room==='studio'?terraTile:oliveTile,x,.457,z,.256,.059,.256)
      round(wood,x,.492,z,.047,.012,.047)
    }
    if(sector.id==='atrium'){
      for(const o of obstacles.atrium.slice(1)) plant(o[0],o[1],0,1.65)
      set(true,oct,'#48362d',0,.09,0,1.31,.18,1.31,Math.PI/8)
      set(true,oct,'#a96f50',0,.25,0,1.24,.22,1.24,Math.PI/8)
      set(true,oct,ivoryTile,0,.37,0,1.27,.10,1.27,Math.PI/8)
      set(true,oct,'#3e7773',0,.435,0,1.08,.043,1.08,Math.PI/8)
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8
        set(true,floral,i%2?gold:darkTile,Math.cos(a)*1.2,.25,Math.sin(a)*1.2,.085,.085,.085)
        set(true,floral,i%2?'#74a9a2':'#69a197',Math.cos(a)*.71,.463,Math.sin(a)*.71,.09,.013,.048,a)
      }
      set(true,bowl,'#38645c',0,0,0,1,1,1)
      round('#387879',0,.964,0,.393,.011,.393)
      for(const [r,h] of [[.297,.49],[.197,.569],[.161,.69],[.458,.946],[.465,.98],[.102,1.21],[.085,1.284]]){
        set(true,bezel,gold,0,h,0,r,r,r,0,Math.PI/2)
      }
      for(let j=0;j<8;j++){
        const theta=(j+.5)*Math.PI/4,x=Math.cos(theta),z=-Math.sin(theta)
        set(true,waterCourse,j%2?'#aadbd8':'#d0f4ec',0,0,0,1,1,1,theta)
        set(true,floral,gold,x*.105,1.228,z*.105,.038,.038,.038)
        for(const r of [.072,.135])set(true,bezel,'#94c3b3',x*.806,.461,z*.806,r,r,r,theta,Math.PI/2)
        for(let j=0;j<3;j++)set(true,floral,'!#caf1e5',x*(.78+j*.042),.492+j%2*.033,z*(.78+j*.032),.009,.014,.009)
      }
      // Beveled brass lantern and colored glazing at the skylight.
      for(let k=0;k<8;k++){
        const a=k*Math.PI*.25
        set(true,oct,'#895c39',Math.cos(a)*2.84,H+.25,Math.sin(a)*2.84,.18,.63,.18)
        set(true,floral,'!#e6a753',Math.cos(a)*2.84,H+.60,Math.sin(a)*2.84,.21,.18,.21)
      }
      for(const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5]]) pendant(x,z)
      for(const i of [-1,1])for(const j of [-1,1]){
        shell(wood,i*5.9,H-.23,j*5.5,3.12,.18,.15)
        shell(wood,i*5.4,H-.22,j*6.12,.15,.18,3.4)
        shell(rimStone,i*5.9,H-.34,j*5.5,.37,.18,.37)
      }
    }
    if(sector.id==='library'){
      // A real reading table, not a desk-sized cube. Bronze slides, modesty
      // panel, moulded timber sides and two stationary trays sit below the top.
      for(const sign of [-1,1]){
        decor('#553222',0,.448,sign*3,3.62,.18,.73)
        for(const x of [-1.37,-.42,.42,1.37]){
          decor('#673d27',x,.42,sign*2.621,.80,.134,.04)
          decor(gold,x,.42,sign*2.593,.21,.028,.033)
        }
        decor('#553222',0,.56,sign*3,3.82,.03,.929)
        decor(gold,0,.566,sign*2.53,3.79,.016,.015)
      }
      for(const [x,z,w,d] of obstacles.library){
        const lx=x-sector.x
        if(w<1){
          decor(wood,lx,1.36,z,1,2.7,3.6)
          for(let shelf=0;shelf<4;shelf++){
            decor(gold,lx+.55,.32+shelf*.57,z,.11,.065,3.49)
            for(let j=0;j<(lite?9:16);j++){
              const count=lite?9:16
              decor(['#204c51','#d4a873','#762f31','#627350'][j%4],lx+.6,.52+shelf*.57,z-1.52+j*3.04/(count-1),.17,.28+(j%4)*.047,2.42/count)
            }
          }
        }else{
          bench(lx,z,w*2)
          for(let j=-1;j<2;j++){
            if(z<0&&j>=0)continue
            const ix=lx+j*.72,iz=z-.026*j,a=.16*j
            for(let k=0;k<(j===0?1:2);k++){
              const y=.600+k*.052,tone=[jade,darkTile,terraTile][(j+1+k)%3]
              decor(tone,ix,y,iz,.235,.007,.306,a)
              decor(ivoryTile,ix,y+.021,iz,.222,.035,.293,a)
              decor(tone,ix,y+.042,iz,.235,.007,.306,a)
              decor(tone,ix-.114*Math.cos(a),y+.021,iz+.114*Math.sin(a),.012,.044,.306,a)
            }
          }
        }
      }
      if(lite){
        decor('#5b3426',-4.58,1.5,0,.59,3,2.47)
        for(let row=0;row<5;row++){
          const y=.28+row*.54
          decor(edge,-4.22,y,0,.18,.065,2.3)
          for(let j=0;j<14;j++)decor([jade,ivoryTile,terraTile,darkTile,oliveTile][j%5],-4.16,y+.23,-1.02+j*.153,.095,.25+(j%4)*.047,.115)
        }
      }
      pendant(0,-2.8);pendant(0,2.8)
    }
    if(sector.id==='studio'){
      for(const [x,z] of obstacles.studio.slice(0,2)){
        const lx=x-sector.x;bench(lx,z,2.1)
        decor('#353a37',lx,.88,z,.75,.64,.11)
        decor('!#8dab98',lx,.91,z+.066,.68,.49,.026)
        decor(wood,lx,.66,z+.35,.55,.04,.23)
      }
      for(let i=0;i<6;i++){
        decor(i%2?gold:ivoryTile,3.5,1.48+i*.13,-1.42+i*.225,.034,.023,.53)
        decor('#9e7e52',3.5,1.5+i*.13,.96-i*.07,.038,.026,.21)
      }
      decor(wood,3.7,1.64,0,.28,2.6,3.85)
      decor('#21463e',3.52,1.68,0,.06,2.2,3.52)
      walls.print(root,1,0,1.68,3.47,1.45,2.03,interior,4,'',3)
      pendant(1,0)
    }

    if(sector.id==='classroom'){
      // Matte proscenium: the projection remains visible through the portal,
      // even when the detailed chair and projector assemblies aren't loaded.
      shell('#241c22',0,2.12,-4.54,9.8,4.24,.4)
      shell(wood,0,2.45,-4.28,5.84,2.76,.15)
      shell(gold,0,2.45,-4.195,5.61,2.54,.042)
      shell('#15181e',0,2.45,-4.167,5.56,2.50,.042)
      const plate=eclipsePlate(high,lite)
      root.add(plate);textures.push(plate.material.map);signs.push([plate.geometry,plate.material])
      for(const s of [-1,1]){
        for(let i=0;i<10;i++){
          const x=s*(2.97+i*.19)
          set(false,cylinder,i%2?'#582130':'#7b2730',x,2.08,-4.21,.136,4.10,.17)
        }
        for(const z of [-3.32,-.58,2.22]){
          shell(wood,s*4.61,2,z,.14,3.25,2.02)
          for(let j=-5;j<=5;j++)shell('#4a3032',s*4.49,2,z+j*.17,.09,3.18,.125)
          shell(gold,s*4.41,3.39,z,.13,.13,1.27)
          shell('!#ffde9e',s*4.32,3.35,z,.118,.052,1.12)
          const col=[-3.32,-.58,2.22].indexOf(z)
          const tile=s>0?3+col:8-col
          shell(gold,s*4.38,1.95,z,.04,2.31,1.67)
          walls.print(root,s>0?1:3,z,1.95,s*4.34,1.59,2.226,interior,tile,'',3)
        }
        shell('#6a2832',s*2.1,.021,-1,3.55,.027,3.44)
        shell(gold,s*.365,.042,-1,.032,.009,3.42)
        for(let j=0;j<8;j++)shell('!#ffcc7a',s*.43,.046,.52-j*.41,.041,.013,.078)
      }
      pendant(-2.4,.6);pendant(2.4,.6)
    }
    if(sector.id==='garden'){
      for(const [x,z,w,d] of obstacles.garden){
        decor('#744631',x,.19,z-sector.z,w*2,.37,d*2)
        inPlanter=!!planter&&z===obstacles.garden[2][1]
        plant(x,z-sector.z-.59,w<1.1?.47:.37,1.22)
        inPlanter=false
        if(w<1.1) plant(x,z-sector.z+.8,.47,1.27)
      }
      for(const s of [-1,1]){
        pendant(s*3.9,3.9)
        decor('#553222',2.65*s,.40,0,2.025,.14,4.025)
        for(const i of [-1,1]){
          decor('#b08064',2.65*s,.46,i*1.91,2.10,.12,.12)
          decor('#b08064',2.65*s+i*.96,.46,0,.12,.12,3.81)
        }
      }
    }
    function batch(map,parent){
      for(const {geo,color,data} of map.values()){
        const mesh=new T.InstancedMesh(geo,mat(color),data.length)
        data.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
        mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()
        if(gpu&&!lite){
          mesh.receiveShadow=!mesh.material.isMeshBasicMaterial
          // Roof and outer walls occlude all side-light at a wrong sun angle;
          // the roof gobo is baked. Dynamic casters are furniture and accents.
          mesh.castShadow=parent===props && mesh.receiveShadow
        }
        if(map===planter){mesh.visible=plantVisible;originals.push(mesh)}
        parent.add(mesh)
      }
      map.clear()
    }
    const find=discoveries[sector.id]
    if(find&&sector.id!=='library'){
      const [x,z]=[find.at[0]-sector.x,find.at[1]-sector.z]
      set(true,oct,'#563729',x,.09,z,.31,.17,.31)
      set(true,fluted,sector.color,x,.39,z,.23,.58,.23)
      set(true,oct,ivoryTile,x,.72,z,.36,.105,.36)
      if(sector.id==='garden'){
        // An engraved brass dial around the Quiet Bell, below the original
        // bell foot. Reuse the shelf boxes and cylinders in both renderers.
        round(gold,x,.778,z,.335,.01,.335)
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6
          decor(wood,x+.27*Math.sin(a),.786,z+.27*Math.cos(a),.014,.007,j%3?.053:.096,a)
        }
        round(wood,x,.793,z,.191,.038,.191)
        round(gold,x,.83,z,.175,.04,.175)
        set(true,sphere,'#dfa644',x,.842,z,.15,.145,.15)
        round(gold,x,1.001,z,.018,.095,.018)
        round('#f4ce84',x,1.047,z,.054,.024,.054)
      }
      if(sector.id==='studio'){
        // A real clapper, contrast striping and the two chalk lines face west.
        decor(wood,x,.79,z,.18,.035,.52)
        decor('#24322e',x,.96,z,.045,.32,.45)
        decor(wood,x,1.151,z,.055,.052,.45)
        for(let j=0;j<5;j++)set(true,box,cream,x-.032,1.151,z-.18+.09*j,.008,.051,.04,0,-.41)
        for(const y of [.90,1.018])decor(cream,x-.024,y,z,.006,.006,.38)
        decor(cream,x-.024,.96,z,.006,.12,.006)
      }
    }
    for(const [x,z,w,d] of obstacles[sector.id]){
      const shadow=new T.Mesh(shadowGeo,shadowMat);shadow.position.set(x-sector.x,.008,z-sector.z)
      shadow.scale.set(w*3.3,1,d*3.2);root.add(shadow)
    }
    batch(sets[0],root)
    // Culling a room by its walls alone still draws geometry hidden behind
    // opaque partitions. Its connecting portal has to be in frame as well.
    const gate=sector.portal&&new T.Box3().setFromCenterAndSize(
      new T.Vector3(sector.portal[0],1.74,sector.portal[1]),
      new T.Vector3(sector.x?.86:3.25,3.57,sector.z?.86:3.25))
    return {root,props,bounds,gate,activate(){
      if(sets[1].size)batch(sets[1],props)
      if(planter?.size)batch(planter,props)
      if(sector.id==='classroom'&&!projector)prepare(true)
    }}
  }
  for(const s of sectors) byId[s.id]=zone(s)
  // No costly construction in a movement frame, even without an idle API.
  // The staging group stays invisible until all four rows are complete.
  let build=null,idle=null,timer=null,urgent=false
  function* assemble(){
    const group=new T.Group()
    group.visible=false
    byId.classroom.props.add(group)
    const result=yield* assembleScreeningRoom(group,{gpu,lite,high})
    const precompute=onWarm(group)
    if(precompute?.next)yield* precompute
    group.visible=true
    return result
  }
  function schedule(){
    if(!urgent&&globalThis.requestIdleCallback)idle=requestIdleCallback(slice,{timeout:240})
    else timer=setTimeout(slice,0)
  }
  function slice(deadline){
    timer=idle=null
    if(!alive||!build)return
    const start=performance.now(),budget=Math.min(lite?2.8:4.5,Math.max(1,deadline?.timeRemaining?.()??5))
    do{
      const part=build.next()
      if(part.done){
        projector=part.value;build=null
        if(byId.classroom.root.visible&&byId.classroom.props.visible)onTexture()
        return
      }
    }while(performance.now()-start<budget&&!globalThis.navigator?.scheduling?.isInputPending?.())
    schedule()
  }
  function prepare(prioritize){
    if(!alive||projector)return
    if(prioritize&&!urgent){
      urgent=true
      if(idle!=null){globalThis.cancelIdleCallback?.(idle);idle=null}
    }
    if(!build)build=assemble()
    if(idle==null&&timer==null)schedule()
  }
  if(!saveData&&globalThis.requestIdleCallback)prepare(false)
  const vp=new T.Matrix4(),frustum=new T.Frustum()
  let active=0
  const studies=Object.fromEntries(sectors.map(s=>[s.id,walls.studies.get(byId[s.id].root)||[]]))
  return {scene,studies,sunPlant(show){plantVisible=show;for(const mesh of originals)mesh.visible=show},propLayer(id){return byId[id]?.props},update(camera,here,p,t=0){
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    active=0
    for(const s of sectors){
      const z=byId[s.id]
      const nearDoor=s.portal && Math.hypot(p.x-s.portal[0],p.z-s.portal[1]) < 5
      const opposite=s.portal&&here.portal&&s.portal[0]===-here.portal[0]&&s.portal[1]===-here.portal[1]
      const aligned=opposite&&(s.x?Math.abs(p.z):Math.abs(p.x))<1.75
      const field=byId[here.id]
      const portalVisible=(!z.gate||frustum.intersectsBox(z.gate))&&(!field.gate||frustum.intersectsBox(field.gate))
      const draw=frustum.intersectsBox(z.bounds)&&(s.id===here.id||portalVisible&&(here.id==='atrium'||s.id==='atrium'||aligned))
      z.root.visible=draw
      if(s.id==='classroom')z.props.visible=here.id===s.id||nearDoor
      if(draw){active++;if(nearDoor||!s.portal||here.id===s.id)z.activate()}
    }
    walls.update(camera,frustum,here,byId.atrium.root)
    if(projector&&byId.classroom.root.visible&&byId.classroom.props.visible){
      for(const [i,r] of projector.rotors.entries())r.rotation.x=t*(i?.68:.94)
    }
    return active
  },dispose(){
    alive=false;walls.dispose()
    if(idle!=null)globalThis.cancelIdleCallback?.(idle)
    if(timer!=null)clearTimeout(timer)
    build?.return();build=null
    const finished=new Set()
    scene.traverse(node=>{
      if(node.isInstancedMesh)node.dispose()
      if(node.userData.theatre&&!node.userData.plate){finished.add(node.material);finished.add(node.geometry)}
    })
    finished.forEach(r=>r.dispose())
    signs.forEach(([g,m])=>{g.dispose();m.dispose()});materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());sun.shadow.dispose();scene.clear()
  }}
}
