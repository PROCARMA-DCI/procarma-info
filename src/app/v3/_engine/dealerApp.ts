// @ts-nocheck
import { MV } from "./constants";
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */

export function setupDealerApp(ctx) {
const { $, C, DOTF, EZ, LH, P2D, PROMOS, clamp, css, drawLightHome, easeIO, easeOut, fitCv, lerp, reduced, rnd, rr, scv2, smt, sstep } = ctx;

/* ───────── dealer-app section: a swarm of line agents sketches an app icon, the view flies through it into the app,
   and a line-drawn phone showing the live app settles to the right of the copy. Plays on its own once reached. ───────── */
const appSec = $('after'), ac = $('ac'), appCopy = $('appCopy');

const acCards = [...ctx.root.querySelectorAll('#appCards .ac-card')].map((li, i) => ({ li, i, dn: li.querySelector('.dnum'), art: li.querySelector('.ac-art'), ai: li.querySelector('.aura i'), ab: li.querySelector('.aura b') }));

DOTF['+'] = ['00000','00100','00100','11111','00100','00100','00000'];

function drawAppCards(now, A) {
  const ink = '#' + C.ink.getHexString(), acc = '#' + C.accent.getHexString(), t = now;
  const dots = (g, txt, x0, y0, pch, col, a) => { let x = x0; for (const ch of txt) { const rows = DOTF[ch]; if (!rows) { x += pch * 3; continue; }
      g.globalAlpha = a; g.fillStyle = col; rows.forEach((row, yy) => [...row].forEach((b2, xx) => { if (b2 !== '1') return; g.beginPath(); g.arc(x + xx * pch + pch / 2, y0 + yy * pch + pch / 2, pch * .36, 0, Math.PI * 2); g.fill(); }));
      x += (rows[0].length + 1) * pch; } return x - x0; };
  const tw = (txt, pch) => [...txt].reduce((s2, ch) => s2 + ((DOTF[ch] ? DOTF[ch][0].length : 2) + 1) * pch, 0) - pch;
  acCards.forEach(c => {
    if (!reduced) { const p = c.i * 2.31 + 9;      // the glow drifts on slow, mismatched waves, so it never visibly repeats
      c.ai.style.translate = `${(7 * Math.sin(t * .23 + p) + 4 * Math.sin(t * .37 + p * 2.1)).toFixed(2)}% ${(5 * Math.sin(t * .19 + p * 1.3) + 3 * Math.sin(t * .31 + p)).toFixed(2)}%`;
      c.ai.style.scale = (1.04 + .06 * Math.sin(t * .27 + p) + .04 * Math.sin(t * .43 + p * .7)).toFixed(4);
      c.ab.style.translate = `${(-6 * Math.sin(t * .21 + p * 1.9)).toFixed(2)}% ${(4 * Math.sin(t * .17 + p * .6)).toFixed(2)}%`; }
    if (c.dn.offsetParent) { const [g, w, h] = fitCv(c.dn); dots(g, String(c.i + 1).padStart(2, '0'), 0, 0, h / 7, ink, .85); }
    if (!c.art.offsetParent) return;
    const [g, w, h] = fitCv(c.art), P = 6.5, cols = Math.floor(w / P), rows = Math.floor(h / P), ox = (w - cols * P) / 2 + P / 2, oy = (h - rows * P) / 2 + P / 2;
    const dot = (cx, cy, a, col = ink, r = 1.5) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.beginPath(); g.arc(ox + cx * P, oy + cy * P, r, 0, Math.PI * 2); g.fill(); };
    for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) dot(cx, cy, .05);
    if (c.i === 0) {                 // maintenance: eight service bars, five done, the next one pulsing
      const bw = Math.max(2, Math.floor((cols - 7) / 8)), heights = [.55, .7, .5, .8, .65, .75, .6, .7];
      for (let k = 0; k < 8; k++) { const x0 = k * (bw + 1), hh = Math.max(2, Math.round(rows * heights[k])), done = k < 5, next = k === 5, pulse = .5 + .5 * Math.sin(t * 4);
        for (let bx = 0; bx < bw; bx++) for (let by = 0; by < hh; by++) dot(x0 + bx, rows - 1 - by, done ? .85 : next ? .25 + .6 * pulse : .14, done && by === hh - 1 ? acc : next ? acc : ink); }
    } else if (c.i === 1) {          // GPS: radar with a sweeping beam, a pinned car sending an alert ring
      const cx0 = (cols - 1) / 2, cy0 = (rows - 1) / 2, beam = t * 1.4 % (Math.PI * 2);
      for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) { const dx = cx - cx0, dy = cy - cy0, d = Math.hypot(dx, dy);
        let da = (beam - Math.atan2(dy, dx)) % (Math.PI * 2); if (da < 0) da += Math.PI * 2; const sw = d < rows * .55 && da < 1 ? 1 - da : 0;
        if ([2.5, 5].some(r => Math.abs(d - r) < .5)) dot(cx, cy, .35 + .6 * sw); else if (sw) dot(cx, cy, .3 * sw); }
      const ring = (t * .9) % 1, px0 = ox + (cx0 + 3) * P, py0 = oy + (cy0 - 1.5) * P;
      g.globalAlpha = 1 - ring; g.strokeStyle = acc; g.lineWidth = 1.2; g.beginPath(); g.arc(px0, py0, 3 + ring * 16, 0, Math.PI * 2); g.stroke();
      g.globalAlpha = 1; g.fillStyle = acc; g.beginPath(); g.arc(px0, py0, 2.6, 0, Math.PI * 2); g.fill();
    } else if (c.i === 2) {          // loyalty: +250 in dot type with a PTS subscript, gently pulsing
      const pch = Math.min(h / 9, w * .8 / (tw('+250', 1) + 1.2 + tw('PTS', .45))), sub = pch * .45, gw = tw('+250', pch) + pch * 1.2 + tw('PTS', sub);
      const x0 = (w - gw) / 2, y0 = (h - 7 * pch) / 2, pulse = .75 + .25 * Math.sin(t * 2.4);
      const nw = dots(g, '+250', x0, y0, pch, ink, pulse); dots(g, 'PTS', x0 + nw + pch * 1.2, y0 + 7 * pch - 7 * sub, sub, acc, 1);
    } else if (c.i === 3) {          // live chat: two bubbles, a typing indicator bouncing in the second
      const bub = (x0, y0, bw, bh, a, col) => { for (let bx = 0; bx < bw; bx++) for (let by = 0; by < bh; by++) { const edge = bx === 0 || by === 0 || bx === bw - 1 || by === bh - 1, corner = (bx === 0 || bx === bw - 1) && (by === 0 || by === bh - 1);
          if (edge && !corner) dot(x0 + bx, y0 + by, a, col); } };
      const bw = Math.min(cols - 4, 14), bh = Math.max(3, Math.floor(rows / 2) - 1);
      bub(1, 0, bw, bh, .8, ink); dot(2, bh, .8); for (let k = 0; k < bw - 6; k++) dot(3 + k, Math.floor(bh / 2), .4);
      const x2 = cols - bw - 1, y2 = rows - bh; bub(x2, y2, bw, bh, .9, acc); dot(x2 + bw - 2, y2 - 1, .9, acc);
      for (let k = 0; k < 3; k++) { const hop = Math.max(0, Math.sin(t * 6 - k * .7)); g.globalAlpha = .6 + .4 * hop; g.fillStyle = acc; g.beginPath();
        g.arc(ox + (x2 + bw / 2 - 1.5 + k * 1.5) * P, oy + (y2 + bh / 2 - .5) * P - hop * 3, 2, 0, Math.PI * 2); g.fill(); }
    } else if (c.i === 4) {          // marketing: broadcast arcs rippling out from a source
      const sx = 2, sy = (rows - 1) / 2;
      for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) { const dx = cx - sx, dy = cy - sy, d = Math.hypot(dx, dy), an = Math.abs(Math.atan2(dy, dx));
        if (an > .9 || dx < 0) continue; const wave = (d - t * 7) % 6, on = wave > -1 && wave < 0 || (wave + 6) % 6 > 5; if (on) dot(cx, cy, .3 + .7 * Math.max(0, 1 - d / cols), d < 6 ? acc : ink); }
      dot(sx, sy, 1, acc, 2.6);
    } else {                         // games: an old-school gamepad, its D-pad and buttons pressed in a little input sequence
      const pw = Math.min(cols - 2, 25), gh = Math.min(rows - 1, 10), x0 = Math.round((cols - pw) / 2), y0 = Math.round((rows - gh) / 2), my = y0 + Math.floor(gh / 2);
      for (let bx = 0; bx < pw; bx++) for (let by = 0; by < gh; by++) { const edge = bx === 0 || by === 0 || bx === pw - 1 || by === gh - 1, corner = (bx === 0 || bx === pw - 1) && (by === 0 || by === gh - 1);
        if (edge && !corner) dot(x0 + bx, y0 + by, .75); }
      const inputs = ['up', 'right', 'down', 'left', 'b', 'a', 'a', 'start'], step = inputs[Math.floor(t / .4) % inputs.length], pressed = (t / .4) % 1 < .6;
      const hit = k => step === k && pressed;
      const dc = x0 + 5; dot(dc, my, .9);                       // D-pad
      for (const [k, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) for (let s3 = 1; s3 <= 2; s3++) dot(dc + dx * s3, my + dy * s3, hit(k) ? 1 : .85, hit(k) ? acc : ink, hit(k) ? 2.1 : 1.6);
      const sx = x0 + Math.floor(pw / 2);                        // select / start
      for (const [k, ox2] of [['select', -2], ['start', 1]]) for (let s3 = 0; s3 < 2; s3++) dot(sx + ox2 + s3, my + 2, hit(k) ? 1 : .45, hit(k) ? acc : ink, hit(k) ? 1.9 : 1.4);
      for (const [k, bx2, by2] of [['b', pw - 8, 1], ['a', pw - 5, -1]]) {   // B and A, pressed in turn
        const on = hit(k), cx2 = ox + (x0 + bx2) * P, cy2 = oy + (my + by2) * P;
        g.globalAlpha = on ? 1 : .85; g.fillStyle = on ? acc : ink; g.beginPath(); g.arc(cx2, cy2, on ? 4.6 : 3.8, 0, Math.PI * 2); g.fill();
        if (on) { g.globalAlpha = .3; g.beginPath(); g.arc(cx2, cy2, 8, 0, Math.PI * 2); g.fill(); } }
    }
    g.globalAlpha = 1;
  });
}

