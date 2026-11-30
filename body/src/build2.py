# 앞·뒤 사진 + 근육 지도 → body/spin.webp, spin-map.webp, spin.json
import json, numpy as np
from PIL import Image
S='/Users/oss66_ltrrhu3/Desktop/automation/workout-app/body/'
MUS=json.load(open(S+'src/mus.json')); glist,gid=[],{}
def G(m):
    k=(m[0],m[1])
    if k not in gid: gid[k]=len(glist)+1; glist.append([m[0],m[1]])
    return gid[k]
W,H=330,824; sheet=np.zeros((H,W*2,4),np.uint8); lab=np.zeros((H,W*2),np.uint8)
for i,v in enumerate(['front','back']):
    vm=np.array([0]+[G(m) for m in MUS[v]])
    sheet[:,i*W:(i+1)*W]=np.asarray(Image.open(S+f'src/{v}.webp').convert('RGBA'))
    lab[:,i*W:(i+1)*W]=vm[np.round(np.asarray(Image.open(S+f'src/{v}-map.png'))/8).astype(int)]*6
Image.fromarray(sheet).save(S+'spin.webp','WEBP',quality=85,method=6)
Image.fromarray(lab).save(S+'spin-map.webp','WEBP',lossless=True,method=6)
json.dump({'n':2,'cols':2,'w':W,'h':H,'muscles':glist},open(S+'spin.json','w'),ensure_ascii=False)
