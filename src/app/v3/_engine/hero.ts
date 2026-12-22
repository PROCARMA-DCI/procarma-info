// @ts-nocheck
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */
import * as THREE from "three";

export function setupHero(ctx) {
const { HOLD, K, PHC, PRE, T0, dealerG, phoneG, renderer, $, C, ISO, L, LC, N, P, RH, STEPS, TL, TR, UP, V, band, buildLines, cam, car, cleanHTML, cps, easeIO, easeOut, flow, lamps, lerp, litA, litB, pen, placeCar, posAt, serviceG, shadowMat, siteLabel, sstep, stateAt, tieMat, under, updateSites } = ctx;

/* ───────── stepper UI ───────── */
/* Tailwind class sets for the DOM this file generates (literal tokens so Tailwind's scanner sees them).
   State classes the engine toggles (.active / .done) are styled through the card's `group/step`. */
const FOCUS = 'focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-(--accent)';
const CLS = {
  step: 'step group/step relative rounded-[18px] border border-[color-mix(in_srgb,var(--ink)_9%,transparent)] bg-[color-mix(in_srgb,var(--panel)_78%,transparent)] backdrop-blur-[10px] ' +
    'transition-[border-color] duration-500 min-[760px]:transition-[opacity,border-color,background-color] ' +
    '[&.active]:border-[color-mix(in_srgb,var(--ink)_16%,transparent)] [&.done]:border-[color-mix(in_srgb,var(--ink)_11%,transparent)] ' +
    'min-[760px]:[&:not(.active):not(.done)]:opacity-55',
  head: 'step-head flex w-full cursor-pointer items-center gap-[14px] px-5 py-4 outline-none max-[759px]:px-3 max-[759px]:py-[7px] ' +
    '[@media(min-width:760px)_and_(max-height:700px)]:px-[18px] [@media(min-width:760px)_and_(max-height:700px)]:py-2.5 ' + FOCUS,
  name: 'name text-[17px] leading-[1.25] font-medium font-[family-name:var(--font-head)] text-(--ink-2) transition-colors duration-300 group-[.active]/step:text-(--ink) max-[759px]:text-[13px]',
  state: 'state ml-auto inline-flex flex-none items-center gap-1.5 rounded-[11px] border border-(--hair) px-[11px] text-[12px] leading-[21px] font-medium font-[family-name:var(--font-body)] text-(--ink-2) ' +
    'transition-[background-color,color,border-color] duration-[400ms] ' +
    'group-[.done]/step:border-[color-mix(in_srgb,var(--accent)_45%,transparent)] group-[.done]/step:text-(--accent) ' +
    "group-[.active]/step:border-(--accent) group-[.active]/step:bg-(--accent) group-[.active]/step:text-white " +
    "group-[.active]/step:before:content-[''] group-[.active]/step:before:size-[5px] group-[.active]/step:before:rounded-full group-[.active]/step:before:bg-white " +
    'group-[.active]/step:before:[animation:blink_1s_ease-in-out_infinite] motion-reduce:group-[.active]/step:before:animate-none',
  check: 'check pointer-events-none absolute -top-2 -right-2 z-[1] grid size-5 scale-0 place-items-center rounded-full bg-(--accent) shadow-[0_0_10px_var(--accent)] ' +
    'transition-transform duration-[450ms] ease-[cubic-bezier(.3,1.7,.5,1)] group-[.done]/step:scale-100',
  checkIcon: 'size-3 fill-none stroke-white [stroke-width:1.8] [stroke-linecap:round] [stroke-linejoin:round]',
  body: 'step-body grid [grid-template-rows:0fr] transition-[grid-template-rows] duration-[550ms] ease-[cubic-bezier(.2,.7,.1,1)] ' +
    'group-[.active]/step:[grid-template-rows:1fr] min-[760px]:[grid-template-rows:1fr] motion-reduce:transition-none',
  bodyIn: 'min-h-0 overflow-hidden',
  row: 'step-row mx-5 mb-4 flex items-center gap-[18px] max-[759px]:mx-3 max-[759px]:mb-2.5 max-[759px]:gap-3 ' +
    '[@media(min-width:760px)_and_(max-height:700px)]:mx-[18px] [@media(min-width:760px)_and_(max-height:700px)]:mb-2.5',
  text: 'm-0 min-w-0 flex-1 text-[14.5px] leading-[1.55] text-(--ink-2) max-[759px]:text-[12.5px] ' +
    'group-[.active]/step:[animation:rise_.5s_.15s_both] motion-reduce:group-[.active]/step:animate-none',
  dart: 'dart block size-[84px] flex-none max-[759px]:size-[52px] [@media(min-width:760px)_and_(max-height:700px)]:size-16 ' +
    'group-[.active]/step:[animation:rise_.5s_.25s_both] motion-reduce:group-[.active]/step:animate-none',
  // the glow: a blurred blob of light behind the card's content, clipped to the card (position per card via AURA_I / AURA_B)
  aura: 'aura pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]',
  auraI: 'absolute h-[140%] w-[90%] rounded-full blur-[34px] opacity-[.14] [transform:scale(.82)] ' +
    '[background-image:radial-gradient(closest-side,var(--accent),color-mix(in_srgb,var(--accent)_35%,transparent)_55%,transparent)] ' +
    '[transition:opacity_.9s_ease,transform_1.4s_cubic-bezier(.22,1,.36,1)] ' +
    'group-[.active]/step:opacity-[calc(.55_+_.35_*_var(--is-dark))] group-[.active]/step:[transform:scale(1)] ' +
    'group-[.active]/step:[animation:auraDrift_7s_ease-in-out_infinite_alternate] motion-reduce:group-[.active]/step:animate-none ' +
    'group-[.done]/step:opacity-[calc(.24_+_.14_*_var(--is-dark))] group-[.done]/step:[transform:scale(.92)]',
  auraB: 'absolute h-[70%] w-[55%] rounded-full blur-[40px] opacity-0 transition-opacity duration-1000 ' +
    '[background-image:radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_70%,#ffffff),transparent)] ' +
    'group-[.active]/step:opacity-[calc(.14_+_.14_*_var(--is-dark))]',
};
// glow positions differ per card (left / middle / right)
const AURA_I = ['-left-[20%] -bottom-[78%]', 'left-[20%] -bottom-[86%]', 'right-[-22%] -bottom-[74%]'];
const AURA_B = ['-right-[14%] -top-[40%]', 'left-[-12%] -top-[40%]', 'right-[30%] -top-[40%]'];

const stepsEl = $('steps');

STEPS.forEach((s, i) => {
  const li = document.createElement('li'); li.className = CLS.step;
  li.innerHTML = `<div class="${CLS.head}" role="button" tabindex="0" aria-expanded="false"><span class="${CLS.name}">${ctx.TX['s' + i + 'name'] != null ? cleanHTML(ctx.TX['s' + i + 'name']) : s.name}</span><span class="${CLS.state}">Pending</span></div><span class="${CLS.check}" aria-hidden="true"><svg class="${CLS.checkIcon}" viewBox="0 0 12 12"><path d="M2.6 6.3l2.2 2.2 4.6-4.8"/></svg></span>
    <div class="${CLS.body}"><div class="${CLS.bodyIn}"><div class="${CLS.row}"><p class="${CLS.text}">${ctx.TX['s' + i + 'body'] != null ? cleanHTML(ctx.TX['s' + i + 'body']) : s.body}</p></div></div></div>`;
  const head = li.querySelector('.step-head');
  ctx.listen(head, 'click', () => ctx.jumpTo(i));
  ctx.listen(head, 'keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === head) { e.preventDefault(); ctx.jumpTo(i); } });
  stepsEl.append(li);
});

const stepEls = [...stepsEl.children];

/* stage cards: a blurred glow behind the content and a small square dot-matrix animation beside the copy */
const DOTF = { '0': ['01110','10001','10011','10101','11001','10001','01110'], '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00010','00100','01000','11111'], '3': ['11110','00001','00001','01110','00001','00001','11110'] };

const cardArt = stepEls.map((li, i) => {
  const aura = document.createElement('span'); aura.className = CLS.aura; aura.innerHTML = `<i class="${CLS.auraI} ${AURA_I[i] || AURA_I[0]}"></i><b class="${CLS.auraB} ${AURA_B[i] || AURA_B[0]}"></b>`; li.prepend(aura);
  const art = document.createElement('canvas'); art.className = CLS.dart; art.setAttribute('aria-hidden', 'true');
  li.querySelector('.step-row').appendChild(art);
  return { li, art, since: 0, was: '' };
});

const cardDPR = Math.min(2, window.devicePixelRatio || 1);

const fitCv = cv => { const w = cv.clientWidth, h = cv.clientHeight, W2 = Math.round(w * cardDPR), H2 = Math.round(h * cardDPR);
  if (cv.width !== W2 || cv.height !== H2) { cv.width = W2; cv.height = H2; } const g = cv.getContext('2d'); g.setTransform(cardDPR, 0, 0, cardDPR, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h]; };

const dotRnd = (i, j) => { const v = Math.sin(i * 91.7 + j * 12.9898) * 43758.5453; return v - Math.floor(v); };

function drawCards(now) {
  const ink = '#' + C.ink.getHexString(), acc = '#' + C.accent.getHexString();
  const mixC = t => '#' + cardMix.copy(C.ink).lerp(C.accent, Math.min(1, Math.max(0, t))).getHexString();
  cardArt.forEach((c, i) => {
    const li = c.li, state = li.classList.contains('active') ? 'a' : li.classList.contains('done') ? 'd' : 'p';
    if (state !== c.was) { c.was = state; c.since = now; }
    const age = (now - c.since) / 1000, live = state === 'a', idle = state === 'p';
    // square dot matrix, 15 × 15: every cell gets a faint dot; the artwork lights some of them
    const N = 15, M = (N - 1) / 2, [g, w, h] = fitCv(c.art), P = Math.min(w, h) / N, R = P * .24, ox = (w - N * P) / 2 + P / 2, oy = (h - N * P) / 2 + P / 2;
    const A = new Float32Array(N * N), K = new Array(N * N).fill(ink); let after = null;
    const set = (x, y, a, col = ink) => { if (x < 0 || y < 0 || x >= N || y >= N) return; const k = y * N + x; if (a >= A[k]) { A[k] = a; K[k] = col; } };
    if (i === 0) {                                               // profiling: a profile icon being scanned
      const head = (x, y) => Math.hypot(x - M, y - 4.5) <= 2.9, body = (x, y) => y >= 8.6 && y <= 13 && ((x - M) / 5.3) ** 2 + ((y - 13.6) / 5) ** 2 <= 1;
      const T = 2.8, p = (age % T) / T, sweeping = live && p < .64, ys = -1 + (N + 1) * (p / .64), found = live && !sweeping;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (head(x, y) || body(x, y)) {
          if (idle) set(x, y, .4);
          else if (sweeping) set(x, y, Math.abs(y - ys) < .6 ? 1 : y < ys ? .95 : .3, Math.abs(y - ys) < .6 ? acc : ink);
          else if (found) set(x, y, .7 + .3 * Math.cos((p - .64) / .36 * Math.PI * 2), acc);
          else set(x, y, .9);
        } else if (sweeping && Math.abs(y - ys) < .6) set(x, y, .3, acc);   // the beam crosses the whole frame
      }
      [[0, 0, 1, 1], [N - 1, 0, -1, 1], [0, N - 1, 1, -1], [N - 1, N - 1, -1, -1]].forEach(([x, y, sx, sy]) =>   // scanner corner brackets
        [[0, 0], [sx, 0], [0, sy]].forEach(([dx, dy]) => set(x + dx, y + dy, idle ? .3 : 1, idle ? ink : acc)));
    } else if (i === 1) {                                        // engagement: live chat, two bubbles with a typing indicator bouncing in the reply
      const lit = idle ? .4 : 1, bw = 11, bh = 6, x2 = N - bw - 1, y2 = N - bh;
      const bub = (x0, y0, a, col) => { for (let bx = 0; bx < bw; bx++) for (let by = 0; by < bh; by++) { const edge = bx === 0 || by === 0 || bx === bw - 1 || by === bh - 1, corner = (bx === 0 || bx === bw - 1) && (by === 0 || by === bh - 1);
        if (edge && !corner) set(x0 + bx, y0 + by, a, col); } };
      bub(1, 0, .8 * lit, ink); set(2, bh, .8 * lit); for (let k = 0; k < bw - 6; k++) set(3 + k, Math.floor(bh / 2), .4 * lit);   // their message
      bub(x2, y2, .9 * lit, idle ? ink : acc); set(x2 + bw - 2, y2 - 1, .9 * lit, idle ? ink : acc);                          // the reply, being typed
      after = () => { for (let k = 0; k < 3; k++) { const hop = live ? Math.max(0, Math.sin(age * 6 - k * .7)) : 0;
        g.globalAlpha = (.6 + .4 * hop) * lit; g.fillStyle = idle ? ink : acc; g.beginPath();
        g.arc(ox + (x2 + bw / 2 - 1.5 + k * 1.5) * P, oy + (y2 + bh / 2 - .5) * P - hop * P * .46, P * .31, 0, Math.PI * 2); g.fill(); } };
    } else {                                                     // customers for life: two arrows chase round a ring, trading colours like yin and yang
      const R0 = 5.1, HL = .62, BL = 2.1, W = Math.PI * 2 / 4.2, th = live ? age * W + .6 : .6;
      const s = live ? .5 + .5 * Math.tanh(3 * Math.cos(age * W * .5)) : 1;   // each arrow holds a colour for a while, then they swap
      const own = [s, 1 - s], lit = idle ? .4 : 1;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const dx = x - M, dy = y - M, r = Math.hypot(dx, dy), phi = Math.atan2(-dy, dx);
        for (let k = 0; k < 2; k++) {
          let a = phi - (th + k * Math.PI); a = Math.atan2(Math.sin(a), Math.cos(a));                // angle ahead of this arrow's head
          const col = idle ? ink : mixC(own[1 - k] + (own[k] - own[1 - k]) * Math.min(1, 1 + a / BL));  // tail wears the colour it is chased by
          if (a >= 0 && a <= HL && Math.abs(r - R0) <= .55 + 1.65 * (1 - a / HL)) set(x, y, lit, idle ? ink : mixC(own[k]));
          else if (a < 0 && a >= -BL && Math.abs(r - R0) <= .75) set(x, y, (.5 + .5 * (1 + a / BL)) * lit, col);
        }
      }
      for (let k = 0; k < 2; k++) { const e = th + k * Math.PI - BL / 2;                         // each half carries a dot of the other's colour
        set(Math.round(M + 2.2 * Math.cos(e)), Math.round(M - 2.2 * Math.sin(e)), lit, idle ? ink : mixC(own[1 - k])); }
    }
    for (let k = 0; k < N * N; k++) { g.globalAlpha = A[k] || .06; g.fillStyle = A[k] ? K[k] : ink; g.beginPath(); g.arc(ox + (k % N) * P, oy + Math.floor(k / N) * P, R, 0, Math.PI * 2); g.fill(); }
    if (after) after();
    g.globalAlpha = 1;
  });
}

