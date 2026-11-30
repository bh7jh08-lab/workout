from PIL import Image, ImageDraw
import numpy as np
im=Image.open('images/3.png').convert('RGB'); a=np.asarray(im).astype(np.int32); L=a.mean(axis=2)
W,H=330,824; y0=4
views={'front':348,'back':763,'right':1125.5,'left':1471.5}
out='/Users/oss66_ltrrhu3/Desktop/automation/workout-app/body/'
for name,cx in views.items():
    x0=int(round(cx-W/2)); crop=a[y0:y0+H, x0:x0+W]; l=L[y0:y0+H, x0:x0+W]
    # 테두리에서 이어진 검은 영역 = 배경
    cand=l<=7; bg=np.zeros_like(cand); bg[0,:]=cand[0,:]; bg[-1,:]=cand[-1,:]; bg[:,0]=cand[:,0]; bg[:,-1]=cand[:,-1]
    while True:
        g=bg.copy(); g[1:]|=bg[:-1]; g[:-1]|=bg[1:]; g[:,1:]|=bg[:,:-1]; g[:,:-1]|=bg[:,1:]; g&=cand
        if (g==bg).all(): break
        bg=g
    # 배경과 맞닿은 가장자리는 밝기로 부드럽게
    alpha=np.where(bg,0,255).astype(np.float32)
    edge=np.clip((l-1.5)*28,0,255)
    near=np.zeros_like(bg)
    for dy in (-2,-1,0,1,2):
        for dx in (-2,-1,0,1,2): near|=np.roll(np.roll(bg,dy,0),dx,1)
    alpha=np.where(near&~bg, np.minimum(alpha,np.maximum(edge,0)), alpha)
    rgba=np.dstack([crop,alpha]).astype(np.uint8)
    Image.fromarray(rgba).save(out+f'{name}.webp','WEBP',quality=88,method=6)
    print(name, x0)
