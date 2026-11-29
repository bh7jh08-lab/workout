// 회복 탭 3D 근육 인형: 좌우로 밀어 360° 회전, 근육 꾹 누르기 → onPress(부위, 근육 이름, x, y)
import * as THREE from './vendor/three.module.min.js';

// 회복 단계별 단색 (그라데이션 없음)
const COLORS = { core: 0x8e8e93, muscle: 0xb4b4b9, 1: 0xd8473b, 2: 0xec8a2c, 3: 0xe2bd3a };

// 조각들을 하나의 매끈한 피부로 합치기 (부드러운 합집합 + surface nets)
const K = .0034, STEP = .006;
// ---------- 인체 구조 ----------
// 근육은 실제처럼 기시점(a)에서 정지점(b)으로 이어지고, 배(belly)는 두껍고 양 끝(힘줄)은 가늘게.
// 넓은 근육(가슴·광배·승모·둔근)은 여러 근섬유 다발을 부채꼴로 모아 만든다.
// 좌표: 미터, 키 1.8m, 정면이 +z, 몸의 왼쪽(+x)만 적고 오른쪽은 자동 대칭.
const SPEC = [];
const E = (part, name, c, r, rz = 0, rx = 0, sym = true) => SPEC.push({ t: 'E', part, name, c, r, rz, rx, sym });
let FANNING = false;
const C = (part, name, a, b, ra, rb, sym = true) => SPEC.push({ t: 'C', part, name, a, b, ra, rb, sym, fan: FANNING });
const lerp3 = (a, b, t, o = [0, 0, 0]) => a.map((v, i) => v + (b[i] - v) * t + o[i]);
const MU = (part, name, a, b, rm, re, t = .5, bulge = [0, 0, 0]) => {   // 방추형 근육
  rm *= 1.22; re *= 1.15;
  const m = lerp3(a, b, t, bulge); C(part, name, a, m, re, rm); C(part, name, m, b, rm, re * .8);
};
const FAN = (part, name, origins, ins, ro, ri, bulge = 0) => { FANNING = true; origins.forEach(o => {   // 부채꼴 근육
  ro *= 1.12; ri *= 1.1;
  const m = lerp3(o, ins, .45, [0, 0, Math.sign(o[2] || 1) * bulge]);
  C(part, name, o, m, ro, (ro + ri) / 2 + bulge * .3); C(part, name, m, ins, (ro + ri) / 2 + bulge * .3, ri);
}); FANNING = false; };

// 뼈대·몸통 (근육 아래 바탕)
E('core', '', [0, 1.668, .004], [.076, .098, .094], 0, 0, false);
E('core', '', [0, 1.69, -.025], [.072, .085, .07], 0, 0, false);
E('core', '', [0, 1.6, .032], [.06, .048, .066], 0, 0, false);
C('core', '', [0, 1.45, -.005], [0, 1.58, 0], .05, .045, false);
E('core', '', [0, 1.29, -.005], [.142, .165, .098], 0, 0, false);
E('core', '', [0, 1.085, .002], [.118, .13, .082], 0, 0, false);
E('core', '', [0, .95, -.008], [.138, .082, .092], 0, 0, false);
C('core', '', [.17, 1.405, -.005], [.212, 1.1, -.012], .05, .036);        // 위팔
C('core', '', [.212, 1.1, -.012], [.224, .84, .018], .036, .024);         // 아래팔
E('core', '', [.228, .765, .024], [.022, .058, .038]);                    // 손
C('core', '', [.09, .9, 0], [.088, .5, .01], .08, .048);                  // 허벅지
E('core', '', [.088, .5, .025], [.042, .045, .044]);                      // 무릎
C('core', '', [.088, .5, .0], [.088, .085, -.012], .046, .026);           // 정강이
C('core', '', [.088, .05, -.035], [.094, .028, .115], .034, .024);        // 발
E('core', '', [.088, .045, -.03], [.032, .04, .036]);                     // 발뒤꿈치

