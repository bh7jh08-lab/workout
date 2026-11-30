# 사진 4방향 → 입체 몸(가로 단면 = 타원)에 사진을 입히고 → 360° 회전 장면 N장을 미리 그려 스프라이트로 저장
import json, numpy as np, sys
from PIL import Image
D = '/Users/oss66_ltrrhu3/Desktop/automation/workout-app/body/src/'; OUT = '/Users/oss66_ltrrhu3/Desktop/automation/workout-app/body/'
MUS = json.load(open(sys.argv[1]))              # 뷰별 근육 목록 (지도 번호 → 이름/부위)
N = int(sys.argv[2]) if len(sys.argv) > 2 else 48
W, H, C = 330, 824, 165.0
VIEWS = ['front', 'right', 'back', 'left']
img = {v: np.asarray(Image.open(D + v + '.webp').convert('RGBA')).astype(np.float32) for v in VIEWS}
mp = {v: np.round(np.asarray(Image.open(D + v + '-map.png')) / 8).astype(int) for v in VIEWS}

# 근육 전체 목록(이름+부위 기준으로 통합)
glist, gid = [], {}
def G(m):
    k = (m[0], m[1])
    if k not in gid: gid[k] = len(glist) + 1; glist.append([m[0], m[1]])
    return gid[k]
vmap = {v: np.array([0] + [G(m) for m in MUS[v]]) for v in VIEWS}

def runs(row):
    r, s = [], None
    for i, on in enumerate(row):
        if on and s is None: s = i
        if not on and s is not None: r.append((s, i - 1)); s = None
    if s is not None: r.append((s, len(row) - 1))
    return r

P, NRM = [], []
fa, sa = img['front'][..., 3] > 128, img['right'][..., 3] > 128
for y in range(H):
    fr = [r for r in runs(fa[y]) if r[1] - r[0] >= 1]
    sr = [r for r in runs(sa[y]) if r[1] - r[0] >= 1]
    if not fr or not sr: continue
    z0, z1 = min(r[0] for r in sr) - C, max(r[1] for r in sr) - C
    widest = max(fr, key=lambda r: r[1] - r[0])
    for (x0, x1) in fr:
        cx, a = (x0 + x1) / 2 - C, (x1 - x0) / 2 + .5
        cz, c = (z0 + z1) / 2, (z1 - z0) / 2 + .5
        if (x0, x1) != widest:          # 팔·다리: 깊이를 폭에 맞게 제한, 같은 높이의 옆모습 덩어리 중 가까운 쪽 중심
            c = min(c, a * 1.25)
            if len(sr) > 1:
                best = min(sr, key=lambda r: abs((r[0] + r[1]) / 2 - C - cz))
                cz = (best[0] + best[1]) / 2 - C
        per = np.pi * (3 * (a + c) - np.sqrt((3 * a + c) * (a + 3 * c)))
        t = np.linspace(0, 2 * np.pi, int(per * 2.2) + 8, endpoint=False)
        X, Z = cx + a * np.cos(t), cz + c * np.sin(t)
        nx, nz = np.cos(t) / a, np.sin(t) / c; ln = np.hypot(nx, nz)
        P.append(np.stack([X, np.full_like(X, y), Z], 1)); NRM.append(np.stack([nx / ln, nz / ln], 1))
P = np.concatenate(P); NRM = np.concatenate(NRM)
X, Y, Z = P[:, 0], P[:, 1].astype(int), P[:, 2]

# 각 점의 색: 그 점을 정면으로 보는 사진일수록 가중치 높게
dirs = {'front': (0, 1), 'right': (-1, 0), 'back': (0, -1), 'left': (1, 0)}      # (x, z) 카메라 방향
ucoord = {'front': C + X, 'right': C + Z, 'back': C - X, 'left': C - Z}
col = np.zeros((len(X), 3)); wsum = np.zeros(len(X)); best = np.zeros(len(X)); lab = np.zeros(len(X), int)
for v in VIEWS:
    dx, dz = dirs[v]
    w = np.clip(NRM[:, 0] * dx + NRM[:, 1] * dz, 0, 1) ** 4
    u = np.clip(np.round(ucoord[v]).astype(int), 0, W - 1)
    px = img[v][Y, u]; w = w * (px[:, 3] > 128)
    col += px[:, :3] * w[:, None]; wsum += w
    l = vmap[v][np.clip(mp[v][Y, u], 0, len(vmap[v]) - 1)]
    take = w > best; lab[take] = l[take]; best[take] = w[take]
ok = wsum > 1e-6
col[ok] /= wsum[ok, None]
X, Y, Z, col, lab = X[ok], Y[ok], Z[ok], col[ok], lab[ok]

cols = 8; rows = (N + cols - 1) // cols
sheet = np.zeros((rows * H, cols * W, 4), np.uint8); lsheet = np.zeros((rows * H, cols * W), np.uint8)
for f in range(N):
    ph = 2 * np.pi * f / N
    sx = X * np.cos(ph) + Z * np.sin(ph) + C          # 화면 오른쪽 축 (cos, 0, sin)
    dep = -X * np.sin(ph) + Z * np.cos(ph)            # 카메라 쪽 (-sin, 0, cos)
    pxi = np.round(sx).astype(int); m = (pxi >= 0) & (pxi < W)
    key = Y[m] * W + pxi[m]; order = np.argsort(dep[m])       # 가까운 점이 마지막에 덮어씀
    fimg = np.zeros((H * W, 4), np.float32); flab = np.zeros(H * W, np.uint8)
    fimg[key[order], :3] = col[m][order]; fimg[key[order], 3] = 255; flab[key[order]] = lab[m][order]
    fimg = fimg.reshape(H, W, 4); flab = flab.reshape(H, W)
    # 1px 빈틈 메우기 (좌우 이웃 평균)
    hole = fimg[..., 3] == 0
    l, r = np.roll(fimg, 1, 1), np.roll(fimg, -1, 1)
    fill = hole & (l[..., 3] > 0) & (r[..., 3] > 0)
    fimg[fill] = (l[fill] + r[fill]) / 2; flab[fill] = np.roll(flab, 1, 1)[fill]
    gy, gx = divmod(f, cols)
    sheet[gy * H:(gy + 1) * H, gx * W:(gx + 1) * W] = fimg.astype(np.uint8)
    lsheet[gy * H:(gy + 1) * H, gx * W:(gx + 1) * W] = flab * 6
Image.fromarray(sheet).save(OUT + 'spin.webp', 'WEBP', quality=82, method=6)
Image.fromarray(lsheet).save(OUT + 'spin-map.png', optimize=True)
json.dump({'n': N, 'cols': cols, 'w': W, 'h': H, 'muscles': glist}, open(OUT + 'spin.json', 'w'), ensure_ascii=False)
print('points', len(X), 'frames', N, 'muscles', len(glist))
