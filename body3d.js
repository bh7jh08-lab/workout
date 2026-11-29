// 회복 탭 3D 근육 인형: 좌우로 밀어 360° 회전, 근육 꾹 누르기 → onPress(부위, 근육 이름, x, y)
import * as THREE from './vendor/three.module.min.js';

// [부위(null=무채색 근육, 'core'=뼈대/몸통), 이름, 위치, 크기(반지름), 회전(rz, rx), 좌우대칭]
const PIECES = [
  // 몸통·뼈대
  ['core', '', [0, 1.665, .005], [.088, .112, .1], 0, 0, false],
  ['core', '', [0, 1.6, .025], [.07, .055, .075], 0, 0, false],
  ['core', '', [0, 1.505, -.005], [.058, .085, .058], 0, 0, false],
  ['core', '', [0, 1.275, -.005], [.155, .19, .105], 0, 0, false],
  ['core', '', [0, 1.06, 0], [.125, .14, .085], 0, 0, false],
  ['core', '', [0, .93, -.005], [.145, .085, .095], 0, 0, false],
  ['core', '', [.18, 1.37, 0], [.06, .06, .06], 0, 0, true],
  ['core', '', [.215, 1.22, -.005], [.042, .14, .044], .06, 0, true],
  ['core', '', [.225, 1.075, -.01], [.036, .04, .036], 0, 0, true],
  ['core', '', [.232, .95, .005], [.032, .125, .034], .03, 0, true],
  ['core', '', [.236, .77, .012], [.026, .06, .042], 0, 0, true],
  ['core', '', [.092, .71, 0], [.072, .2, .078], -.03, 0, true],
  ['core', '', [.088, .505, .02], [.045, .05, .048], 0, 0, true],
  ['core', '', [.088, .3, -.005], [.042, .19, .046], 0, 0, true],
  ['core', '', [.088, .09, 0], [.03, .04, .035], 0, 0, true],
  ['core', '', [.09, .035, .045], [.04, .03, .105], 0, 0, true],
  // 무채색 근육 (복근·옆구리·목)
  [null, '복근', [.03, 1.19, .083], [.028, .03, .02], 0, 0, true],
  [null, '복근', [.03, 1.12, .083], [.028, .03, .02], 0, 0, true],
  [null, '복근', [.03, 1.05, .081], [.028, .03, .02], 0, 0, true],
  [null, '복근', [.028, .975, .076], [.028, .045, .02], 0, 0, true],
  [null, '외복사근', [.105, 1.08, .04], [.04, .09, .06], .1, 0, true],
  [null, '전거근', [.128, 1.24, .06], [.03, .05, .03], 0, 0, true],
  [null, '흉쇄유돌근', [.032, 1.505, .035], [.02, .07, .02], .35, .3, true],
  // 등
  ['등', '승모근', [.075, 1.455, -.025], [.095, .045, .06], -.38, 0, true],
  ['등', '승모근 중·하부', [.045, 1.32, -.088], [.065, .085, .028], .2, 0, true],
  ['등', '극하근', [.105, 1.33, -.085], [.055, .05, .03], -.3, 0, true],
  ['등', '대원근', [.145, 1.285, -.07], [.035, .03, .032], -.5, 0, true],
  ['등', '광배근', [.105, 1.19, -.065], [.075, .15, .045], .28, 0, true],
  ['등', '능형근', [.04, 1.24, -.092], [.048, .075, .03], .1, 0, true],
  ['등', '척추기립근', [.033, 1.05, -.082], [.028, .12, .03], 0, 0, true],
  // 가슴
  ['가슴', '윗가슴', [.07, 1.365, .082], [.075, .035, .038], .12, 0, true],
  ['가슴', '아랫가슴', [.074, 1.31, .088], [.08, .05, .045], -.08, 0, true],
  // 어깨
  ['어깨', '전면 삼각근', [.172, 1.375, .04], [.048, .068, .043], -.2, 0, true],
  ['어깨', '측면 삼각근', [.198, 1.365, 0], [.042, .075, .052], -.15, 0, true],
  ['어깨', '후면 삼각근', [.172, 1.375, -.042], [.048, .064, .043], -.2, 0, true],
  // 팔
  ['팔', '이두근', [.214, 1.205, .034], [.038, .095, .037], .06, 0, true],
  ['팔', '상완근', [.236, 1.145, .012], [.028, .06, .03], .06, 0, true],
  ['팔', '삼두근 장두', [.205, 1.225, -.04], [.038, .105, .038], .06, 0, true],
  ['팔', '삼두근 외측두', [.24, 1.245, -.018], [.03, .08, .034], .06, 0, true],
  ['팔', '상완요골근', [.24, 1.0, .022], [.034, .08, .034], .03, 0, true],
  ['팔', '전완 굴곡근', [.218, .97, .03], [.03, .09, .03], 0, 0, true],
  ['팔', '전완 신전근', [.243, .965, -.022], [.031, .09, .03], 0, 0, true],
  // 하체
  ['하체', '대둔근', [.068, .9, -.078], [.085, .09, .06], 0, 0, true],
  ['하체', '중둔근', [.122, .975, -.035], [.05, .05, .05], 0, 0, true],
  ['하체', '대퇴근막장근', [.148, .86, .02], [.03, .06, .04], -.1, 0, true],
  ['하체', '외측광근', [.135, .7, .018], [.045, .17, .06], -.04, 0, true],
  ['하체', '대퇴직근', [.092, .71, .064], [.044, .17, .04], 0, 0, true],
  ['하체', '내측광근', [.055, .565, .05], [.04, .07, .04], 0, 0, true],
  ['하체', '내전근', [.045, .77, .005], [.045, .12, .058], .1, 0, true],
  ['하체', '대퇴이두근', [.117, .69, -.055], [.044, .16, .045], 0, 0, true],
  ['하체', '반건양근', [.065, .69, -.055], [.04, .16, .045], 0, 0, true],
  ['하체', '비복근 외측', [.108, .385, -.04], [.034, .1, .04], 0, 0, true],
  ['하체', '비복근 내측', [.07, .375, -.045], [.037, .11, .045], 0, 0, true],
  ['하체', '가자미근', [.088, .25, -.03], [.045, .09, .04], 0, 0, true],
  ['하체', '전경골근', [.1, .33, .038], [.024, .12, .024], 0, 0, true],
];

