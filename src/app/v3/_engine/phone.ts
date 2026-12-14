// @ts-nocheck
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */
import * as THREE from "three";
import { MV } from "./constants";

export function setupPhone(ctx) {
const { $, C, ISO, Ink, LM, UP, V, WUP, addInk, brandEl, chop, clamp, cleanHTML, css, dotsMat, easeIO, easeOut, fades, fillMat, lerp, line2, reveal, roundRectPts, rr, sstep } = ctx;

/* ───────── scroll section: a phone sketch draws in, stands up, and the camera flies through its screen ───────── */
const prevScrollRestoration = history.scrollRestoration; history.scrollRestoration = 'manual'; ctx.onDispose(() => { history.scrollRestoration = prevScrollRestoration; });
 window.scrollTo(0, 0);

const pc = $('pc'), trackEl = $('phoneTrack'), stageCopy = ctx.root.querySelector('.stage-copy'), heroLayer = $('heroLayer'), afterEl = $('after');

const r2 = new THREE.WebGLRenderer({ canvas: pc, antialias: true, alpha: true });
 r2.setPixelRatio(ctx.quality);
 r2.setClearColor(0, 0);

const scene2 = new THREE.Scene(), cam2 = new THREE.PerspectiveCamera(24, 1, .02, 400);

const PW2 = 1.6, PH2 = 3.3, PT2 = .16, PR2 = .24;

const phone2 = new THREE.Group(), body2 = new THREE.Group();
 scene2.add(phone2);
 phone2.add(body2);
   // pivot on the bottom edge so it can stand up
{ const shp = new THREE.Shape(roundRectPts(PW2, PH2, PR2, 10).map(([a, b]) => new THREE.Vector2(a, b)));
  const ext = new THREE.ExtrudeGeometry(shp, { depth: PT2, bevelEnabled: false, curveSegments: 8 }); ext.translate(0, PH2 / 2, -PT2 / 2);
  body2.add(new THREE.Mesh(ext, fillMat)); }

const PM2 = { major: LM('ink', .95, 1.3), detail: LM('ink', .5, 1.05) };

{ const I2 = new Ink(), rp = (w, h, r, z) => roundRectPts(w, h, r, 12).map(([a, b]) => V(a, b + PH2 / 2, z));
  const front = rp(PW2, PH2, PR2, PT2 / 2 + .003), back = rp(PW2, PH2, PR2, -PT2 / 2 - .003);
  I2.poly('major', front, true); I2.poly('detail', back, true);
  [6, 19, 32, 45].forEach(j => I2.seg('detail', front[j], back[j]));
  I2.poly('detail', rp(PW2 - .12, PH2 - .12, PR2 - .05, PT2 / 2 + .005), true);
  I2.poly('major', roundRectPts(.4, .1, .05, 6).map(([a, b]) => V(a, b + PH2 - .17, PT2 / 2 + .007)), true);
  I2.seg('major', V(PW2 / 2 + .006, PH2 - .75, 0), V(PW2 / 2 + .006, PH2 - 1.2, 0));
  I2.seg('major', V(-PW2 / 2 - .006, PH2 - .7, 0), V(-PW2 / 2 - .006, PH2 - .9, 0));
  I2.seg('major', V(-PW2 / 2 - .006, PH2 - 1.0, 0), V(-PW2 / 2 - .006, PH2 - 1.3, 0));
  addInk(chop(I2, .07), PM2, body2); }

const segs2 = [];
 body2.traverse(o => { if (o.isLineSegments2) segs2.push(o); });

const fill2 = body2.children[0];

const SW2 = PW2 - .12, SH2 = PH2 - .12;

const scv2 = document.createElement('canvas');
 scv2.width = 804;
 scv2.height = Math.round(804 * SH2 / SW2);
   // 2x of the 402pt app frame
const stex2 = new THREE.CanvasTexture(scv2);
 stex2.colorSpace = THREE.SRGBColorSpace;
 stex2.anisotropy = 8;

const sMat2 = new THREE.MeshBasicMaterial({ map: stex2, transparent: true, depthWrite: false, opacity: 0 });

{ const g = new THREE.ShapeGeometry(new THREE.Shape(roundRectPts(SW2, SH2, PR2 - .05, 10).map(([a, b]) => new THREE.Vector2(a, b))), 6);
  const uv = g.attributes.uv, ps = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / SW2 + .5, ps.getY(i) / SH2 + .5);
  const m = new THREE.Mesh(g, sMat2); m.position.set(0, PH2 / 2, PT2 / 2 + .004); m.renderOrder = 3; body2.add(m); }

// ground: dot grid, a hex pad, and floating hexagons at different depths for parallax
{ const pts = []; for (let x = -14; x <= 14; x += .8) for (let z = -14; z <= 14; z += .8) pts.push(x, 0, z);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); scene2.add(new THREE.Points(g, dotsMat)); }

const hexPts = (c, r, y = c.y) => [...Array(7)].map((_, j) => { const q = j / 6 * Math.PI * 2; return V(c.x + r * Math.sin(q), y, c.z + r * Math.cos(q)); });

