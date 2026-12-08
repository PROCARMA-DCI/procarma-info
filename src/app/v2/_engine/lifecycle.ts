// @ts-nocheck
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */
import * as THREE from "three";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";

export function setupLifecycle(ctx) {
const { $, C, CARDATA, DOTF, Ink, LM, TEX, V, addInk, afterEl, clamp, easeIO, easeOut, fitCv, lerp, line2, reveal, sstep, trackEl } = ctx;

/* ───────── lifecycle sequence: the line-art car assembles from the edges of the frame, then the camera walks it
   through three milestones. It plays on its own; scrolling only picks the chapter, so each headline holds until you scroll on. ───────── */
const dc = $('dc'), lcGlow = $('lcGlow'), lcTitle = $('lcTitle'), lcSteps = [0, 1, 2].map(i => $('lcStep' + i));

const PHONE_END = 3.4, DRIVE_START = 3.45;

const r3 = new THREE.WebGLRenderer({ canvas: dc, antialias: true, alpha: true });
 r3.setPixelRatio(ctx.quality);
 r3.setClearColor(0, 0);

const scene3 = new THREE.Scene(), cam3 = new THREE.PerspectiveCamera(26, 1, .05, 600);

const KS = 1.6, rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

const smt = (a2, b2, x) => { const t = clamp((x - a2) / (b2 - a2)); return t * t * (3 - 2 * t); };

const LCM = { heavy: LM('ink', 1, 2.5), major: LM('ink', .92, 1.6), detail: LM('ink', .66, 1.05), fine: LM('ink', .46, .75), mesh: LM('ink', .13, .8) };
   // stroke hierarchy, heaviest to faintest
const bodyFillMat = new THREE.MeshBasicMaterial({ color: '#072931', transparent: true, opacity: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.6, polygonOffsetUnits: 3 });

// the car: built from the supplied wireframe model (car faces +x, +z is its right side). A dark fill hides whatever is behind it,
// the shell draws the silhouette, and the model's own panel edges, creases and faint mesh are the strokes
const CARM = CARDATA;
   // decoded once, above

const carG = new THREE.Group();
 carG.scale.setScalar(KS);
 scene3.add(carG);

// silhouette shell: back faces pushed out a constant number of screen pixels, so the outer edge reads as the heaviest line from any angle
const shellMat = new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 8,   // sits behind the fill, so only the pushed-out rim shows (open panels seen from behind stay dark)
  uniforms: { color: { value: new THREE.Color() }, opacity: { value: 0 }, px: { value: 1.3 }, res: { value: new THREE.Vector2(1, 1) } },
  vertexShader: 'uniform float px; uniform vec2 res; void main() { vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); vec2 d = (projectionMatrix * vec4(n, 0.0)).xy; float l = length(d); if (l > 1e-5) c.xy += d / l * px * 2.0 / res * c.w; gl_Position = c; }',
  fragmentShader: 'uniform vec3 color; uniform float opacity; void main() { gl_FragColor = vec4(color, opacity);\n#include <colorspace_fragment>\n}' });

// every stroke group is a "piece" that flies in from outside the frame
const pieces = [];

const piece = (g, base) => { const segs = []; g.traverse(o => { if (o.isLineSegments2) segs.push(o); }); const i = pieces.length;
  pieces.push({ g, base: base.clone(), segs, dir: V(rnd(i) * 2 - 1, rnd(i + 7) * 1.3 - .25, rnd(i + 13) * 2 - 1).normalize(), dist: 5 + rnd(i + 3) * 5, d: rnd(i + 21) * .58 }); };

// wheels: each one pivots on its own axle; the brake disc and caliper stay put while the rest spins
const wheels3 = [], wheelG = CARM.meta.wheels.map(w => {
  const wg = new THREE.Group(); wg.position.set(w.c[0], w.c[1], w.c[2]); const spin = new THREE.Group(); spin.userData.r = w.r;
  wg.add(spin); carG.add(wg); wheels3.push(spin); return { wg, spin }; });

const groupOf = p => p.w < 0 ? carG : p.spin ? wheelG[p.w].spin : wheelG[p.w].wg;

