// @ts-nocheck
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */

import introProfile from "./data/introProfile.json";

export function setupIntro(ctx) {
const { $, C, CYCLE, PRE, T0, applyTheme, brandEl, clamp, cssVal, easeIO, easeOut, holdT0, lerp, reduced, root, setPlaying, sstep } = ctx;

/* ───────── intro loader: “Evolving Retention” draws in hairline, fills, then hands off to the loop ───────── */
const SVGNS = 'http://www.w3.org/2000/svg';

const intro = { el: $('intro'), svg: $('intro-svg'), t: 0, active: false, p: null };

// outlined glyph stroke (drawn on by updateIntro via stroke-dash)
// the monogram's fills, one per tone
const TONE = { a: 'fill-(--accent)', b: 'fill-[color-mix(in_srgb,var(--accent)_80%,#0a3d55)]', d: 'fill-[color-mix(in_srgb,var(--accent)_60%,#0a3d55)]',
  e: 'fill-[color-mix(in_srgb,var(--accent)_42%,#0a3d55)]', c: 'fill-[color-mix(in_srgb,var(--accent)_55%,#fff)]' };
const OUT = 'i-out fill-none stroke-(color:--ink) [stroke-width:var(--sw,1px)] [stroke-linejoin:round] [stroke-linecap:round]';
const sv = (tag, a = {}) => { const e = document.createElementNS(SVGNS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };

// The PROCARMA monoline alphabet: geometric, even hairline strokes, round caps, the logo's diagonal-cut bowls.
// Each glyph returns [advance width, path] on a 120-unit cap height (T..B), offset by o for extra lines.
const MONO = (ch, x, o = 0) => {
  const T = 26 + o, B = 146 + o, M = 86 + o, r1 = v => +v.toFixed(1);
  const cA = r1(60 * Math.cos(.73)), sA = r1(60 * Math.sin(.73));
  switch (ch) {
    case 'A': return [124, `M${x} ${B}L${x + 62} ${T}L${x + 124} ${B}M${x + 19} ${B - 38}L${x + 72} ${B - 58}`];
    case 'B': return [80, `M${x} ${B}V${T}H${x + 44}A29 29 0 0 1 ${x + 44} ${T + 58}H${x}M${x + 44} ${T + 58}A31 31 0 0 1 ${x + 44} ${B}H${x}`];
    case 'C': return [106, `M${x + 60 + cA} ${M - sA}A60 60 0 1 0 ${x + 60 + cA} ${M + sA}`];
    case 'D': return [100, `M${x} ${B}V${T}H${x + 40}A60 60 0 0 1 ${x + 40} ${B}H${x}`];
    case 'E': return [84, `M${x + 84} ${T}H${x}V${B}H${x + 84}M${x} ${M}H${x + 68}`];
    case 'F': return [84, `M${x + 84} ${T}H${x}V${B}M${x} ${M}H${x + 68}`];
    case 'G': return [120, `M${x + 60 + cA} ${M - sA}A60 60 0 1 0 ${x + 120} ${M}H${x + 74}`];
    case 'H': return [100, `M${x} ${T}V${B}M${x + 100} ${T}V${B}M${x} ${M}H${x + 100}`];
    case 'I': return [4, `M${x + 2} ${T}V${B}`];
    case 'J': return [66, `M${x + 66} ${T}V${B - 33}A33 33 0 0 1 ${x} ${B - 33}`];
    case 'K': return [94, `M${x} ${T}V${B}M${x + 88} ${T}L${x} ${M + 12}M${x + 34} ${M - 14}L${x + 94} ${B}`];
    case 'L': return [80, `M${x} ${T}V${B}H${x + 80}`];
    case 'M': return [128, `M${x} ${B}V${T}L${x + 64} ${B - 32}L${x + 128} ${T}V${B}`];
    case 'N': return [100, `M${x} ${B}V${T}L${x + 100} ${B}V${T}`];
    case 'O': return [128, `M${x} ${M}A64 60 0 1 0 ${x + 128} ${M}A64 60 0 1 0 ${x} ${M}`];
    case 'P': return [88, `M${x} ${B}V${T}H${x + 50}A35 35 0 0 1 ${x + 50} ${T + 70}H${x + 24}L${x} ${T + 92}`];
    case 'Q': return [128, `M${x} ${M}A64 60 0 1 0 ${x + 128} ${M}A64 60 0 1 0 ${x} ${M}M${x + 80} ${B - 34}L${x + 122} ${B + 6}`];
    case 'R': return [100, `M${x} ${B}V${T}H${x + 50}A35 35 0 0 1 ${x + 50} ${T + 70}H${x + 24}L${x} ${T + 92}M${x + 44} ${T + 70}L${x + 100} ${B}`];
    case 'S': return [84, `M${x + 78.4} ${T + 15}A42 30 0 1 0 ${x + 42} ${M}A42 30 0 1 1 ${x + 5.6} ${B - 15}`];
    case 'T': return [100, `M${x} ${T}H${x + 100}M${x + 50} ${T}V${B}`];
    case 'U': return [100, `M${x} ${T}V${B - 50}A50 50 0 0 0 ${x + 100} ${B - 50}V${T}`];
    case 'V': return [112, `M${x} ${T}L${x + 56} ${B}L${x + 112} ${T}`];
    case 'W': return [160, `M${x} ${T}L${x + 40} ${B}L${x + 80} ${T + 32}L${x + 120} ${B}L${x + 160} ${T}`];
    case 'X': return [100, `M${x} ${T}L${x + 100} ${B}M${x + 100} ${T}L${x} ${B}`];
    case 'Y': return [100, `M${x} ${T}L${x + 50} ${M + 4}L${x + 100} ${T}M${x + 50} ${M + 4}V${B}`];
    case 'Z': return [96, `M${x} ${T}H${x + 96}L${x} ${B}H${x + 96}`];
    default: return null;
  }
};

// side view of the lifecycle car (near side only, car units × 100, ground at y = 0); it drives along the cap line ahead of the letters
const IPROF = introProfile;

const IDLY = -.4;
                                  // everything after the mark's spotlight starts this much later than it used to                                   // how much later everything after the drive happens than it used to
function buildIntro() {
  const svg = intro.svg; svg.innerHTML = ''; svg.removeAttribute('viewBox');
  const iRuns = (() => { const t = document.createElement('template'); t.innerHTML = String(ctx.TX.intro); const out = [];
    const walk = (n, c) => n.childNodes.forEach(k => { if (k.nodeType === 3) [...k.textContent].forEach(ch => out.push([ch, c])); else if (k.nodeType === 1) walk(k, k.tagName === 'BR' ? c : ((k.style && k.style.color) || c)); });
    walk(t.content, ''); return out; })();
  const iSt = (ctx.layout.styles || {}).intro || {}, iCols = iRuns.filter(r => r[0].trim()).map(r => r[1] || iSt.c || '');
  let ci = 0;
  const txt = iRuns.map(r => r[0]).join('').trim().toUpperCase(), words = txt.split(/\s+/), mid = Math.ceil(words.length / 2);
  const lines = window.innerWidth < 760 && words.length > 1 ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')] : [txt];
  const LH = 200, GAP = 34, SPACE = 96;
  const defs = sv('defs'), clip = sv('clipPath', { id: 'i-clip' }), crect = sv('rect', { x: -9000, y: 0, width: 18000, height: 0 });
  clip.append(crect);
  const fl = sv('filter', { id: 'i-glow', x: '-30%', y: '-30%', width: '160%', height: '160%' });
  fl.append(sv('feGaussianBlur', { stdDeviation: 5, result: 'b' }));
  const mg = sv('feMerge'); mg.append(sv('feMergeNode', { in: 'b' }), sv('feMergeNode', { in: 'SourceGraphic' })); fl.append(mg);
  defs.append(clip, fl); svg.append(defs);
  const content = sv('g'), guides = sv('g'), nodes = sv('g'), lettersG = sv('g'), edge = sv('line', { class: 'i-edge stroke-(color:--accent) [stroke-width:calc(var(--sw,1px)_*_1.2)]' });
  content.append(guides, lettersG, edge, nodes); svg.append(content);
  const letters = [];
  lines.forEach((ln, li) => {
    const o = li * LH, chars = [...ln];
    const adv = ch => ch === ' ' ? SPACE : (MONO(ch, 0) || [70])[0];
    const total = chars.reduce((w, ch, k) => w + adv(ch) + (k < chars.length - 1 && ch !== ' ' && chars[k + 1] !== ' ' ? GAP : 0), 0);
    let x = -total / 2;
    chars.forEach((ch, k) => {
      if (ch === ' ') { x += SPACE; return; }
      const gl = iSt.f ? null : MONO(ch, x, o), g = sv('g'), col = iCols[ci++] ? cssVal(iCols[ci - 1]) : '';
      let out, pulse = null, body = null, w;
      if (gl) {
        w = gl[0];
        body = sv('path', { class: 'i-bd fill-none stroke-(color:--ink) [stroke-opacity:.12] [stroke-width:10] [stroke-linecap:round] [stroke-linejoin:round]', d: gl[1] }); body.setAttribute('clip-path', 'url(#i-clip)');
        out = sv('path', { class: OUT, d: gl[1], pathLength: 1 });
        pulse = sv('path', { class: 'i-pulse fill-none stroke-(color:--accent) [stroke-width:calc(var(--sw,1px)_*_2.4)] [stroke-linecap:round] [stroke-linejoin:round]', d: gl[1], pathLength: 1 }); pulse.setAttribute('filter', 'url(#i-glow)');
        g.append(body, out, pulse);
      } else {                                                          // characters outside A-Z fall back to a thin font
        w = 70; out = sv('text', { class: OUT + ' [font-family:Lexend,Barlow,system-ui,sans-serif] font-extralight text-[160px]', x, y: 146 + o }); out.textContent = ch; g.append(out);
        if (iSt.f) { out.style.fontFamily = ctx.stackOf(iSt.f); out.style.fontWeight = iSt.w || 300; }
      }
      if (col) { out.style.stroke = col; if (body) body.style.fill = col; if (!gl) out.style.fill = col; }
      lettersG.append(g);
      if (!gl && iSt.f) w = out.getComputedTextLength() || w;
      letters.push({ g, out, pulse, cx: x + w / 2, cy: 86 + o, glyph: !!gl });
      x += w + (k < chars.length - 1 && chars[k + 1] !== ' ' ? GAP : 0);
    });
  });
  const bb = lettersG.getBBox(), pad = 70;
  svg.setAttribute('viewBox', `${bb.x - pad} ${bb.y - pad} ${bb.width + 2 * pad} ${bb.height + 2 * pad}`);
  const gl = [];                                                     // the guide lines and their end dots are gone; the word stands on its own
  // a suggestion of the logo mark: just the two top strokes of its hexagon (with the small shadow where they meet), drawn large
  // under the word so they bleed off the bottom of the screen; drawn in as line art, then a blue spotlight sweeps across and lights them
  intro.el.querySelector('.i-marksvg')?.remove();
  const msvg = sv('svg', { class: 'i-marksvg absolute inset-0 size-full overflow-hidden pointer-events-none', 'aria-hidden': 'true' }); intro.el.prepend(msvg);
  const MK = [['d', [1209.9, 334.6, 975.9, 197.7, -1732.0, 1757.9, -1732.0, 2026.0], 1], ['a', [3676.7, 2045.5, 3676.7, 1764.8, 975.9, 197.7, 747.3, 329.4], 1], ['e', [977.93, 467.12, 751.02, 331.68, 956.08, 479.61], 0]];
  const mdefs = sv('defs'), mclip = sv('clipPath', { id: 'i-mclip' }), mfl = sv('filter', { id: 'i-mglow', x: '-60%', y: '-60%', width: '220%', height: '220%' });
  mfl.append(sv('feGaussianBlur', { stdDeviation: 60, result: 'b' })); const mmg = sv('feMerge'); mmg.append(sv('feMergeNode', { in: 'b' }), sv('feMergeNode', { in: 'SourceGraphic' })); mfl.append(mmg);
  const bandG = sv('linearGradient', { id: 'i-band', x1: 0, y1: 0, x2: 1, y2: 0 });
  [[0, 0], [.38, .55], [.5, 1], [.62, .55], [1, 0]].forEach(([o, a]) => bandG.append(sv('stop', { offset: o, style: `stop-color:${a === 1 ? '#e8f8ff' : 'var(--accent)'};stop-opacity:${a}` })));
  mdefs.append(mclip, mfl, bandG); msvg.append(mdefs);
  const mrev = sv('clipPath', { id: 'i-mrev' }), mrect = sv('rect', { x: -9000, y: -4000, width: 0, height: 12000, transform: 'rotate(18 975 1000)' }); mrev.append(mrect); mdefs.append(mrev);
  const markG = sv('g', { class: 'i-mark [&_rect]:stroke-none' }), mFaint = sv('g', { class: 'i-mfaint' }), mFills = sv('g'), mLines = sv('g'), mShine = sv('g'), mShineIn = sv('g');
  mFills.setAttribute('clip-path', 'url(#i-mrev)');
  mShine.setAttribute('filter', 'url(#i-mglow)'); mShineIn.setAttribute('clip-path', 'url(#i-mclip)'); mShine.append(mShineIn);
  const mparts = MK.map(([tone, pts, outline], i) => { const d = 'M' + pts.join(' ') + 'Z', xs = pts.filter((_, k) => k % 2 === 0);
    const f = sv('path', { d, class: 'i-mf opacity-0 stroke-none ' + TONE[tone] }); mFills.append(f); mclip.append(sv('path', { d })); mFaint.append(sv('path', { d, class: TONE[tone] }));
    const ln = outline ? sv('path', { d, class: 'i-mk fill-none stroke-(color:--ink) [stroke-linejoin:round] [stroke-linecap:round]', pathLength: 1 }) : null; if (ln) mLines.append(ln);
    return { f, ln, i, cx: (Math.min(...xs) + Math.max(...xs)) / 2, shadow: !outline }; });
  const band = sv('rect', { x: -500, y: -300, width: 640, height: 2700, fill: 'url(#i-band)', transform: 'rotate(18 975 1000)' }); mShineIn.append(band);
  markG.append(mFaint, mFills, mLines, mShine); msvg.append(markG);
  const place = () => { const W = innerWidth, H = innerHeight, k = Math.max(.09 * H / 268, .045 * W / 268), ax = W / 2, ay = H * .71;   // apex 70% down; the strokes run off the bottom edge
    msvg.setAttribute('viewBox', `0 0 ${W} ${H}`); markG.setAttribute('transform', `translate(${(ax - 975.87 * k).toFixed(1)} ${(ay - 197.74 * k).toFixed(1)}) scale(${k.toFixed(4)})`);
    mark.k = k; mark.ax = ax; mark.ay = ay; };
  const mark = { g: markG, parts: mparts, band, rev: mrect, faint: mFaint, place }; place();
  svg.setAttribute('viewBox', `${bb.x - pad} ${bb.y - pad} ${bb.width + 2 * pad} ${bb.height + 2 * pad}`);
  edge.setAttribute('x1', bb.x - 24); edge.setAttribute('x2', bb.x + bb.width + 24);
  // the car: rolls in from the left on the top guide, drawing both guides behind it; each letter starts as the car passes over it
  const CK = .58, carG = sv('g', { class: 'i-car [&_path]:fill-none [&_path]:stroke-(color:--ink) [&_path]:[stroke-linecap:round] [&_path]:[stroke-linejoin:round]' });
  carG.append(sv('path', { d: IPROF.body }));
  const whl = IPROF.wheels.map(w => { const g = sv('g', { transform: `translate(${w.c[0]} ${w.c[1]})` }), sp = sv('g', { class: 'i-whl [stroke-opacity:.75]' });
    if (w.spin) sp.append(sv('path', { d: w.spin })); if (w.fix) g.append(sv('path', { d: w.fix })); g.prepend(sp); carG.append(g); return { sp, r: w.r }; });
  const spark = sv('circle', { class: 'i-spark fill-(--accent)', r: 7 }); spark.setAttribute('filter', 'url(#i-glow)');
  content.append(carG, spark);
  // it rides the bottom guide and swooshes across on an ease-out: it shoots in at full speed and only settles once it is off the end
  const gx0 = bb.x - pad * .6, gx1 = bb.x + bb.width + pad * .6, cxs = gx0 - 260 - 208 * CK, cxe = gx1 + 260 + 209 * CK, TD = 1.5;
  const carX = it => { const u = clamp(it / TD); return cxs + (cxe - cxs) * (1 - (1 - u) ** 3); };
  letters.forEach(L => { let t = 0; while (t < TD && carX(t) - 209 * CK < L.cx) t += .005; L.s = t; });   // a letter starts once the car's tail has passed it
  const car = { g: carG, whl, spark, CK, capY: 146 + (lines.length - 1) * LH, gx0, gx1, cxs, carX };
  intro.p = { svg, bb, crect, edge, gl, nodes, letters, car, vp: { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }, mark };
  sizeIntro();
}

function sizeIntro() {
  const p = intro.p; if (!p) return;
  const vb = p.svg.viewBox.baseVal, w = p.svg.getBoundingClientRect().width || 1;
  p.sw = vb.width / w * 1.25;                       // one screen hairline, in the svg's own units
  if (p.mark) p.mark.place();
}

ctx.listen(window, 'resize', sizeIntro);

function updateIntro(it) {
  const p = intro.p; if (!p) return;
  const outro = 1 - sstep(3.0 + IDLY, 3.45 + IDLY, it), c = p.car, cx = c.carX(it), rear = cx - 209 * c.CK, fr = clamp((rear - c.gx0) / (c.gx1 - c.gx0));
  p.gl.forEach(l => { l.style.strokeDashoffset = 1 - fr; l.style.opacity = outro; l.style.strokeWidth = p.sw; });
  c.g.setAttribute('transform', `translate(${cx.toFixed(2)} ${c.capY}) scale(${c.CK})`); c.g.style.strokeWidth = p.sw / c.CK;
  c.g.style.opacity = (sstep(0, .12, it) * (1 - clamp((rear - c.gx1 + 20) / 80))).toFixed(3);
  c.whl.forEach(w => w.sp.setAttribute('transform', `rotate(${((cx - c.cxs) / (w.r * c.CK) * 57.2958).toFixed(1)})`));
  c.spark.setAttribute('cx', (cx - 118 * c.CK).toFixed(2)); c.spark.setAttribute('cy', c.capY); c.spark.style.opacity = fr > 0 && fr < 1 ? 1 : 0;
  p.nodes.style.opacity = sstep(0, .3, it) * outro;
  const n = p.letters.length, half = Math.max(1, (n - 1) / 2);
  p.letters.forEach((L, i) => {
    // fly in: each letter travels up out of the depth of the type toward the viewer, one after another
    const a = clamp((it - L.s) / 1.15), sIn = lerp(.14, 1, easeOut(a)), oIn = sstep(0, .3, a);
    // fly through: the word rushes past the viewer from the centre outward, into the scene
    const k = Math.abs(i - (n - 1) / 2) / half;
    const b = clamp((it - 3.3 - IDLY - k * .28) / .85), sOut = 1 + 12 * b * b * b;
    const sc = sIn * sOut, op = oIn * (1 - sstep(.2, .7, b));
    const tx = p.vp.x + (L.cx - p.vp.x) * sc, ty = p.vp.y + (L.cy - p.vp.y) * sc + (1 - easeOut(a)) * 26;
    L.g.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${sc.toFixed(4)}) translate(${(-L.cx).toFixed(2)} ${(-L.cy).toFixed(2)})`);
    L.g.style.opacity = op.toFixed(3);
    // each glyph draws itself stroke by stroke, a glowing blue pen tip riding the front of the line
    const len = easeIO((it - L.s - .1) / 1.05);
    L.out.style.strokeWidth = p.sw / sc;
    if (L.glyph) {
      L.out.style.strokeDasharray = '1 1'; L.out.style.strokeDashoffset = 1 - len;
      L.pulse.style.strokeDasharray = '.06 2'; L.pulse.style.strokeDashoffset = .06 - len; L.pulse.style.strokeWidth = p.sw * 2.6 / sc;
      L.pulse.style.opacity = sstep(L.s + .1, L.s + .28, it) * (1 - sstep(L.s + 1.0, L.s + 1.3, it));
    }
  });
  // the faint body rises through the settled word behind a blue edge, as on the PROCARMA wordmark
  const f = easeIO((it - 2.1 - IDLY) / .9), bb = p.bb, y = bb.y + bb.height * (1 - f);
  p.crect.setAttribute('y', y - 2); p.crect.setAttribute('height', bb.height * f + 40);
  p.edge.setAttribute('y1', y); p.edge.setAttribute('y2', y); p.edge.style.opacity = 0; p.edge.style.strokeWidth = p.sw * 1.2;
  // the mark: outlines trace on one shape after another, then the spotlight sweeps across and the blues come up behind it
  { const m = p.mark, bx = lerp(-1700, 3600, easeIO(clamp((it - 1.8) / .8)));
    m.parts.forEach(q => { const u = easeIO(clamp((it - .15 - q.i * .2) / 1.1));
      if (q.ln) { q.ln.style.strokeDasharray = '1 1'; q.ln.style.strokeDashoffset = (1 - u).toFixed(4); q.ln.style.strokeWidth = (1.25 / m.k).toFixed(2); q.ln.style.opacity = (1 - .45 * sstep(2.0, 2.5, it)).toFixed(3); }
      q.f.style.opacity = q.shadow ? .5 : .95; });
    m.faint.style.opacity = (.12 * sstep(.7, 1.2, it)).toFixed(3); m.rev.setAttribute('width', (bx + 9000 - 60).toFixed(0));
    m.band.setAttribute('x', (bx - 320).toFixed(1)); m.band.style.opacity = it > 1.75 && it < 2.65 ? 1 : 0;
    const out = clamp((it - 3.3 - IDLY) / .7), sc = 1 + .5 * out * out;      // it goes with the word as the page opens
    const pu = Math.max(0, Math.sin(Math.PI * clamp((it - 2.4) / .5)));               // glow and pulse once the light has passed
    m.g.style.opacity = (1 - out).toFixed(3); m.g.parentNode.style.transformOrigin = `${m.ax}px ${m.ay}px`; m.g.parentNode.style.scale = (sc * (1 + .035 * pu)).toFixed(4);
    m.g.style.filter = pu > .01 ? `drop-shadow(0 0 ${(26 * pu).toFixed(1)}px color-mix(in srgb, var(--accent) ${(85 * pu).toFixed(0)}%, transparent)) brightness(${(1 + .25 * pu).toFixed(3)})` : ''; }
  intro.el.style.opacity = 1 - sstep(3.65 + IDLY, 4.4 + IDLY, it);
}

function startIntro() {
  if (reduced) { intro.el.classList.add('gone'); ctx.setIntro(false); ctx.hold = false; brandEl.classList.add('go'); return; }
  brandEl.classList.remove('go');
  intro.el.classList.remove('gone'); intro.el.style.opacity = 1;
  buildIntro(); intro.t = 0; intro.active = true; ctx.hold = true; ctx.t = 0; ctx.setIntro(true); updateIntro(0);
}

Promise.race([
  document.fonts ? document.fonts.load('600 200px "Lexend"') : Promise.resolve(),
  new Promise(r => ctx.timeout(r, 1500)),
]).then(() => { if (!ctx.dead) startIntro(); });

function jumpTo(i) {
  if (ctx.editing) return;
  const tau = ctx.t - T0 - PRE, lap = tau > 0 ? Math.floor(tau / CYCLE) : 0;
  ctx.t = T0 + PRE + lap * CYCLE + holdT0[i] + .001;
}


ctx.jumpTo = jumpTo;
ctx.intro = intro;
ctx.updateIntro = updateIntro;
ctx.IDLY = IDLY;
}