const padMat = LM('ink', .3, 1), padAcc = LM('accent', .55, 1.2);

line2(hexPts(V(0, .005, 0), 1.5), padMat, scene2);
 line2(hexPts(V(0, .005, 0), 2.3), padMat, scene2);

const pulseRing = line2(hexPts(V(0, 0, 0), 1), padAcc, scene2);
 pulseRing.position.y = .006;

const floatMat = LM('ink', .2, 1), floatAcc = LM('accent', .45, 1.2);

const floaters = [[-4.2, 2.4, -3.5, .8, 0], [4.6, 3.6, -5, 1.1, 0], [-3.2, 5.2, 1.8, .6, 1], [3.4, 1.4, 2.6, .5, 0], [-6.5, 1.2, -8, 1.3, 0], [6.4, 6, -2.2, .7, 1], [-1.6, 7.4, -6, .9, 0]]
  .map(([x, y, z, r, acc], i) => { const l = line2(hexPts(V(0, 0, 0), r), acc ? floatAcc : floatMat, scene2); l.position.set(x, y, z); l.userData.s = .15 + i * .04; return l; });

fades.push([PM2.major, .95], [PM2.detail, .5]);

/* ───────── the app on the screen: "Light home" from Figma (Dealer App Homepage Redesign), built element by element ───────── */
const LH = { ground: '#f2f6f8', surface: '#ffffff', ink: '#072931', ink2: 'rgba(7,41,49,0.7)', border: 'rgba(0,47,65,0.1)', soft: 'rgba(7,41,49,0.05)',
  inset: '#e8eef1', accent: '#00b8ff', blue100: '#e6f7fe', glass: 'rgba(255,255,255,0.45)', glassEdge: 'rgba(255,255,255,0.85)', glassStrong: 'rgba(255,255,255,0.72)', panel: '#e6edf0' };

// the prototype's own easing curves (read from the Figma interactions)
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t, dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return v => { v = clamp(v); let t = v; for (let i = 0; i < 8; i++) { const e = sx(t) - v, d = dx(t); if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break; t -= e / d; } return sy(clamp(t)); };
}

const EZ = { smooth: bezier(.22, 1, .36, 1), land: bezier(.16, 1, .3, 1), pop: bezier(.34, 1.36, .64, 1) };

const ICON = {
  car: ['M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2', 'M9 17h6', 'M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', 'M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'],
  chevDown: ['M6 9l6 6 6-6'], chevRight: ['M9 18l6-6-6-6'],
  bell: ['M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M10.3 21a1.94 1.94 0 0 0 3.4 0'],
  menu: ['M4 9h16', 'M4 15h11'],
  calendar: ['M8 2v4', 'M16 2v4', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M3 10h18'],
  pencil: ['M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z'],
  gift: ['M3 8h18v4H3z', 'M12 8v13', 'M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7', 'M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5'],
  wrench: ['M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'],
  arrow: ['M7 7h10v10', 'M7 17L17 7'],
  pin: ['M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z', 'M9 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0'],
  message: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  play: ['M7 4l13 8-13 8z'],
};

const P2D = {};
 for (const k in ICON) P2D[k] = ICON[k].map(d => new Path2D(d));

const GEAR = (() => { const g = new Path2D(); let first = true;
  for (let k = 0; k < 24; k++) for (const [r, dg] of [[86, -4.6], [96, -2.8], [96, 2.8], [86, 4.6]]) { const a = (k * 15 + dg) * Math.PI / 180; if (first) { g.moveTo(r * Math.cos(a), r * Math.sin(a)); first = false; } else g.lineTo(r * Math.cos(a), r * Math.sin(a)); }
  g.closePath(); return g; })();

const hex2rgb = h => { h = h.trim().replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); const n = parseInt(h.slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };

const mixHex = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

const PROMOS = ctx.assets.promos.map(src => { const im = new Image(); im.src = src; return im; });
   // dealer promos for the carousel
// the screen wakes while the phone still lies flat: lit glass first, then each band of the home screen drops onto it from above,
// one at a time, before the full screen takes over; a soft light spills from the glass into the dark around it
const VH2 = 402 * SH2 / SW2, BANDS2 = [[0, 164], [164, 428], [428, 636], [636, VH2]];

const sGlass2 = new THREE.MeshBasicMaterial({ color: LH.ground, transparent: true, depthWrite: false, opacity: 0 });

{ const g = new THREE.ShapeGeometry(new THREE.Shape(roundRectPts(SW2, SH2, PR2 - .05, 10).map(([a, b]) => new THREE.Vector2(a, b))), 6);
  const m = new THREE.Mesh(g, sGlass2); m.position.set(0, PH2 / 2, PT2 / 2 + .0035); m.renderOrder = 2; body2.add(m); }

const bands2 = BANDS2.map(([a, b], i) => {
  const h = (b - a) / VH2 * SH2, rt = i === 0 ? PR2 - .05 : 0, rb = i === BANDS2.length - 1 ? PR2 - .05 : 0, w = SW2, x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2, sh = new THREE.Shape();
  sh.moveTo(x0 + rb, y0); sh.lineTo(x1 - rb, y0); if (rb) sh.quadraticCurveTo(x1, y0, x1, y0 + rb); sh.lineTo(x1, y1 - rt); if (rt) sh.quadraticCurveTo(x1, y1, x1 - rt, y1);
  sh.lineTo(x0 + rt, y1); if (rt) sh.quadraticCurveTo(x0, y1, x0, y1 - rt); sh.lineTo(x0, y0 + rb); if (rb) sh.quadraticCurveTo(x0, y0, x0 + rb, y0);
  const g = new THREE.ShapeGeometry(sh, 6), cy = SH2 / 2 - (a + b) / 2 / VH2 * SH2;            // band centre, relative to the screen centre
  const uv = g.attributes.uv, ps = g.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, ps.getX(k) / SW2 + .5, (ps.getY(k) + cy) / SH2 + .5);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: stex2, transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = 4; m.userData.cy = cy; body2.add(m); return m; });