// fill + shell: one merged mesh per group that moves on its own (the body, and each wheel's spinning and fixed parts); glass stays open
{ const fills = new Map();
  CARM.parts.forEach(p => { if (!p.nt) return; const g = groupOf(p); if (!fills.has(g)) fills.set(g, []); fills.get(g).push(p); });
  fills.forEach((list, g) => {
    const nv = list.reduce((t, p) => t + p.nv, 0), nt = list.reduce((t, p) => t + p.nt, 0), pos = new Float32Array(nv * 3), idx = new Uint32Array(nt * 3);
    let v0 = 0, i0 = 0;
    list.forEach(p => { pos.set(p.pos, v0 * 3); for (let k = 0; k < p.tri.length; k++) idx[i0 + k] = p.tri[k] + v0; v0 += p.nv; i0 += p.tri.length; });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, bodyFillMat)); const sh = new THREE.Mesh(geo, shellMat); sh.renderOrder = -1; g.add(sh);
  }); }

// strokes: each body part (big ones split along their length) flies in on its own; each wheel flies in whole
CARM.parts.forEach(p => {
  let e = 0;
  p.ch.forEach(counts => {
    const g = new THREE.Group();
    counts.forEach((n, k) => { if (!n) return; const arr = new Float32Array(n * 6);
      for (let j = 0; j < n; j++, e++) { const a2 = p.ed[e * 2] * 3, b2 = p.ed[e * 2 + 1] * 3;
        arr[j * 6] = p.pos[a2]; arr[j * 6 + 1] = p.pos[a2 + 1]; arr[j * 6 + 2] = p.pos[a2 + 2]; arr[j * 6 + 3] = p.pos[b2]; arr[j * 6 + 4] = p.pos[b2 + 1]; arr[j * 6 + 5] = p.pos[b2 + 2]; }
      const geo = new LineSegmentsGeometry(); geo.setPositions(arr); g.add(new LineSegments2(geo, LCM[CARM.meta.tiers[k]])); });
    if (!g.children.length) return;
    groupOf(p).add(g); if (p.w < 0) piece(g, V(0, 0, 0));
  });
});

wheelG.forEach(({ wg }) => piece(wg, wg.position));

// tail light: one row of pixels across the rear light band; a bright scan runs back and forth along it
const LED = (() => {
  // rows of pixels from the top of the tail lights to the bottom, each resampled onto the same columns so the scan sweeps them together
  const rowsIn = (CARM.meta.ledRows || [CARM.meta.led]).map(r => r.map(a2 => V(a2[0], a2[1], a2[2])));
  const cums = rowsIn.map(d => { const cum = [0]; for (let i = 1; i < d.length; i++) cum.push(cum[i - 1] + d[i].distanceTo(d[i - 1])); return cum; });
  const R = rowsIn.length, L = Math.max(...cums.map(c => c[c.length - 1])), N = Math.max(24, Math.round(L / .022)), pos = new Float32Array(N * R * 3), col = new Float32Array(N * R * 4), ctr = V(-1.2, .6, 0);
  rowsIn.forEach((dense, r) => { const cum = cums[r], Lr = cum[cum.length - 1];
    for (let k = 0, i = 1; k < N; k++) { const d = k / (N - 1) * Lr; while (i < cum.length - 1 && cum[i] < d) i++;
      const p = dense[i - 1].clone().lerp(dense[i], (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)); p.add(p.clone().sub(ctr).normalize().multiplyScalar(.007)); pos.set([p.x, p.y, p.z], (r * N + k) * 3); } });
  const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.55, 'rgba(255,255,255,1)'); r.addColorStop(.75, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    const t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace; return t2; })();
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  const mat = new THREE.PointsMaterial({ size: 6.2, sizeAttenuation: false, map: dotTex, vertexColors: true, transparent: true, depthWrite: false });
  const pts = new THREE.Points(geo, mat); pts.renderOrder = 7; carG.add(pts);
  // bloom: the same dots again, large and soft, so the bar glows
  const gcol = new Float32Array(N * R * 4), ggeo = new THREE.BufferGeometry(); ggeo.setAttribute('position', geo.attributes.position); ggeo.setAttribute('color', new THREE.BufferAttribute(gcol, 4));
  const gmat = new THREE.PointsMaterial({ size: 26, sizeAttenuation: false, map: TEX.glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const glow = new THREE.Points(ggeo, gmat); glow.renderOrder = 6; carG.add(glow);
  return { N, R, gk: Math.min(1, 2.2 / R), col, geo, gcol, ggeo, gmat };
})();

const lcShadowMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthWrite: false });

{ const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), lcShadowMat); m.rotation.x = -Math.PI / 2; m.scale.set(2.45 * KS, 1.05 * KS, 1); m.position.y = .002; scene3.add(m); }

// the road: stretches out ahead of the car; dashes and roadside posts stream past so the car reads as driving forward
const ROAD_V = 14, roadChunks = [];

for (let c = 0; c < 11; c++) {
  const x0 = -32 + c * 16, x1 = x0 + 16, xm = (x0 + x1) / 2, fade = (1 - smt(24, 150, xm)) * smt(-34, -12, xm);
  const edge = LM('ink', 0, 1.2), dash = LM('accent', 0, 1.6), post = LM('ink', 0, 1);
  line2([V(x0, .003, 2.3), V(x1, .003, 2.3)], edge, scene3); line2([V(x0, .003, -6.9), V(x1, .003, -6.9)], edge, scene3);
  const dg = new THREE.Group(), pg = new THREE.Group(); scene3.add(dg); scene3.add(pg);
  const I = new Ink(), J = new Ink();
  for (let x = x0; x < x1; x += 4) I.seg('d', V(x, .004, -2.3), V(x + 2, .004, -2.3));
  for (let x = x0; x < x1; x += 8) { J.seg('p', V(x, 0, 3.2), V(x, .6, 3.2)); J.seg('p', V(x, 0, -7.8), V(x, .6, -7.8)); }
  addInk(I, { d: dash }, dg); addInk(J, { p: post }, pg);
  roadChunks.push({ edge, dash, post, dg, pg, fade });
}

// camera shots from the storyboard
const LCSH = {
  close: { tgt: V(-1.5 * KS, .78 * KS, 0), dir: V(-1, .5, 0), dist: 7.2, off: 0 },                // 01: low and behind, tight on the tail, centred
  rear:  { tgt: V(0, .95 * KS, 0), dir: V(-1, .48, 0), dist: 24, off: 0 },                     // 02: centred rear view, title above
  left:  { tgt: V(-.2 * KS, .6 * KS, 0), dir: V(-1, .42, -.9), dist: 13, off: -.24 },          // 03: rear-left 3/4, car hangs off the right edge
  right: { tgt: V(-.2 * KS, .6 * KS, 0), dir: V(-1, .42, .9), dist: 13, off: .24 },            // 04: mirrored, car hangs off the left edge
  front: { tgt: V(.2 * KS, .6 * KS, 0), dir: V(1, .36, -.95), dist: 13.5, off: -.24 },             // 05: front-left 3/4, car on the right
};

const KEYS = [[0, 'close'], [.2, 'close'], [.32, 'rear'], [.4, 'rear'], [.52, 'left'], [.62, 'left'], [.72, 'right'], [.8, 'right'], [.9, 'front'], [1, 'front']];

function shotAt(q) {
  let i = 0; while (i < KEYS.length - 2 && q > KEYS[i + 1][0]) i++;
  const [q0, a2] = KEYS[i], [q1, b2] = KEYS[i + 1], e = easeIO((q - q0) / Math.max(1e-6, q1 - q0)), A = LCSH[a2], B = LCSH[b2];
  return { tgt: A.tgt.clone().lerp(B.tgt, e), dir: A.dir.clone().normalize().lerp(B.dir.clone().normalize(), e).normalize(), dist: Math.exp(lerp(Math.log(A.dist), Math.log(B.dist), e)), off: lerp(A.off, B.off, e) };
}

const LCSTEPS = [{ inQ: .5, outQ: .63, from: 0, to: 10000 }, { inQ: .7, outQ: .83, from: 10000, to: 25000 }, { inQ: .88, outQ: 1.5, from: 25000, to: 45000 }];

const fadeWin = (q, a2, b2) => sstep(a2, a2 + .03, q) * (1 - sstep(b2, b2 + .03, q));

