"""Bake the Explore scene's original, tileable surface maps; no dependencies on remote assets."""
from pathlib import Path
import numpy as np
from PIL import Image
S=512
dst=Path(__file__).resolve().parents[1]/'public/explore/mats'
dst.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(7413)
x,y=np.meshgrid(np.arange(S)/S,np.arange(S)/S)
def noise(cols,rows=None):
    rows=rows or cols
    g=rng.random((rows,cols)).astype('float32')
    X=x*cols;Y=y*rows; nx=X.astype('int32');ny=Y.astype('int32')
    sx=X-nx;sy=Y-ny; sx=sx*sx*(3-2*sx);sy=sy*sy*(3-2*sy)
    a=g[ny,nx];b=g[ny,(nx+1)%cols];c=g[(ny+1)%rows,nx];d=g[(ny+1)%rows,(nx+1)%cols]
    return (a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy-.5
def make(name,a):
    Image.fromarray(np.uint8(np.clip(a,0,255)),'L').convert('RGB').save(dst/(name+'.webp'),quality=84,method=6)
n0=noise(4);n1=noise(13);n2=noise(55);n3=noise(166)
d=np.minimum.reduce([np.mod(x*4,1),1-np.mod(x*4,1),np.mod(y*4,1),1-np.mod(y*4,1)])
d+=n2*.017+n3*.012
clay=207+29*n0+30*n1+31*n2+17*n3
shade=np.clip(d/.037,0,1)
tiles=rng.uniform(-17,14,(4,4))[(y*4).astype(int),(x*4).astype(int)]
make('floor',(clay+tiles)*shade+(1-shade)*(118+35*n2)-np.maximum(0,.11-d)*60+np.exp(-((d-.040)*60)**2)*14)
make('wall',220+21*n0+21*n1+16*n2+12*n3+8*noise(7,18)-13*np.maximum(0,noise(52)-.33))
make('wood',210+22*noise(3,29)+20*noise(7,83)+15*noise(13,145)+15*np.sin(y*148*np.pi+noise(3,14)*3.2)+12*np.sin(y*344*np.pi+noise(4,38)*2.2))
vein=np.abs(np.sin((x*3+y*2+noise(6)*.25+noise(15)*.11)*np.pi*2))
make('stone',226+13*n0+17*n1+12*n2-12*np.exp(-(vein*20)**2)-7*np.exp(-(vein*4)**2))