// screen light: a column of the brand blue rising from the glass and fading as it goes up, plus a low haze around it
const beamTex2 = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), im = g.createImageData(64, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const v = y / 255, a = Math.pow(v, 1.7) * Math.min(1, (1 - v) * 14 + .35) * Math.exp(-(((x - 31.5) / 15) ** 2));
    const o = (y * 64 + x) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = 255; im.data[o + 3] = Math.round(255 * a); }
  g.putImageData(im, 0, 0); const t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace; return t2; })();

const mkBeam2 = () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: beamTex2, transparent: true, depthWrite: false, depthTest: false, opacity: 0 })); m.center.set(.5, 0); m.renderOrder = 1; scene2.add(m); return m; };

const beam2 = mkBeam2(), haze2 = mkBeam2();

function drawLightHome(q, zr, ui, now) {
  const x = scv2.getContext('2d'), W2 = scv2.width, H2 = scv2.height, S = W2 / 402;
  const T = (q - .19) / .2 * 2.2;                                   // scroll position mapped onto the prototype's timeline (seconds): starts as the bands land
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = mixHex(LH.ground, css('--bg'), 1 - ui); x.fillRect(0, 0, W2, H2);   // the screen melts into the page as we pass through
  if (ui <= .002) { stex2.needsUpdate = true; return; }
  x.setTransform(S, 0, 0, S, 0, 0);
  const R = (X, Y, w, h, r) => rr(x, X, Y, w, h, r);
  const txt = (s, X, top, px, lh, w, col, align = 'left') => { x.font = `${w} ${px}px "Lexend", sans-serif`; x.fillStyle = col; x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(s, X, top + lh / 2 + px * .36); };
  const ic = (name, cx, cy, size, col, fill = false, lw = 2) => { x.save(); x.translate(cx - size / 2, cy - size / 2); x.scale(size / 24, size / 24); x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; x.fillStyle = col; P2D[name].forEach(pp => fill ? x.fill(pp) : x.stroke(pp)); x.restore(); };
  const fillStroke = (fill, stroke, lw = 1) => { if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); } };
  // idle motion that keeps running when the scroll stops
  const breathe = (period, off = 0) => .5 - .5 * Math.cos((now + off) * Math.PI * 2 / period);
  const shimmer = (X, Y, w, h, r, off = 0) => {
    if (w <= 3) return; const ph = ((now + off) % 2.2) / 2.2, sx = X + (ph * 1.8 - .6) * Math.max(60, w);
    x.save(); R(X, Y, w, h, r); x.clip(); const g = x.createLinearGradient(sx, 0, sx + 60, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(X, Y, w, h); x.restore();
  };
  const reel = (X, Y, w, lh, px, pos, col) => {                        // rolling digit reel, as in the Figma "Digit" frames
    x.save(); x.beginPath(); x.rect(X, Y, w, lh); x.clip();
    const base = Math.floor(pos), f = pos - base;
    for (const k of [0, 1]) txt(String((base + k) % 10), X + w / 2, Y + (k - f) * lh, px, lh, 700, col, 'center');
    x.restore();
  };
  const block = (t0, fn) => { const e = EZ.smooth(clamp((T - t0) / .55)); if (e <= 0) return; x.save(); x.globalAlpha = ui * clamp(e * 1.5); x.translate(0, (1 - e) * 28); fn(); x.restore(); };
  const ga = () => x.globalAlpha;

  // ── Header ──
  block(0, () => {
    x.save(); x.shadowColor = 'rgba(0,0,0,0.18)'; x.shadowBlur = 8; x.shadowOffsetY = 6; R(18, 18, 52, 52, 26); fillStroke(LH.glass); x.restore();
    R(18, 18, 52, 52, 26); fillStroke(null, LH.glassEdge); ic('menu', 44, 44, 22, LH.ink);
    x.beginPath(); x.arc(45.8, 44.4, 1, 0, Math.PI * 2); fillStroke(LH.accent);
    txt('  Hi, Penelope', 18, 84, 20, 26, 500, LH.ink);
    x.font = '500 14px "Lexend", sans-serif'; const pw = 12 + 16 + 6 + x.measureText('2022 Toyota RAV4 XLE').width + 6 + 16 + 10;
    R(18, 112, pw, 36, 18); fillStroke(LH.glass, LH.glassEdge); ic('car', 38, 130, 16, LH.ink, false, 1.6);
    txt('2022 Toyota RAV4 XLE', 52, 120, 14, 20, 500, LH.ink); ic('chevDown', 18 + pw - 18, 130, 16, LH.ink, false, 1.6);
    const bx = 18 + pw + 10;
    x.save(); x.shadowColor = 'rgba(0,0,0,0.18)'; x.shadowBlur = 5.5; x.shadowOffsetY = 4; R(bx, 112, 36, 36, 18); fillStroke('rgba(7,41,49,0.05)'); x.restore();
    R(bx, 112, 36, 36, 18); fillStroke(null, LH.glassEdge, .7); ic('bell', bx + 17.3, 129.3, 15.2, LH.ink, false, 1.7);
    const bp = clamp((T - 1.1) / .5);                                // notification badge: slides in diagonally and pops (500ms bounce after 1.1s)
    if (bp > 0) { const e = EZ.pop(bp), r = 4.15 * e; x.beginPath(); x.arc(lerp(bx + 18, bx + 25.6, e), lerp(130, 122.3, e), Math.max(.01, r), 0, Math.PI * 2); fillStroke(LH.accent, '#ffffff', 1.2);
      if (bp >= 1) { const pr = (now % 2) / 2; x.beginPath(); x.arc(bx + 25.6, 122.3, 4.15 + 7 * EZ.smooth(pr), 0, Math.PI * 2); fillStroke(null, `rgba(0,184,255,${(.6 * (1 - pr)).toFixed(3)})`, 1.2); } }
  });

  // ── Service card: content fades in, the day count spins up, the bar fills (0.3s delay, 1.4s, cubic-bezier(.16,1,.3,1)) ──
  block(.12, () => {
    const X = 22, Y = 174, cp = EZ.land(clamp((T - .42) / 1.4));
    // ambience loop, read from Figma "Night/Service card ambience": three linear 1.2s phases A → B → C, invisible reset
    const ph = (now % 2.4) / 1.2, seg = ph < 1 ? 0 : 1, f = ph - seg, k3 = (a, b, c) => seg === 0 ? lerp(a, b, f) : lerp(b, c, f);
    const ACC = '0,184,255', zg = easeIO(clamp(zr * 1.6));             // zg: extra glow as the camera closes in on this card
    const gi = k3(0, 8, 0), go = k3(.5, .12, .5);                     // glow plate swells 8px past the card and fades, then settles
    R(X - gi, Y - gi, 358 + 2 * gi, 242 + 2 * gi, 30 + gi); fillStroke(`rgba(${ACC},${go.toFixed(3)})`);
    if (zg > 0) { const pulse = .55 + .45 * (1 - Math.abs(ph - 1));
      x.save(); x.shadowColor = `rgba(${ACC},${(.8 * zg * pulse).toFixed(3)})`; x.shadowBlur = 16 + 50 * zg; R(X, Y, 358, 242, 30); fillStroke('#002f41'); x.restore(); }
    R(X, Y, 358, 242, 30); fillStroke('#002f41', `rgb(${ACC})`, 1);
    x.save(); R(X, Y, 358, 242, 30); x.clip();
    const ro = k3(0, .32, 0);                                          // ripple ring: r30 → r150 (32%) → r270, from the gear's centre
    if (ro > .003) { x.beginPath(); x.arc(X + 332, Y + 22, k3(30, 150, 270), 0, Math.PI * 2); fillStroke(null, `rgba(${ACC},${ro.toFixed(3)})`, 1.25); }
    x.save(); x.translate(X + 332, Y + 22); x.rotate(k3(0, 7.5, 15) * Math.PI / 180); x.globalAlpha = ga() * k3(.3, .55, .3);
    x.strokeStyle = `rgb(${ACC})`; x.lineWidth = 1.25; x.stroke(GEAR);                          // 24 teeth, r86 → r96
    for (const r of [64, 24]) { x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.stroke(); }   // outer ring + hub
    x.lineWidth = 1; x.setLineDash([3, 6]); x.beginPath(); x.arc(0, 0, 44, 0, Math.PI * 2); x.stroke(); x.setLineDash([]);   // dash ring
    x.restore();
    x.globalAlpha = ga() * cp;
    R(X + 16, Y + 16, 185, 36, 14); fillStroke('rgba(255,255,255,0.1)', 'rgba(255,255,255,0.22)');
    ic('calendar', X + 37, Y + 34, 16, '#ffffff', false, 1.8); txt('Service schedule', X + 51, Y + 24, 14, 20, 600, '#ffffff'); ic('chevRight', X + 183, Y + 34, 14, '#ffffff', false, 2);
    reel(X + 16, Y + 62, 32, 60, 52, 21 * cp, '#ffffff'); reel(X + 48, Y + 62, 32, 60, 52, 28 * cp, '#ffffff');
    txt('days', X + 88, Y + 88, 20, 26, 600, '#ffffff');
    txt('since your last visit \u00b7 next due Apr 12', X + 16, Y + 124, 14, 20, 500, LH.blue100);
    txt('based on estemated driving habits', X + 16, Y + 145, 11, 14, 500, 'rgba(230,247,254,0.6)');
    R(X + 16, Y + 164, 326, 12, 6); fillStroke('rgba(255,255,255,0.12)');
    const fw = lerp(6, 32, cp); R(X + 16, Y + 164, fw, 12, 6); fillStroke(LH.accent);
    const sh = (now % 1.6) / 1.6; x.save(); R(X + 16, Y + 164, fw, 12, 6); x.clip();
    const g = x.createLinearGradient(X + 16 + (sh * 1.6 - .6) * 72, 0, X + 16 + (sh * 1.6 - .6) * 72 + 72, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(X + 16, Y + 164, fw, 12); x.restore();
    R(X + 16, Y + 184, 196, 48, 14); fillStroke(LH.accent); ic('calendar', X + 47, Y + 208, 18, LH.ink, false, 1.8); txt('Schedule service', X + 64, Y + 198, 15, 20, 600, LH.ink);
    R(X + 222, Y + 184, 120, 48, 14); fillStroke('rgba(255,255,255,0.1)', 'rgba(255,255,255,0.22)'); ic('pencil', X + 246, Y + 208, 14, '#ffffff', false, 2); txt('22,418 mi', X + 259, Y + 198, 14, 20, 600, '#ffffff');
    x.restore();
  });

  // ── Rewards + next service: balance spins in, bars fill (0.6s delay, 1.4s, cubic-bezier(.16,1,.3,1)) ──
  block(.24, () => {
    const Y = 436, pp = EZ.land(clamp((T - .84) / 1.4));
    let X = 22; R(X, Y, 173, 184, 28); fillStroke(LH.surface, LH.border);
    x.beginPath(); x.arc(X + 33, Y + 33, 18, 0, Math.PI * 2); fillStroke(LH.soft); ic('gift', X + 33, Y + 33, 18, LH.ink, false, 1.8);
    x.beginPath(); x.arc(X + 139, Y + 34, 18, 0, Math.PI * 2); fillStroke(LH.ink); ic('arrow', X + 139, Y + 34, 16, '#ffffff', false, 2);
    txt('VIP Rewards', X + 15, Y + 63, 13, 18, 400, LH.ink2);
    [[0, 22], [28, 24], [48, 28], [68, 20]].forEach(([dx, tgt]) => reel(X + 15 + dx, Y + 83, 20, 34, 28, tgt * pp, LH.ink));
    txt(',', X + 37, Y + 83, 28, 34, 700, LH.ink); txt('pts', X + 107, Y + 95, 13, 18, 600, LH.ink2);
    R(X + 16, Y + 132, 141, 8, 4); fillStroke('rgba(7,41,49,0.12)'); if (pp > 0) { R(X + 16, Y + 132, 117 * pp, 8, 4); fillStroke(LH.accent); shimmer(X + 16, Y + 132, 117 * pp, 8, 4, .7); }
    txt('500 pts expire Dec 31', X + 15, Y + 149, 12, 16, 400, LH.ink2);
    X = 207; R(X, Y, 173, 184, 28); fillStroke(LH.surface, LH.border);
    x.beginPath(); x.arc(X + 33, Y + 33, 18, 0, Math.PI * 2); fillStroke(LH.soft); ic('wrench', X + 33, Y + 33, 18, LH.ink, false, 1.8);
    x.beginPath(); x.arc(X + 140, Y + 33, 18, 0, Math.PI * 2); fillStroke(LH.ink); ic('arrow', X + 140, Y + 33, 16, '#ffffff', false, 2);
    txt('Next service', X + 15, Y + 73, 13, 18, 400, LH.ink2); txt('25,000 mi', X + 15, Y + 93, 22, 28, 600, LH.ink);
    R(X + 15, Y + 131, 141, 8, 4); fillStroke('rgba(7,41,49,0.12)'); R(X + 15, Y + 131, 68 * Math.max(.06, pp), 8, 4); fillStroke(LH.accent); shimmer(X + 15, Y + 131, 68 * Math.max(.06, pp), 8, 4, 1.5);
    txt('in 2,582 mi \u00b7 4 services', X + 15, Y + 149, 12, 16, 400, LH.ink2);
  });

  // ── From your dealer: the promo carousel turns as you scroll (500ms, cubic-bezier(.22,1,.36,1) per slide, as in the prototype) ──
  block(.36, () => {
    const Y = 640;
    txt('From your dealer', 26, Y + 3, 19, 26, 500, LH.ink); txt('View all', 281, Y + 6, 14, 20, 600, LH.ink); ic('chevRight', 362, Y + 16, 16, LH.ink, false, 2);
    const u = clamp((T - 1.1) / 1.0, 0, PROMOS.length - 1), k = Math.min(PROMOS.length - 2, Math.floor(u));
    const sPos = k + EZ.smooth(clamp((u - k - .45) / .55));
    const N3 = PROMOS.length, cyc = now % 4, pos = sPos + Math.floor(now / 4) + EZ.smooth(clamp((cyc - 3.5) / .5));   // also auto-advances every 4s with a 500ms slide, looping, like the Figma carousel
    PROMOS.forEach((img, i) => {
      const off = ((i - pos) % N3 + N3 * 2 + N3 / 2) % N3 - N3 / 2, cx = 40 + off * 344; if (cx > 402 || cx + 334 < 0) return;
      x.save(); x.globalAlpha = ga() * lerp(1, .6, clamp(Math.abs(off)));
      R(cx, Y + 44, 334, 220, 26); x.clip(); x.fillStyle = LH.inset; x.fillRect(cx, Y + 44, 334, 220);
      if (img.complete && img.naturalWidth) {                         // cover-fit the 16:9 artwork into the 334x220 card
        const s2 = Math.max(334 / img.naturalWidth, 220 / img.naturalHeight), w = img.naturalWidth * s2, h = img.naturalHeight * s2;
        x.drawImage(img, cx + (334 - w) / 2, Y + 44 + (220 - h) / 2, w, h);
      }
      x.restore(); R(cx, Y + 44, 334, 220, 26); fillStroke(null, LH.border);
    });
    const act = ((Math.round(pos) % N3) + N3) % N3;
    let dotX = 185;                                                    // pagination: the active dot stretches to 20px
    PROMOS.forEach((_, i) => { const w = i === act ? 20 : 6; R(dotX, Y + 276, w, 6, 3); fillStroke(i === act ? LH.accent : 'rgba(7,41,49,0.12)'); dotX += w + 6; });
  });

  // ── Your benefits: chips, maintenance panel, visit bars grow in (0.45s delay, 700ms, cubic-bezier(.22,1,.36,1)) ──
  block(.48, () => {
    const Y = 944, vb = EZ.smooth(clamp((T - .93) / .7));
    txt('Your benefits', 26, Y + 3, 19, 26, 500, LH.ink); txt('View all', 281, Y + 6, 14, 20, 600, LH.ink); ic('chevRight', 362, Y + 16, 16, LH.ink, false, 2);
    const gl = x.createRadialGradient(200, Y + 220, 10, 200, Y + 220, 230); gl.addColorStop(0, 'rgba(0,184,255,0.22)'); gl.addColorStop(1, 'rgba(0,184,255,0)');
    x.fillStyle = gl; x.fillRect(0, Y + 60, 402, 330);
    R(22, Y + 44, 182, 48, 24); fillStroke(LH.ink); ic('wrench', 46, Y + 68, 20, '#ffffff', false, 1.8); txt('My Maintenance', 64, Y + 58, 15, 20, 500, '#ffffff');
    x.font = '500 15px "Lexend", sans-serif'; const gw = 14 + 20 + 8 + x.measureText('GPS Tracker').width + 18;
    R(212, Y + 44, gw, 48, 24); fillStroke(LH.soft); ic('pin', 236, Y + 68, 20, LH.ink, false, 1.8); txt('GPS Tracker', 254, Y + 58, 15, 20, 500, LH.ink);
    const PX = 22, PY = Y + 108;
    R(PX, PY, 358, 268, 28); fillStroke(LH.panel, LH.border);
    x.beginPath(); x.arc(PX + 38, PY + 36, 21, 0, Math.PI * 2); fillStroke(LH.soft); ic('wrench', PX + 38, PY + 36, 20, LH.ink, false, 1.8);
    txt('My Maintenance', PX + 71, PY + 15, 16, 22, 500, LH.ink); txt('Prepaid through Jun 2027', PX + 71, PY + 38, 13, 18, 400, LH.ink2);
    x.beginPath(); x.arc(PX + 317, PY + 36, 22, 0, Math.PI * 2); fillStroke(LH.ink); ic('arrow', PX + 317, PY + 36, 18, '#ffffff', false, 2);
    txt('5 of 8', PX + 17, PY + 73, 30, 36, 600, LH.ink); x.font = '600 30px "Lexend", sans-serif'; const w58 = x.measureText('5 of 8').width;
    txt('Oil Changes', PX + 17 + w58 + 6, PY + 83, 14, 20, 400, LH.ink2); txt('3 used', PX + 295, PY + 85, 14, 20, 400, LH.ink2);
    for (let i = 0; i < 8; i++) {
      const bxp = PX + 17 + i * 41.14, full = i < 3 ? 28 : 72, h = lerp(2, full, vb), col = i < 3 ? 'rgba(7,41,49,0.12)' : i === 3 ? LH.accent : LH.ink;
      if (i === 3) { const bb = breathe(2.4); x.save(); x.shadowColor = `rgba(0,184,255,${(.35 + .45 * bb).toFixed(3)})`; x.shadowBlur = 6 + 12 * bb; R(bxp, PY + 121 + 72 - h, 34, h, Math.min(14, h / 2)); fillStroke(col); x.restore(); }
      else { R(bxp, PY + 121 + 72 - h, 34, h, Math.min(14, h / 2)); fillStroke(col); }
      if (i === 3 && vb > .5) { x.save(); x.globalAlpha = ga() * clamp((vb - .5) * 2); txt('Next', bxp + 17, PY + 121 + 8, 11, 14, 600, LH.ink, 'center'); x.restore(); }
      txt(String(i + 1), bxp + 17, PY + 121 + 78, 12, 16, 500, LH.ink2, 'center');
    }
    txt('Next: oil & filter \u00b7 due at 24,000 mi', PX + 178, PY + 231, 14, 20, 400, LH.ink2, 'center');
  });

  // ── Live chat: the online dot breathes on a loop ──
  block(.6, () => {
    const X = 22, Y = 1348; R(X, Y, 358, 76, 26); fillStroke(LH.surface, LH.border);
    x.beginPath(); x.arc(X + 37, Y + 37, 24, 0, Math.PI * 2); fillStroke(LH.ink); ic('message', X + 37, Y + 37, 22, '#ffffff', false, 1.8);
    const hb = .5 - .5 * Math.cos(now * Math.PI / 1.2);
    x.beginPath(); x.arc(X + 55, Y + 55, lerp(6, 13, hb), 0, Math.PI * 2); fillStroke(`rgba(0,184,255,${(.35 * (1 - hb)).toFixed(3)})`);
    x.beginPath(); x.arc(X + 55, Y + 55, 6, 0, Math.PI * 2); fillStroke(LH.accent, '#ffffff', 2);
    txt('Live chat', X + 73, Y + 16, 16, 22, 500, LH.ink); txt('Online now \u00b7 Spitzer Acura', X + 73, Y + 39, 13, 18, 400, LH.ink2);
    R(X + 253, Y + 15, 90, 44, 12); fillStroke(LH.accent); ic('message', X + 276, Y + 37, 18, LH.ink, false, 1.8); txt('Chat', X + 291, Y + 27, 15, 20, 600, LH.ink);
  });
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
  stex2.needsUpdate = true;
}

let scrollQ = 0, heroVisible = true;
Object.defineProperty(ctx, "scrollQ", { get: () => scrollQ, set: v => { scrollQ = v; }, configurable: true });
Object.defineProperty(ctx, "heroVisible", { get: () => heroVisible, set: v => { heroVisible = v; }, configurable: true });

// the section copy types itself in, character by character, as you scroll
const typeTargets = [{ el: stageCopy.querySelector('h2'), a: .02, b: .16 }, { el: stageCopy.querySelector('p'), a: .13, b: .25 }];

function splitChars(el) {
  const chars = [];
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { f.append(tok); return; }
        const w = document.createElement('span'); w.className = 'w whitespace-nowrap';
        for (const ch of tok) { const sp = document.createElement('span'); sp.className = 'ch inline-block opacity-0 will-change-[opacity,transform]'; sp.textContent = ch; w.append(sp); chars.push(sp); }
        f.append(w);
      });
      c.replaceWith(f);
    } else if (c.nodeType === 1) walk(c);
  });
  walk(el); return chars;
}

