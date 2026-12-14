// @ts-nocheck
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */
import * as THREE from "three";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";

export function setupLoopScene(ctx) {
const { $, BF, C, FH, HF, ISO, Ink, LM, Node, RH, STEPS, TEX, UP, V, addInk, clamp, easeIO, easeOut, easeOutBack, fillMat, lerp, line2, mkSprite, polyLen, root, scene, sstep, textListeners } = ctx;

/* ───────── the infinity band ───────── */
const A = 6.2, N = 960, BASEY = .8, AMP = .35, BW = .34, TH = .14;

const P = [];

for (let i = 0; i < N; i++) {
  const t = i / N * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), d = 1 + s * s;
  // lemniscate in the ground plane, with one strand lifted over the other at the crossing
  P.push(V(0, BASEY - AMP * s, 0).addScaledVector(RH, A * c / d).addScaledVector(FH, A * s * c / d));
}

const cum = [0];
 for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + P[i % N].distanceTo(P[i - 1]));

const L = cum[N];

function idxAt(d) {
  d = ((d % L) + L) % L; let lo = 0, hi = N;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
  return [lo, (d - cum[lo]) / (cum[lo + 1] - cum[lo])];
}

const posAt = d => { const [i, u] = idxAt(d); return P[i].clone().lerp(P[(i + 1) % N], u); };

const TG = P.map((_, i) => P[(i + 1) % N].clone().sub(P[(i - 1 + N) % N]).normalize());

const NR = TG.map(t => V(-t.z, 0, t.x).normalize());

const TL = P.map((p, i) => p.clone().addScaledVector(NR[i], BW)), TR = P.map((p, i) => p.clone().addScaledVector(NR[i], -BW));

const BL = TL.map(p => p.clone().setY(p.y - TH)), BR = TR.map(p => p.clone().setY(p.y - TH));

const loop = a => [...a, a[0]];

// occluding ribbon (top + side walls), ordered along the loop so it can be revealed progressively
const band = (() => {
  const pos = [], idx = [];
  for (let i = 0; i < N; i++) for (const q of [TL[i], TR[i], BL[i], BR[i]]) pos.push(q.x, q.y, q.z);
  for (let i = 0; i < N; i++) {
    const a = i * 4, b = ((i + 1) % N) * 4;
    idx.push(a, a + 1, b, a + 1, b + 1, b, a, b, a + 2, a + 2, b, b + 2, a + 1, a + 3, b + 1, a + 3, b + 3, b + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, fillMat); scene.add(m); return m;
})();

const buildLines = [[TL, .9, 1.15], [TR, .9, 1.15], [BL, .42, 1], [BR, .42, 1], [P, .16, 1]].map(([arr, op, w]) => {
  const pts = loop(arr), m = LM('ink', op, w, { dashed: true, dashSize: 0, gapSize: 1e5 }); line2(pts, m); return { m, len: polyLen(pts) };
});

const tieMat = LM('ink', 0, 1), shadowMat = LM('ink', 0, 1);

{ const I = new Ink(); for (let i = 0; i < N; i += 16) I.seg('t', TL[i], TR[i]); addInk(I, { t: tieMat }); }

line2(loop(P.map(p => V(p.x, 0, p.z))), shadowMat);

const litA = LM('accent', 1, 1.8, { dashed: true, dashSize: 0, gapSize: L }), litB = LM('accent', 0, 1.8, { dashed: true, dashSize: 0, gapSize: L });

for (const m of [litA, litB]) line2(loop(P), m).renderOrder = 3;

// ground dot grid
const dotsMat = new THREE.PointsMaterial({ color: C.ink, size: 1.6, sizeAttenuation: false, transparent: true, opacity: .18, depthWrite: false });

{ const p = []; for (let x = -16; x <= 16; x += 1.6) for (let z = -16; z <= 16; z += 1.6) p.push(x, 0, z);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(g, dotsMat)); }

/* ───────── checkpoint beacons, set just behind the band ───────── */
const F = [.465, .75, .91];
   // stage 1 sits out by the left tip, clear of the deal panel; stage 2 at the crossing; stage 3 right lobe
const labelsEl = $('labels');