// 목
C(null, '흉쇄유돌근', [.048, 1.605, -.005], [.014, 1.44, .055], .017, .013);
// 가슴 (대흉근) — 쇄골 쪽 섬유 = 윗가슴, 흉골 쪽 섬유 = 아랫가슴
const PEC_IN = [.165, 1.365, .045];
FAN('가슴', '윗가슴', [[.025, 1.432, .072], [.07, 1.437, .066], [.115, 1.432, .056]], PEC_IN, .026, .017, .005);
FAN('가슴', '아랫가슴', [[.018, 1.385, .096], [.018, 1.33, .1], [.025, 1.278, .098], [.06, 1.255, .094], [.1, 1.266, .084]], PEC_IN, .027, .018, .006);
// 어깨 (삼각근 3갈래 → 위팔 바깥 한 점으로)
const DEL_IN = [.218, 1.255, .005];
MU('어깨', '전면 삼각근', [.15, 1.432, .048], DEL_IN, .036, .016, .45, [.012, 0, .02]);
MU('어깨', '측면 삼각근', [.195, 1.437, 0], DEL_IN, .036, .016, .45, [.026, 0, 0]);
MU('어깨', '후면 삼각근', [.145, 1.428, -.055], DEL_IN, .034, .016, .45, [.012, 0, -.02]);
// 팔
MU('팔', '이두근', [.198, 1.37, .03], [.214, 1.095, .03], .035, .012, .58, [0, 0, .014]);
MU('팔', '상완근', [.226, 1.22, .004], [.218, 1.085, .016], .024, .012, .55, [.008, 0, .004]);
MU('팔', '삼두근 장두', [.175, 1.375, -.035], [.212, 1.1, -.036], .034, .014, .55, [0, 0, -.014]);
MU('팔', '삼두근 외측두', [.21, 1.34, -.018], [.222, 1.15, -.03], .027, .012, .45, [.014, 0, -.004]);
MU('팔', '상완요골근', [.236, 1.17, .008], [.236, .86, .026], .025, .01, .3, [.01, 0, .008]);
MU('팔', '전완 굴곡근', [.204, 1.085, .02], [.216, .86, .032], .025, .01, .3, [-.004, 0, .01]);
MU('팔', '전완 신전근', [.236, 1.085, -.022], [.232, .86, -.004], .024, .01, .3, [.006, 0, -.008]);
// 등
FAN('등', '승모근', [[.0, 1.585, -.045], [.0, 1.52, -.058], [.0, 1.46, -.072]], [.168, 1.432, -.02], .02, .016, .006);
FAN('등', '승모근 중·하부', [[.0, 1.41, -.088], [.0, 1.35, -.094], [.0, 1.29, -.094], [.0, 1.23, -.088]], [.115, 1.405, -.078], .018, .02, .005);
MU('등', '극하근', [.06, 1.335, -.098], [.168, 1.385, -.048], .03, .014, .45, [0, 0, -.01]);
MU('등', '대원근', [.085, 1.275, -.094], [.17, 1.33, -.03], .022, .012, .45, [0, 0, -.008]);
FAN('등', '광배근', [[.05, 1.22, -.098], [.04, 1.13, -.094], [.05, 1.04, -.088], [.095, 1.0, -.065], [.128, 1.08, -.035]], [.162, 1.305, -.028], .018, .03, .008);
MU('등', '척추기립근', [.03, .97, -.083], [.032, 1.33, -.088], .028, .015, .35, [0, 0, -.01]);
// 복부 (무채색)
[1.205, 1.135, 1.065].forEach(y => E(null, '복근', [.028, y, .087], [.026, .03, .017]));
E(null, '복근', [.026, .985, .081], [.024, .045, .015]);
MU(null, '외복사근', [.125, 1.21, .05], [.075, .975, .072], .034, .02, .45, [.012, 0, .01]);
[[1.285, .078], [1.24, .07], [1.195, .064]].forEach(([y, z]) => C(null, '전거근', [.105, y, z], [.138, y + .04, .02], .014, .011));
// 엉덩이
MU('하체', '대둔근', [.03, .97, -.09], [.145, .835, -.04], .064, .022, .42, [0, -.012, -.042]);
MU('하체', '중둔근', [.08, 1.025, -.05], [.152, .9, -.02], .04, .018, .45, [.01, 0, -.01]);
MU('하체', '대퇴근막장근', [.132, .985, .03], [.15, .85, .018], .022, .012, .45, [.006, 0, .006]);
// 허벅지
MU('하체', '대퇴직근', [.1, .885, .058], [.09, .53, .062], .047, .028, .5, [0, 0, .016]);
MU('하체', '외측광근', [.148, .855, .0], [.112, .53, .03], .054, .03, .45, [.022, 0, .0]);
MU('하체', '내측광근', [.06, .7, .04], [.078, .52, .048], .036, .016, .7, [-.014, 0, .01]);
MU('하체', '내전근', [.02, .9, .012], [.07, .62, .002], .05, .03, .35, [-.006, 0, 0]);
C('하체', '봉공근', [.14, .925, .05], [.096, .72, .055], .012, .011); C('하체', '봉공근', [.096, .72, .055], [.058, .5, .024], .011, .01);
MU('하체', '대퇴이두근', [.11, .885, -.06], [.122, .52, -.032], .046, .028, .45, [.006, 0, -.016]);
MU('하체', '반건양근', [.058, .885, -.06], [.06, .52, -.036], .044, .026, .45, [-.004, 0, -.016]);
// 종아리·정강이
MU('하체', '비복근 외측', [.112, .49, -.03], [.095, .22, -.036], .037, .012, .3, [.008, 0, -.02]);
MU('하체', '비복근 내측', [.064, .49, -.034], [.085, .2, -.04], .041, .012, .3, [-.01, 0, -.022]);
MU('하체', '가자미근', [.09, .38, -.022], [.09, .1, -.032], .035, .014, .4, [0, 0, -.006]);
MU('하체', '전경골근', [.106, .46, .036], [.08, .12, .03], .021, .009, .3, [.004, 0, .006]);