// 회복 단계별 단색 (그라데이션 없음)
const COLORS = { core: 0x8e8e93, muscle: 0xb4b4b9, 1: 0xd8473b, 2: 0xec8a2c, 3: 0xe2bd3a };

// 조각들을 하나의 매끈한 피부로 합치기 (부드러운 합집합 + surface nets)
const K = .0065, STEP = .0072;
function buildSkin() {
  const items = [];
  for (const [part, name, p, s, rz, rx, sym] of PIECES) for (const k of sym ? [1, -1] : [1]) {
    const cz = Math.cos(rz * k), sz = Math.sin(rz * k), cx = Math.cos(rx), sx = Math.sin(rx);
    const R = Math.max(...s) + K * 7;
    items.push({ part, name, c: [p[0] * k, p[1], p[2]], s, cz, sz, cx, sx, min: Math.min(...s), R });
  }
  const dist = (it, x, y, z) => {          // 타원체까지 대략 거리
    let dx = x - it.c[0], dy = y - it.c[1], dz = z - it.c[2];
    let tx = it.cz * dx + it.sz * dy, ty = -it.sz * dx + it.cz * dy; dx = tx; dy = ty;   // z축 회전 되돌리기
    ty = it.cx * dy + it.sx * dz; const tz = -it.sx * dy + it.cx * dz; dy = ty; dz = tz; // x축 회전 되돌리기
    const q = Math.hypot(dx / it.s[0], dy / it.s[1], dz / it.s[2]);
    return (q - 1) * it.min;
  };
  const x0 = -.34, y0 = -.02, z0 = -.18, nx = Math.ceil(.68 / STEP) + 1, ny = Math.ceil(1.82 / STEP) + 1, nz = Math.ceil(.36 / STEP) + 1;
  const F = new Float32Array(nx * ny * nz);
  for (const it of items) {
    const i0 = Math.max(0, Math.floor((it.c[0] - it.R - x0) / STEP)), i1 = Math.min(nx - 1, Math.ceil((it.c[0] + it.R - x0) / STEP));
    const j0 = Math.max(0, Math.floor((it.c[1] - it.R - y0) / STEP)), j1 = Math.min(ny - 1, Math.ceil((it.c[1] + it.R - y0) / STEP));
    const k0 = Math.max(0, Math.floor((it.c[2] - it.R - z0) / STEP)), k1 = Math.min(nz - 1, Math.ceil((it.c[2] + it.R - z0) / STEP));
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = dist(it, x0 + i * STEP, y0 + j * STEP, z0 + k * STEP);
      if (d < K * 7) F[i + nx * (j + ny * k)] += Math.exp(-d / K);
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
      if (Math.abs(x - it.c[0]) > it.R || Math.abs(y - it.c[1]) > it.R || Math.abs(z - it.c[2]) > it.R) return;
      top.push([dist(it, x, y, z) + (it.part === 'core' ? .002 : 0), q]);
    });
    top.sort((a, b) => a[0] - b[0]);
    owner[n] = top[0]?.[1] || 0;
    crease[n] = top[1] ? Math.exp(-(top[1][0] - top[0][0]) / .0045) : 0;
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