const lcNotes = lcSteps.map(el => el.querySelector('.lc-note'));

// the odometer: one big pixel-font counter that ticks up between scenes and travels with the copy
const lcOdo = $('lcOdo'), lcOdoTxt = $('lcOdoTxt'), lcSlots = lcSteps.map(el => el.querySelector('.lc-odo-slot'));

const MI_KEYS = [[.4, 0], [.52, 10000], [.62, 10000], [.72, 25000], [.8, 25000], [.9, 45000]];

const milesAtQ = q => { if (q <= MI_KEYS[0][0]) return 0; for (let i = 1; i < MI_KEYS.length; i++) { const [q0, a2] = MI_KEYS[i - 1], [q1, b2] = MI_KEYS[i];
    if (q <= q1) return a2 === b2 ? a2 : lerp(a2, b2, easeIO((q - q0) / (q1 - q0))); } return MI_KEYS[MI_KEYS.length - 1][1]; };

const ODO_POS = [[.62, 0, 0], [.72, 0, 1], [.8, 1, 1], [.9, 1, 2]];
   // [until q, from slot, to slot]
function drawOdo(q, vis) {
  const op = sstep(.4, .45, q) * vis; lcOdo.style.opacity = op.toFixed(3); if (op < .005) return;
  // where: the active milestone's slot, gliding to the next one while the camera moves
  const stage = dc.getBoundingClientRect(), at = k => { const r = lcSlots[k].getBoundingClientRect(); return [r.left - stage.left, r.top - stage.top]; };
  let a2 = 0, b2 = 0, e = 0;
  if (q < .62) a2 = b2 = 0; else if (q < .72) { a2 = 0; b2 = 1; e = easeIO((q - .62) / .1); } else if (q < .8) a2 = b2 = 1; else if (q < .9) { a2 = 1; b2 = 2; e = easeIO((q - .8) / .1); } else a2 = b2 = 2;
  const A = at(a2), B = at(b2); lcOdo.style.transform = `translate(${lerp(A[0], B[0], e).toFixed(1)}px, ${lerp(A[1], B[1], e).toFixed(1)}px)`;
  // what: the miles in dot type, an MI subscript; digits that are spinning flash in accent
  const mi = Math.round(milesAtQ(q)), txt = mi.toLocaleString('en-US'), moving = MI_KEYS.some(([q0], i) => i > 0 && MI_KEYS[i - 1][1] !== MI_KEYS[i][1] && q > MI_KEYS[i - 1][0] && q < q0);
  if (lcOdoTxt.textContent !== txt + ' miles') lcOdoTxt.textContent = txt + ' miles';
  const [g, w, h] = fitCv(lcOdo), ink = '#' + C.ink.getHexString(), acc = '#' + C.accent.getHexString(), pch = h / 7, sub = pch * .45;
  let x = 0; const chars = [...txt], nDig = chars.filter(c => c !== ',').length; let di = 0;
  chars.forEach(ch => { const rows = DOTF[ch]; if (!rows) return; const isDig = ch !== ','; const hot = moving && isDig && di >= nDig - 3; if (isDig) di++;
    rows.forEach((row, yy) => [...row].forEach((bit, xx) => { if (bit !== '1') return; g.globalAlpha = 1; g.fillStyle = hot ? acc : ink;
      g.beginPath(); g.arc(x + xx * pch + pch / 2, yy * pch + pch / 2, pch * .36, 0, Math.PI * 2); g.fill(); }));
    x += (rows[0].length + 1) * pch; });
  x += pch * .6;
  for (const ch of ['M', 'I']) { const rows = DOTF[ch]; rows.forEach((row, yy) => [...row].forEach((bit, xx) => { if (bit !== '1') return; g.fillStyle = acc;
      g.beginPath(); g.arc(x + xx * sub + sub / 2, h - 7 * sub + yy * sub + sub / 2, sub * .36, 0, Math.PI * 2); g.fill(); })); x += (rows[0].length + 1) * sub; }
  g.globalAlpha = 1;
}

