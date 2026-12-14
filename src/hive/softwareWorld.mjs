import * as T from 'three'
import {makeCampus} from './ExploreWorld.js'
import {sectorAt} from './explorePlan.mjs'
import {buildCast} from './exploreLens.mjs'
import {surfaceUV} from './atriumMaterials.mjs'

export function adapter(mats,game,report){
  const models=new WeakMap(), localMaps=new WeakMap()
  function image(source){
    if(!source)return
    if(localMaps.has(source))return localMaps.get(source)
    const c=document.createElement('canvas');c.width=c.height=512
    const ctx=c.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(source,0,0,512,512)
    const data=ctx.getImageData(0,0,512,512).data
    localMaps.set(source,data);return data
  }
  // Same animated skeleton as WebGL. The CPU path skins only the visible
  // guide's 6,950 triangles, and keeps the buffers allocated between steps.
  function physical(o,animated){
    let entry=models.get(o)
    const src=o.geometry.attributes.position
    if(!entry||entry.source!==o.material.map?.image){
      const uv=o.geometry.attributes.uv
      const source=o.material.map?.image
      const mat=o.material
      const color=mat.color.toArray()
      let l=1.03
      const rgb=source&&uv?image(source):null
      const values=new Float32Array(src.count*3),colors=new Float32Array(src.count*3)
      const nm=o.geometry.attributes.normal
      normals.getNormalMatrix(o.matrixWorld)
      for(let i=0;i<src.count;i++){
        o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld).toArray(values,3*i)
        if(nm&&!mat.isMeshBasicMaterial){
          v.fromBufferAttribute(nm,i).applyNormalMatrix(normals)
          const nd=Math.max(0,v.dot(sun))
          l=animated?.79+nd*.43+Math.max(0,v.y)*.16:.62+nd*.54+Math.max(0,v.y)*.29
          if(mat.metalness>.45)l*=.71+1.50*Math.pow(nd,4)+.31*Math.pow(1-Math.abs(v.y),6)
          if(o.userData.theatre){
            const key=Math.max(0,.75*v.x+.53*v.y-.38*v.z)
            l=.30+.78*key+.25*Math.max(v.y,0)+.10*nd
            if(mat.metalness>.44)l+=.99*Math.pow(key,10)+.51*Math.pow(1-Math.abs(v.y),9)
            if(Math.abs(p.x)>.45)l*=.67+.20*Math.min(1,p.y)
          }
        }
        for(let c=0;c<3;c++)colors[3*i+c]=Math.min(1,color[c]*l)
      }
      entry={source,mesh:{visible:true,rgb,uvs:uv?.array,geometry:{attributes:{position:{array:values,count:src.count},
        color:{array:colors}},index:{array:o.geometry.index?.array||Uint32Array.from({length:src.count},(_,i)=>i)}}}}
      models.set(o,entry)
    }else if(animated){
      const arr=entry.mesh.geometry.attributes.position.array
      for(let i=0;i<src.count;i++)o.getVertexPosition(i,p).applyMatrix4(o.matrixWorld).toArray(arr,3*i)
    }
    state.batches.push(entry)
  }
  const campus=makeCampus(true,{onTexture:()=>game.wake(),onWarm:function*(group){
    group.updateWorldMatrix(true,true)
    const meshes=[]
    group.traverse(o=>{if(o.userData.theatre)meshes.push(o)})
    for(const mesh of meshes){
      physical(mesh,false);state.batches.pop()
      yield
    }
  }}),camera=new T.PerspectiveCamera(69,1,.1,62)
  const cast=buildCast(campus,game,'lite',report,false)
  const clip=new T.Matrix4()
  const adapted=new Map()
  const plaques=[]
  const a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3(),pos=new T.Vector3()
  const normalMatrix=new T.Matrix3(),ev=new T.Vector3()
  const state={camera,clip,batches:[],sky:0xbee6eb,mats}
  const temp=new T.Matrix4(),wm=new T.Matrix4(),normals=new T.Matrix3()
  const p=new T.Vector3(),v=new T.Vector3(),sun=new T.Vector3(-6,10,7).normalize()
  const c=new T.Color()
  // A batch can span all four sides of an atrium. Transform only visible
  // instances on the software path; retain the original WebGL instancing.
  function partition(o){
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
    const parts=[]
    for(let at=0;at<o.count;at++){
      o.getMatrixAt(at,temp);wm.multiplyMatrices(o.matrixWorld,temp)
      parts.push({at,bound:o.geometry.boundingBox.clone().applyMatrix4(wm),cached:null})
    }
    return parts
  }
  function transform(o,first=0,count=o.count){
    const src=o.geometry.attributes.position,normal=o.geometry.attributes.normal
    const sx=o.geometry.index?.array||Uint32Array.from({length:src.count},(_,i)=>i)
    const positions=new Float32Array(src.count*count*3)
    const colors=new Float32Array(positions.length)
    const kind=o.material.userData.surface,uvs=kind?new Float32Array(src.count*count*2):null
    const indices=count===1?sx:new Uint32Array(sx.length*count)
    const diffuse=!o.material.isMeshBasicMaterial
    for(let i=0;i<count;i++){
      o.getMatrixAt(first+i,temp);wm.multiplyMatrices(o.matrixWorld,temp);normals.getNormalMatrix(wm)
      for(let j=0;j<src.count;j++){
        const n=(i*src.count+j)*3
        p.fromBufferAttribute(src,j).applyMatrix4(wm).toArray(positions,n)
        let l=1.05
        if(diffuse){
          v.fromBufferAttribute(normal,j).applyNormalMatrix(normals)
          const warm=Math.max(0,v.dot(sun))
          const inHall=Math.max(Math.abs(p.x),Math.abs(p.z))<=8.1
          const edge=inHall ? Math.min(8-Math.abs(p.x),8-Math.abs(p.z)) : 1.8
          l=.34+warm*.43+Math.max(0,v.y)*.087+Math.min(.17,p.y*.038)
          if(edge<.5)l*=.81
          if(v.y<-.5)l*=.54
          if(!inHall&&p.y<.1)l*=.78
        }
        if(kind){
          if(!diffuse)v.fromBufferAttribute(normal,j).applyNormalMatrix(normals)
          const [u,t]=surfaceUV(p,v,kind)
          uvs[(i*src.count+j)*2]=u;uvs[(i*src.count+j)*2+1]=t
        }
        const shade=diffuse&&p.y<1?.91+Math.min(.09,p.y*.095):1
        c.copy(o.material.color).multiplyScalar(l*shade)
        colors[n]=Math.min(1,c.r);colors[n+1]=Math.min(1,c.g);colors[n+2]=Math.min(1,c.b)
      }
      if(count>1)for(let j=0;j<sx.length;j++)indices[i*sx.length+j]=i*src.count+sx[j]
    }
    return {mesh:{visible:true,kind,uvs,geometry:{attributes:{position:{array:positions,count:positions.length/3},
      color:{array:colors}},index:{array:indices}}}}
  }
  return {state,camera,cast, render(g,dt=.02){
    const p=g.player
    state.shadow=g.third&&g.focus==null?p:null
    cast.update(camera,g,dt)
    const current=g.focus>=3?sectorAt(0,-13):g.focus!=null?sectorAt(-13,-2.84):sectorAt(p.x,p.z)
    const active=campus.update(camera,current,p,g.filmTime)
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    campus.scene.updateMatrixWorld(true)
    const view=new T.Frustum().setFromProjectionMatrix(clip), sphere=new T.Sphere()
    state.batches.length=0;plaques.length=0
    campus.scene.traverseVisible(o=>{
      if(o.userData.campusSign){
        const {title,width}=o.userData.campusSign
        pos.setFromMatrixPosition(o.matrixWorld);ev.subVectors(camera.position,pos).normalize()
        n.set(0,0,1).applyNormalMatrix(normalMatrix.getNormalMatrix(o.matrixWorld))
        if(n.dot(ev)>.24){
          a.set(-width*.46,0,0).applyMatrix4(o.matrixWorld).project(camera)
          b.set(width*.46,0,0).applyMatrix4(o.matrixWorld).project(camera)
          if(a.z>-1&&a.z<1&&b.z>-1&&b.z<1)plaques.push({title, x:(a.x+b.x)/2,y:(a.y+b.y)/2,width:Math.abs(a.x-b.x),tilt:Math.atan2(a.y-b.y,b.x-a.x)})
        }
      }
      if(o.userData.theatre||o.userData.studyArt){
        if(view.intersectsObject(o))physical(o,!!o.userData.rotor)
        return
      }
      if(!o.isInstancedMesh)return
      if(o.boundingSphere&&!view.intersectsSphere(sphere.copy(o.boundingSphere).applyMatrix4(o.matrixWorld)))return
      if(o.count<2){
        if(!adapted.has(o))adapted.set(o,transform(o))
        state.batches.push(adapted.get(o))
      }else{
        if(!adapted.has(o))adapted.set(o,partition(o))
        for(const part of adapted.get(o)){
          if(!view.intersectsBox(part.bound))continue
          if(!part.cached)part.cached=transform(o,part.at,1)
          state.batches.push(part.cached)
        }
      }
    })
    for(const o of cast.extra){
      let visible=true
      o.traverseAncestors(a=>{if(!a.visible)visible=false})
      if(visible&&view.intersectsObject(o))physical(o,false)
    }
    if(cast.player.visible)for(const o of cast.actorMesh)physical(o,true)
    if(cast.desk.visible&&cast.desk.parent.parent.visible)for(const o of cast.volumes)physical(o,false)
    return active
  },paintPlaques(el){
    const ctx=el.getContext('2d')
    for(const label of plaques){
      const w=label.width*el.width*.5,h=w*.2
      if(w<24||w>el.width*1.1)continue
      if(cast.player.visible){
        // The software plaque is painted last. Don't paint it on the guide
        // when the character is between a doorway and the camera.
        ev.copy(cast.player.position);ev.y+=1.74;ev.project(camera)
        if(label.y-h/el.height<ev.y+.075&&Math.abs(label.x-ev.x)<label.width*.5+.27/camera.aspect)continue
      }
      ctx.save();ctx.translate((label.x+1)*el.width*.5,(1-label.y)*el.height*.5)
      ctx.rotate(label.tilt*.57)
      ctx.fillStyle='#4f2e20';ctx.fillRect(-w*.5,-h*.5,w,h)
      ctx.strokeStyle='#d3a066';ctx.lineWidth=1;ctx.strokeRect(-w*.5,-h*.5,w,h)
      ctx.font='bold '+Math.max(6,h*.61)+'px Georgia';ctx.fillStyle='#ffdda9';ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillText(label.title,0,0,w*.9);ctx.restore()
    }
  },dispose(){adapted.clear();cast.dispose();campus.dispose()}}
}