// 라벨: [표시 이름, 근육 이름, 좌우(1/-1), 바깥 방향]
const LABELS = [
  ['가슴', '윗가슴', -1, [0, 0, 1]], ['어깨', '전면 삼각근', 1, [.5, 0, 1]], ['이두', '이두근', -1, [0, 0, 1]],
  ['전완', '전완 굴곡근', 1, [.3, 0, 1]], ['대퇴사두', '대퇴직근', 1, [0, 0, 1]], ['정강이', '전경골근', -1, [0, 0, 1]],
  ['승모근', '승모근 중·하부', 1, [0, 0, -1]], ['광배근', '광배근', -1, [-.3, 0, -1]], ['삼두', '삼두근 장두', 1, [0, 0, -1]],
  ['허리', '척추기립근', -1, [0, 0, -1]], ['둔근', '대둔근', 1, [0, 0, -1]], ['햄스트링', '대퇴이두근', -1, [0, 0, -1]],
  ['종아리', '비복근 외측', 1, [0, 0, -1]], ['후면 어깨', '후면 삼각근', -1, [-.4, 0, -1]],
];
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
  const anchors = LABELS.map(([label, name, side, dir]) => {
    const it = items.find(it => it.name === name && Math.sign(it.c[0]) === side) || items.find(it => it.name === name);
    const d = new THREE.Vector3(...dir).normalize();
    const p = new THREE.Vector3(...it.c).add(new THREE.Vector3(d.x * it.s[0], d.y * it.s[1], d.z * it.s[2]).multiplyScalar(.9));
    const el = document.createElement('div'); el.className = 'b3d-lb';
    const dot = document.createElement('i'); dot.className = 'b3d-dot';
    over.append(el, dot);
    return { label, part: it.part, p, d, el, dot };
  });
  const lineSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); lineSvg.setAttribute('class', 'b3d-lines'); over.prepend(lineSvg);
  let dmg = {};
  const tmp = new THREE.Vector3(), tn = new THREE.Vector3(), camDir = new THREE.Vector3();
  function placeLabels() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w) return;
    const sides = { L: [], R: [] };
    for (const a of anchors) {
      tmp.copy(a.p).applyAxisAngle(THREE.Object3D.DEFAULT_UP, angle);
      tn.copy(a.d).applyAxisAngle(THREE.Object3D.DEFAULT_UP, angle);
      camDir.copy(camera.position).sub(tmp).normalize();
      const face = tn.dot(camDir);
      tmp.project(camera);
      a.x = (tmp.x + 1) / 2 * w; a.y = (1 - tmp.y) / 2 * h; a.vis = face > .35;
      a.el.style.opacity = a.dot.style.opacity = a.vis ? Math.min(1, (face - .35) / .25) : 0;
      if (a.vis) (a.x < w / 2 ? sides.L : sides.R).push(a);
    }
    let lines = '';
    for (const k of ['L', 'R']) {
      const arr = sides[k].sort((a, b) => a.y - b.y); let last = -1e9;
      for (const a of arr) {
        const ly = Math.max(a.y, last + 30); last = ly;
        const lx = k === 'L' ? 14 : w - 14;
        a.el.style.transform = `translate(${k === 'L' ? lx + 'px' : `calc(${lx}px - 100%)`}, ${ly - 11}px)`;
        a.el.style.left = '0'; a.el.style.top = '0';
        a.dot.style.transform = `translate(${a.x - 5}px, ${a.y - 5}px)`;
        const ex = k === 'L' ? lx + a.el.offsetWidth : lx - a.el.offsetWidth;
        lines += `<path d="M${a.x} ${a.y} L${(a.x + ex) / 2} ${ly} L${ex} ${ly}" style="opacity:${a.el.style.opacity}"/>`;
      }
    }
    lineSvg.innerHTML = lines;
  }
  function labelText() {
    for (const a of anchors) {
      const l = levels[a.part], v = dmg[a.part] || 0;
      a.el.innerHTML = `${a.label}<b style="color:${l ? LVHEX[l] : 'rgba(255,255,255,.55)'}">${v}%</b>`;
      a.dot.style.background = l ? LVHEX[l] : 'rgba(255,255,255,.85)';
    }
  }
  // 바닥 그림자
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.32, 48), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28 }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1, .55, 1); shadow.position.y = .002;
  scene.add(shadow);

  let angle = -.5, vel = 0, target = null, raf = 0, holder = null;
  const draw = () => { body.rotation.y = angle; renderer.render(scene, camera); placeLabels(); };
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
    if (pressed) { pressed = null; pressedId = -1; paint(); draw(); onRelease?.(); }
  }
  canvas.addEventListener('pointerdown', e => {
    down = { x: e.clientX, y: e.clientY, rot: false }; lastX = e.clientX; lastT = performance.now(); vel = 0; target = null;
    clearTimeout(lp);
    lp = setTimeout(() => {
      const m = pick(down.x, down.y); if (!m || down.rot) return;
      pressed = m; pressedId = m.id; paint(); draw();
      navigator.vibrate?.(8);
      onPress?.(m.part, m.name, down.x, down.y);
    }, 380);
  });
  canvas.addEventListener('pointermove', e => {
    if (!down || pressed) return;
    const dx = e.clientX - down.x;
    if (!down.rot && Math.abs(dx) > 6) { down.rot = true; clearTimeout(lp); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} }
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
    setLevels(lv, d = {}) { levels = lv; dmg = d; paint(); labelText(); draw(); },
    rotate() { const base = Math.round(((target ?? angle)) / Math.PI) * Math.PI; target = base + Math.PI; kick(); },
    setView(deg) { target = deg * Math.PI / 180; kick(); },
  };
}