// checkpoint bar under the title: a ticker tape of the miles (0 → 45,000) slides under a fixed hexagon cursor, springing from one
// checkpoint to the next; only the stretch around the cursor shows. Ticks light as they pass under it, and a chip names the checkpoint
let lcbTk;
 const lcBar = $('lcBar'), lcbTape = lcBar.querySelector('.lcb-tape'), lcbWin = lcBar.querySelector('.lcb-win'), lcbFill = lcBar.querySelector('.lcb-fill'), lcbCur = lcBar.querySelector('.lcb-cursor'), lcbPts = [...lcBar.querySelectorAll('.lcb-pts li')];
 lcbTk = lcBar.querySelector('.lcb-tk');
// Tailwind classes for the nodes this file creates (ticks) and swaps (the ticker chip); `.on` / `.in-*` states are toggled below
const TK_BASE = 'lcb-tk absolute inset-0 grid place-items-center font-semibold text-[11px] leading-none tracking-[.04em] text-(--accent) whitespace-nowrap font-[family-name:var(--font-body)]';
const TK_ANIM = { 'in-up': 'animate-[lcbInUp_.55s_cubic-bezier(.3,1.6,.5,1)_both]', 'in-dn': 'animate-[lcbInDn_.55s_cubic-bezier(.3,1.6,.5,1)_both]', 'out-up': 'animate-[lcbOutUp_.35s_ease-in_both]', 'out-dn': 'animate-[lcbOutDn_.35s_ease-in_both]' };
const TICK_BASE = 'lcb-tick absolute bottom-0 -ml-[.75px] origin-bottom scale-y-[.7] rounded-[1px] bg-[color-mix(in_srgb,var(--ink)_24%,transparent)] [transition:scale_.5s_cubic-bezier(.3,2,.45,1),background_.25s_ease] [&.on]:scale-y-[1.2] [&.on]:bg-(--accent)';
const TICK_SIZE = { plain: 'h-1 w-[1.5px]', mid: 'h-[7px] w-[1.5px]', num: 'h-2 w-[7px] -ml-[3.5px] rounded-none [clip-path:var(--hex)]' };
const TICK_NUM = "absolute left-1/2 top-[calc(100%_+_11px)] [transform:translateX(-50%)] whitespace-nowrap text-[9px] font-semibold leading-none tracking-[.06em] text-(--ink-2) font-[family-name:'Procarma_Mono',ui-monospace,monospace]";
lcbTk.className = TK_BASE;

const LCB_MAX = 45000, LCB_PTS = [0, 10000, 25000, 45000].map(v => v / LCB_MAX), LCB_LEN = 1500, LCB_STEP = 1250;
   // px of tape for the whole run; a tick every 1,250 mi
const lcbTicks = [];

for (let m = 0; m <= LCB_MAX; m += LCB_STEP) { const t = document.createElement('i'), big = m % 15000 === 0, mid = m % 5000 === 0;
  t.className = TICK_BASE + ' ' + (big ? TICK_SIZE.num : mid ? TICK_SIZE.mid : TICK_SIZE.plain); t.style.left = (m / LCB_MAX * LCB_LEN).toFixed(1) + 'px';
  if (big && m > 0 && m < LCB_MAX) { const n = document.createElement('span'); n.className = TICK_NUM; n.textContent = m / 1000 + 'K'; t.append(n); }   // number markers every 15,000 mi
  lcBar.querySelector('.lcb-ticks').append(t); lcbTicks.push([m / LCB_MAX, t]); }

let lcbX = 0, lcbV = 0, lcbT = 0, lcbNow = -1;

