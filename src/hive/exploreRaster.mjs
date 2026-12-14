import {roofLight,contactTint} from './atriumMaterials.mjs'
/**
 * Canvas fallback for machines that refuse WebGL. Same geometry, collision
 * and camera, but only the proxy models, a smaller buffer, and no animation
 * when stationary. Clip at the eye before projecting to avoid wall holes.
 */
export function rasterizer(canvas, world) {
  const ctx=canvas.getContext('2d',{alpha:false});
  if (!ctx) throw Error('Canvas unavailable');
  const lut=new Uint8ClampedArray(1024);
  for(let i=0;i<1024;i++)lut[i]=255*(i/1023)**(1/2.2);
  const cooked=new WeakMap()
  function compile(mesh){
    const {position,color}=mesh.geometry.attributes;
    const encoded=new Uint8Array(color.array.length)
    for(let i=0;i<encoded.length;i++)encoded[i]=lut[Math.round(color.array[i]*1023)]
    return {mesh, pos:position.array, index:mesh.geometry.index.array,
      color:encoded,
      clip:new Float32Array(position.array.length), masks:new Uint8Array(position.count)};
  }
  let w,h,frame,zBuffer,out;
  const a={},b={},c={},t1={},t2={};
  let near=world.camera.near;
  let surface=null, floor=false, wall=false,wood=false, rgb=null
  let motionBudget=0, pressure=0, spare=0
  function get(p,coords,colors,uv,i){
    p.x=coords[i];p.y=coords[i+1];p.z=coords[i+2];
    p.r=colors[i];p.g=colors[i+1];p.b=colors[i+2];
    const j=i/3*2;p.u=uv?.[j]||0;p.v=uv?.[j+1]||0;return p;
  }
  function cut(p,q,r){
    const f=(near-p.z)/(q.z-p.z);
    r.x=p.x+(q.x-p.x)*f;r.y=p.y+(q.y-p.y)*f;r.z=near;
    r.r=p.r+(q.r-p.r)*f;r.g=p.g+(q.g-p.g)*f;r.b=p.b+(q.b-p.b)*f;
    r.u=p.u+(q.u-p.u)*f;r.v=p.v+(q.v-p.v)*f;
    return r;
  }
  function tri(A,B,C) {
    const za=1/A.z,zb=1/B.z,zc=1/C.z;
    const ax=(A.x*za+1)*w*.5, ay=(1-A.y*za)*h*.5;
    const bx=(B.x*zb+1)*w*.5, by=(1-B.y*zb)*h*.5;
    const cx=(C.x*zc+1)*w*.5, cy=(1-C.y*zc)*h*.5;
    const x1=bx-ax,y1=by-ay,x2=cx-ax,y2=cy-ay;
    const det=x1*y2-x2*y1;
    if(det>=-.001)return;
    const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5));
    const right=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5));
    const top=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5));
    const bottom=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));
    if(left>right||top>bottom)return;
    const ux=y2/det,uy=-x2/det,vx=-y1/det,vy=x1/det;
    let u0=(left+.5-ax)*ux+(top+.5-ay)*uy,v0=(left+.5-ax)*vx+(top+.5-ay)*vy;
    for(let y=top;y<=bottom;y++,u0+=uy,v0+=vy){
      let u=u0,v=v0,idx=y*w+left;
      for(let x=left;x<=right;x++,idx++,u+=ux,v+=vx){
        if(u<-.00001 || v<-.00001 || u+v>1.00001)continue;
        const z=za+(zb-za)*u+(zc-za)*v;
        if(z<=zBuffer[idx])continue;
        zBuffer[idx]=z;
        const f=u*zb/z,g=v*zc/z, i=idx*4;
        let tint=1,sun=0
        let red=1,green=1,blue=1
        if(surface||floor||rgb){
          const tx=A.u+(B.u-A.u)*f+(C.u-A.u)*g
          const ty=A.v+(B.v-A.v)*f+(C.v-A.v)*g
          if(rgb){
            const a=4*(((Math.floor(ty*512)&511)<<9)+(Math.floor(tx*512)&511))
            red=rgb[a]/255;green=rgb[a+1]/255;blue=rgb[a+2]/255
          }
          if(surface){
            const ix=Math.floor(tx*256)&255, iy=Math.floor(ty*256)&255
            tint=surface[(iy<<8)+ix]
          }
          if(floor){
            const xw=tx*2.10,zw=ty*2.10
            let contact=contactTint(xw,zw)
            if(world.shadow){
              const dx=xw-world.shadow.x-.085,dz=zw-world.shadow.z+.075
              contact*=1-.68*Math.max(0,1-dx*dx*3.86-dz*dz*6.9)
            }
            tint*=contact;sun=roofLight(xw,zw)*contact*1.44
          }else if(wall){
            const u=Math.abs(tx*4.8),v=ty*4.8
            if(v>0&&v<6.6){
              tint*=.6+.4*Math.min(1,Math.min(v,6.6-v)*.69)
              sun=.98/(1+9*(u-2.17)**2+3.5*(v-2.14)**2)
            }
          }else if(wood){
            // Pool of light from the green reading lamp; a second, sharper
            // shadow is cast by the cover and the foot of the brass stem.
            const u=tx*1.42+12.60,v=ty*1.42+2.84
            if(Math.abs(u)<1.42&&Math.abs(v)<.75){
              const l=u+.33,m=v+.20,q=(l*l+m*m)
              const edge=Math.max(Math.abs(u+.10*v)/.096,Math.abs(v-.10*u)/.126)
              const occlusion=1-.52*Math.max(Math.min(1,Math.max(0,6.7*(1.06-edge))),Math.max(0,1-q*58))
              sun=occlusion*.83/(1+6.5*q)
              tint*=occlusion*.87
            }
          }
        }
        out[i]=(A.r+(B.r-A.r)*f+(C.r-A.r)*g)*tint*red+sun*61
        out[i+1]=(A.g+(B.g-A.g)*f+(C.g-A.g)*g)*tint*green+sun*48
        out[i+2]=(A.b+(B.b-A.b)*f+(C.b-A.b)*g)*tint*blue+sun*29
      }
    }
  }
  function clipped(A,B,C) {
    if (B.z<near)tri(C,cut(C,A,t1),cut(B,C,t2));
    else if(C.z<near)tri(B,cut(B,C,t1),cut(A,B,t2));
    else {
      const p=cut(A,B,t1),q=cut(A,C,t2);
      tri(p,B,C);tri(p,C,q);
    }
  }
  return function render(width,height,moving=false,start=performance.now(),preview=false) {
    near=world.camera.near
    if(!motionBudget)motionBudget=width<900?68000:96000
    const base=width<900?Math.min(68000,motionBudget):motionBudget
    const target=moving?base:preview?(width<900?92000:128000):(width<900?265000:380000)
    const ratio=Math.min(1,Math.sqrt(target/(width*height)));
    const W=Math.max(1,Math.round(width*ratio)),H=Math.max(1,Math.round(height*ratio));
    if(w!==W||h!==H){
      w=canvas.width=W;h=canvas.height=H;
      frame=ctx.createImageData(w,h);out=frame.data;zBuffer=new Float32Array(w*h);
    }
    zBuffer.fill(0);
    const sky=world.sky;
    for(let i=0;i<out.length;i+=4){
      out[i]=sky>>16;out[i+1]=(sky>>8)&255;out[i+2]=sky&255;out[i+3]=255;
    }
    const m=world.clip.elements;
    for(const {mesh} of world.batches){
      if(!mesh.visible)continue
      if(!cooked.has(mesh)) cooked.set(mesh,compile(mesh))
      const {pos,index,color,clip,masks}=cooked.get(mesh)
      surface=world.mats[mesh.kind];rgb=mesh.rgb;floor=mesh.kind==='floor';wall=mesh.kind==='wall';wood=mesh.kind==='wood'
      for(let i=0,j=0;i<pos.length;i+=3,j++){
        const x=pos[i],y=pos[i+1],z=pos[i+2];
        const X=clip[i]=m[0]*x+m[4]*y+m[8]*z+m[12];
        const Y=clip[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
        const Z=clip[i+2]=m[3]*x+m[7]*y+m[11]*z+m[15];
        masks[j]=(Z<near?1:0)|(X<-Z?2:0)|(X>Z?4:0)|(Y<-Z?8:0)|(Y>Z?16:0);
      }
      for(let i=0;i<index.length;i+=3){
        const u=index[i],v=index[i+1],s=index[i+2];
        if(masks[u]&masks[v]&masks[s])continue;
        get(a,clip,color,mesh.uvs,u*3);get(b,clip,color,mesh.uvs,v*3);get(c,clip,color,mesh.uvs,s*3);
        if(a.z<near)clipped(a,b,c);
        else if(b.z<near)clipped(b,c,a);
        else if(c.z<near)clipped(c,a,b);
        else tri(a,b,c);
      }
    }
    ctx.putImageData(frame,0,0);
    if(moving){
      const cost=performance.now()-start
      pressure=cost>55?pressure+2:cost>30?pressure+1:Math.max(0,pressure-1)
      // Count all interactive work, including room conversion. Increase the
      // budget again only after sustained headroom, not one cheap frame.
      spare=cost<15?spare+1:0
      if(spare>=48){
        spare=0;motionBudget=Math.min(width<900?68000:96000,Math.round(motionBudget*1.14))
      }
      if(pressure>=4){
        motionBudget=Math.max(34500,Math.round(motionBudget*(cost>55?.68:.81)));pressure=0
      }
    }
  };
}