const cps = F.map((f, i) => {
  const d = f * L, p = posAt(d), [k] = idxAt(d), n = NR[k].clone();
  if (n.dot(FH) > 0) n.negate();                                                   // push away from the camera
  const base = V(p.x, 0, p.z).addScaledVector(n, i === 0 ? .95 : 1.45), top = p.y + 1.6;
  const g = new THREE.Group(); g.position.copy(base); scene.add(g);
  const mLine = LM('ink', .85, 1.15), mSoft = LM('ink', .28, 1), mDash = LM('ink', .5, 1, { dashed: true, dashSize: .1, gapSize: .08 });
  const hexPts = (r, y) => [...Array(6)].map((_, j) => { const q = j / 6 * Math.PI * 2; return V(r * Math.sin(q), y, r * Math.cos(q)); });
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .14, 6), fillMat); pl.position.y = .07; g.add(pl);   // hexagonal plinth
  const I = new Ink();
  for (const [r, y, tier] of [[.45, .14, 'line'], [.45, 0, 'soft'], [.85, 0, 'soft'], [1.2, 0, 'soft']]) I.poly(tier, hexPts(r, y), true);
  hexPts(.45, 0).forEach(q => I.seg('line', q, q.clone().setY(.14)));
  // a floating, pulsing hexagon in place of the pole
  const hexG = new THREE.Group(); hexG.position.y = p.y + .1; g.add(hexG);
  hexG.add(new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .22, 6), fillMat));
  const HI = new Ink();
  HI.poly('line', hexPts(.34, .11), true); HI.poly('line', hexPts(.34, -.11), true);
  hexPts(.34, 0).forEach(q => HI.seg('line', q.clone().setY(-.11), q.clone().setY(.11)));
  HI.poly('soft', hexPts(.2, .112), true);
  addInk(HI, { line: mLine, soft: mSoft }, hexG);
  const pulseMat = LM('accent', 0, 1.4), pulse = line2([...hexPts(1, .02), hexPts(1, .02)[0]], pulseMat, g);
  const edgeW = p.clone().addScaledVector(n, BW);
  addInk(I, { line: mLine, soft: mSoft }, g);
  const conn = line2([V(base.x, p.y, base.z), V(edgeW.x, p.y, edgeW.z)], mDash);   // separate so it can follow a dragged beacon
  // tick across the band marking the checkpoint
  const T2 = new Ink(); T2.seg('line', TL[k].clone().setY(TL[k].y + .002), TR[k].clone().setY(TR[k].y + .002)); addInk(T2, { line: mLine });
  // halo ring around the beacon (faces the camera)
  const mRing = LM('ink', .55, 1), rc = base.clone().setY(top), rp = [];
  for (let j = 0; j <= 96; j++) { const q = j / 96 * Math.PI * 2; rp.push(rc.clone().addScaledVector(RH, .5 * Math.cos(q)).addScaledVector(UP, .5 * Math.sin(q))); }
  const ring = line2(rp, mRing);
  const orb = new Node(.72, .8), ping = mkSprite(TEX.ring, 1);
  const label = document.createElement('div'); label.className = 'cp-label hidden'; // beacon labels are retired in the design; kept so the engine's .active toggling stays harmless
  label.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b><span>${STEPS[i].name}</span>`; labelsEl.append(label);
  return { d, p, base, base0: base.clone(), edgeW, py: p.y, conn, hexG, pulse, pulseMat, top, g, mLine, mSoft, mDash, mRing, ring, orb, ping, label, n };
});

/* ───────── travel schedule: move → hold at each checkpoint, forever ───────── */
const HOLD = 6.0, SPEED = 5.0, PRE = 1.4, T0 = 3.0, K = F.length;

const sched = [];
 let acc = 0;

for (let i = 0; i < K; i++) {
  sched.push({ type: 'hold', i, t0: acc, dur: HOLD }); acc += HOLD;
  const from = F[i] * L; let to = F[(i + 1) % K] * L; if (to <= from) to += L;
  const dur = Math.max(1.8, (to - from) / SPEED);
  sched.push({ type: 'move', i: (i + 1) % K, from, to, t0: acc, dur }); acc += dur;
}

const CYCLE = acc, holdT0 = sched.filter(s => s.type === 'hold').map(s => s.t0);

const segOf = i => { const from = F[(i + K - 1) % K] * L; let to = F[i] * L; if (to <= from) to += L; return { from, len: to - from }; };

function stateAt(t) {
  const tau = t - T0;
  if (tau < 0) return { d: 0, active: -1, run: false };
  if (tau < PRE) { const d = F[0] * L * easeIO(tau / PRE); return { d, lap: 0, active: -1, run: true, moving: true, A: { from: 0, len: d, op: 1 }, B: null }; }
  const c = tau - PRE, lap = Math.floor(c / CYCLE), x = c - lap * CYCLE;
  for (const s of sched) {
    if (x >= s.t0 + s.dur) continue;
    const age = x - s.t0;
    if (s.type === 'hold') return { d: F[s.i] * L, active: s.i, since: age, run: true, moving: false, holdAge: age, lap, A: { ...segOf(s.i), op: 1 }, B: null };
    const d = s.from + (s.to - s.from) * easeIO(age / s.dur), prev = (s.i + K - 1) % K;
    return { d, active: prev, since: HOLD + age, run: true, moving: true, lap, to: s.i, mp: age / s.dur,
      A: { from: s.from, len: d - s.from, op: 1 }, B: { ...segOf(prev), op: 1 - sstep(0, 1.4, age) } };
  }
}

/* ───────── runner + ambient flow ───────── */
/* ───────── the car: a lofted rear-engine coupe in hairline ───────── */
function mono(pts) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return x => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

const SC = .218;
                                   // full-size car scaled down to ride on the band
const CMAP = { major: LM('ink', .95, 1.1), detail: LM('ink', .5, 1) };

// the car model (decoded once, shared by the hero cars and the lifecycle sequence): car faces +x, +z is its right side, y up
const CARDATA = (() => {
  const meta = ctx.carMeta, u8 = new Uint8Array(ctx.carMesh);
  const u16 = new Uint16Array(u8.buffer); let o = 0;
  const parts = meta.parts.map(p => {                                  // per part: quantized positions, fill triangles, stroke edges
    const q = u16.subarray(o, o += p.nv * 3), tri = u16.subarray(o, o += p.nt * 3);
    const ne = p.ch.reduce((t, c) => t + c.reduce((a2, b2) => a2 + b2, 0), 0), ed = u16.subarray(o, o += ne * 2);
    const pos = new Float32Array(p.nv * 3);
    for (let k = 0; k < p.nv * 3; k++) { const a2 = k % 3; pos[k] = p.lo[a2] + q[k] / 65535 * p.sp[a2]; }
    return { ...p, pos, tri, ed };
  });
  return { meta, parts };
})();

// the hero cars: the model's panel edges as strokes (plus creases on the wheels and lights) over a fill in the page colour,
// so at this small size it reads as clean line art; cabin and chassis are left out because the body hides them
const CAR = (() => {
  const { meta, parts } = CARDATA, W = meta.wheels;
  const key = p => p.w < 0 ? 'body' : (p.spin ? 's' : 'f') + p.w;
  const fills = {}, segs = {};
  parts.forEach(p => {
    const k = key(p); if (p.nt && p.c !== 'h') (fills[k] ||= []).push(p);   // the cabin is filled (no strokes) so the road doesn't show through the glass
    if (p.c === 'i' || p.c === 'h') return;
    let e = 0;
    p.ch.forEach(counts => counts.forEach((n, t) => {
      const tier = t <= 1 ? 'major' : t === 2 && (p.c === 'w' || p.c === 'l') ? 'detail' : null;
      if (tier) { const arr = ((segs[k] ||= {})[tier] ||= []);
        for (let j = e; j < e + n; j++) { const a = p.ed[j * 2] * 3, b = p.ed[j * 2 + 1] * 3; arr.push(p.pos[a], p.pos[a + 1], p.pos[a + 2], p.pos[b], p.pos[b + 1], p.pos[b + 2]); } }
      e += n; }));
  });
  const mkFill = list => { if (!list) return null; const nv = list.reduce((t, p) => t + p.nv, 0), nt = list.reduce((t, p) => t + p.nt, 0), pos = new Float32Array(nv * 3), idx = new Uint32Array(nt * 3);
    let v0 = 0, i0 = 0; list.forEach(p => { pos.set(p.pos, v0 * 3); for (let k = 0; k < p.tri.length; k++) idx[i0 + k] = p.tri[k] + v0; v0 += p.nv; i0 += p.tri.length; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g; };
  const pack = k => ({ fill: mkFill(fills[k]), segs: Object.fromEntries(Object.entries(segs[k] || {}).map(([t, a]) => [t, new Float32Array(a)])) });
  return { RW: W.reduce((a, w) => a + w.r, 0) / W.length, body: pack('body'), wheels: W.map((w, i) => ({ c: w.c, spin: pack('s' + i), fixed: pack('f' + i) })), lampPts: meta.lamps.map(a => V(a[0], a[1], a[2])) };
})();

function makeCarInst(MAP) {
  const root = new THREE.Group(), inner = new THREE.Group(); inner.scale.setScalar(SC); root.add(inner); scene.add(root);
  const add = (grp, pk) => { if (pk.fill) grp.add(new THREE.Mesh(pk.fill, fillMat));   // stroke geometry is per instance, because reveal() trims it per instance
    for (const t in pk.segs) { const g = new LineSegmentsGeometry(); g.setPositions(pk.segs[t]); grp.add(new LineSegments2(g, MAP[t])); } };
  add(inner, CAR.body);
  const spins = CAR.wheels.map(w => { const wg = new THREE.Group(); wg.position.set(w.c[0], w.c[1], w.c[2]); const sp = new THREE.Group(); wg.add(sp); add(wg, w.fixed); add(sp, w.spin); inner.add(wg); return sp; });
  return { root, inner, spins };
}

const car = makeCarInst(CMAP);
 car.root.visible = false;

const lamps = CAR.lampPts.map(p => { const s = mkSprite(TEX.glow, .42, 'ink'); s.userData.p = p; return s; });

const under = mkSprite(TEX.glow, 1.5);

const MX = new THREE.Matrix4(), WUP = V(0, 1, 0);

function placeCar(dist, t) {
  const [i, u] = idxAt(dist), j = (i + 1) % N;
  const p = P[i].clone().lerp(P[j], u), T = TG[i].clone().lerp(TG[j], u).normalize();
  const Y = WUP.clone().addScaledVector(T, -T.y).normalize(), Z = new THREE.Vector3().crossVectors(T, Y);
  MX.makeBasis(T, Y, Z); car.root.quaternion.setFromRotationMatrix(MX);
  car.root.position.copy(p).addScaledVector(Y, .004); car.root.visible = true;
  car.spins.forEach(s => { s.rotation.z = -dist / (CAR.RW * SC); });
  car.root.updateMatrixWorld(true);
  lamps.forEach(l => { l.visible = C.dark; l.material.opacity = .8; l.position.copy(l.userData.p).applyMatrix4(car.inner.matrixWorld).addScaledVector(ISO, .2); });
  under.visible = true; under.position.copy(p); under.material.opacity = (C.dark ? .5 : .25) + .12 * Math.sin(t * 4);
}

const flow = [...Array(5)].map(() => new Node(.18, .3));

const pen = new Node(.4, .35);

/* ───────── surroundings: dealership (right of the loop) and service drive (left) ───────── */
const textDraws = [];

function textPlane(txt, w, h, px, pos, parent = scene) {
  const cv = document.createElement('canvas'), R = 512 / h; cv.width = Math.ceil(w * R); cv.height = 512;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.copy(pos); parent.add(m);
  const draw = () => {
    const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = '#' + C.ink.getHexString();
    x.font = `500 ${px * R}px ${HF()}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(typeof txt === 'function' ? txt() : txt, cv.width / 2, cv.height / 2); tex.needsUpdate = true;
  };
  draw(); textDraws.push(draw); return mat;
}