// 거리 함수 (부호 있는 거리: 안쪽은 음수)
function sdEllipsoid(it, x, y, z) {
  let dx = x - it.c[0], dy = y - it.c[1], dz = z - it.c[2];
  let tx = it.cz * dx + it.sz * dy, ty = -it.sz * dx + it.cz * dy; dx = tx; dy = ty;
  ty = it.cx * dy + it.sx * dz; const tz = -it.sx * dy + it.cx * dz; dy = ty; dz = tz;
  const q = Math.hypot(dx / it.r[0], dy / it.r[1], dz / it.r[2]);
  return (q - 1) * it.rmin;
}
function sdRoundCone(it, x, y, z) {   // Inigo Quilez 의 round cone
  const { a, ba, l2, rr, a2, il2, r1, r2 } = it;
  const px = x - a[0], py = y - a[1], pz = z - a[2];
  const yy = px * ba[0] + py * ba[1] + pz * ba[2], zz = yy - l2;
  const qx = px * l2 - ba[0] * yy, qy = py * l2 - ba[1] * yy, qz = pz * l2 - ba[2] * yy;
  const x2 = qx * qx + qy * qy + qz * qz, y2 = yy * yy * l2, z2 = zz * zz * l2;
  const k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - r2;
  if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - r1;
  return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
}
function makeItems() {
  const items = [];
  for (const sp of SPEC) for (const k of sp.sym ? [1, -1] : [1]) {
    const it = { t: sp.t, part: sp.part, name: sp.name, fan: sp.fan, g: sp.part === 'core' ? 'core' : `${sp.part}|${sp.name}|${k}` };
    const pad = K * 7;
    if (sp.t === 'E') {
      Object.assign(it, { c: [sp.c[0] * k, sp.c[1], sp.c[2]], r: sp.r, rmin: Math.min(...sp.r),
        cz: Math.cos(sp.rz * k), sz: Math.sin(sp.rz * k), cx: Math.cos(sp.rx), sx: Math.sin(sp.rx) });
      const R = Math.max(...sp.r) + pad;
      it.lo = it.c.map(v => v - R); it.hi = it.c.map(v => v + R); it.s = sp.r;
    } else {
      const a = [sp.a[0] * k, sp.a[1], sp.a[2]], b = [sp.b[0] * k, sp.b[1], sp.b[2]];
      const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l2 = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2, rr = sp.ra - sp.rb;
      Object.assign(it, { a, ba, l2, rr, a2: l2 - rr * rr, il2: 1 / l2, r1: sp.ra, r2: sp.rb });
      const R = Math.max(sp.ra, sp.rb) + pad;
      it.lo = a.map((v, i) => Math.min(v, b[i]) - R); it.hi = a.map((v, i) => Math.max(v, b[i]) + R);
      const big = sp.ra >= sp.rb ? a : b; it.c = big; const rm = Math.max(sp.ra, sp.rb); it.s = [rm, rm, rm];
    }
    items.push(it);
  }
  return items;
}
const sd = (it, x, y, z) => it.t === 'E' ? sdEllipsoid(it, x, y, z) : sdRoundCone(it, x, y, z);