const cardMix = new THREE.Color();

let shownActive = -2, shownDone = -2;

function updateSteps(st) {
  if ((window.scrollY || 0) < ctx.H * 1.1) drawCards(performance.now());
  if (st.active !== shownActive) {
    shownActive = st.active;
    stepEls.forEach((li, i) => { const on = i === st.active; li.classList.toggle('active', on); li.querySelector('.step-head').setAttribute('aria-expanded', on); });
    cps.forEach((c, i) => c.label.classList.toggle('active', i === st.active));
  }
  const done = st.active;   // everything before the active stage in this lap is complete
  if (done !== shownDone) {
    shownDone = done;
    stepEls.forEach((li, i) => {
      li.classList.toggle('done', i < done);
      li.querySelector('.state').textContent = i === st.active ? 'In progress' : i < done ? 'Complete' : 'Pending';
    });
  }
}

/* ───────── per-frame ───────── */
const tmp = new THREE.Vector3();

const toScreen = v => { tmp.copy(v).project(cam); return [(tmp.x + 1) / 2 * ctx.W, (1 - tmp.y) / 2 * ctx.H]; };

function leaderPath(ax, ay, ex, ey) {
  const dx = ex - ax, dy = ey - ay, sx = Math.sign(dx) || 1, sy = Math.sign(dy) || 1, run = Math.abs(dy) * 1.732;
  if (run <= Math.abs(dx)) return `M${ax},${ay} L${ax + sx * run},${ey} L${ex},${ey}`;
  return `M${ax},${ay} L${ex},${ay + sy * Math.abs(dx) * .577} L${ex},${ey}`;
}