const APP_END = 6.2;

let appA = 0, appLast = 0, appPal = null, appPalDark = null;
Object.defineProperty(ctx, "appA", { get: () => appA, set: v => { appA = v; }, configurable: true });

const appRnd = i => { const v = Math.sin(i * 78.233 + 12.9898) * 43758.5453; return v - Math.floor(v); };

// icon paths in icon units (side = 1, centred): squircle outline, inner bevel, retention-loop mark
const squircle = (hw, n = 5, N = 240) => [...Array(N)].map((_, j) => { const a = j / N * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a);
  return [hw * Math.sign(c) * Math.abs(c) ** (2 / n), hw * Math.sign(s2) * Math.abs(s2) ** (2 / n)]; });

Object.assign(DOTF, { D: ['11110','10001','10001','10001','10001','10001','11110'], B: ['11110','10001','10001','11110','10001','10001','11110'] });

const textDots = (lines, pitch, gap) => { const out = [], hTot = (lines.length * 7 + (lines.length - 1) * gap) * pitch;     // dot centres of the words, centred on the icon
  lines.forEach((word, li) => { const cols = [...word].reduce((t, ch) => t + DOTF[ch][0].length + 1, 0) - 1; let x = -cols * pitch / 2;
    for (const ch of word) { const rows = DOTF[ch]; rows.forEach((row, yy) => [...row].forEach((b2, xx) => { if (b2 === '1') out.push([x + xx * pitch + pitch / 2, -hTot / 2 + (li * (7 + gap) + yy) * pitch + pitch / 2]); }));
      x += (rows[0].length + 1) * pitch; } });
  return out; };

const ICON_PITCH = .0175;

const ICON_PATHS = [{ pts: squircle(.5), tier: 'major' }, { pts: squircle(.43, 5, 160), tier: 'fine' }, { pts: textDots(['DEALER', 'BRANDED'], ICON_PITCH, 3), tier: 'accent', dots: true }];

const agents = [];
 ICON_PATHS.forEach((P, pi) => P.pts.forEach((pt, j) => { const i = agents.length;
  agents.push({ pi, j, tx: pt[0], ty: pt[1], r0: .9 + rnd(i) * .9, a0: rnd(i + 5) * Math.PI * 2, spin: (1.1 + rnd(i + 9) * 1.4) * Math.PI * (rnd(i + 2) > .5 ? 1 : -1),
    d: .1 + rnd(i + 13) * 1.25 + (j / P.pts.length) * .25, hot: rnd(i + 17) < .22 }); }));

const agentE = (ag, A) => clamp((A - ag.d) / 1.05);

const phoneAspect = () => scv2.width / scv2.height;

function appPalette() {
  if (appPal && appPalDark === C.dark) return appPal; appPalDark = C.dark;
  return (appPal = { ink: '#' + C.ink.getHexString(), acc: '#' + C.accent.getHexString(), bg: css('--bg'), surf: css('--surface') });
}