function drawBar(q, vis) {
  const op = sstep(.27, .31, q) * vis; lcBar.style.opacity = op.toFixed(3); lcBar.style.transform = `translateX(-50%) translateY(${((1 - sstep(.27, .31, q)) * 14).toFixed(1)}px)`;
  const now = performance.now(), dt = lcbT ? Math.min(.05, (now - lcbT) / 1000) : 0; lcbT = now;
  const tgt = milesAtQ(q) / LCB_MAX;
  if (op < .005 || ctx.reduced) { lcbX = tgt; lcbV = 0; }
  else for (let k = 0; k < 2; k++) { const h = dt / 2; lcbV += (190 * (tgt - lcbX) - 15 * lcbV) * h; lcbX += lcbV * h; }   // under-damped spring: a little overshoot at each stop
  const x = Math.max(-.02, Math.min(1.02, lcbX)), half = lcbWin.clientWidth / 2;
  lcbTape.style.transform = `translateX(${(half - x * LCB_LEN).toFixed(1)}px)`;
  lcbFill.style.transform = `scaleX(${Math.max(0, x).toFixed(4)})`;
  lcbCur.style.transform = `translateX(-50%) scaleX(${(1 + Math.min(.6, Math.abs(lcbV) * .7)).toFixed(3)})`;
  lcbTicks.forEach(([v, t]) => t.classList.toggle('on', v <= x + .002));
  let cur = 0; LCB_PTS.forEach((v, i) => { if (x >= v - .004) cur = i; });
  lcbPts.forEach((p, i) => { p.classList.toggle('on', x >= LCB_PTS[i] - .004 && q > .3); p.classList.toggle('now', i === cur && q > .3); });
  if (cur !== lcbNow) {                                                    // ticker: the old name slides up and out, the new one springs in from below
    const dir = cur > lcbNow ? 1 : -1; lcbNow = cur; const old = lcbTk, nu = old.cloneNode(); nu.textContent = lcbPts[cur].querySelector('span').textContent;
    nu.className = TK_BASE + ' ' + (dir > 0 ? TK_ANIM['in-up'] : TK_ANIM['in-dn']); old.className = TK_BASE + ' ' + (dir > 0 ? TK_ANIM['out-up'] : TK_ANIM['out-dn']); old.after(nu);
    ctx.timeout(() => old.remove(), 600); lcbTk = nu; }
}

// chapters: where the sequence rests while the reader takes in each headline
const LC_STOPS = [.4, .6, .78, 1];

let lcQ = 0, lcLast = 0;
Object.defineProperty(ctx, "lcQ", { get: () => lcQ, set: v => { lcQ = v; }, configurable: true });