/* ───────── mobile hero: the camera follows the story. A wide shot of the whole loop while it draws, then it pushes in on the car
   and the deal panel, sweeps right to the phone, and rides along to the dealership; one card at a time sits at the bottom.
   Cards advance on the hero's own timer, by swiping left/right, or by swiping down until all three have been seen ───────── */
const MH = { c: null, vc: V(), hw: 0, vw: 0, t: 0, card: -1, seen: new Set(), dots: null, box2: null, boxT: -9, cool: 0, on: false };
function mhSite(i) {
  if (i === 0) return V(LC.x, 1.1, LC.z).add(serviceG.position);
  if (i === 1) return PHC.clone().add(phoneG.position);
  const now = performance.now(); if (!MH.box2 || now - MH.boxT > 2000) { MH.box2 = new THREE.Box3().setFromObject(dealerG).getCenter(V()); MH.boxT = now; }
  return MH.box2.clone();
}
function mhCards(card, st) {
  if (!MH.dots) { MH.dots = document.createElement('div'); MH.dots.className = 'mh-dots'; MH.dots.setAttribute('aria-hidden', 'true'); MH.dots.innerHTML = '<i><b></b></i><i><b></b></i><i><b></b></i>'; ctx.root.querySelector('#steps').after(MH.dots); }
  if (!MH.on) { MH.on = true; ctx.root.classList.add('mhero'); }
  if (card !== MH.card && card >= 0) { MH.card = card; stepEls.forEach((li, i) => { li.classList.toggle('mh-now', i === card); li.classList.toggle('mh-prev', i < card); }); }
  const li = stepEls[Math.max(0, MH.card)]; if (li) ctx.root.style.setProperty('--mh-h', li.offsetHeight + 'px');
  const prog = st.run && !st.moving && st.active === MH.card ? Math.min(1, (st.holdAge || 0) / HOLD) : st.moving && st.active === MH.card ? 1 : 0;
  [...MH.dots.children].forEach((d, i) => { d.classList.toggle('on', i === MH.card); d.firstChild.style.transform = `scaleX(${i < MH.card ? 1 : i === MH.card ? prog.toFixed(3) : 0})`; });
}
function mobileOff() { if (MH.on) { MH.on = false; ctx.root.classList.remove('mhero'); renderer.domElement.style.filter = ''; stepEls.forEach(li => li.classList.remove('mh-now', 'mh-prev')); MH.card = -1; MH.c = null; } }
function mobileFrame(t, st, wideHW) {
  const now = performance.now() / 1000, dt = Math.min(.05, MH.t ? now - MH.t : 0); MH.t = now;
  // which scene: the destination while the car travels, the wide shot while the loop draws and on the way back round to the start
  let scene = -1;
  if (st.run) {
    if (st.active === -1) scene = t - T0 > PRE * .4 ? 0 : -1;
    else if (st.moving) scene = st.to === 0 && st.active === K - 1 ? -1 : st.to;
    else scene = st.active;
  }
  const sc = p => [p.dot(RH), p.dot(UP)];
  let tc, thw;
  if (scene < 0) { tc = V(0, .95, 0); thw = wideHW; }
  else {
    const a = mhSite(scene), car = posAt(st.d).add(V(0, .3, 0)), r = [1.5, 2.3, 2.0][scene];
    tc = a.clone().lerp(car, scene === 2 ? .55 : .42);                 // the last scene rides closest to the car
    const [ax, ay] = sc(a), [cx, cy] = sc(car), hwNeed = Math.abs(ax - cx) / 2 + r * .55, hhNeed = (Math.abs(ay - cy) / 2 + r * .9) / .66;
    thw = Math.min(wideHW, Math.max(2.1, hwNeed, hhNeed * ctx.aspect));                    // close in: the subject fills the screen above the card, edges may crop
  }
  if (!MH.c || ctx.reduced || !dt) { MH.c = tc.clone(); MH.hw = thw; MH.vc.set(0, 0, 0); MH.vw = 0; }
  else for (let k = 0; k < 2; k++) { const h2 = dt / 2, w = 5.2;                                       // critically damped springs: smooth push-ins and pans
    MH.vc.addScaledVector(MH.vc, -2 * w * h2).addScaledVector(tc.clone().sub(MH.c), w * w * h2); MH.c.addScaledVector(MH.vc, h2);
    MH.vw += (-2 * 4.6 * MH.vw + 4.6 * 4.6 * (thw - MH.hw)) * h2; MH.hw += MH.vw * h2; }
  const halfW = MH.hw, halfH = halfW / ctx.aspect;
  const tgt = MH.c.clone().addScaledVector(UP, -.42 * halfH);   // the subject sits in the upper part, above the card
  // a touch of motion blur on the fast sweeps
  const speed = MH.vc.length() * ctx.W / (2 * halfW), blur = ctx.reduced ? 0 : Math.max(0, Math.min(1, (speed - 700) / 1400)) * 2.4;
  renderer.domElement.style.filter = blur > .15 ? `blur(${blur.toFixed(2)}px)` : '';
  if (scene >= 0) MH.seen.add(scene);
  mhCards(scene >= 0 ? scene : MH.card, st);
  return { tgt, halfW, halfH };
}
// the page script asks this before leaving the hero on a downward swipe: until all three cards are seen, it moves to the next card instead
window.__heroGate = () => {
  if (!ctx.narrow || ctx.editing || scrollY > 2 || MH.seen.size >= K) return false;
  const now = performance.now(); if (now - MH.cool < 700) return true; MH.cool = now;
  const nx = (Math.max(0, MH.card) + 1) % K; MH.seen.add(nx); ctx.jumpTo(nx); return true;
};
// left / right swipes on the hero only change the card
{ let sx = null, sy = null;
  ctx.listen(window, 'touchstart', e => { if (!ctx.narrow || scrollY > 2 || ctx.editing) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  ctx.listen(window, 'touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { const nx = (Math.max(0, MH.card) + (dx < 0 ? 1 : K - 1)) % K; MH.seen.add(nx); ctx.jumpTo(nx); } }, { passive: true }); }
ctx.onDispose(() => { delete window.__heroGate; if (MH.dots) MH.dots.remove(); MH.dots = null; mobileOff(); });

function update(t) {
  // build: the band draws itself with a glowing pen tip, then beacons rise
  const bf = easeIO(t / 2.4);
  band.geometry.setDrawRange(0, Math.floor(bf * N) * 18);
  buildLines.forEach(b => { b.m.dashSize = Math.max(1e-4, b.len * bf); });
  pen.set(bf > 0 && bf < 1 ? posAt(bf * L) : null, 1, 1 + .15 * Math.sin(t * 14));
  tieMat.opacity = .13 * sstep(1.8, 2.6, t); shadowMat.opacity = .09 * sstep(1.6, 2.6, t);

  const st = stateAt(t);
  cps.forEach((c, i) => {
    const r = easeOut((t - 1.5 - i * .16) / .6);
    c.g.scale.y = Math.max(.001, r); c.g.visible = r > .001; c.conn.visible = r > .95;
    const on = st.active === i, visited = st.active > i;
    const col = on ? C.accent : C.ink;
    for (const m of [c.mLine, c.mDash, c.mRing]) m.color.copy(col);
    c.mLine.opacity = on ? 1 : .85; c.mDash.opacity = on ? 1 : .5; c.mRing.opacity = (on ? 1 : .5) * sstep(.85, 1, r);
    c.ring.visible = false;
    // pulsing hexagon: gentle breathing at rest, quick pulse and spin while the car is here
    c.hexG.rotation.y = t * (on ? .9 : .25) + i;
    c.hexG.scale.setScalar(on ? 1.12 + .12 * Math.sin(t * 6) : 1 + .05 * Math.sin(t * 2.4 + i));
    if (on) { const pa = (t % 1.3) / 1.3, k = lerp(.5, 2.6, easeOut(pa)); c.pulse.scale.set(k, 1, k); c.pulseMat.opacity = (1 - pa) * .9; }
    else c.pulseMat.opacity = 0;
    const orbP = c.base.clone().setY(c.top * r);
    const idle = .45 + .12 * Math.sin(t * 2 + i);
    c.orb.set(null);   // glowing beacon nodes removed
    if (false) {
      const pa = st.holdAge % 1.6;
      c.ping.visible = true; c.ping.position.copy(orbP).addScaledVector(ISO, .6);
      c.ping.scale.setScalar(lerp(.6, 3.4, easeOut(pa / 1.2))); c.ping.material.opacity = Math.max(0, 1 - pa / 1.2);
    } else c.ping.visible = false;
    c.label.style.opacity = sstep(.6, 1, r);
  });

  // runner along the band, lit trail of the current leg
  if (st.run) {
    placeCar((st.lap || 0) * L + st.d, t);
    litA.dashSize = Math.max(0, st.A.len); litA.gapSize = L - litA.dashSize; litA.dashOffset = -st.A.from; litA.opacity = st.A.op;
    if (st.B) { litB.dashSize = st.B.len; litB.gapSize = L - st.B.len; litB.dashOffset = -st.B.from; litB.opacity = st.B.op; } else litB.opacity = 0;
  } else { car.root.visible = false; lamps.forEach(l => { l.visible = false; }); under.visible = false; litA.opacity = 0; litB.opacity = 0; }
  updateSites(t, st);
  const fa = sstep(2.4, 3.4, t);
  flow.forEach((n, j) => n.set(fa > 0 ? posAt(t * 1.4 + j * L / 5) : null, .35 * fa));

  // camera: gentle settle during the build
  const z = lerp(1.32, 1, easeOut(t / 2.4)), w = (ctx.narrow ? 14.5 : 14.4) * z, h = 7.4 * z;   // loop spans nearly the full width
  const HS = ctx.moveOf('heroScene'), zs = HS.s || 1;
  let halfH = Math.max(h, w / ctx.aspect) / 2 / zs, halfW = halfH * ctx.aspect, tgt = V(0, .95, 0);
  tgt.addScaledVector(RH, -(HS.x || 0) * 2 * halfW / ctx.W).addScaledVector(UP, (HS.y || 0) * 2 * halfH / ctx.H);   // dragged in the layout editor
  if (ctx.narrow) tgt.addScaledVector(UP, -halfH * .36); else tgt.addScaledVector(UP, -halfH * .22);   // lifted to leave room for the cards
  tgt.addScaledVector(UP, ctx.NAV_DROP * 2 * halfH / ctx.H);                                              // sits a little lower, under the nav bar
  if (ctx.narrow && !ctx.editing) ({ tgt, halfW, halfH } = mobileFrame(t, st, halfW)); else mobileOff();
  cam.left = -halfW; cam.right = halfW; cam.top = halfH; cam.bottom = -halfH;
  cam.position.copy(tgt).addScaledVector(ISO, 120); cam.lookAt(tgt); cam.updateProjectionMatrix();

  stepsEl.classList.toggle('pre', t < 2.2);
  return st;
}

const brandSvg = ctx.root.querySelector('#brand svg');
 let brandTop = null;

// streaks: curved hairlines fanning in beneath the cards, with light pulses running down them
const streaksEl = $('streaks');
 let streakKey = '';

function buildStreaks(w, h) {
  const n = 13, cx = w / 2, cards = [w / 6, w / 2, 5 * w / 6];
  const xs = [...Array(n)].map((_, i) => Math.round(w * (.05 + .9 * i / (n - 1))));
  cards.forEach(c => { let k = 0; xs.forEach((x, i) => { if (Math.abs(x - c) < Math.abs(xs[k] - c)) k = i; }); xs[k] = Math.round(c); });
  const acc = new Set(cards.map(Math.round));
  const d = x => { const x1 = cx + (x - cx) * .26; return `M${x} 0C${x} ${(h * .45).toFixed(0)} ${x1.toFixed(1)} ${(h * .55).toFixed(0)} ${x1.toFixed(1)} ${h}`; };
  const fade = (id, color, a) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${h}"><stop offset="0" style="stop-color:var(${color})" stop-opacity="${a}"/><stop offset=".75" style="stop-color:var(${color})" stop-opacity="${a * .25}"/><stop offset="1" style="stop-color:var(${color})" stop-opacity="0"/></linearGradient>`;
  let pulses = '', j = 0;
  xs.forEach((x, i) => {
    if (!acc.has(x) && i % 2) return;
    const dur = (2.6 + ((i * 37) % 10) / 10).toFixed(2), delay = (-((i * 0.83) % 3)).toFixed(2);
    pulses += `<path class="pu fill-none stroke-(color:--accent) [stroke-width:1.6] [stroke-linecap:round] [stroke-dasharray:.09_1.4] [stroke-dashoffset:.09] opacity-0 [animation:st-run_var(--d)_cubic-bezier(.5,.05,.7,.55)_var(--dl)_infinite] [filter:drop-shadow(0_0_3px_var(--accent))] motion-reduce:animate-none motion-reduce:opacity-0" pathLength="1" d="${d(x)}" style="--d:${dur}s;--dl:${delay}s"/>`; j++;
  });
  streaksEl.querySelector('svg').outerHTML = `<svg class="block size-full overflow-visible" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <defs>${fade('st-ink', '--ink', .26)}${fade('st-acc', '--accent', .55)}
      <linearGradient id="st-m" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${h}"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="st-mask" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${w + 40}" height="${h + 40}"><rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="url(#st-m)"/></mask></defs>
    ${xs.map(x => `<path class="ln fill-none [stroke-width:1]" d="${d(x)}" stroke="url(#${acc.has(x) ? 'st-acc' : 'st-ink'})"/>`).join('')}
    ${[...acc].map(x => `<rect class="tick fill-(--accent)" x="${x - 1.5}" y="-1.5" width="3" height="3"/>`).join('')}
    <g mask="url(#st-mask)">${pulses}</g></svg>`;
}

function placeStreaks() {
  const mob = ctx.root.classList.contains('mhero');
  const top = mob ? ctx.H - 84 : parseFloat(stepsEl.style.top) + stepsEl.offsetHeight + 14;
  const h = mob ? 76 : Math.round(Math.max(56, Math.min(ctx.H - top - 6, ctx.H * .3))), w = stepsEl.offsetWidth;
  streaksEl.style.top = top.toFixed(0) + 'px'; streaksEl.style.height = h + 'px';
  const key = w + 'x' + h; if (key !== streakKey && w > 0) { streakKey = key; buildStreaks(w, h); }
}

// PROCARMA, drawn as monoline glyphs that follow the logo: P/R bowls that close back to the stem on a diagonal cut,
// a straight-legged R, wide geometric O and C (angled C terminals), pointed A with a short angled bar, deep-V M
(() => {
  const T = 26, B = 146, MID = 86;
  const G = {
    P: [88, x => `M${x} ${B}V${T}H${x + 50}A35 35 0 0 1 ${x + 50} ${T + 70}H${x + 24}L${x} ${T + 92}`],
    R: [100, x => `M${x} ${B}V${T}H${x + 50}A35 35 0 0 1 ${x + 50} ${T + 70}H${x + 24}L${x} ${T + 92}M${x + 44} ${T + 70}L${x + 100} ${B}`],
    O: [128, x => `M${x} ${MID}A64 60 0 1 0 ${x + 128} ${MID}A64 60 0 1 0 ${x} ${MID}`],
    C: [106, x => { const cx = x + 60, dx = 60 * Math.cos(.73), dy = 60 * Math.sin(.73); return `M${(cx + dx).toFixed(1)} ${(MID - dy).toFixed(1)}A60 60 0 1 0 ${(cx + dx).toFixed(1)} ${(MID + dy).toFixed(1)}`; }],
    A: [124, x => `M${x} ${B}L${x + 62} ${T}L${x + 124} ${B}M${x + 19} ${B - 38}L${x + 72} ${B - 58}`],
    M: [128, x => `M${x} ${B}V${T}L${x + 64} ${B - 32}L${x + 128} ${T}V${B}`],
  };
  const word = 'PROCARMA', gap = 34;
  const total = [...word].reduce((s, ch) => s + G[ch][0], 0) + gap * (word.length - 1);
  let x = (1200 - total) / 2;
  const ds = ["M91.12 146L90.92 27.61L141 27.61A31.21 31.21 0 0 1 140.99 90.05L129.37 90.05", "M213.21 146L213.01 27.61L270.14 27.61A31.21 31.21 0 0 1 270.13 90.05L245.27 90.05M267.09 89.94L302.23 145.97", "M391.46 26.34A58.97 58.97 0 1 1 391.46 144.28A58.97 58.97 0 1 1 391.46 26.34", "M583.15 51.01A58.12 58.12 0 1 0 586.8 114.15", "M610.47 145.18L658.7 29.1L707.89 145.15M650.03 102.68L690.45 102.68", "M740.4 145.04L740.2 26.65L797.34 26.65A31.21 31.21 0 0 1 797.32 89.09L772.61 89.09M794.29 88.98L829.41 145.13", "M872.44 145.21L872.26 28.73L925.85 143.65L979.06 28.78L978.88 145.24", "M1011.45 145.14L1059.74 29.1L1108.92 145.16M1051.08 102.68L1091.49 102.68"];   // the monoline wordmark: one stroke per letter, rebuilt from its geometry
  brandSvg.innerHTML = `
    <defs>
      <linearGradient id="b-sheen-g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="b-sheen-m" maskUnits="userSpaceOnUse" x="-600" y="-60" width="2400" height="320"><g transform="skewX(-22)"><rect class="sheenbar [transform:translateX(-500px)] [.go_&]:[animation:b-sheen_1.4s_cubic-bezier(.45,0,.2,1)_2.05s_both] motion-reduce:animate-none!" x="0" y="-60" width="240" height="320" fill="url(#b-sheen-g)"/></g></mask>
      <linearGradient id="b-scan" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="166"><stop offset="0" stop-color="var(--accent)" stop-opacity="0" style="stop-color:var(--accent)"/><stop offset=".5" style="stop-color:var(--accent)"/><stop offset="1" stop-opacity="0" style="stop-color:var(--accent)"/></linearGradient>
      <filter id="b-glow" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    ${ds.map((d, i) => `<g class="gl opacity-0 [.go_&]:[animation:b-track_1.9s_cubic-bezier(.16,1,.3,1)_calc(var(--i)_*_75ms)_both] motion-reduce:opacity-100 motion-reduce:animate-none!" style="--i:${i}"><path class="bd fill-none stroke-(color:--ink) [stroke-opacity:0] [stroke-width:9] [stroke-linecap:round] [stroke-linejoin:round] [.go_&]:[animation:b-body_1.6s_ease_calc(1.15s_+_var(--i)_*_55ms)_both] motion-reduce:[stroke-opacity:.04] motion-reduce:animate-none!" d="${d}"/><path class="ln fill-none stroke-(color:--ink) [stroke-opacity:.32] [stroke-width:1.4] [stroke-linecap:round] [stroke-linejoin:round] [vector-effect:non-scaling-stroke] [stroke-dasharray:1] [stroke-dashoffset:1] [.go_&]:[animation:b-draw_1.55s_cubic-bezier(.65,.05,.25,1)_calc(var(--i)_*_75ms_+_.12s)_both] motion-reduce:[stroke-dashoffset:0] motion-reduce:animate-none!" pathLength="1" d="${d}"/></g>`).join('')}
    <g mask="url(#b-sheen-m)">${ds.map(d => `<path class="sh fill-none stroke-(color:--accent) [stroke-width:1.8] [stroke-linecap:round] [stroke-linejoin:round] [vector-effect:non-scaling-stroke]" d="${d}"/>`).join('')}</g>
    <g class="scan opacity-0 [.go_&]:[animation:b-scan_1.9s_cubic-bezier(.45,.05,.2,1)_both] motion-reduce:animate-none!" filter="url(#b-glow)"><line class="scanline [stroke:url(#b-scan)] [stroke-width:1.5] [vector-effect:non-scaling-stroke]" x1="0" y1="10" x2="0" y2="166"/><circle class="scandot fill-(--accent)" cx="0" cy="${B}" r="3"/></g>`;
})();

const brandEl = $('brand');

function brandGo() { brandEl.classList.remove('go'); void brandEl.getBoundingClientRect(); brandEl.classList.add('go'); }

function updateOverlay(st) {
  // wordmark sits just above the loop: its baseline barely touches the top edge of the band
  { let top = 1e9; for (let i = 0; i < N; i += 16) top = Math.min(top, toScreen(TL[i])[1], toScreen(TR[i])[1]);
    const h = brandSvg.getBoundingClientRect().height, m = Math.round(top - h * .73 + 6);
    if (m !== brandTop) { brandTop = m; brandSvg.style.marginTop = m + 'px'; } }
  { const [x, y] = toScreen(V(LC.x, .9, LC.z).add(serviceG.position)); siteLabel.style.transform = `translate(${(x + 14).toFixed(1)}px, ${(y - 9).toFixed(1)}px)`; }
  cps.forEach(c => {
    const [x, y] = toScreen(c.base.clone().setY(c.top * c.g.scale.y));
    c.label.style.transform = `translate(${(x + 26).toFixed(1)}px, ${(y - 10).toFixed(1)}px)`;
  });
  // cards sit just below the loop's lowest point (its ground shadow), never off the bottom
  if (!ctx.narrow) {
    let lo = 0; for (let i = 0; i < N; i += 24) lo = Math.max(lo, toScreen(V(P[i].x, 0, P[i].z))[1]);
    const top = Math.max(0, Math.min(lo + 28, ctx.H - stepsEl.offsetHeight - 24));
    stepsEl.style.top = top.toFixed(0) + 'px';
    placeStreaks();
  } else stepsEl.style.top = '';
}

ctx.brandEl = brandEl;
ctx.fitCv = fitCv;
ctx.DOTF = DOTF;
ctx.brandGo = brandGo;
ctx.update = update;
ctx.updateSteps = updateSteps;
ctx.updateOverlay = updateOverlay;
}