function rrPath(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

function updateApp(nowMs) {
  const now = nowMs / 1000, dt = Math.min(.05, appLast ? Math.max(0, now - appLast) : 0); appLast = now;
  const y = window.scrollY || 0, top = appSec.offsetTop, go = y >= top - ctx.H * .12;
  const target = go ? APP_END : 0;
  appA = target > appA ? Math.min(target, appA + dt) : Math.max(target, appA - dt * 3.2);    // plays forward in real time, rewinds fast
  if (reduced) appA = target;
  const A0 = appA, A = appA - .5, pal = appPalette();   // A0 drives the headline; A runs the icon sequence, starting as the headline lands
  const dpr = Math.min(2, window.devicePixelRatio || 1), cw = Math.round(ctx.W * dpr), chh = Math.round(ctx.H * dpr);
  if (ac.width !== cw || ac.height !== chh) { ac.width = cw; ac.height = chh; }
  const g = ac.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, ctx.W, ctx.H);
  const S = Math.min(ctx.W, ctx.H) * (ctx.narrow ? .42 : .3), cx = ctx.W / 2, cy = ctx.H / 2 - (ctx.narrow ? ctx.H * .08 : 0);
  // fast zoom through the icon
  const zu = clamp((A - 2.95) / .62), k = Math.exp(Math.log(60) * zu * zu * zu), fillIn = sstep(2.45, 2.9, A), past = sstep(.84, .97, zu);   // the icon floods the view before it hands over
  if (A < 3.75) {
    g.save(); g.translate(cx, cy); g.scale(S * k, S * k); const px = 1 / (S * k);
    // the icon's fill: appears as the sketch completes, then floods the view during the fly-through
    if (fillIn > 0) { g.globalAlpha = fillIn * (1 - past); g.beginPath(); ICON_PATHS[0].pts.forEach(([x, y2], j) => j ? g.lineTo(x, y2) : g.moveTo(x, y2)); g.closePath();
      const gr = g.createRadialGradient(0, .08, 0, 0, .08, .75); gr.addColorStop(0, C.dark ? '#0b3a45' : '#ffffff'); gr.addColorStop(1, pal.surf); g.fillStyle = gr; g.fill(); }
    // agents: swirl in on trails, lock onto their points; lines join neighbours that have both arrived
    ICON_PATHS.forEach((P, pi) => {
      const col = P.tier === 'accent' ? pal.acc : pal.ink, lw = (P.tier === 'major' ? 1.6 : P.tier === 'accent' ? 2.2 : 1) * px, alpha = P.tier === 'fine' ? .45 : 1;
      g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.globalAlpha = alpha * (1 - past);
      if (P.tier === 'accent' && fillIn > 0) { g.shadowColor = pal.acc; g.shadowBlur = (8 + 10 * (.5 + .5 * Math.sin(now * 3))) * fillIn; }
      g.beginPath(); const n = P.pts.length, base = agents.findIndex(a2 => a2.pi === pi);
      if (P.dots) {                                           // the words: each agent lands as one dot of a letter
        const r = ICON_PITCH * .36; g.fillStyle = col;
        for (let j = 0; j < n; j++) { const a2 = agents[base + j]; if (agentE(a2, A) >= 1) { g.moveTo(a2.tx + r, a2.ty); g.arc(a2.tx, a2.ty, r, 0, Math.PI * 2); } }
        g.fill();
      } else {
        for (let j = 0; j < n; j++) { const a2 = agents[base + j], b2 = agents[base + (j + 1) % n]; if (agentE(a2, A) >= 1 && agentE(b2, A) >= 1) { g.moveTo(a2.tx, a2.ty); g.lineTo(b2.tx, b2.ty); } }
        g.stroke();
      }
      g.shadowBlur = 0;
    });
    if (A < 2.7 && k < 1.01) {
      const R = Math.hypot(ctx.W, ctx.H) / S * .55;
      agents.forEach(ag => { const e = agentE(ag, A); if (e <= 0 || e >= 1.12) return;
        // smooth approach: the offset eases out (cubic) and the spin unwinds as the agent settles onto its point
        const at = ee => { const u = 1 - clamp(ee), off = R * ag.r0 * u * u * u, an = ag.a0 + ag.spin * u * u; return [ag.tx + off * Math.cos(an), ag.ty + off * Math.sin(an)]; };
        // the trail shortens and fades over the last stretch, so nothing is left hanging off the icon when it lands
        const tail = (1 - sstep(.5, .94, e)) * Math.min(1, e * 6);
        if (tail > .01) { const win = .11 * (1 - .75 * e);
          g.globalAlpha = .5 * tail; g.strokeStyle = ag.hot ? pal.acc : pal.ink; g.lineWidth = 1 * px; g.beginPath();
          for (let s2 = 0; s2 <= 6; s2++) { const [x, y2] = at(e - win + s2 * win / 6); s2 ? g.lineTo(x, y2) : g.moveTo(x, y2); } g.stroke(); }
        const head = e >= 1 ? 1 - (e - 1) / .12 : Math.min(1, e * 6);
        const [hx, hy] = at(e); g.globalAlpha = head * (ag.hot ? 1 : .8); g.fillStyle = ag.hot ? pal.acc : pal.ink; g.beginPath(); g.arc(hx, hy, (ag.hot ? 2 : 1.4) * px, 0, Math.PI * 2); g.fill(); });
    }
    g.restore();
    // speed streaks rushing past during the fly-through
    if (zu > 0 && zu < 1) { const sp = Math.sin(zu * Math.PI); g.save(); g.strokeStyle = pal.ink; g.lineCap = 'round';
      for (let i = 0; i < 90; i++) { const an = appRnd(i) * Math.PI * 2, r1 = (.15 + appRnd(i + 3) * .9) * Math.hypot(ctx.W, ctx.H) * .5 * (.4 + zu * 1.4), len = 40 + 220 * zu * zu;
        g.globalAlpha = .28 * sp * (.4 + appRnd(i + 7) * .6); g.lineWidth = .8 + appRnd(i + 11); g.beginPath();
        g.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); g.lineTo(cx + Math.cos(an) * (r1 + len), cy + Math.sin(an) * (r1 + len)); g.stroke(); }
      g.restore(); }
  }
  // inside the app: its live screen fills the view, then pulls back into a line-drawn phone, which glides right
  const inApp = sstep(3.47, 3.62, A);
  if (inApp > 0 && ctx.narrow) appPanel(g, A, inApp, now, cx, cy);
  else if (inApp > 0) {
    const ph = ctx.narrow ? ctx.H * MV.appPh : ctx.H * .78, sw = ph * phoneAspect() * .955, sh = ph * .955, bz = (ph - sh) / 2, pw = sw + bz * 2;
    const pull = easeIO((A - 3.58) / .75), slide = easeIO((A - 4.3) / 1.25);
    const fx = ctx.narrow ? cx : lerp(cx, ctx.W * .69, slide), fy = ctx.narrow ? lerp(cy, ctx.H * MV.appFy, slide) : cy;
    const fill = Math.max(ctx.W / sw, ctx.H / sh) * 1.04, sc = lerp(fill, ctx.narrow ? lerp(1, .82, slide) : 1, pull);
    g.save(); g.globalAlpha = inApp; g.translate(fx, fy); g.scale(sc, sc);
    const corner = pw * .15;
    if (pull > .05) { const halo = g.createRadialGradient(0, 0, 0, 0, 0, ph * .75); halo.addColorStop(0, C.dark ? 'rgba(0,184,255,.14)' : 'rgba(0,184,255,.10)'); halo.addColorStop(1, 'rgba(0,184,255,0)');
      g.globalAlpha = inApp * pull; g.fillStyle = halo; g.fillRect(-ph, -ph, ph * 2, ph * 2); g.globalAlpha = inApp; }
    rrPath(g, -sw / 2, -sh / 2, sw, sh, corner - bz * .8); g.save(); g.clip(); phoneScreen(g, -sw / 2, -sh / 2, sw, sh, now); g.restore();
    // the phone draws itself around the screen as we pull back
    const draw = sstep(3.7, 4.35, A), lw = 1 / sc;
    if (draw > 0) { g.strokeStyle = pal.ink; g.lineJoin = 'round'; g.lineCap = 'round';
      const L = (pw + ph) * 2; g.setLineDash([L * draw, L]); g.lineWidth = 1.6 * lw; g.globalAlpha = inApp; rrPath(g, -pw / 2, -ph / 2, pw, ph, corner); g.stroke();
      g.lineWidth = 1 * lw; g.globalAlpha = .5 * inApp; rrPath(g, -pw / 2 + bz * .45, -ph / 2 + bz * .45, pw - bz * .9, ph - bz * .9, corner - bz * .4); g.stroke();
      g.setLineDash([]); g.globalAlpha = inApp * draw;
      g.lineWidth = 1.4 * lw; g.beginPath(); g.moveTo(-pw / 2 - 1.5 * lw, -ph * .27); g.lineTo(-pw / 2 - 1.5 * lw, -ph * .2); g.moveTo(-pw / 2 - 1.5 * lw, -ph * .16); g.lineTo(-pw / 2 - 1.5 * lw, -ph * .06);
      g.moveTo(pw / 2 + 1.5 * lw, -ph * .2); g.lineTo(pw / 2 + 1.5 * lw, -ph * .04); g.stroke();
      const iw = sw * .3, ih = sw * .085; rrPath(g, -iw / 2, -sh / 2 + ih * .55, iw, ih, ih / 2); g.fillStyle = C.dark ? '#05080a' : '#2f3a45'; g.fill(); }
    g.restore();
  }
  // the opening headline: scales down from beyond the page with a little blur, holds, then shrinks away as the icon is sketched
  { const inn = easeOut(clamp(A0 / .85)), out = clamp((A0 - 1.2) / .75), oe = out * out, el = $('appIntro');
    el.style.opacity = (inn * (1 - oe)).toFixed(3);
    el.style.transform = `translate(-50%, -50%) scale(${(lerp(2.8, 1, inn) * lerp(1, .55, oe)).toFixed(4)})`;
    el.style.filter = inn < .999 ? `blur(${((1 - inn) * 10).toFixed(1)}px)` : 'none'; }
  // the copy rises in on the left once the phone has made room
  // the headline and subtext rise in first, then the six cards, staggered, as the phone glides right
  [$('acHead'), $('acSub')].forEach((el, k) => { const o = sstep(4.3 + k * .1, 4.85 + k * .1, A), e2 = easeOut(o); el.style.opacity = o.toFixed(3); el.style.translate = `0 ${((1 - e2) * 18).toFixed(1)}px`; });
  // the six cards animate in, staggered, as the phone glides right
  acCards.forEach(c => { const o = sstep(4.55 + c.i * .1, 5.1 + c.i * .1, A), e = easeOut(o); c.li.style.opacity = o.toFixed(3); c.li.style.translate = `0 ${((1 - e) * 26).toFixed(1)}px`;
    c.li.style.pointerEvents = o > .5 ? 'auto' : 'none'; });
  if (A > 4.3) drawAppCards(now, A);
  updateSeq(now, appA >= APP_END - .05); appCopy.classList.toggle('m-up', appA >= APP_END - .05);                       // once landed, the phone cycles the six feature screens and lights up their cards
}

