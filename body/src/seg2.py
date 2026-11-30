# 근육 지도 v2: 홈(어두운 선)을 더 민감하게 찾고, 근육은 홈까지 자라게 한 뒤 빈틈 메우기 + 가장자리 다듬기
import json, numpy as np, sys
from PIL import Image
D='/Users/oss66_ltrrhu3/Desktop/automation/workout-app/body/src/'
MUS=json.load(open(sys.argv[1]))
def box(a,r):
    k=2*r+1; p=np.pad(a,((r+1,r),(r+1,r)),mode='edge').cumsum(0).cumsum(1)
    return (p[k:,k:]-p[:-k,k:]-p[k:,:-k]+p[:-k,:-k])/(k*k)
def dil(m,n=1):
    for _ in range(n):
        g=m.copy(); g[1:]|=m[:-1]; g[:-1]|=m[1:]; g[:,1:]|=m[:,:-1]; g[:,:-1]|=m[:,1:]; m=g
    return m
def ero(m,n=1): return ~dil(~m,n)
EX={'right':[(188,432,19,38,-8)],'left':[(142,432,19,38,8)]}
for view,mus in MUS.items():
    im=np.asarray(Image.open(D+view+'.webp').convert('RGBA')).astype(np.float32)
    L=im[...,:3].mean(2); body=ero(im[...,3]>140,1); H,W=L.shape
    cnt=box(body.astype(np.float32),5); mean=box(np.where(body,L,0),5)/np.maximum(cnt,1e-3)
    groove=(L<mean-4.5)|~body
    yy,xx=np.mgrid[0:H,0:W]; n=len(mus)
    allowed=np.zeros((n,H,W),bool); lab=np.zeros((H,W),np.int16)
    for i,(nm,p,cx,cy,rx,ry,rot) in enumerate(mus):
        t=np.radians(-rot); dx=xx-cx; dy=yy-cy
        u=dx*np.cos(t)-dy*np.sin(t); w=dx*np.sin(t)+dy*np.cos(t); e=(u/rx)**2+(w/ry)**2
        allowed[i]=(e<=(2.2 if ('비복근' in nm or '가자미' in nm) else 1.9)**2)&body
        lab[(e<=.4**2)&body&~groove]=i+1
    for cx,cy,rx,ry,rot in EX.get(view,[]):
        t=np.radians(-rot); dx=xx-cx; dy=yy-cy; u=dx*np.cos(t)-dy*np.sin(t); w=dx*np.sin(t)+dy*np.cos(t)
        hand=(u/rx)**2+(w/ry)**2<=1; allowed[:,hand]=False; lab[hand]=0
    def grow(lab,block,iters):
        for _ in range(iters):
            new=lab.copy(); ch=False
            for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                sh=np.roll(np.roll(lab,dy,0),dx,1); cand=(new==0)&(sh>0)&~block
                if cand.any():
                    ys,xs=np.nonzero(cand); ok=allowed[sh[ys,xs]-1,ys,xs]; new[ys[ok],xs[ok]]=sh[ys[ok],xs[ok]]; ch|=ok.any()
            lab=new
            if not ch: break
        return lab
    lab=grow(lab,groove,200)
    # 근육마다: 안쪽 빈틈 메우기(닫기) → 삐죽한 가장자리 정리(열기)
    out=np.zeros_like(lab)
    for k in np.unique(lab[lab>0]):
        m=lab==k; m=ero(dil(m,3),3)&allowed[k-1]; m=dil(ero(m,1),1)
        out[(out==0)&m]=k
    lab=out
    # 한 근육 안에 갇힌 작은 빈틈(점·짧은 결)은 그 근육으로 채움
    from collections import deque
    seen=np.zeros_like(body); Hh,Ww=lab.shape
    for y0,x0 in zip(*np.nonzero((lab==0)&body)):
        if seen[y0,x0]: continue
        q=deque([(y0,x0)]); seen[y0,x0]=True; comp=[]; nb=set(); edge=False
        while q:
            y,x=q.popleft(); comp.append((y,x))
            if len(comp)>120: edge=True
            for yy2,xx2 in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                if not(0<=yy2<Hh and 0<=xx2<Ww) or not body[yy2,xx2]: edge=True; continue
                if lab[yy2,xx2]: nb.add(int(lab[yy2,xx2])); continue
                if not seen[yy2,xx2]: seen[yy2,xx2]=True; q.append((yy2,xx2))
        if not edge and len(nb)==1 and len(comp)<=120:
            k=nb.pop()
            for y,x in comp: lab[y,x]=k
    # 같은 부위 안의 근육 사이 홈은 메움 (부위별 닫기, 반경 2)
    parts={}
    for k in np.unique(lab[lab>0]): parts.setdefault(mus[k-1][1],[]).append(k)
    for p,ks in parts.items():
        pm=np.isin(lab,ks); cl=ero(dil(pm,2),2)&body&(lab==0)
        if cl.any():
            near=lab.copy()
            for _ in range(3):
                g=near.copy()
                for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                    sh=np.roll(np.roll(near,dy,0),dx,1); t=(g==0)&np.isin(sh,ks); g[t]=sh[t]
                near=g
            lab[cl]=near[cl]
    Image.fromarray((lab*8).astype(np.uint8)).save(D+view+'-map.png',optimize=True)
    print(view,(lab>0).sum(),len(np.unique(lab))-1,'/',n)