function buildSkin() {
  const items = makeItems(), dist = sd;
  const x0 = -.36, y0 = -.02, z0 = -.24, nx = Math.ceil(.72 / STEP) + 1, ny = Math.ceil(1.82 / STEP) + 1, nz = Math.ceil(.48 / STEP) + 1;
  const F = new Float32Array(nx * ny * nz);
  // 같은 근육 안의 다발은 부드럽게(K1) 하나로, 다른 근육끼리는 홈이 생기게(K) 합친다
  const groups = new Map();
  for (const it of items) { if (!groups.has(it.g)) groups.set(it.g, []); groups.get(it.g).push(it); }
  for (const [g, list] of groups) {
    const K1 = g === 'core' ? .016 : list[0].fan ? .0065 : .011;   // 부채꼴은 다발이 겹쳐도 부풀지 않게
    const lo = [0, 1, 2].map(a => Math.min(...list.map(it => it.lo[a])) - K1 * 3), hi = [0, 1, 2].map(a => Math.max(...list.map(it => it.hi[a])) + K1 * 3);
    const i0 = Math.max(0, Math.floor((lo[0] - x0) / STEP)), i1 = Math.min(nx - 1, Math.ceil((hi[0] - x0) / STEP));
    const j0 = Math.max(0, Math.floor((lo[1] - y0) / STEP)), j1 = Math.min(ny - 1, Math.ceil((hi[1] - y0) / STEP));
    const k0 = Math.max(0, Math.floor((lo[2] - z0) / STEP)), k1 = Math.min(nz - 1, Math.ceil((hi[2] - z0) / STEP));
    const bx = i1 - i0 + 1, by = j1 - j0 + 1, T = new Float32Array(bx * by * (k1 - k0 + 1));
    for (const it of list) {
      const a0 = Math.max(i0, Math.floor((it.lo[0] - K1 * 3 - x0) / STEP)), a1 = Math.min(i1, Math.ceil((it.hi[0] + K1 * 3 - x0) / STEP));
      const b0 = Math.max(j0, Math.floor((it.lo[1] - K1 * 3 - y0) / STEP)), b1 = Math.min(j1, Math.ceil((it.hi[1] + K1 * 3 - y0) / STEP));
      const c0 = Math.max(k0, Math.floor((it.lo[2] - K1 * 3 - z0) / STEP)), c1 = Math.min(k1, Math.ceil((it.hi[2] + K1 * 3 - z0) / STEP));
      for (let k = c0; k <= c1; k++) for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) {
        const d = dist(it, x0 + i * STEP, y0 + j * STEP, z0 + k * STEP);
        if (d < K1 * 6) T[(i - i0) + bx * ((j - j0) + by * (k - k0))] += Math.exp(-d / K1);
      }
    }
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const t = T[(i - i0) + bx * ((j - j0) + by * (k - k0))]; if (!t) continue;
      const dm = -K1 * Math.log(t);
      if (dm < K * 7) F[i + nx * (j + ny * k)] += Math.exp(-dm / K);
    }
  }
  for (let n = 0; n < F.length; n++) F[n] = Math.log(F[n] + 1e-9);   // 0보다 크면 몸 안쪽
  const at = (i, j, k) => F[i + nx * (j + ny * k)];
  const cell = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), ci = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos = [];
  const CORN = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
  const EDGES = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0;
    for (let c = 0; c < 8; c++) { v[c] = at(i + CORN[c][0], j + CORN[c][1], k + CORN[c][2]); if (v[c] > 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of EDGES) {
      if ((v[a] > 0) === (v[b] > 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += CORN[a][0] + t * (CORN[b][0] - CORN[a][0]); sy += CORN[a][1] + t * (CORN[b][1] - CORN[a][1]); sz += CORN[a][2] + t * (CORN[b][2] - CORN[a][2]); n++;
    }
    cell[ci(i, j, k)] = pos.length / 3;
    pos.push(x0 + (i + sx / n) * STEP, y0 + (j + sy / n) * STEP, z0 + (k + sz / n) * STEP);
  }
  const idx = [];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, d, c, a, c, b) : idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s0 = at(i, j, k) > 0;
    if (s0 !== (at(i + 1, j, k) > 0)) quad(cell[ci(i, j - 1, k - 1)], cell[ci(i, j, k - 1)], cell[ci(i, j, k)], cell[ci(i, j - 1, k)], !s0);
    if (s0 !== (at(i, j + 1, k) > 0)) quad(cell[ci(i - 1, j, k - 1)], cell[ci(i - 1, j, k)], cell[ci(i, j, k)], cell[ci(i, j, k - 1)], !s0);
    if (s0 !== (at(i, j, k + 1) > 0)) quad(cell[ci(i - 1, j - 1, k)], cell[ci(i, j - 1, k)], cell[ci(i, j, k)], cell[ci(i - 1, j, k)], !s0);
  }
  // 각 점이 어느 근육에 속하는지 (가장 가까운 조각)
  const nv = pos.length / 3, owner = new Uint16Array(nv), near = new Uint16Array(nv * 3), wt = new Float32Array(nv * 3), crease = new Float32Array(nv);
  for (let n = 0; n < nv; n++) {
    const x = pos[n * 3], y = pos[n * 3 + 1], z = pos[n * 3 + 2], top = [];
    items.forEach((it, q) => {
      if (x < it.lo[0] || x > it.hi[0] || y < it.lo[1] || y > it.hi[1] || z < it.lo[2] || z > it.hi[2]) return;
      top.push([dist(it, x, y, z) + (it.part === 'core' ? .002 : 0), q]);
    });
    top.sort((a, b) => a[0] - b[0]);
    for (let t = 1; t < top.length; t++) if (top.slice(0, t).some(e => items[e[1]].g === items[top[t][1]].g)) { top.splice(t, 1); t--; }   // 근육(그룹)당 하나만
    owner[n] = top[0]?.[1] || 0;
    crease[n] = top[1] ? Math.exp(-(top[1][0] - top[0][0]) / .0035) : 0;
    let sum = 0;
    for (let t = 0; t < 3; t++) { const e = top[t] || top[0]; const w = Math.exp(-(e[0] - top[0][0]) / .0012); near[n * 3 + t] = e[1]; wt[n * 3 + t] = w; sum += w; }
    for (let t = 0; t < 3; t++) wt[n * 3 + t] /= sum;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
  return { g, owner, near, wt, crease, items };
}

