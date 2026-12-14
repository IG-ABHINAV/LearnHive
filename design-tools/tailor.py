"""Keep a single Rocketbox outfit plus looping idle and walk. Run in a folder
containing arjun_smart.glb from github.com/memoriesrohit/avatar-studio / models/.
The MIT notices in public/explore/character-license.txt must accompany each asset."""
import io,json,struct,copy,sys
from pathlib import Path
from PIL import Image
import numpy as np
src=Path('arjun_smart.glb').read_bytes()
L=int.from_bytes(src[12:16],'little')
raw=json.loads(src[20:20+L])
binary=src[28+L:]
def pad(b,c=b'\x00'):
    return b+c*((4-len(b)%4)%4)
def save(name,style,limit):
    j=copy.deepcopy(raw)
    j['asset']['copyright']='Microsoft (2020), Rohit Biradar (2026), MIT. See character-license.txt.'
    j['asset']['extras']={'license':'MIT','source':'https://github.com/memoriesrohit/avatar-studio/blob/main/models/arjun_smart.glb','fit':style}
    keep={'Body','Outfit_'+style,'Skin_'+style}
    oldnodes=j['nodes']
    ids=[i for i,n in enumerate(oldnodes) if 'mesh' not in n or n['name'] in keep]
    j['nodes']=[oldnodes[i] for i in ids]
    for n in j['nodes']+j['scenes']:
        for k in ['children','nodes']:
            if k in n:n[k]=[ids.index(v) for v in n[k] if v in ids]
    for s in j['skins']:
        s['joints']=[ids.index(i) for i in s['joints']]
        if 'skeleton' in s:s['skeleton']=ids.index(s['skeleton'])
    old={k:j.pop(k) for k in ['meshes','materials','textures','images','accessors','bufferViews']}
    for k in old:j[k]=[]
    used={k:{} for k in old}
    def link(d,k,where):
        if k not in d:return None
        x=d[k]
        if x in used[where]:d[k]=used[where][x];return None
        v=old[where][x];i=len(j[where]);j[where].append(v)
        used[where][x]=d[k]=i;return v
    edits={}
    def fetch(v):
        a=v.get('byteOffset',0)
        return binary[a:a+v['byteLength']]
    def attr(d,k):
        ac=link(d,k,'accessors')
        if ac:
            link(ac,'bufferView','bufferViews')
            if 'sparse' in ac:
                for q in ['indices','values']:link(ac['sparse'][q],'bufferView','bufferViews')
    def tx(d,k):
        if k not in d:return
        tex=link(d[k],'index','textures')
        if not tex:return
        img=link(tex['extensions']['EXT_texture_webp'],'source','images')
        if not img:return
        buf=link(img,'bufferView','bufferViews')
        if not buf:return
        cap=limit if k=='baseColorTexture' else min(limit,1024 if k=='normalTexture' else 512)
        if cap<2048:
            im=Image.open(io.BytesIO(fetch(buf)))
            im.thumbnail((cap,cap),Image.Resampling.LANCZOS)
            out=io.BytesIO(); im.save(out,format='WEBP',quality=88,method=4)
            edits[img['bufferView']]=out.getvalue()
    for n in j['nodes']:
        m=link(n,'mesh','meshes')
        if not m:continue
        for p in m['primitives']:
            if 'targets' in p:
                if n['name']=='Body':
                    pick=['eyeBlinkLeft','eyeBlinkRight','mouthSmileLeft','mouthSmileRight']
                    pos=[m['extras']['targetNames'].index(a) for a in pick]
                    m['extras']['targetNames']=pick;m['weights']=[0]*len(pick)
                    p['targets']=[p['targets'][x] for x in pos]
                    for tr in p['targets']:
                        for key in tr:attr(tr,key)
                else:
                    p.pop('targets');m.pop('weights',None);m.pop('extras',None)
            for key in list(p['attributes']):
                if key.startswith('COLOR_'):p['attributes'].pop(key)
                else:attr(p['attributes'],key)
            attr(p,'indices')
            mat=link(p,'material','materials')
            if mat:
                pb=mat['pbrMetallicRoughness']
                if mat['name']=='Outfit_formal':
                    pb['baseColorFactor']=[.12,.215,.345,1]
                if limit>=768:tx(mat,'normalTexture');tx(pb,'metallicRoughnessTexture')
                else:mat.pop('normalTexture',None);pb.pop('metallicRoughnessTexture',None);pb['roughnessFactor']=.8
                tx(pb,'baseColorTexture')
    j['animations']=[a for a in j['animations'] if a['name'] in ['Idle','Walk']]
    for a in j['animations']:
        keepchannels=[];samplers=[]
        for c in a['channels']:
            tn=c['target'];s=a['samplers'][c['sampler']]
            path=tn['path'];bone=oldnodes[tn['node']]['name']
            if path=='scale' or (path=='translation' and bone!='mixamorig:Hips'):continue
            c['sampler']=len(samplers);samplers.append(s);keepchannels.append(c)
            tn['node']=ids.index(tn['node'])
            attr(s,'input');attr(s,'output')
            if a['name']=='Walk' and path=='translation':
                acc=j['accessors'][s['output']];bi=acc['bufferView']
                p=np.frombuffer(fetch(j['bufferViews'][bi]),'<f4').copy().reshape(-1,3)
                # Remove locomotion from mocap; movePlayer supplies world-space movement.
                p-=np.linspace(0,1,len(p))[:,None]*(p[-1]-p[0])
                edits[bi]=p.tobytes();acc['min']=p.min(0).tolist();acc['max']=p.max(0).tolist()
        a['channels']=keepchannels;a['samplers']=samplers
        a['name']=a['name'].lower()
    for s in j['skins']:attr(s,'inverseBindMatrices')
    block=bytearray()
    for i,v in enumerate(j['bufferViews']):
        b=edits.get(i,fetch(v))
        v['byteOffset']=len(block);v['byteLength']=len(b);block.extend(pad(b))
    j['buffers'][0]['byteLength']=len(block)
    export=pad(json.dumps(j,separators=(',',':')).encode(),b' ')
    final=struct.pack('<4sIII4s',b'glTF',2,28+len(block)+len(export),len(export),b'JSON')+export+struct.pack('<I4s',len(block),b'BIN\0')+block
    Path(name+'.glb').write_bytes(final)
    print(name,len(final),sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes'] for p in m['primitives']))
if __name__=='__main__':
    for outfit,role in [('formal','conductor'),('original','scholar')]:
        for quality,limit in [('near',1536),('mobile',512)]:save(role+'-'+quality,outfit,limit)