function updateDrive(now) {
  const dt = Math.min(.05, lcLast ? Math.max(0, now - lcLast) : 0); lcLast = now;
  const y = window.scrollY || 0, top = trackEl.offsetTop, start = top + ctx.H * DRIVE_START, end = top + trackEl.offsetHeight - ctx.H;
  const prog = (y - start) / Math.max(1, end - start);
  const target = prog < 0 ? 0 : LC_STOPS[Math.min(LC_STOPS.length - 1, Math.floor(clamp(prog) * LC_STOPS.length * .9999))];
  const fwd = target > lcQ, rate = fwd ? (lcQ < .32 ? .22 : .19) : (prog < 0 ? 1.6 : .45);   // assembly ~2.2s, each move ~1.7s; leaving upward rewinds almost at once
  const vis = sstep(start - ctx.H * .3, start - ctx.H * .04, y); dc.style.opacity = vis.toFixed(3);   // the whole layer fades as you scroll back to the phone
  lcQ = fwd ? Math.min(target, lcQ + rate * dt) : Math.max(target, lcQ - rate * dt);
  const q = lcQ;
  // 01: pieces fly in from beyond the frame and lock together, drawing as they arrive
  const qb = clamp(q / .2);
  pieces.forEach(pc2 => {
    const pr = clamp((qb - pc2.d) / .4), e = easeOut(pr);
    pc2.g.position.copy(pc2.base).addScaledVector(pc2.dir, pc2.dist * (1 - e) * (1 - e));
    pc2.g.visible = pr > 0; reveal(pc2.segs, e);
  });
  bodyFillMat.color.set(C.dark ? '#072931' : '#e9eff2'); lcShadowMat.color.set(C.dark ? '#000000' : '#4d5b69'); bodyFillMat.opacity = sstep(.75, 1, qb);
  shellMat.uniforms.opacity.value = sstep(.75, 1, qb);
  { const c = C.accent, show = sstep(.75, 1, qb), tri = (now * .5) % 2, head = smt(0, 1, tri < 1 ? tri : 2 - tri) * (LED.N - 1);   // the scan ping-pongs along the ribbon
    const breathe = .88 + .12 * Math.sin(now * 2.2);
    for (let k = 0; k < LED.N * LED.R; k++) { const b2 = Math.max(0, 1 - Math.abs(k % LED.N - head) / 10), hot = b2 * b2, o = k * 4;
      LED.col[o] = c.r + (1 - c.r) * hot * .7; LED.col[o + 1] = c.g + (1 - c.g) * hot * .7; LED.col[o + 2] = c.b + (1 - c.b) * hot * .7; LED.col[o + 3] = (.62 * breathe + .38 * hot) * show;
      LED.gcol[o] = c.r; LED.gcol[o + 1] = c.g; LED.gcol[o + 2] = c.b; LED.gcol[o + 3] = (.07 + .22 * hot) * show * LED.gk; }
    LED.gmat.blending = C.dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    LED.geo.attributes.color.needsUpdate = true; LED.ggeo.attributes.color.needsUpdate = true; } shellMat.uniforms.color.value.copy(C.ink); shellMat.uniforms.res.value.set(ctx.W, ctx.H);
  lcShadowMat.opacity = (C.dark ? .45 : .08) * sstep(.8, 1, qb);
  lcGlow.style.opacity = (sstep(.05, .3, q) * vis).toFixed(3);
  // the road streams past: the car holds still and the world moves, so it reads as driving forward
  const roadIn = sstep(.16, .3, q), dOff = (now * ROAD_V) % 4, pOff = (now * ROAD_V) % 8;
  roadChunks.forEach(rc => { rc.edge.opacity = .5 * rc.fade * roadIn; rc.dash.opacity = .9 * rc.fade * roadIn; rc.post.opacity = .35 * rc.fade * roadIn;
    rc.dg.position.x = -dOff; rc.pg.position.x = -pOff; });
  wheels3.forEach(w => { w.rotation.z = -now * ROAD_V / (w.userData.r * KS) * roadIn; });
  // camera: storyboard shots, with a slow idle drift so the frame never freezes
  const sh = shotAt(q), ang = .05 * Math.sin(now * .22), ca = Math.cos(ang), sa = Math.sin(ang);
  const dir = V(sh.dir.x * ca - sh.dir.z * sa, sh.dir.y + .012 * Math.sin(now * .3), sh.dir.x * sa + sh.dir.z * ca).normalize();
  const DS = ctx.moveOf('lcScene');                                                    // own layout key, so offsets saved for the old drive scene don't shift it
  cam3.position.copy(sh.tgt).addScaledVector(dir, sh.dist); cam3.up.set(0, 1, 0); cam3.lookAt(sh.tgt);
  cam3.aspect = ctx.W / ctx.H; cam3.zoom = DS.s || 1;
  const offX = (ctx.narrow ? 0 : sh.off * ctx.W) - (DS.x || 0), offY = -(DS.y || 0);
  if (Math.abs(offX) > .5 || Math.abs(offY) > .5) cam3.setViewOffset(ctx.W, ctx.H, offX, offY, ctx.W, ctx.H); else cam3.clearViewOffset();
  cam3.updateProjectionMatrix();
  // copy: title over the rear view, then one milestone at a time
  const tOp = fadeWin(q, .27, .4);
  lcTitle.style.opacity = (tOp * vis).toFixed(3); lcTitle.style.transform = `translateX(-50%) translateY(${((1 - sstep(.27, .3, q)) * 18 + sstep(.4, .43, q) * -14).toFixed(1)}px)`;
  LCSTEPS.forEach((st, i) => {
    const el = lcSteps[i], op = fadeWin(q, st.inQ, st.outQ), rise = (1 - sstep(st.inQ, st.inQ + .03, q)) * 22 - sstep(st.outQ, st.outQ + .03, q) * 18;
    el.style.opacity = (op * vis).toFixed(3); el.style.transform = ctx.narrow ? `translateY(${rise.toFixed(1)}px)` : `translateY(calc(-50% + ${rise.toFixed(1)}px))`;
    el.classList.toggle('live', op > .5);
    lcNotes[i].classList.toggle('on', q > st.inQ + .035 && op > .2);
  });
  drawOdo(q, vis);
  drawBar(q, vis);
  if (q > .97) afterEl.classList.add('in');
}

ctx.r3 = r3;
ctx.rnd = rnd;
ctx.smt = smt;
ctx.updateDrive = updateDrive;
ctx.scene3 = scene3;
ctx.cam3 = cam3;
}