/* ───────── the six app screens behind the feature cards, rebuilt from the Figma mockups, each with an entrance ───────── */
Object.entries({
  chevLeft: ['M15 6l-6 6 6 6'], chevRight: ['M9 6l6 6-6 6'], minus: ['M5 12h14'], plus: ['M12 5v14', 'M5 12h14'], check: ['M20 6L9 17l-5-5'],
  gear: ['M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z', 'M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7'],
  battery: ['M3.5 8h15a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z', 'M21.5 11v2', 'M7 10.5v3M11 10.5v3'],
  gauge: ['M12 14l4.5-4.5', 'M3.5 18a9.5 9.5 0 1 1 17 0'], house: ['M3.5 10.5L12 3.5l8.5 7', 'M5.5 9v11h13V9', 'M10 20v-5.5h4V20'],
  mapPin: ['M12 21s-6.5-5.8-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z', 'M12 12.6a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z'],
  school: ['M5 3.5h10l4 4v13H5z', 'M8.5 12h7', 'M8.5 16h5'], camera: ['M4 7.5h3.2l1.8-2.5h6l1.8 2.5H20v12H4z', 'M12 16.8a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2z'],
  send: ['M21 3L10.5 13.5', 'M21 3l-6.6 18-3.9-7.5L3 9.6z'], clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7.5V12l3 2'],
  tag: ['M3.5 12.5V4.5h8l9 9-8 8z', 'M8 9a1.4 1.4 0 1 0 0-2.8A1.4 1.4 0 0 0 8 9z'],
}).forEach(([k, v]) => { P2D[k] = v.map(d => new Path2D(d)); });

const DARK = '#002f41', ACC_T = '#0083b8';

function screenKit(x, t, now) {
  const R = (X, Y, w, h, r) => rr(x, X, Y, w, h, r);
  const F = c => { x.fillStyle = c; x.fill(); };
  const St = (c, lw = 1, dash) => { x.strokeStyle = c; x.lineWidth = lw; if (dash) x.setLineDash(dash); x.stroke(); if (dash) x.setLineDash([]); };
  const txt = (s, X, top, px, lh, w, col, align = 'left') => { x.font = `${w} ${px}px "Lexend", sans-serif`; x.fillStyle = col; x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(s, X, top + lh / 2 + px * .36); };
  const tw = (s, px, w) => { x.font = `${w} ${px}px "Lexend", sans-serif`; return x.measureText(s).width; };
  const ic = (name, cx, cy, size, col, lw = 2) => { const ps = P2D[name]; if (!ps) return; x.save(); x.translate(cx - size / 2, cy - size / 2); x.scale(size / 24, size / 24);
    x.lineWidth = lw; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = col; ps.forEach(p => x.stroke(p)); x.restore(); };
  const e = (t0, d = .55, f = EZ.smooth) => f(clamp((t - t0) / d));
  const blk = (t0, fn, dy = 26, d = .6) => { const k = e(t0, d); if (k <= 0) return; x.save(); x.globalAlpha *= clamp(k * 1.4); x.translate(0, (1 - k) * dy); fn(k); x.restore(); };
  const pop = (t0, cx, cy, fn, d = .5, from = .6) => { const k = clamp((t - t0) / d); if (k <= 0) return; const s2 = lerp(from, 1, EZ.pop(k)); x.save(); x.globalAlpha *= clamp(k * 2.2);
    x.translate(cx, cy); x.scale(s2, s2); x.translate(-cx, -cy); fn(k); x.restore(); };
  const back = () => blk(0, () => { x.save(); x.shadowColor = 'rgba(0,0,0,0.16)'; x.shadowBlur = 8; x.shadowOffsetY = 5; R(18, 18, 48, 48, 24); F(LH.glass); x.restore();
    R(18, 18, 48, 48, 24); St(LH.glassEdge); ic('chevLeft', 42, 42, 22, LH.ink); });
  const wrap = (s, maxW, px, w) => { x.font = `${w} ${px}px "Lexend", sans-serif`; const out = []; let line = '';
    for (const word of s.split(' ')) { const tt = line ? line + ' ' + word : word; if (x.measureText(tt).width > maxW && line) { out.push(line); line = word; } else line = tt; } if (line) out.push(line); return out; };
  const fmt = n => Math.round(n).toLocaleString('en-US');
  return { R, F, St, txt, tw, ic, e, blk, pop, back, wrap, fmt };
}