let typedQ = -1;

function typeStage(q) {
  if (ctx.editing || ctx.reduced) {   // editing (or reduced motion): plain, fully shown text
    typeTargets.forEach(T => { if (T.chars) { T.el.innerHTML = cleanHTML(T.el.innerHTML); T.chars = null; } T.el.classList.add('typed'); });
    typedQ = -1; return;
  }
  typeTargets.forEach(T => { if (!T.chars) T.chars = splitChars(T.el); });
  if (Math.abs(q - typedQ) < 1e-4) return; typedQ = q;
  typeTargets.forEach(T => {
    const p = clamp((q - T.a) / (T.b - T.a)), n = T.chars.length, k = 5;
    T.chars.forEach((c, i) => {
      const r = clamp((p * (n + k) - i) / k);
      c.style.opacity = r.toFixed(3);
      c.style.transform = r < 1 ? `translateY(${((1 - r) * .35).toFixed(3)}em)` : '';
    });
    T.el.classList.toggle('typed', p >= 1);
  });
}

function updateScroll() {
  const y = window.scrollY || ctx.root.scrollTop || 0;
  const hp = clamp(y / ctx.H);
  // no parallax: the hero moves with the page as the ride carries it away
  heroLayer.style.transform = `translate3d(0,${(-y).toFixed(1)}px,0)`;
  heroLayer.style.opacity = (1 - sstep(.3, .95, hp)).toFixed(3);
  heroLayer.style.pointerEvents = y > 4 ? 'none' : '';
  brandEl.style.transform = `translate3d(0,${(-y).toFixed(1)}px,0)`;
  heroVisible = hp < .97;
  const start = ctx.H * .35, end = trackEl.offsetTop + ctx.H * 3.4;   // phone fly-through occupies the first part of the pinned track
  scrollQ = clamp((y - start) / Math.max(1, end - start));
  const q = scrollQ;
  stageCopy.style.opacity = (1 - sstep(.38, .48, q)).toFixed(3);
  stageCopy.style.transform = `translateY(calc(-50% + ${((.22 - q) * 160).toFixed(1)}px))`;
  if (ctx.narrow) stageCopy.style.transform = `translateY(${((.22 - q) * 120).toFixed(1)}px)`;
  pc.style.opacity = (1 - sstep(trackEl.offsetTop + ctx.H * 3.3, trackEl.offsetTop + ctx.H * 3.42, y)).toFixed(3);   // hand over to the drive scene
}