document.fonts?.ready.then(() => textDraws.forEach(f => f()));

const SITE = { major: LM('ink', .85, 1.1), detail: LM('ink', .4, 1), faint: LM('ink', .14, 1), dash: LM('ink', .35, 1, { dashed: true, dashSize: .12, gapSize: .1 }) };

const GMAP = { major: LM('ink', .38, 1), detail: LM('ink', .18, 1) };

const LMAP = { major: LM('ink', .8, 1.1), detail: LM('ink', .4, 1) };

const dealerPlane = new THREE.Plane(V(0, -1, 0), 10), homePlane = new THREE.Plane(V(0, -1, 0), -1);
   // keep y <= constant
const clipMap = pl => ({ major: LM('ink', .85, 1.1, { clippingPlanes: [pl] }), detail: LM('ink', .4, 1, { clippingPlanes: [pl] }), faint: LM('ink', .14, 1, { clippingPlanes: [pl] }), dash: LM('ink', .35, 1, { dashed: true, dashSize: .12, gapSize: .1, clippingPlanes: [pl] }) });

const DSITE = clipMap(dealerPlane), HSITE = clipMap(homePlane);

const dealerFill = fillMat.clone();
 dealerFill.clippingPlanes = [dealerPlane];

const homeFill = fillMat.clone();
 homeFill.clippingPlanes = [homePlane];

let curFill = fillMat;

const fades = [...Object.values(SITE), ...Object.values(GMAP), ...Object.values(LMAP), ...Object.values(DSITE), ...Object.values(HSITE)].map(m => [m, m.opacity]);

let si = new Ink(), tgtG = scene;

const fillBox = (x0, y0, z0, x1, y1, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), curFill); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); tgtG.add(m); };

const boxEdges = (t, x0, y0, z0, x1, y1, z1) => {
  const Q = [V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), V(x0, y1, z0), V(x1, y1, z0), V(x1, y1, z1), V(x0, y1, z1)];
  [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => si.seg(t, Q[a], Q[b]));
};

const block = (t, ...a) => { fillBox(...a); boxEdges(t, ...a); };

const ringAt = (c, r, t) => { const p = []; for (let j = 0; j < 40; j++) { const a = j / 40 * Math.PI * 2; p.push(V(c.x + r * Math.cos(a), c.y, c.z + r * Math.sin(a))); } si.poly(t, p, true); };

const dealerG = new THREE.Group();
 scene.add(dealerG);
 tgtG = dealerG;
 curFill = dealerFill;

// dealership showroom, centred in the open space of the right loop (nudged back so the front strand never crosses it)
const D = RH.clone().multiplyScalar(3.05).addScaledVector(FH, -.5), dx = D.x, dz = D.z;
   // centred in the right loop's open space (shared by dealership, phone and service bay)
const X0 = dx - .85, X1 = dx + .85, Z0 = dz - .6, Z1 = dz + .6, HT = 1.4, PB = 1.15;

block('major', X0, 0, Z0, X1, HT, Z1);

si.seg('major', V(X0, PB, Z1), V(X1, PB, Z1));
 si.seg('major', V(X1, PB, Z0), V(X1, PB, Z1));

si.seg('detail', V(X0, .95, Z1), V(X1, .95, Z1));
 si.seg('detail', V(X1, .95, Z0), V(X1, .95, Z1));

si.seg('faint', V(X0, .5, Z1), V(X1, .5, Z1));
 si.seg('faint', V(X1, .5, Z0), V(X1, .5, Z1));

for (let x = X0 + .34; x < X1 - .05; x += .34) if (Math.abs(x - dx) > .2) si.seg('detail', V(x, 0, Z1), V(x, .95, Z1));

for (let z = Z0 + .3; z < Z1 - .05; z += .3) si.seg('detail', V(X1, 0, z), V(X1, .95, z));

si.poly('major', [V(dx - .2, 0, Z1), V(dx - .2, .55, Z1), V(dx + .2, .55, Z1), V(dx + .2, 0, Z1)]);

si.seg('detail', V(dx, 0, Z1), V(dx, .55, Z1));

for (const x of [X0 + .04, dx + .38]) { si.seg('faint', V(x + .06, .58, Z1), V(x + .2, .92, Z1)); si.seg('faint', V(x + .15, .58, Z1), V(x + .27, .84, Z1)); }

si.seg('faint', V(X1, .58, Z0 + .08), V(X1, .9, Z0 + .26));

si.poly('detail', [V(X0 + .08, HT, Z0 + .08), V(X1 - .08, HT, Z0 + .08), V(X1 - .08, HT, Z1 - .08), V(X0 + .08, HT, Z1 - .08)], true);