const LVHEX = { 1: '#e2574b', 2: '#f0973c', 3: '#e8c547' };

export function createBody3D({ onPress, onRelease } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement;
  const stage = document.createElement('div');
  stage.style.cssText = 'position:relative;width:100%;height:100%';
  const over = document.createElement('div');
  over.className = 'b3d-over';
  stage.append(canvas, over);
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 20);
  camera.position.set(0, .93, 3.95);
  camera.lookAt(0, .9, 0);

  // 스튜디오 조명: 주광 + 보조광 + 뒤쪽 윤곽광
  scene.add(new THREE.HemisphereLight(0xffffff, 0x18181b, .4));
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(1.2, 3.2, 3); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, .45); fill.position.set(-3, .8, 2); scene.add(fill);
  const rimL = new THREE.DirectionalLight(0xffffff, 1.5); rimL.position.set(-3, 1.6, -2.5); scene.add(rimL);
  const rimR = new THREE.DirectionalLight(0xffffff, 1.5); rimR.position.set(3, 1.6, -2.5); scene.add(rimR);

  const { g: skinGeo, owner, near, wt, crease, items } = buildSkin();
  const skin = new THREE.Mesh(skinGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .36, metalness: .04 }));
  const body = new THREE.Group(); body.add(skin); scene.add(body);
  const col = skinGeo.getAttribute('color'), C = {};
  for (const key in COLORS) C[key] = new THREE.Color(COLORS[key]);
  let levels = {}, pressedId = -1;
  function paint() {
    const pc = items.map(it => {
      const l = it.part && it.part !== 'core' ? levels[it.part] : 0;
      let c = it.part === 'core' ? C.core : l ? C[l] : C.muscle;
      if (pressedId >= 0 && it.part === items[pressedId].part && it.name === items[pressedId].name) c = c.clone().lerp(new THREE.Color(0xffffff), .3);
      return c;
    });
    for (let n = 0; n < owner.length; n++) {
      let r = 0, g = 0, b = 0;
      for (let t = 0; t < 3; t++) { const c = pc[near[n * 3 + t]], w = wt[n * 3 + t]; r += c.r * w; g += c.g * w; b += c.b * w; }
      const k = 1 - .5 * crease[n]; col.setXYZ(n, r * k, g * k, b * k);
    }
    col.needsUpdate = true;
  }
  paint();
  // 꾹 누른 근육에만 뜨는 라벨 (점 + 선 + 이름표)
  const lineSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); lineSvg.setAttribute('class', 'b3d-lines');
  const lb = document.createElement('div'); lb.className = 'b3d-lb';
  const dot = document.createElement('i'); dot.className = 'b3d-dot';
  over.append(lineSvg, lb, dot);
  let callT = 0;
  function callout(x, y, html, color) {
    clearTimeout(callT);
    const r = stage.getBoundingClientRect(), px = x - r.left, py = y - r.top, w = r.width, left = px > w / 2;
    lb.innerHTML = html; dot.style.background = color;
    const lw = lb.offsetWidth, lh = lb.offsetHeight, lx = left ? 12 : w - 12 - lw, ly = Math.min(r.height - lh - 8, Math.max(8, py - 34 - lh / 2));
    lb.style.transform = `translate(${lx}px, ${ly}px)`; dot.style.transform = `translate(${px - 5}px, ${py - 5}px)`;
    const ex = left ? lx + lw : lx, ey = ly + lh / 2;
    lineSvg.innerHTML = `<path d="M${px} ${py} L${(px + ex) / 2} ${ey} L${ex} ${ey}"/>`;
    over.classList.add('show');
  }
  const hideCallout = (ms = 0) => { clearTimeout(callT); callT = setTimeout(() => over.classList.remove('show'), ms); };
  let angle = -.5, vel = 0, target = null, raf = 0, holder = null;
  const draw = () => { body.rotation.y = angle; renderer.render(scene, camera); };
  const loop = () => {
    raf = 0;
    if (target != null) {
      let d = target - angle; d = Math.atan2(Math.sin(d), Math.cos(d));
      angle += d * .14; if (Math.abs(d) < .002) { angle = target; target = null; }
    } else if (Math.abs(vel) > .0004) { angle += vel; vel *= .93; } else vel = 0;
    draw();
    if (target != null || vel) raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  function resize() {
    if (!holder) return;
    const w = holder.clientWidth || 300, h = holder.clientHeight || 400;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); draw();
  }
  new ResizeObserver(() => resize()).observe(document.documentElement);

  // 입력: 가로로 밀면 회전, 가만히 꾹 누르면 근육 정보
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, lp = 0, pressed = null, lastX = 0, lastT = 0;
  function pick(x, y) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObject(skin, false)[0]; if (!h) return null;
    const id = owner[h.face.a], it = items[id];
    return it.part && it.part !== 'core' ? { id, part: it.part, name: it.name } : null;
  }
  function release() {
    clearTimeout(lp);
    if (pressed) { pressed = null; pressedId = -1; paint(); draw(); hideCallout(1600); onRelease?.(); }
  }
  canvas.addEventListener('pointerdown', e => {
    down = { x: e.clientX, y: e.clientY, rot: false }; lastX = e.clientX; lastT = performance.now(); vel = 0; target = null;
    clearTimeout(lp);
    lp = setTimeout(() => {
      const m = pick(down.x, down.y); if (!m || down.rot) return;
      const info = onPress?.(m.part, m.name);       // 회복 끝난 근육이면 null → 아무것도 안 띄움
      if (!info) return;
      pressed = m; pressedId = m.id; paint(); draw();
      navigator.vibrate?.(8);
      callout(down.x, down.y, info.html, info.color);
    }, 380);
  });
  canvas.addEventListener('pointermove', e => {
    if (!down || pressed) return;
    const dx = e.clientX - down.x;
    if (!down.rot && Math.abs(dx) > 6) { down.rot = true; clearTimeout(lp); hideCallout(); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} }
    if (down.rot) {
      const now = performance.now(), step = (e.clientX - lastX) * .012;
      angle += step; vel = step / Math.max(1, (now - lastT) / 16); lastX = e.clientX; lastT = now; draw();
    }
  });
  const up = () => { if (down?.rot) kick(); down = null; release(); };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('dblclick', () => { target = 0; kick(); });

  return {
    mount(el) {
      if (stage.parentNode !== el) el.appendChild(stage);
      const first = !holder; holder = el; resize();
      if (first) { target = 0; kick(); }   // 처음 열 때 살짝 돌아오며 등장
    },
    setLevels(lv) { levels = lv; paint(); draw(); },
    rotate() { const base = Math.round(((target ?? angle)) / Math.PI) * Math.PI; target = base + Math.PI; kick(); },
    setView(deg) { target = deg * Math.PI / 180; kick(); },
  };
}
