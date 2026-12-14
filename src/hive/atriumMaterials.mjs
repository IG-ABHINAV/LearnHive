// A single world-space scale is used by the GPU and software paths. No
// camera-space noise: grain, mortar and sun streaks stay attached to the room.
export const surfaceScale={floor:1/2.10,wall:1/4.8,wood:1/1.42,stone:1/2.8}
export const matChannels=['floor','wall','wood','stone']
export const surfaceUV=(p,n,kind)=>{
  const m=surfaceScale[kind],x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z)
  return y>=x&&y>=z?[p.x*m,p.z*m]:x>z?[p.z*m,p.y*m]:[p.x*m,p.y*m]
}
export function loadCPUTextures(onTexture){
  let running=true
  const out={}
  for(const key of matChannels){
    const img=new Image()
    img.onload=()=>{
      if(!running)return
      const c=document.createElement('canvas');c.width=c.height=256
      const ctx=c.getContext('2d',{willReadFrequently:true})
      if(!ctx)return
      ctx.drawImage(img,0,0,256,256)
      const rgba=ctx.getImageData(0,0,256,256).data
      const data=new Float32Array(65536)
      for(let p=0,i=0;p<data.length;p++,i+=4){
        const v=rgba[i]
        data[p]=key==='floor'?Math.min(1.22,v/200):Math.max(.69,Math.min(1.16,1+(v-215)/(key==='wood'?206:153)))
      }
      out[key]=data;onTexture()
    }
    img.src='/explore/mats/'+key+'.webp'
  }
  return {out,dispose(){running=false}}
}

// A baked skylight footprint. A grid plane at fixture height occludes daylight,
// based on the world-space rays from a finite four-sided roof opening.
export function roofLight(wx,wz){
  const x=wx-.26,z=wz-1.72
  const major=.89*x+.456*z,minor=-.456*x+.89*z
  const e=Math.max(Math.abs(major)/3.33,Math.abs(minor)/2.72)
  const edge=Math.max(0,Math.min(1,(1.16-e)*5.75))
  const grid=(q,step)=>{
    const notch=Math.abs(q/step-Math.round(q/step))*step
    return .22+.78*Math.min(1,notch/.14)
  }
  return edge*grid(major-.19,1.2)*grid(minor+.25,1.2)
}

// Contact occlusion approximates the same fixture shadows that the WebGL build
// paints under the fountain and pots. It is evaluated only on the main floor.
export function contactTint(x,z){
  const radial=(u,v,r2)=>Math.max(0,1-(u*u+v*v)/r2)
  const fountain=radial(x+.23,z+.12,3.25)
  const potA=radial(x+5.05,z+5.1,1.72),potB=radial(x-5.16,z-5.1,1.72)
  const boundary=Math.max(Math.abs(x),Math.abs(z))
  const shade=boundary>8?1:1-.42*Math.max(0,(boundary-4)*.25)
  return shade*(1-.53*Math.max(fountain,potA,potB))
}