block('detail', dx - .55, HT, dz - .4, dx - .15, HT + .14, dz - .1);

si.seg('major', V(X1 - .22, HT, Z1 - .22), V(X1 - .22, HT + .42, Z1 - .22));

const pylonTop = V(X1 - .22, HT + .5, Z1 - .22);

const signMat = textPlane(() => ctx.TX.sign, 1.5, .16, .095, V(dx, (PB + HT) / 2, Z1 + .002), dealerG);
 signMat.clippingPlanes = [dealerPlane];

// lower L-shaped wing wrapping the back-right corner: delivery and parts, filling the rest of the loop
{
  const AX = dx + 1.45, AZ0 = dz - 1.2, AZ1 = dz - .1, AHt = .85;
  fillBox(dx, 0, AZ0, AX, AHt, Z0); fillBox(X1, 0, Z0, AX, AHt, AZ1);
  si.poly('major', [V(dx, AHt, Z0), V(dx, AHt, AZ0), V(AX, AHt, AZ0), V(AX, AHt, AZ1), V(X1, AHt, AZ1), V(X1, AHt, Z0)]);
  si.poly('major', [V(dx, 0, AZ0), V(AX, 0, AZ0), V(AX, 0, AZ1), V(X1, 0, AZ1)]);
  for (const [x, z] of [[dx, AZ0], [AX, AZ0], [AX, AZ1], [X1, AZ1]]) si.seg('major', V(x, 0, z), V(x, AHt, z));
  si.seg('detail', V(AX, .74, AZ0), V(AX, .74, AZ1)); si.seg('detail', V(X1, .74, AZ1), V(AX, .74, AZ1));   // parapet band
  // ribbon windows
  si.poly('detail', [V(X1 + .08, .42, AZ1), V(AX - .08, .42, AZ1), V(AX - .08, .64, AZ1), V(X1 + .08, .64, AZ1)], true);
  si.seg('faint', V((X1 + AX) / 2, .42, AZ1), V((X1 + AX) / 2, .64, AZ1));
  si.poly('detail', [V(AX, .42, AZ0 + .08), V(AX, .42, Z0 - .08), V(AX, .64, Z0 - .08), V(AX, .64, AZ0 + .08)], true);
  for (const z of [AZ0 + .27, AZ0 + .45]) si.seg('faint', V(AX, .42, z), V(AX, .64, z));
  // delivery door on the side
  si.poly('major', [V(AX, 0, Z0 + .08), V(AX, .52, Z0 + .08), V(AX, .52, AZ1 - .08), V(AX, 0, AZ1 - .08)]);
  for (let y = .07; y < .5; y += .07) si.seg('detail', V(AX + .001, y, Z0 + .09), V(AX + .001, y, AZ1 - .09));
  // roof: skylight and a small unit
  si.poly('detail', [V(dx + .15, AHt, AZ0 + .15), V(dx + .75, AHt, AZ0 + .15), V(dx + .75, AHt, Z0 - .12), V(dx + .15, AHt, Z0 - .12)], true);
  si.seg('faint', V(dx + .45, AHt, AZ0 + .15), V(dx + .45, AHt, Z0 - .12));
  block('detail', AX - .4, AHt, AZ0 + .12, AX - .12, AHt + .12, AZ0 + .38);
}

const chop = (I, maxLen = .14) => {
  const O = new Ink();
  for (const k in I.b) { const a = I.b[k]; for (let i = 0; i < a.length; i += 6) {
    const p = V(a[i], a[i + 1], a[i + 2]), q = V(a[i + 3], a[i + 4], a[i + 5]), n = Math.max(1, Math.ceil(p.distanceTo(q) / maxLen));
    for (let j = 0; j < n; j++) O.seg(k, p.clone().lerp(q, j / n), p.clone().lerp(q, (j + 1) / n));
  } }
  return O;
};

const reveal = (objs, r) => objs.forEach(o => { const n = o.geometry.attributes.instanceStart.count; o.geometry.instanceCount = Math.round(n * clamp(r)); });

addInk(chop(si), DSITE, dealerG);
 si = new Ink();
 curFill = fillMat;

const dealerSegs = dealerG.children.filter(o => o.isLineSegments2), dealerFills = dealerG.children.filter(o => o.isMesh && o.material === dealerFill);

const serviceG = new THREE.Group();
 scene.add(serviceG);
 tgtG = serviceG;

// checkpoint 1 site, centred in the left loop: a floating deal panel where add-on contracts are sold and checked off
const S = RH.clone().multiplyScalar(-3.6).addScaledVector(FH, -.8), sx = S.x, sz = S.z;

const PW = 2.8, PH = 2.8 * 740 / 1200, PC = V(sx, 1.15, sz);
       // panel faces the camera, like a UI card hanging in the scene
const DEALS = [['Maintenance Plan', 1290], ['Loyalty Program', 349], ['GPS + Recovery', 895]];

const bb = (c, a, b) => c.clone().addScaledVector(RH, a).addScaledVector(UP, b);

const pcv = document.createElement('canvas');
 pcv.width = 1200;
 pcv.height = 740;

const ptex = new THREE.CanvasTexture(pcv);
 ptex.colorSpace = THREE.SRGBColorSpace;
 ptex.anisotropy = 8;

const pq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(RH, UP, ISO));

const roundRectPts = (w, h, r, n = 10) => { const p = [], cs = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]];
  for (const [cx, cy, q] of cs) for (let j = 0; j <= n; j++) { const a = (q + j / n) * Math.PI / 2; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; };

{ const sh = new THREE.Shape(roundRectPts(PW, PH, .14).map(([a, b]) => new THREE.Vector2(a, b)));
  const back = new THREE.Mesh(new THREE.ShapeGeometry(sh, 4), fillMat); back.position.copy(PC).addScaledVector(ISO, -.01); back.quaternion.copy(pq); serviceG.add(back); }

const pMat = new THREE.MeshBasicMaterial({ map: ptex, transparent: true, depthWrite: false, opacity: 0 });

{ const face = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), pMat); face.position.copy(PC); face.quaternion.copy(pq); face.renderOrder = 4; serviceG.add(face); }

const frameMat = LM('ink', 0, 1.3);

{ const fp = roundRectPts(PW + .08, PH + .08, .18).map(([a, b]) => bb(PC, a, b)); line2([...fp, fp[0]], frameMat, serviceG); }

// hex pad on the ground and a dashed tether up to the panel
{ const bot = bb(PC, 0, -PH / 2), g0 = V(bot.x, 0, bot.z);
  const hex = r => [...Array(6)].map((_, j) => { const q = j / 6 * Math.PI * 2; return V(g0.x + r * Math.sin(q), .005, g0.z + r * Math.cos(q)); });
  si.poly('detail', hex(.32), true); si.poly('faint', hex(.6), true); si.poly('dash', [g0, bot]); }

addInk(si, SITE, serviceG);
 tgtG = scene;