const APPS = {
  // ── My Maintenance · Light (Figma: "Services left" fills after 0.4s over 0.7s, ease .22,1,.36,1) ──
  maint(x, t, now, K) { const { R, F, St, txt, tw, ic, e, blk, pop, back, fmt } = K;
    back();
    blk(.06, () => {
      R(22, 90, 358, 228, 30); F(DARK); St('rgba(0,174,240,0.28)');
      R(41, 109, 44, 44, 22); F('rgba(255,255,255,0.10)'); ic('car', 63, 131, 22, '#ffffff', 1.8);
      txt('2022 Toyota RAV4 XLE', 97, 111, 17, 22, 600, '#ffffff'); txt('Year 2022 · Make Toyota · Model RAV4 XLE', 97, 135, 12, 16, 400, 'rgba(230,247,254,0.8)');
      txt(fmt(21620 + 798 * EZ.land(clamp((t - .25) / 1.2))), 41, 167, 36, 42, 700, '#ffffff');
      txt('mi today', 41 + tw('22,418', 36, 700) + 8, 186, 15, 20, 500, 'rgba(230,247,254,0.85)');
      R(41, 231, 322, 6, 3); F('rgba(255,255,255,0.14)');
      const fw = 39 * EZ.smooth(clamp((t - .4) / .9)); if (fw > .5) { R(41, 231, Math.max(6, fw), 6, 3); F(LH.accent); }
      [[122, '25k', 1], [202, '30k', 0], [283, '35k', 0], [363, '40k', 0]].forEach(([cx, lb, hit], k) => pop(.5 + k * .08, cx, 234, () => {
        x.beginPath(); x.arc(cx, 234, 6, 0, Math.PI * 2); F(DARK); St(hit ? LH.accent : 'rgba(255,255,255,0.4)', 2);
        txt(lb, cx, 247, 11, 14, 500, hit ? LH.accent : 'rgba(230,247,254,0.7)', 'center'); }));
      x.beginPath(); x.arc(Math.max(49, 41 + fw), 234, 8, 0, Math.PI * 2); F('#ffffff'); St(LH.accent, 3);
      txt('Next milestone in 2,582 mi · about 6 weeks at your pace', 41, 283, 12, 16, 400, 'rgba(230,247,254,0.85)');
    });
    blk(.2, () => { const gl = .5 + .5 * Math.sin(now * 2.4); R(22, 338, 358, 71, 24); F('#ffffff'); St(`rgba(0,184,255,${(.55 + .45 * gl).toFixed(2)})`, 1.5);
      R(40, 354, 40, 40, 20); F(DARK); ic('wrench', 60, 374, 20, '#ffffff', 1.8);
      txt('Recommended for your mileage', 92, 356, 15, 19, 500, LH.ink); txt('4 services due by 25,000 mi', 92, 377, 12, 15, 400, ACC_T); ic('chevRight', 354, 374, 18, LH.ink); });
    blk(.3, () => txt('My services', 22, 429, 19, 26, 500, LH.ink));
    blk(.34, () => { R(22, 475, 358, 395, 28); F('#ffffff'); St(LH.border);
      [['wrench', 'Oil + oil filter change', '2 of 3 left', 3, 1], ['gear', 'Tire rotation', '1 of 3 left', 3, 2], ['car', 'Multi-point inspection', '1 of 4 left', 4, 3],
       ['battery', 'Battery evaluation', '4 of 4 left', 4, 0], ['gauge', 'Brake inspection', '2 of 4 left', 4, 2]].forEach(([icn, name, left, n, done], r) => {
        const y0 = 501 + r * 72; R(40, y0 + 2, 40, 40, 20); F(LH.soft); ic(icn, 60, y0 + 22, 20, LH.ink, 1.8);
        txt(name, 94, y0, 15, 20, 500, LH.ink); txt(left, 362, y0 + 1, 13, 18, 500, LH.ink2, 'right');
        const sw = (268 - 4 * (n - 1)) / n;
        for (let k = 0; k < n; k++) { const sx = 94 + k * (sw + 4); R(sx, y0 + 30, sw, 6, 3); F('rgba(0,47,65,0.12)');
          if (k < done) { const p = EZ.smooth(clamp((t - (.4 + r * .07 + k * .06)) / .7)); if (p > .01) { R(sx, y0 + 30, Math.max(6, sw * p), 6, 3); F(LH.accent); } } }
        if (r < 4) { R(40, y0 + 57, 322, 1, 0); F('rgba(0,47,65,0.1)'); } });
    });
  },
  // ── GPS · light (Figma: the geofence springs open after 0.3s over 0.7s, ease .34,1.36,.64,1) ──
  gps(x, t, now, K) { const { R, F, St, txt, tw, ic, e, blk, pop, back, fmt } = K;
    back();
    blk(.05, () => {
      x.save(); R(22, 90, 358, 260, 30); x.clip(); F('#e8eef1');
      x.fillStyle = 'rgba(0,47,65,0.10)'; x.fillRect(22, 150, 358, 10); x.fillRect(22, 270, 358, 8); x.fillRect(92, 90, 10, 260); x.fillRect(252, 90, 8, 260); x.fillRect(332, 90, 10, 260);
      const fr = 15 + 62 * EZ.pop(clamp((t - .3) / .7));
      x.beginPath(); x.arc(201, 220, fr, 0, Math.PI * 2); F('rgba(0,184,255,0.14)'); x.lineDashOffset = -now * 10; St(LH.accent, 2, [6, 6]); x.lineDashOffset = 0;
      const cp = EZ.smooth(clamp((t - .6) / 1.5)), carX = lerp(412, 238, cp), carY = lerp(155, 184, smt(.5, 1, cp));
      R(179, 198, 44, 44, 22); F(DARK); St('#f2f6f8', 3); ic('house', 201, 220, 20, '#ffffff', 1.8);
      x.save(); x.shadowColor = 'rgba(0,0,0,0.18)'; x.shadowBlur = 8; x.shadowOffsetY = 3; R(carX - 16, carY - 16, 32, 32, 16); F(LH.accent); x.restore();
      R(carX - 16, carY - 16, 32, 32, 16); St('#f2f6f8', 3); ic('car', carX, carY, 16, '#ffffff', 2);
      const inside = cp > .9, label = inside ? 'Inside geo-fence · Home' : 'Approaching Home', pw = 30 + tw(label, 13, 500) + 14;
      R(36, 104, pw, 32, 16); F(LH.glass); St(LH.glassEdge);
      const pu = .5 + .5 * Math.sin(now * 4); x.beginPath(); x.arc(51, 120, 4, 0, Math.PI * 2); F(inside ? LH.accent : 'rgba(0,47,65,0.4)');
      if (inside) { x.beginPath(); x.arc(51, 120, 4 + 5 * pu, 0, Math.PI * 2); x.globalAlpha *= .35 * (1 - pu); F(LH.accent); x.globalAlpha /= Math.max(.001, .35 * (1 - pu)); }
      txt(label, 61, 111, 13, 18, 500, LH.ink); x.restore();
    });
    blk(.15, () => { R(22, 370, 358, 168, 28); F('#ffffff'); St(LH.border); txt('Fence radius', 40, 386, 15, 20, 500, LH.ink);
      R(40, 418, 48, 48, 24); F(LH.accent); ic('minus', 64, 442, 22, '#ffffff'); R(314, 418, 48, 48, 24); F(LH.accent); ic('plus', 338, 442, 22, '#ffffff');
      const vs = fmt(Math.round(1200 * EZ.land(clamp((t - .35) / 1.1)) / 10) * 10), vw = tw('1,200', 40, 600);
      txt(vs, 193, 418, 40, 48, 600, LH.ink, 'center'); txt('ft', 193 + vw / 2 + 6, 440, 16, 22, 500, LH.ink2);
      const on = Math.round(18 * EZ.land(clamp((t - .4) / 1.1)));
      for (let k = 0; k < 36; k++) { const big = k % 5 === 0; R(44 + k * 8.9, big ? 495 : 499, 2, big ? 22 : 14, 1); F(k < on ? 'rgba(0,47,65,0.85)' : 'rgba(0,47,65,0.12)'); } });
    blk(.3, () => { txt('Your geo-fences', 22, 558, 19, 26, 500, LH.ink); txt('5 fences · 3 on', 380, 563, 12, 16, 400, LH.ink2, 'right'); });
    [[22, 'Home', 'Irvine · 600 ft', 'mapPin', ['Arrive', 'Leave']], [206, 'School', 'Lincoln High · 1,200 ft', 'school', ['Arrive']]].forEach(([c0, nm, sub, icn, chips], k) => blk(.4 + k * .08, () => {
      R(c0, 596, 174, 196, 22); F('#ffffff'); St(LH.accent, 1.5);
      x.save(); R(c0 + 10, 606, 158, 88, 14); x.clip(); F('rgba(0,47,65,0.05)'); x.fillStyle = 'rgba(0,47,65,0.22)';
      x.fillRect(c0 + 10, 636, 158, 5); x.fillRect(c0 + 70, 606, 5, 88); x.fillRect(c0 + 10, 672, 158, 3);
      const pr = 32 * EZ.pop(clamp((t - (.6 + k * .1)) / .6)); if (pr > .5) { x.beginPath(); x.arc(c0 + 89, 650, pr, 0, Math.PI * 2); F('rgba(0,184,255,0.2)'); St(LH.accent, 2, [5, 4]); } x.restore();
      R(c0 + 75, 636, 28, 28, 14); F(LH.accent); ic(icn, c0 + 89, 650, 14, '#ffffff');
      txt(nm, c0 + 14, 704, 15, 20, 500, LH.ink); x.beginPath(); x.arc(c0 + 137.5, 713.5, 3.5, 0, Math.PI * 2); F(LH.accent); txt('On', c0 + 145, 707, 11, 14, 500, ACC_T);
      txt(sub, c0 + 10, 734, 11, 15, 400, LH.ink2);
      chips.forEach((c, j) => { R(c0 + 14 + j * 53, 759, 49, 20, 8); F(LH.soft); txt(c, c0 + 38.5 + j * 53, 762, 11, 14, 500, LH.ink, 'center'); }); }));
  },
  // ── VIP Rewards · mockup (Figma: the corner sparkle loops; we add the tab slide, a points count-up and rows sliding in) ──
  vip(x, t, now, K) { const { R, F, St, txt, tw, ic, e, blk, pop, back, fmt } = K;
    back();
    blk(.04, () => { R(22, 90, 358, 48, 24); F(LH.glass); St(LH.glassEdge);
      const pp = EZ.smooth(clamp((t - .25) / .55)), px0 = lerp(26, 259, pp); R(px0, 94, 117, 40, 20); F(DARK);
      [['My rewards', 26], ['Shop', 143], ['History', 259]].forEach(([s, c0]) => txt(s, c0 + 58.5, 104, 15, 20, 500, Math.abs(px0 - c0) < 45 ? '#f2f6f8' : LH.ink, 'center')); });
    blk(.12, () => { R(22, 158, 358, 236, 30); F(DARK); St(LH.accent);
      txt('Points balance', 41, 177, 15, 20, 500, '#e6f7fe');
      txt(fmt(2480 * EZ.land(clamp((t - .3) / 1.3))), 41, 211, 48, 54, 700, '#ffffff'); txt('pts', 41 + tw('2,480', 48, 700) + 8, 237, 18, 24, 600, '#ffffff');
      ic('clock', 47, 287, 11, '#e6f7fe', 2.2); txt('500 pts expire Dec 31, 2026', 57, 279, 12, 16, 500, '#e6f7fe');
      [[41, 'Earned this year', '+3,120 pts'], [206, 'Redeemed', '−640 pts']].forEach(([c0, a2, b2], k) => blk(.5 + k * .08, () => { R(c0, 309, 155, 66, 18); F('rgba(255,255,255,0.10)');
        txt(a2, c0 + 14, 321, 12, 16, 500, '#e6f7fe'); txt(b2, c0 + 14, 339, 18, 24, 600, '#ffffff'); }, 14));
      [[223.5, 173.5, 11], [347, 213, 7], [255.5, 274, 3.5]].forEach(([cx, cy, r], k) => {            // twinkling sparkles
        const tw2 = .55 + .45 * Math.abs(Math.sin(now * 2.2 + k * 1.7)); x.save(); x.translate(cx, cy); x.rotate(now * .5 + k); x.scale(tw2, tw2); x.strokeStyle = LH.accent; x.lineWidth = 1.3; x.lineCap = 'round';
        for (let j = 0; j < 8; j++) { const an = j / 8 * Math.PI * 2, L = j % 2 ? r * .55 : r; x.beginPath(); x.moveTo(Math.cos(an) * r * .2, Math.sin(an) * r * .2); x.lineTo(Math.cos(an) * L, Math.sin(an) * L); x.stroke(); } x.restore(); });
    });
    [[414, 'October 2026', [['wrench', 'Service visit', 'Oil change and rotation · Oct 12', '+250', 1], ['gift', 'Spin the wheel bonus', 'Daily spin · Oct 3', '+50', 1]]],
     [632, 'September 2026', [['gift', 'Redeemed: 20% off service', 'Used at Spitzer Acura · Sep 28', '−640', 0], ['message', 'Referral bonus', 'A friend bought a car · Sep 15', '+500', 1]]],
     [850, 'June 2026', []]].forEach(([y0, title, rows], s2) => blk(.45 + s2 * .12, () => {
      R(22, y0, 358, rows.length ? 198 : 128, 28); F('#ffffff'); St(LH.border); txt(title, 41, y0 + 19, 15, 20, 500, LH.ink2);
      rows.forEach(([icn, a2, b2, amt, pos], j) => { const k = e(.6 + s2 * .12 + j * .09, .55), ry = y0 + 49 + j * 70; if (k <= 0) return;
        x.save(); x.globalAlpha *= k; x.translate((1 - k) * 34, 0);
        R(41, ry, 320, 60, 9); F(LH.soft); R(51, ry + 10, 40, 40, 20); F(pos ? DARK : LH.soft); ic(icn, 71, ry + 30, 20, pos ? '#ffffff' : LH.ink, 1.8);
        txt(a2, 103, ry + 11, 15, 20, 500, LH.ink); txt(b2, 103, ry + 33, 12, 17, 400, LH.ink2); txt(amt, 349, ry + 20, 15, 20, 600, pos ? ACC_T : LH.ink2, 'right'); x.restore(); }); }));
  },
  // ── Live chat · Conversation · Light: the messages arrive one by one, with a typing indicator before Abby's reply ──
  chat(x, t, now, K) { const { R, F, St, txt, tw, ic, e, blk, pop, back, wrap } = K;
    back();
    blk(.02, () => {                                          // header sits right of the dynamic island so the island never covers it
      txt('Abby, service team', 388, 16, 12.5, 18, 500, LH.ink, 'right');
      const sw2 = tw('Tire pressure', 11, 400); x.beginPath(); x.arc(388 - sw2 - 7, 42, 3, 0, Math.PI * 2); F(ACC_T); txt('Tire pressure', 388, 34, 11, 15, 400, ACC_T, 'right'); });
    blk(.2, () => { R(160, 84, 83, 24, 12); F(LH.soft); txt('Yesterday', 201.5, 88, 12, 16, 500, LH.ink2, 'center'); }, 10);
    const bubble = (t0, X, Y, w, h, mine, draw, time, timeY) => { const k = clamp((t - t0) / .45); if (k <= 0) return; const s2 = lerp(.82, 1, EZ.pop(k)), ox = mine ? X + w : X, oy = Y + h;
      x.save(); x.globalAlpha *= clamp(k * 2.5); x.translate(ox, oy); x.scale(s2, s2); x.translate(-ox, -oy); draw(); x.restore();
      if (time) { x.save(); x.globalAlpha *= clamp((t - t0 - .25) / .3); txt(time, mine ? 380 : 22, timeY, 11, 14, 400, LH.ink2, mine ? 'right' : 'left'); x.restore(); } };
    const say = (s, X, Y, col) => wrap(s, 262, 15, 400).forEach((ln, i) => txt(ln, X, Y + i * 21, 15, 21, 400, col));
    bubble(.45, 22, 122, 296, 110, false, () => { rr(x, 22, 122, 296, 110, [20, 20, 20, 4]); F('#ffffff'); St(LH.border);
      say('Most gas stations have an air pump with a built-in gauge. The right pressure is on a sticker inside the driver’s door.', 39, 135, LH.ink); }, '11:06 AM', 236);
    bubble(1.35, 86, 264, 294, 66, true, () => { rr(x, 86, 264, 294, 66, [20, 20, 4, 20]); F(LH.accent); say('That would be great! I’ve never done it before.', 102, 276, DARK); }, '11:11 AM', 334);
    bubble(2.05, 130, 362, 250, 180, true, () => { rr(x, 130, 362, 250, 180, 20); F('#e8eef1'); St(LH.accent, 3);
      x.save(); rr(x, 131.5, 363.5, 247, 177, 19); x.clip(); x.strokeStyle = 'rgba(0,47,65,0.55)'; x.lineWidth = 2; x.lineCap = 'round';   // a line sketch of the tyre photo
      x.beginPath(); x.arc(255, 470, 62, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(255, 470, 36, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(255, 470, 8, 0, Math.PI * 2); x.stroke();
      for (let j = 0; j < 18; j++) { const an = j / 18 * Math.PI * 2; x.beginPath(); x.moveTo(255 + Math.cos(an) * 52, 470 + Math.sin(an) * 52); x.lineTo(255 + Math.cos(an) * 62, 470 + Math.sin(an) * 62); x.stroke(); }
      x.beginPath(); x.moveTo(160, 532); x.quadraticCurveTo(255, 520, 350, 532); x.stroke(); x.restore(); }, '11:11 AM', 546);
    if (t > 2.65 && t < 3.5) { const k = clamp((t - 2.65) / .3) * (1 - clamp((t - 3.35) / .15)); x.save(); x.globalAlpha *= k;
      rr(x, 22, 574, 74, 40, [20, 20, 20, 4]); F('#ffffff'); St(LH.border);
      for (let j = 0; j < 3; j++) { const hop = Math.max(0, Math.sin(now * 7 - j * .8)); x.beginPath(); x.arc(44 + j * 15, 594 - hop * 4, 4, 0, Math.PI * 2); F(`rgba(0,47,65,${(.3 + .4 * hop).toFixed(2)})`); } x.restore(); }
    bubble(3.45, 22, 574, 296, 89, false, () => { rr(x, 22, 574, 296, 89, [20, 20, 20, 4]); F('#ffffff'); St(LH.border);
      say('Thanks for the photo. That tire looks low. Want us to check it? Here’s a slot tomorrow at 9:00.', 39, 587, LH.ink); }, '11:14 AM', 667);
    blk(.1, () => { R(22, 776, 358, 66, 30); F(LH.glassStrong); St(LH.glassEdge); R(31, 785, 228, 48, 21); F(LH.soft); txt('Type a message…', 47, 799, 15, 20, 400, LH.ink2);
      R(267, 785, 48, 48, 24); F(LH.soft); ic('camera', 291, 809, 20, LH.ink, 1.8); R(323, 785, 48, 48, 24); F(LH.accent); ic('send', 347, 809, 20, '#ffffff', 1.8); }, 18);
  },
  // ── Dealer marketing: our own "From your dealer" screen — the promo carousel, its offer, and more offers ──
  mkt(x, t, now, K) { const { R, F, St, txt, tw, ic, e, blk, pop, back, wrap } = K;
    const META = [['Service', '4 Tire Discount', 'Save on a full set of four tires, installed by our team.', 'Ends Sunday'],
                  ['Sales', 'Summer Savings', '0% APR and up to 20% below MSRP on select models.', 'This month'],
                  ['Trade-in', 'Trade-In Offer', 'A top-dollar quote for your current car in minutes.', 'Limited time']];
    const SL = 1.7, u = Math.max(0, t - .5), si = Math.floor(u / SL) % 3, sp = (u % SL) / SL, xf = EZ.smooth(clamp((sp - .82) / .18));
    back();
    blk(.04, () => { txt('From your dealer', 22, 84, 24, 30, 600, LH.ink); txt('3 new offers this week', 22, 116, 13, 18, 500, ACC_T); });
    pop(.1, 201, 260, () => {
      x.save(); x.shadowColor = 'rgba(0,47,65,0.18)'; x.shadowBlur = 18; x.shadowOffsetY = 8; R(22, 146, 358, 230, 28); F(DARK); x.restore();
      x.save(); R(22, 146, 358, 230, 28); x.clip();
      const show = (i, a2, dx) => { const img = PROMOS[i]; if (!img.complete || !img.naturalWidth) return; const s3 = Math.max(358 / img.naturalWidth, 230 / img.naturalHeight), w2 = img.naturalWidth * s3, h2 = img.naturalHeight * s3;
        x.save(); x.globalAlpha *= a2; x.drawImage(img, 22 + (358 - w2) / 2 + dx, 146 + (230 - h2) / 2, w2, h2); x.restore(); };
      show(si, 1, -xf * 60); if (xf > 0) show((si + 1) % 3, xf, (1 - xf) * 90);
      const g2 = x.createLinearGradient(0, 146, 0, 190); g2.addColorStop(0, 'rgba(0,20,28,0.55)'); g2.addColorStop(1, 'rgba(0,20,28,0)'); x.fillStyle = g2; x.fillRect(22, 146, 358, 44);
      for (let k = 0; k < 3; k++) { const bx = 38 + k * 110; R(bx, 160, 102, 3, 1.5); F('rgba(255,255,255,0.35)'); const f2 = k < si ? 1 : k === si ? clamp(sp / .82) : 0; if (f2 > 0) { R(bx, 160, 102 * f2, 3, 1.5); F('#ffffff'); } }
      x.restore(); R(22, 146, 358, 230, 28); St('rgba(255,255,255,0.12)');
    }, .6, .92);
    blk(.25, () => { R(22, 392, 358, 168, 24); F('#ffffff'); St(LH.border);
      const m = META[si];
      const draw = (mm, al) => { if (al <= .01) return; x.save(); x.globalAlpha *= al; const pw2 = tw(mm[0], 12, 600) + 22; R(40, 410, pw2, 24, 12); F(LH.blue100); txt(mm[0], 40 + pw2 / 2, 414, 12, 16, 600, ACC_T, 'center');
        txt(mm[3], 362, 414, 12, 16, 500, LH.ink2, 'right'); txt(mm[1], 40, 446, 20, 26, 600, LH.ink);
        wrap(mm[2], 322, 13, 400).forEach((ln, i) => txt(ln, 40, 476 + i * 18, 13, 18, 400, LH.ink2)); x.restore(); };
      draw(m, 1 - clamp(xf * 2)); draw(META[(si + 1) % 3], clamp(xf * 2 - 1));
      R(40, 512, 150, 34, 17); F(LH.accent); txt('Claim offer', 115, 519, 13, 20, 600, DARK, 'center');
      txt('Share', 230, 519, 13, 20, 500, ACC_T, 'center'); });
    blk(.42, () => txt('More from your dealership', 22, 584, 17, 24, 500, LH.ink));
    [['Service special', 'Free multi-point inspection', 0], ['Trade-in event', 'This weekend only', 2]].forEach(([a2, b2, im], j) => blk(.5 + j * .09, () => {
      const ry = 620 + j * 84; R(22, ry, 358, 72, 20); F('#ffffff'); St(LH.border);
      x.save(); R(34, ry + 12, 72, 48, 12); x.clip(); const img = PROMOS[im]; if (img.complete && img.naturalWidth) { const s3 = Math.max(72 / img.naturalWidth, 48 / img.naturalHeight); x.drawImage(img, 34 + (72 - img.naturalWidth * s3) / 2, ry + 12 + (48 - img.naturalHeight * s3) / 2, img.naturalWidth * s3, img.naturalHeight * s3); } x.restore();
      txt(a2, 120, ry + 15, 15, 20, 500, LH.ink); txt(b2, 120, ry + 37, 12, 17, 400, LH.ink2); ic('chevRight', 356, ry + 36, 18, LH.ink); }, 22));
  },
  // ── Game center · Light: streak days pop in, game cards spring in one after another ──
  games(x, t, now, K) { const { R, F, St, txt, tw, ic, e, blk, pop, back } = K;
    back();
    blk(.05, () => { R(22, 88, 358, 138, 24); F('#ffffff'); St(LH.border); txt('3-day play streak', 39, 105, 15, 20, 500, LH.ink); txt('30 of 75 pts today', 363, 107, 12, 16, 500, ACC_T, 'right');
      ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, k) => { const cx = 60 + k * 47; txt(d, cx, 169, 11, 14, 500, LH.ink2, 'center');
        if (k < 3) pop(.3 + k * .13, cx, 150, () => { x.beginPath(); x.arc(cx, 150, 15, 0, Math.PI * 2); F(LH.accent); ic('check', cx, 150, 14, '#ffffff', 2.6); }, .5, .2);
        else { x.beginPath(); x.arc(cx, 150, 15, 0, Math.PI * 2); F(LH.soft); } });
      txt('Play 7 days in a row for a 100 pt bonus', 39, 193, 12, 16, 400, LH.ink2); });
    blk(.2, () => { txt('Mini games', 22, 244, 19, 26, 500, LH.ink); txt('6 games', 380, 249, 12, 16, 400, LH.ink2, 'right'); });
    const art = (kind, X, Y) => { const g3 = x.createLinearGradient(X, Y, X + 156, Y + 104); g3.addColorStop(0, '#0b3d63'); g3.addColorStop(1, '#1a8fd0'); x.fillStyle = g3; x.fillRect(X, Y, 156, 104);
      x.strokeStyle = 'rgba(255,255,255,0.9)'; x.lineWidth = 2; x.lineCap = 'round'; x.lineJoin = 'round'; const cx = X + 78, cy = Y + 54, bob = Math.sin(now * 2 + X) * 2;
      if (kind === 0) { rr(x, cx - 38, cy - 24 + bob, 76, 48, 8); x.stroke(); for (let j = 0; j < 5; j++) { const an = -Math.PI / 2 + j * Math.PI * 2 / 5; x.beginPath(); x.moveTo(cx, cy + bob); x.lineTo(cx + Math.cos(an) * 14, cy + bob + Math.sin(an) * 14); x.stroke(); } }
      else if (kind === 1) { ic('car', cx - 14, cy + 6, 46, 'rgba(255,255,255,0.9)', 1.4); x.font = '700 34px "Lexend", sans-serif'; x.fillStyle = '#ffd34d'; x.textAlign = 'center'; x.fillText('?', cx + 30, cy - 2 + bob); }
      else if (kind === 2) { for (const [dx, rot] of [[-20, -.15], [20, .15]]) { x.save(); x.translate(cx + dx, cy); x.rotate(rot); rr(x, -18, -26, 36, 52, 6); x.stroke(); ic('car', 0, 0, 22, 'rgba(255,255,255,0.9)', 1.6); x.restore(); } }
      else if (kind === 3) { x.beginPath(); x.arc(cx - 6, cy - 4, 22, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(cx + 10, cy + 12); x.lineTo(cx + 30, cy + 32); x.lineWidth = 4; x.stroke(); x.lineWidth = 2; ic('car', cx - 6, cy - 4, 22, 'rgba(255,255,255,0.9)', 1.6); }
      else if (kind === 4) { rr(x, cx - 22, cy - 26, 44, 52, 8); x.stroke(); x.font = '700 30px "Lexend", sans-serif'; x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.fillText('P', cx, cy + 11); }
      else { for (let a2 = 0; a2 < 3; a2++) for (let b2 = 0; b2 < 3; b2++) { rr(x, cx - 33 + a2 * 23, cy - 33 + b2 * 23, 20, 20, 4); x.stroke(); } } };
    [[22, 288, 'Scratch card', 'Up to 25 pts', 'Play', 1], [206, 288, 'Car trivia', '5 questions · 10 pts each', 'Play', 0], [22, 558, 'Memory match', 'Match the cars · 15 pts', 'Played today', 0],
     [206, 558, 'Guess the model', 'Zoomed photo · 20 pts', 'Play', 0], [22, 828, 'Parking challenge', 'Tap to park · 10 pts', 'Play', 0], [206, 828, 'Road trip bingo', 'Weekly · 50 pts', '2 of 9 squares', 0]].forEach(([c0, y0, nm, sub, btn, isNew], k) =>
      pop(.32 + k * .09, c0 + 87, y0 + 126, () => {
        R(c0, y0, 174, 252, 24); F('#ffffff'); St(LH.border);
        x.save(); R(c0 + 9, y0 + 9, 156, 104, 16); x.clip(); art(k, c0 + 9, y0 + 9); x.restore();
        if (isNew) { R(c0 + 15, y0 + 15, 40, 20, 10); F(LH.accent); txt('New', c0 + 35, y0 + 17, 11, 16, 600, DARK, 'center'); }
        txt(nm, c0 + 15, y0 + 121, 15, 20, 500, LH.ink); txt(sub, c0 + 15, y0 + 143, 12, 16, 400, LH.ink2);
        const play = btn === 'Play'; R(c0 + 9, y0 + 201, 156, 38, 12); F(play ? LH.accent : LH.soft); txt(btn, c0 + 87, y0 + 211, 13, 18, 600, play ? DARK : LH.ink2, 'center');
        if (play) { const ph = ((now * .6 + k * .17) % 1.6); if (ph < 1) { x.save(); R(c0 + 9, y0 + 201, 156, 38, 12); x.clip(); const sx = c0 + 9 + ph * 200 - 30, g4 = x.createLinearGradient(sx, 0, sx + 40, 0);
          g4.addColorStop(0, 'rgba(255,255,255,0)'); g4.addColorStop(.5, 'rgba(255,255,255,0.45)'); g4.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g4; x.fillRect(c0 + 9, y0 + 201, 156, 38); x.restore(); } }
      }, .55, .86));
  },
};

const SCREENS = [APPS.maint, APPS.gps, APPS.vip, APPS.chat, APPS.mkt, APPS.games];

const SCR_DUR = 5.4, SCR_X = .5, scrBuf = [document.createElement('canvas'), document.createElement('canvas')];

const seq = { on: false, idx: -1, t0: 0, prev: -1, prevT0: 0 };

function renderScreen(cv, i, t, now) {
  if (cv.width !== scv2.width || cv.height !== scv2.height) { cv.width = scv2.width; cv.height = scv2.height; }
  const x = cv.getContext('2d'), S = cv.width / 402; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = LH.ground; x.fillRect(0, 0, cv.width, cv.height);
  x.setTransform(S, 0, 0, S, 0, 0); const tt = reduced ? 30 : t; SCREENS[i](x, tt, now, screenKit(x, tt, now)); x.globalAlpha = 1;
}

function seqGo(now, to) { seq.prev = seq.idx; seq.prevT0 = seq.t0; seq.idx = to; seq.t0 = now; }

function phoneScreen(g, X, Y, w, h, now) {                   // what the phone shows: the home screen, then the six feature screens in turn
  if (!seq.on || seq.idx < 0) { drawLightHome(.78, 0, 1, now); g.drawImage(scv2, X, Y, w, h); return; }
  const t = now - seq.t0, k = reduced ? 1 : clamp(t / SCR_X), ek = EZ.smooth(k);
  if (k < 1) { if (seq.prev < 0) { drawLightHome(.78, 0, 1, now); g.drawImage(scv2, X, Y, w, h); } else { renderScreen(scrBuf[1], seq.prev, now - seq.prevT0, now); g.drawImage(scrBuf[1], X, Y, w, h); } }
  renderScreen(scrBuf[0], seq.idx, t, now);
  g.save(); g.globalAlpha *= ek; g.drawImage(scrBuf[0], X + (1 - ek) * w * .1, Y, w, h); g.restore();
}

/* phones: no phone mock-up; the live screen settles into a soft card that frames only the part that matters for each feature */
let appCF = .3;
const APP_CF = [.32, .35, .41, .34, .41, .35], APP_CF_HOME = .3;
function appPanel(g, A, inApp, now, cx, cy) {
  const W = ctx.W, H = ctx.H;
  const pull = easeIO((A - 3.58) / .75), navH = parseFloat(getComputedStyle(ctx.root).getPropertyValue('--navH')) || 64;
  const ac2 = appCopy, px = 14, pw = W - 28, pTop = navH + 14, pBot = Math.max(pTop + 160, H - (parseFloat(getComputedStyle(ac2).bottom) || 76) - ac2.offsetHeight - 16), ph = pBot - pTop;
  const sw = pw, sh = sw * (scv2.height / scv2.width || 2.15);
  const tgt = seq.on && seq.idx >= 0 ? APP_CF[seq.idx] : APP_CF_HOME; appCF += (tgt - appCF) * (reduced ? 1 : .07);
  const s0 = Math.max(W / sw, H / sh) * 1.04, sc = lerp(s0, 1, pull), yc = (appCF - .5) * sh;
  const tx = lerp(cx, W / 2, pull), ty = lerp(cy, (pTop + pBot) / 2 - yc, pull);
  const rx = lerp(0, px, pull), ry = lerp(0, pTop, pull), rw = lerp(W, pw, pull), rh = lerp(H, ph, pull), rr2 = 24 * pull;
  g.save(); g.globalAlpha = inApp;
  if (pull > .05) { const halo = g.createRadialGradient(W / 2, (pTop + pBot) / 2, 0, W / 2, (pTop + pBot) / 2, ph * .8);
    halo.addColorStop(0, C.dark ? 'rgba(0,184,255,.16)' : 'rgba(0,184,255,.11)'); halo.addColorStop(1, 'rgba(0,184,255,0)');
    g.globalAlpha = inApp * pull; g.fillStyle = halo; g.fillRect(0, pTop - ph * .3, W, ph * 1.6); g.globalAlpha = inApp; }
  g.save(); rrPath(g, rx, ry, rw, rh, rr2); g.clip();
  g.save(); g.translate(tx, ty); g.scale(sc, sc); phoneScreen(g, -sw / 2, -sh / 2, sw, sh, now); g.restore();
  if (pull > .01) { const f = 34; g.globalCompositeOperation = 'destination-out'; g.globalAlpha = pull;   // the cut edges dissolve instead of slicing through the UI
    let gr = g.createLinearGradient(0, ry, 0, ry + f); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(rx, ry, rw, f);
    gr = g.createLinearGradient(0, ry + rh - f, 0, ry + rh); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = gr; g.fillRect(rx, ry + rh - f, rw, f);
    g.globalCompositeOperation = 'source-over'; }
  g.restore(); g.restore();
}

function updateSeq(now, landed) {
  if (!landed) { if (seq.on) { seq.on = false; seq.idx = -1; seq.prev = -1; } }
  else { if (!seq.on) { seq.on = true; seq.idx = -1; seq.t0 = now; }
    if (seq.idx < 0 ? now - seq.t0 > 1.2 : now - seq.t0 > SCR_DUR) seqGo(now, (seq.idx + 1) % SCREENS.length); }
  acCards.forEach(c => { const live = seq.on && seq.idx === c.i; c.li.classList.toggle('live', live); if (live) c.li.style.setProperty('--sp', clamp((now - seq.t0) / SCR_DUR).toFixed(4)); });
}

acCards.forEach(c => ctx.listen(c.li, 'click', () => { if (seq.on && !ctx.editing) seqGo(performance.now() / 1000, c.i); }));

ctx.appSec = appSec;
ctx.updateApp = updateApp;
}