ctx.listen(window, 'scroll', updateScroll, { passive: true });

const ID = V(0, 0, 1);

function updatePhone2(q, t) {
  // 1 draw-in (lying flat)   2 rise and stand up, screen wakes   3 camera swings to face the screen and flies through it
  const draw = easeIO(q / .26), rise = easeIO((q - .26) / .22), zr = clamp((q - .5) / .4), zoom = easeIO(zr);
  reveal(segs2, draw); fill2.visible = draw > .2;
  phone2.position.set(0, lerp(0, 1.3, rise), lerp(PH2 / 2, 0, rise));
  body2.rotation.x = lerp(-Math.PI / 2, 0, rise);
  const wake = sstep(.13, .19, q), ui = 1 - sstep(.74, .92, zr);   // the screen lights up while the headline glides in; the card fills the view before it dissolves
  const landed = sstep(.283, .29, q); sMat2.opacity = wake * landed; sGlass2.opacity = wake * (1 - landed);
  // the header is there as the glass lights; then the key pieces fade up into place one at a time: the service card, the two cards under it, the carousel
  bands2.forEach((m, i) => { const u = i === 0 ? 1 : clamp((q - .185 - (i - 1) * .03) / .04), e = easeOut(u);
    m.visible = landed < 1 && (i === 0 || u > 0); m.material.opacity = e * wake;
    m.position.set(0, PH2 / 2 + m.userData.cy - (1 - e) * .09, PT2 / 2 + .006); m.scale.set(.94 + .06 * e, .94 + .06 * e, 1); });
  if (wake > 0) drawLightHome(q, zr, ui, t);
  const pa = (t % 1.6) / 1.6; pulseRing.scale.set(lerp(1, 3, easeOut(pa)), 1, lerp(1, 3, easeOut(pa))); padAcc.opacity = (1 - pa) * .6 * (1 - rise);
  floaters.forEach((l, i) => { l.rotation.y = t * l.userData.s + i; });
  body2.updateMatrixWorld(true);
  const center = body2.localToWorld(V(0, PH2 / 2, PT2 / 2));
  { const dark = C.dark, grow = easeOut(wake), k = wake * (1 - zoom) * (.92 + .08 * Math.sin(t * 1.7));      // the light fades up out of the screen as it wakes
    [[beam2, PW2 * 2.3, PH2 * 2.6, dark ? .34 : .16], [haze2, PW2 * 5.5, PH2 * 1.3, dark ? .16 : .07]].forEach(([sp, w, h, o]) => { const m = sp.material, bl = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
      if (m.blending !== bl) { m.blending = bl; m.needsUpdate = true; } m.color.copy(C.accent); m.opacity = o * k;
      sp.position.copy(center).addScaledVector(WUP, -.04); sp.scale.set(w, h * (.35 + .65 * grow), 1); sp.visible = k > .001; }); }
  const VHl = scv2.height / (scv2.width / 402);                       // the service card's centre on the screen (app points -> phone space)
  const cardPt = body2.localToWorld(V((201 / 402 - .5) * SW2, (.5 - 295 / VHl) * SH2 + PH2 / 2, PT2 / 2));
  const target = center.lerp(cardPt, easeIO(clamp(zr * 1.3)));
  const dir = ISO.clone().lerp(ID, zoom).normalize();
  const dist = 15 * Math.pow(.35 / 15, Math.pow(zr, 1.6));          // eases in, then rushes through the glass
  cam2.position.copy(target).addScaledVector(dir, dist).addScaledVector(UP, (1 - zoom) * -.6);
  cam2.up.set(0, 1, 0); cam2.lookAt(target);
  // shift the whole composition right of centre so it balances the headline; it re-centres as we fly into the screen
  const shift = ctx.narrow ? 0 : ctx.W * .11 * (1 - zoom), dyM = ctx.narrow ? MV.phoneDY * ctx.H * (1 - zoom) : 0; cam2.zoom = ctx.narrow ? 1 - MV.phoneZ * (1 - zoom) : 1;
  if (shift > .5 || Math.abs(dyM) > .5) cam2.setViewOffset(ctx.W, ctx.H, -shift, dyM, ctx.W, ctx.H); else cam2.clearViewOffset();
}

ctx.trackEl = trackEl;
ctx.afterEl = afterEl;
ctx.r2 = r2;
ctx.cam2 = cam2;
ctx.updateScroll = updateScroll;
ctx.scv2 = scv2;
ctx.P2D = P2D;
ctx.EZ = EZ;
ctx.LH = LH;
ctx.PROMOS = PROMOS;
ctx.drawLightHome = drawLightHome;
ctx.typeStage = typeStage;
ctx.updatePhone2 = updatePhone2;
ctx.scene2 = scene2;
}