const css = n => getComputedStyle(root).getPropertyValue(n).trim();

const rr = (x, a, b, w, h, r) => { x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); };

let panelKey = '';

document.fonts?.ready.then(() => { panelKey = ''; });

function drawPanel(checked, total, sold, hot) {
  const key = [checked, sold, hot, C.dark].join('|'); if (key === panelKey) return; panelKey = key;
  const x = pcv.getContext('2d'), W2 = pcv.width, H2 = pcv.height;
  const ink = css('--ink'), ink2 = css('--ink-2'), acc = css('--accent'), hair = css('--hair'), bg = css('--bg');
  x.clearRect(0, 0, W2, H2);
  rr(x, 3, 3, W2 - 6, H2 - 6, 56); x.fillStyle = css('--surface'); x.fill();
  x.strokeStyle = hot ? acc : hair; x.lineWidth = 4; x.stroke();
  x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  x.fillStyle = ink; x.font = '600 60px ' + HF(); x.fillText(ctx.TX.dealTitle, 64, 106);
  x.fillStyle = ink2; x.font = '400 38px ' + BF(); x.fillText(ctx.TX.dealSub, 64, 158);
  const pill = sold ? ctx.TX.dealSold : ctx.TX.dealReview; x.font = '500 38px ' + BF();
  const pw = x.measureText(pill).width + 60, px0 = W2 - 64 - pw;
  rr(x, px0, 58, pw, 62, 31);
  if (sold) { x.fillStyle = acc; x.fill(); x.fillStyle = '#fff'; } else { x.strokeStyle = hair; x.lineWidth = 3; x.stroke(); x.fillStyle = ink2; }
  x.textAlign = 'center'; x.fillText(pill, px0 + pw / 2, 102);
  const dollar = (cx, cy, on, r) => {           // a $ mark in a round badge, no amount
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2);
    if (on) { x.fillStyle = acc; x.fill(); x.fillStyle = '#fff'; } else { x.strokeStyle = hair; x.lineWidth = 3; x.stroke(); x.fillStyle = ink2; }
    x.font = `600 ${Math.round(r * 1.25)}px ${HF()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', cx, cy + r * .05);
    x.textBaseline = 'alphabetic';
  };
  DEALS.forEach((_, i) => {
    const name = ctx.TX['deal' + (i + 1)], y = 200 + i * 168, on = i < checked;
    rr(x, 60, y, W2 - 120, 144, 30);
    if (on) { x.globalAlpha = .13; x.fillStyle = acc; x.fill(); x.globalAlpha = 1; }
    x.strokeStyle = on ? acc : hair; x.lineWidth = 3; x.stroke();
    rr(x, 96, y + 44, 56, 56, 14);
    if (on) {
      x.fillStyle = acc; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(110, y + 73); x.lineTo(121, y + 85); x.lineTo(140, y + 60); x.stroke();
    } else { x.strokeStyle = ink2; x.lineWidth = 3; x.stroke(); }
    x.textAlign = 'left'; x.fillStyle = on ? ink : ink2; x.font = '500 50px ' + HF(); x.fillText(name, 186, y + 70);
    x.fillStyle = ink2; x.font = '400 34px ' + BF(); x.fillText(on ? ctx.TX.dealAdded : ctx.TX.dealPending, 186, y + 114);
    dollar(W2 - 136, y + 72, on, 38);
  });
  ptex.needsUpdate = true;
}

// little blue $ signs that float up as each add-on is sold
const dollarCv = document.createElement('canvas');
 dollarCv.width = dollarCv.height = 128;

const dollarTex = new THREE.CanvasTexture(dollarCv);
 dollarTex.colorSpace = THREE.SRGBColorSpace;

const drawDollar = () => { const x = dollarCv.getContext('2d'); x.clearRect(0, 0, 128, 128); x.fillStyle = '#fff'; x.font = '600 100px ' + HF(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 64, 70); dollarTex.needsUpdate = true; };

drawDollar();
 document.fonts?.ready.then(drawDollar);

const dollars = DEALS.map(() => mkSprite(dollarTex, .34));

const rowAnchor = i => bb(PC, (1050 / 1200 - .5) * PW, (.5 - (200 + i * 168 + 30) / 740) * PH).addScaledVector(ISO, .1);

const LC = V(sx, 0, sz);

const svcNode = new Node(.34, .5), dealerNode = new Node(.34, .5);

const siteLabel = document.createElement('div');
 siteLabel.className = 'site-label fixed left-0 top-0 z-[2] pointer-events-none whitespace-nowrap text-[12px] leading-normal font-normal font-[family-name:var(--font-head)] text-(--ink-2) will-change-transform';
 siteLabel.style.display = 'none';
 labelsEl.append(siteLabel);

// checkpoint 2: a large phone that draws itself in line by line, then receives push notifications on its screen
const phoneG = new THREE.Group();
 scene.add(phoneG);

const PHW = 1.75, PHH = 3.6, PHR = .26;

const PHC = V(dx + .2, 1.79, dz - .3).addScaledVector(ISO, 2.5);
      // floats in front of the loop, facing the viewer
const onPhone = (a, b, z = 0) => bb(PHC, a, b).addScaledVector(ISO, z);

const PI2 = new Ink();

const outline = (w, h, r, off, z, tier) => { const pts = roundRectPts(w, h, r, 10).map(([a, b]) => onPhone(a + off[0], b + off[1], z)); PI2.poly(tier, pts, true); return pts; };

const phBack = outline(PHW, PHH, PHR, [.07, -.06], -.06, 'detail');
   // depth edge to the bottom right, matching the loop's perspective  // back edge, offset so the phone reads as a slab
const phFront = outline(PHW, PHH, PHR, [0, 0], .02, 'major');

[5, 16, 27, 38].forEach(j => PI2.seg('detail', phFront[j], phBack[j]));

outline(PHW - .14, PHH - .14, PHR - .06, [0, 0], .025, 'detail');
     // screen edge
PI2.poly('major', roundRectPts(.42, .11, .055, 6).map(([a, b]) => onPhone(a, b + PHH / 2 - .2, .03)), true);
   // camera pill
PI2.seg('major', onPhone(PHW / 2 + .025, .75, .01), onPhone(PHW / 2 + .025, .3, .01));
                        // side buttons
PI2.seg('major', onPhone(-PHW / 2 - .025, 1.05, .01), onPhone(-PHW / 2 - .025, .85, .01));

PI2.seg('major', onPhone(-PHW / 2 - .025, .72, .01), onPhone(-PHW / 2 - .025, .42, .01));

const PMAP = { major: LM('ink', .9, 1.2), detail: LM('ink', .45, 1) };

fades.push(...Object.values(PMAP).map(m => [m, m.opacity]));

addInk(chop(PI2, .1), PMAP, phoneG);

const phoneSegs = phoneG.children.filter(o => o.isLineSegments2);

const shapeMesh = (w, h, r, mat) => {
  const g = new THREE.ShapeGeometry(new THREE.Shape(roundRectPts(w, h, r, 10).map(([a, b]) => new THREE.Vector2(a, b))), 6);
  const uv = g.attributes.uv, ps = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / w + .5, ps.getY(i) / h + .5);
  const m = new THREE.Mesh(g, mat); m.quaternion.copy(pq); return m;
};

const phFill = shapeMesh(PHW, PHH, PHR, fillMat);
 phFill.position.copy(PHC);
 phoneG.add(phFill);

const SW = PHW - .14, SH = PHH - .14;

const scv = document.createElement('canvas');
 scv.width = 900;
 scv.height = Math.round(900 * SH / SW);

const stex = new THREE.CanvasTexture(scv);
 stex.colorSpace = THREE.SRGBColorSpace;
 stex.anisotropy = 8;

const sMat = new THREE.MeshBasicMaterial({ map: stex, transparent: true, depthWrite: false, opacity: 0 });

const scr = shapeMesh(SW, SH, PHR - .06, sMat);
 scr.position.copy(PHC).addScaledVector(ISO, .01);
 scr.renderOrder = 6;
 phoneG.add(scr);

const phoneGlow = mkSprite(TEX.glow, 4);

function drawIcon(x, kind, cx, cy, s = 1) {
  x.fillStyle = '#fff'; x.beginPath();
  if (kind === 'drop') {
    x.moveTo(cx, cy - 44 * s); x.bezierCurveTo(cx + 12 * s, cy - 20 * s, cx + 34 * s, cy, cx + 34 * s, cy + 16 * s); x.arc(cx, cy + 16 * s, 34 * s, 0, Math.PI);
    x.bezierCurveTo(cx - 34 * s, cy, cx - 12 * s, cy - 20 * s, cx, cy - 44 * s);
  } else {
    for (let j = 0; j < 10; j++) { const r = (j % 2 ? 19 : 46) * s, a = -Math.PI / 2 + j * Math.PI / 5; x[j ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + 4 * s + r * Math.sin(a)); }
    x.closePath();
  }
  x.fill();
}

const NOTES = [
  { at: .5, icon: 'drop', get app() { return ctx.TX.n1App; }, get title() { return ctx.TX.n1Title; }, get body() { return ctx.TX.n1Body; }, get actions() { return [ctx.TX.n1A1, ctx.TX.n1A2].filter(Boolean); } },
  { at: 2.5, icon: 'star', get app() { return ctx.TX.n2App; }, get title() { return ctx.TX.n2Title; }, get body() { return ctx.TX.n2Body; }, get actions() { return [ctx.TX.n2A1].filter(Boolean); } },
];

let screenKey = '';

document.fonts?.ready.then(() => { screenKey = ''; });

textListeners.push(() => { screenKey = ''; panelKey = ''; textDraws.forEach(f => f()); });

function drawScreen(wake, cards) {
  const key = [wake.toFixed(2), C.dark, ...cards.map(c => `${c.y | 0},${c.a.toFixed(2)},${c.s.toFixed(3)},${c.hot}`)].join('|');
  if (key === screenKey) return; screenKey = key;
  const x = scv.getContext('2d'), W2 = scv.width, H2 = scv.height;
  const ink = css('--ink'), ink2 = css('--ink-2'), acc = css('--accent'), hair = css('--hair'), bg = css('--bg');
  x.clearRect(0, 0, W2, H2); x.fillStyle = bg; x.fillRect(0, 0, W2, H2);
  const gl = x.createRadialGradient(W2 / 2, 0, 0, W2 / 2, 0, H2 * .7);   // soft glow as the screen wakes
  gl.addColorStop(0, acc); gl.addColorStop(1, 'rgba(0,0,0,0)');
  x.globalAlpha = .16 * wake; x.fillStyle = gl; x.fillRect(0, 0, W2, H2); x.globalAlpha = 1;
  x.textBaseline = 'alphabetic';
  x.fillStyle = ink; x.font = '600 40px ' + BF(); x.textAlign = 'left'; x.fillText(ctx.TX.phoneTime, 80, 96);
  x.strokeStyle = ink; x.lineWidth = 3; rr(x, W2 - 140, 70, 62, 30, 9); x.stroke(); x.fillStyle = ink; x.fillRect(W2 - 134, 76, 40, 18);
  for (let j = 0; j < 4; j++) x.fillRect(W2 - 240 + j * 16, 98 - 8 - j * 6, 10, 8 + j * 6);
  x.textAlign = 'center'; x.fillStyle = ink; x.font = '200 250px ' + HF(); x.fillText(ctx.TX.phoneTime, W2 / 2, 440);
  x.fillStyle = ink2; x.font = '400 50px ' + BF(); x.fillText(ctx.TX.phoneDate, W2 / 2, 520);
  cards.forEach(c => {
    const n = c.spec, y = c.y; x.save(); x.translate(W2 / 2, y + 150); x.scale(c.s, c.s); x.translate(-W2 / 2, -(y + 150)); x.globalAlpha = c.a;
    rr(x, 40, y, W2 - 80, 300, 56); x.fillStyle = css('--surface'); x.fill();
    x.globalAlpha = c.a * (c.hot ? .14 : .06); x.fillStyle = acc; x.fill(); x.globalAlpha = c.a;
    x.strokeStyle = c.hot ? acc : hair; x.lineWidth = 4; x.stroke();
    rr(x, 76, y + 44, 124, 124, 32); x.fillStyle = acc; x.fill(); drawIcon(x, n.icon, 138, y + 106, .9);
    x.textAlign = 'left'; x.fillStyle = ink2; x.font = '500 38px ' + BF(); x.fillText(n.app, 228, y + 78);
    x.textAlign = 'right'; x.fillText('now', W2 - 80, y + 78);
    x.textAlign = 'left'; x.fillStyle = ink; x.font = '600 62px ' + HF(); x.fillText(n.title, 228, y + 146);
    x.fillStyle = ink2; x.font = '400 42px ' + BF(); x.fillText(n.body, 228, y + 198);
    let cx = 228;
    n.actions.forEach((label, i) => {
      x.font = '500 36px ' + BF(); const w = x.measureText(label).width + 56;
      rr(x, cx, y + 222, w, 58, 29);
      if (i === 0) { x.fillStyle = acc; x.fill(); x.fillStyle = '#fff'; } else { x.strokeStyle = hair; x.lineWidth = 3; x.stroke(); x.fillStyle = ink; }
      x.textAlign = 'center'; x.fillText(label, cx + w / 2, y + 263); x.textAlign = 'left'; cx += w + 18;
    });
    x.globalAlpha = 1; x.restore();
  });
  x.fillStyle = ink2; x.font = '400 34px ' + BF(); x.textAlign = 'center'; x.fillText(ctx.TX.phoneHint, W2 / 2, H2 - 80);
  stex.needsUpdate = true;
}

// checkpoint 3: an outdoor service bay - the car rises on a two-post lift beside stacked tyres and an oil can
const liftG = new THREE.Group();
 scene.add(liftG);

const LSITE = { major: LM('ink', .85, 1.1), detail: LM('ink', .42, 1), faint: LM('ink', .14, 1), dash: LM('ink', .35, 1, { dashed: true, dashSize: .12, gapSize: .1 }) };

const LCAR = { major: LM('ink', .92, 1.1), detail: LM('ink', .45, 1) };

fades.push(...[...Object.values(LSITE), ...Object.values(LCAR)].map(m => [m, m.opacity]));

const LQ = V(dx + .1, 0, dz - .05);

tgtG = liftG;
 curFill = fillMat;
 si = new Ink();

si.poly('dash', [V(LQ.x - .85, .003, LQ.z - .6), V(LQ.x + .85, .003, LQ.z - .6), V(LQ.x + .85, .003, LQ.z + .55), V(LQ.x - .85, .003, LQ.z + .55)], true);
   // bay marking
for (const sg of [1, -1]) { const pz = LQ.z + sg * .34; block('major', LQ.x - .04, 0, pz - .04, LQ.x + .04, .88, pz + .04); boxEdges('detail', LQ.x - .1, 0, pz - .08, LQ.x + .1, .015, pz + .08); }

block('major', LQ.x - .04, .88, LQ.z - .38, LQ.x + .04, .94, LQ.z + .38);
                 // overhead beam
block('detail', LQ.x + .045, .35, LQ.z + .3, LQ.x + .1, .5, LQ.z + .38);
                   // control box
const tyre = (cx, cz, y) => {                                                              // a tyre lying flat
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .085, 32), curFill); m.position.set(cx, y + .0425, cz); tgtG.add(m);
  ringAt(V(cx, y + .085, cz), .16, 'major'); ringAt(V(cx, y + .085, cz), .075, 'detail'); ringAt(V(cx, y, cz), .16, 'detail');
  for (const sg of [1, -1]) { const e = RH.clone().multiplyScalar(.16 * sg); si.seg('major', V(cx + e.x, y, cz + e.z), V(cx + e.x, y + .085, cz + e.z)); }
};

for (let k = 0; k < 3; k++) tyre(dx + 1.0, dz - .4, k * .085);

for (let k = 0; k < 2; k++) tyre(dx + 1.2, dz - .85, k * .085);

{ const ox = dx - .65, oz = dz + .32;                                                      // oil can with spout and handle
  block('major', ox - .05, 0, oz - .035, ox + .05, .16, oz + .035);
  si.seg('major', V(ox + .03, .16, oz), V(ox + .07, .22, oz)); si.seg('detail', V(ox + .07, .22, oz), V(ox + .075, .215, oz));
  si.poly('detail', [V(ox - .035, .16, oz), V(ox - .035, .2, oz), V(ox + .005, .2, oz), V(ox + .005, .16, oz)]);
  si.seg('faint', V(ox - .05, .06, oz + .036), V(ox + .05, .06, oz + .036)); si.seg('faint', V(ox - .05, .11, oz + .036), V(ox + .05, .11, oz + .036)); }

addInk(chop(si), LSITE, liftG);
 si = new Ink();
 tgtG = scene;

const armG = new THREE.Group();
 liftG.add(armG);
                                            // arms ride up with the car
{ const A2 = new Ink(); for (const sg of [1, -1]) { const pz = LQ.z + sg * .34;
    A2.seg('major', V(LQ.x, .03, pz), V(LQ.x + .24, .03, LQ.z + sg * .1)); A2.seg('major', V(LQ.x, .03, pz), V(LQ.x - .24, .03, LQ.z + sg * .1));
    for (const ax of [.24, -.24]) A2.poly('detail', [...Array(6)].map((_, j) => { const q = j / 6 * Math.PI * 2; return V(LQ.x + ax + .03 * Math.sin(q), .035, LQ.z + sg * .1 + .03 * Math.cos(q)); }), true); }
  addInk(chop(A2, .08), LSITE, armG); }

const liftCar = makeCarInst(LCAR);
 liftG.add(liftCar.root);
 liftCar.root.position.set(LQ.x, 0, LQ.z);

const liftSegs = [], liftFills = [];

liftG.traverse(o => { if (o.isLineSegments2) liftSegs.push(o); else if (o.isMesh && o.material === fillMat) liftFills.push(o); });

// the reward notification that pops above the car
const n3cv = document.createElement('canvas');
 n3cv.width = 1200;
 n3cv.height = 400;

const n3tex = new THREE.CanvasTexture(n3cv);
 n3tex.colorSpace = THREE.SRGBColorSpace;
 n3tex.anisotropy = 8;

const n3Mat = new THREE.MeshBasicMaterial({ map: n3tex, transparent: true, depthWrite: false, depthTest: false, opacity: 0 });

const n3 = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5 / 3), n3Mat);
 n3.quaternion.copy(pq);
 n3.renderOrder = 8;
 n3.visible = false;
 scene.add(n3);

let n3Key = '';

textListeners.push(() => { n3Key = ''; });
 document.fonts?.ready.then(() => { n3Key = ''; });

function drawN3(hot) {
  const k = hot + '|' + C.dark; if (k === n3Key) return; n3Key = k;
  const x = n3cv.getContext('2d'), W2 = n3cv.width, H2 = n3cv.height;
  const ink = css('--ink'), ink2 = css('--ink-2'), acc = css('--accent'), hair = css('--hair'), bg = css('--bg');
  x.clearRect(0, 0, W2, H2); rr(x, 4, 4, W2 - 8, H2 - 8, 64); x.fillStyle = css('--surface'); x.fill();
  x.globalAlpha = hot ? .12 : .05; x.fillStyle = acc; x.fill(); x.globalAlpha = 1;
  x.strokeStyle = hot ? acc : hair; x.lineWidth = 4; x.stroke();
  rr(x, 48, 52, 140, 140, 36); x.fillStyle = acc; x.fill(); drawIcon(x, 'star', 118, 118);
  x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  x.fillStyle = ink2; x.font = '500 36px ' + BF(); x.fillText(ctx.TX.n3App, 228, 90);
  x.textAlign = 'right'; x.fillText('now', W2 - 60, 90); x.textAlign = 'left';
  x.fillStyle = ink; x.font = '600 58px ' + HF(); x.fillText(ctx.TX.n3Title, 228, 162);
  x.fillStyle = ink2; x.font = '400 40px ' + BF(); x.fillText(ctx.TX.n3Body, 228, 220);
  if (ctx.TX.n3A1) { x.font = '500 36px ' + BF(); const w = x.measureText(ctx.TX.n3A1).width + 64;
    rr(x, 228, 262, w, 76, 38); x.fillStyle = acc; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(ctx.TX.n3A1, 228 + w / 2, 313); }
  n3tex.needsUpdate = true;
}

const sparks3 = [...Array(8)].map((_, i) => ({ n: new Node(.12, 3.05), a: i / 8 * Math.PI * 2 + .2 }));

function updateHome(t, st, f) {
  // the right loop cycles dealership -> phone -> service bay -> dealership, each change drawn line by line while the car drives
  let dRev = 1, pRev = 0, lRev = 0, age = -1, lAge = -1;
  if (st.moving && st.to === 1) { dRev = 1 - clamp(st.mp / .48); pRev = clamp((st.mp - .48) / .5); }
  else if (st.active === 1 && !st.moving) { dRev = 0; pRev = 1; age = st.holdAge; }
  else if (st.moving && st.to === 2) { dRev = 0; pRev = 1 - clamp(st.mp / .48); lRev = clamp((st.mp - .52) / .48); age = st.since; }
  else if (st.active === 2 && !st.moving) { dRev = 0; lRev = 1; lAge = st.holdAge; }
  else if (st.moving && st.to === 0 && st.active === 2) { lRev = 1 - clamp(st.mp / .48); dRev = clamp((st.mp - .52) / .48); lAge = st.since; }
  reveal(dealerSegs, dRev); dealerFills.forEach(m => { m.visible = dRev > .3; });
  signMat.opacity = .85 * f * sstep(.75, 1, dRev);
  reveal(phoneSegs, pRev); phFill.visible = pRev > .2;
  const wake = sstep(.8, 1, pRev);
  sMat.opacity = wake * f;
  // notifications land on the phone: scale up with a soft overshoot; the newest sits on top
  const TOP = 620, SECOND = 950, cards = [];
  if (age >= 0) NOTES.forEach((n, i) => {
    const a = age - n.at; if (a < 0) return;
    const sc = lerp(.55, 1, easeOutBack(clamp(a / .75))), al = easeOut(a / .3);
    let y = TOP;
    if (i === 0 && age > NOTES[1].at) y = lerp(TOP, SECOND, easeIO((age - NOTES[1].at) / .6));
    cards.push({ spec: n, y, a: al, s: sc, hot: a < 1.8 });
  });
  if (wake > 0) drawScreen(wake, cards);
  const buzz = age < 0 ? 0 : NOTES.reduce((m, n) => { const a = age - n.at; return a >= 0 ? Math.max(m, Math.exp(-a * 2.4)) : m; }, 0);
  phoneG.position.copy(dealerG.position);
  phoneGlow.visible = C.dark && wake > 0;
  phoneGlow.position.copy(PHC).add(phoneG.position).addScaledVector(ISO, -.2);
  phoneGlow.material.opacity = wake * f * (.12 + .35 * buzz);
  // service bay: draws in, the lift raises the car, then the reward pops above it
  liftG.position.copy(dealerG.position);
  reveal(liftSegs, lRev); liftFills.forEach(m => { m.visible = lRev > .3; });
  const carY = lAge < 0 ? 0 : .42 * easeIO((lAge - .45) / 1.7);
  liftCar.root.position.y = carY; armG.position.y = carY;
  const exit = sstep(.85, 1, lRev), na = lAge - 2.2;
  if (lAge >= 0 && na >= 0 && exit > 0) {
    n3.visible = true; drawN3(na < 2);
    n3.position.copy(bb(V(LQ.x, 1.3, LQ.z).add(liftG.position), 0, .35)).addScaledVector(ISO, 3);
    n3.scale.setScalar(lerp(.55, 1, easeOutBack(clamp(na / .75))));
    n3Mat.opacity = easeOut(na / .3) * exit * f;
  } else n3.visible = false;
  const burst = clamp(na / .9);
  sparks3.forEach(sp => {
    if (lAge < 0 || na < 0 || burst >= 1) return sp.n.set(null);
    const c = V(LQ.x, carY + .45, LQ.z).add(liftG.position), r = easeOut(burst) * .6;
    sp.n.set(bb(c, Math.cos(sp.a) * r, Math.sin(sp.a) * r), (1 - burst) * f, 1 - burst * .5);
  });
  return dRev;
}

function updateSites(t, st) {
  const f = sstep(1.0, 2.6, t);
  fades.forEach(([m, b]) => { m.opacity = b * f; });
  signMat.opacity = .85 * f;
  const finOn = st.active === 0, dealOn = st.active === 2;
  pMat.opacity = f * (finOn ? 1 : .72);
  frameMat.color.copy(finOn ? C.accent : C.ink); frameMat.opacity = f * (finOn ? .9 : .3);
  // deal cycle: each add-on is checked off in turn, the total counts up, then the deal is marked sold
  const ph = t % 7.5, T3 = [1.0, 2.2, 3.4], checked = T3.filter(v => ph >= v).length, sold = ph >= 4.3;
  let total = 0; DEALS.forEach(([, price], i) => { if (ph >= T3[i]) total += price * easeOut((ph - T3[i]) / .7); });
  drawPanel(checked, total, sold, finOn);
  dollars.forEach((s, i) => {
    const a = ph - T3[i];
    if (a < 0 || a > 1.3 || f < .5) { s.visible = false; return; }
    s.visible = true; s.material.opacity = (1 - a / 1.3) * f * (finOn ? 1 : .7);
    s.position.copy(rowAnchor(i)).addScaledVector(UP, easeOut(a / 1.3) * .7).add(serviceG.position);
  });
  svcNode.set(null);   // glowing node above the deal panel removed
  const sp = updateHome(t, st, f);
  dealerNode.set(f > .01 && sp > .99 ? pylonTop.clone().add(dealerG.position) : null, f * (dealOn ? 1 : .45), dealOn ? 1.1 + .2 * Math.sin(t * 5) : .9);
}

ctx.cps = cps;
ctx.band = band;
ctx.N = N;
ctx.buildLines = buildLines;
ctx.pen = pen;
ctx.posAt = posAt;
ctx.L = L;
ctx.tieMat = tieMat;
ctx.shadowMat = shadowMat;
ctx.stateAt = stateAt;
ctx.placeCar = placeCar;
ctx.litA = litA;
ctx.litB = litB;
ctx.car = car;
ctx.lamps = lamps;
ctx.under = under;
ctx.updateSites = updateSites;
ctx.flow = flow;
ctx.TL = TL;
ctx.TR = TR;
ctx.LC = LC;
ctx.serviceG = serviceG;
ctx.siteLabel = siteLabel;
ctx.P = P;
ctx.roundRectPts = roundRectPts;
ctx.chop = chop;
ctx.dotsMat = dotsMat;
ctx.fades = fades;
ctx.css = css;
ctx.rr = rr;
ctx.reveal = reveal;
ctx.WUP = WUP;
ctx.CARDATA = CARDATA;
ctx.dealerFill = dealerFill;
ctx.homeFill = homeFill;
ctx.textDraws = textDraws;
ctx.T0 = T0;
ctx.PRE = PRE;
ctx.HOLD = HOLD;
ctx.K = K;
ctx.dealerG = dealerG;
ctx.phoneG = phoneG;
ctx.PHC = PHC;
ctx.CYCLE = CYCLE;
ctx.holdT0 = holdT0;
}
