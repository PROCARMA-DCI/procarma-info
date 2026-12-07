// @ts-nocheck
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */

export function setupBenefits(ctx) {
const { $, C, DOTF, clamp, fitCv, reduced } = ctx;

/* ───────── benefits row: slides one card along every few seconds, looping; dot artwork per card ───────── */
{
  const sec = $('benefits'), view = $('bnView'), track = $('bnTrack');
  Object.assign(DOTF, { '4': ['00010','00110','01010','10010','11111','00010','00010'], '5': ['11111','10000','11110','00001','00001','10001','01110'],
    '6': ['00110','01000','10000','11110','10001','10001','01110'], '7': ['11111','00001','00010','00100','01000','01000','01000'],
    '8': ['01110','10001','10001','01110','10001','10001','01110'], '9': ['01110','10001','10001','01111','00001','00010','01100'], ',': ['00','00','00','00','01','01','10'],
    A: ['01110','10001','10001','11111','10001','10001','10001'], C: ['01110','10001','10000','10000','10000','10001','01110'], E: ['11111','10000','10000','11110','10000','10000','11111'],
    G: ['01110','10001','10000','10111','10001','10001','01111'], I: ['01110','00100','00100','00100','00100','00100','01110'], L: ['10000','10000','10000','10000','10000','10000','11111'],
    M: ['10001','11011','10101','10101','10001','10001','10001'], N: ['10001','11001','10101','10011','10001','10001','10001'], O: ['01110','10001','10001','10001','10001','10001','01110'],
    P: ['11110','10001','10001','11110','10000','10000','10000'], R: ['11110','10001','10001','11110','10100','10010','10001'], S: ['01111','10000','10000','01110','00001','00001','11110'],
    T: ['11111','00100','00100','00100','00100','00100','00100'], U: ['10001','10001','10001','10001','10001','10001','01110'] });
  const cards = [...track.children].map((li, i) => { li.classList.add('bn-c' + i);   // each card keeps its own glow position wherever it sits in the row
    return { li, kind: i, dn: li.querySelector('.dnum'), art: li.querySelector('.bn-art'), txt: String(i + 1).padStart(2, '0'), ai: li.querySelector('.aura i'), ab: li.querySelector('.aura b') }; });
  const dotText = (g, txt, x0, y0, pch, col, a) => { let x = x0; for (const ch of txt) { const rows = DOTF[ch]; if (!rows) { x += pch * 3; continue; }
      rows.forEach((row, yy) => [...row].forEach((b, xx) => { if (b !== '1') return; g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x + xx * pch + pch / 2, y0 + yy * pch + pch / 2, pch * .36, 0, Math.PI * 2); g.fill(); }));
      x += (rows[0].length + 1) * pch; } return x - x0; };
  const textW = (txt, pch) => [...txt].reduce((t, ch) => t + ((DOTF[ch] ? DOTF[ch][0].length : 2) + 1) * pch, 0) - pch;
  function draw(now) {
    const ink = '#' + C.ink.getHexString(), acc = '#' + C.accent.getHexString(), t = now / 1000;
    cards.forEach(c => {
      if (!reduced) {   // glow drift: slow waves at mismatched speeds, driven by the clock, so it never resets or visibly repeats
        const p = c.kind * 1.73;
        c.ai.style.translate = `${(7 * Math.sin(t * .23 + p) + 4 * Math.sin(t * .37 + p * 2.1)).toFixed(2)}% ${(5 * Math.sin(t * .19 + p * 1.3) + 3 * Math.sin(t * .31 + p)).toFixed(2)}%`;
        c.ai.style.scale = (1.04 + .06 * Math.sin(t * .27 + p) + .04 * Math.sin(t * .43 + p * .7)).toFixed(4);
        c.ab.style.translate = `${(-6 * Math.sin(t * .21 + p * 1.9) + 3 * Math.sin(t * .34 + p)).toFixed(2)}% ${(4 * Math.sin(t * .17 + p * .6)).toFixed(2)}%`;
      }
      { const [g, w, h] = fitCv(c.dn), pch = h / 7; dotText(g, c.txt, 0, 0, pch, ink, .85); }
      const [g, w, h] = fitCv(c.art), P = 7.5, cols = Math.floor(w / P), rows = Math.floor(h / P), ox = (w - cols * P) / 2 + P / 2, oy = (h - rows * P) / 2 + P / 2;
      const dot = (cx, cy, a, col = ink, r = 1.7) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.beginPath(); g.arc(ox + cx * P, oy + cy * P, r, 0, Math.PI * 2); g.fill(); };
      if (c.kind === 0) {                       // maintenance: three service bars, each labelled in dot type
        const labels = ['OIL', 'TIRE', 'MULTI'], gw = w / 3, lp = Math.min(3.2, gw * .8 / textW('MULTI', 1)), barTop = 7 * lp + 14, bw = 6;
        labels.forEach((lb, k) => {
          const gx = k * gw; dotText(g, lb, gx + (gw - textW(lb, lp)) / 2, 2, lp, ink, .92);
          const v = [.84, .6, .38][k] + .09 * Math.sin(t * .5 + k * 2.1) + .04 * Math.sin(t * 1.07 + k * .8);
          const n = Math.floor((h - barTop) / P), x0 = gx + (gw - (bw - 1) * P) / 2, fill = Math.max(1, Math.round(n * clamp(v)));
          for (let bx = 0; bx < bw; bx++) for (let by = 0; by < n; by++) { const lvl = n - 1 - by, on = lvl < fill, top = lvl === fill - 1;
            g.globalAlpha = on ? (top ? 1 : .82) : .1; g.fillStyle = on && top ? acc : ink; g.beginPath(); g.arc(x0 + bx * P, barTop + by * P + P / 2, top ? 2 : 1.7, 0, Math.PI * 2); g.fill(); }
        });
      } else if (c.kind === 1) {                // loyalty: points counting up in dot type, a PTS subscript beside it, progress to the next tier underneath
        const pts = 2480 + Math.floor(t / 1.4) % 40 * 10, txt = pts.toLocaleString('en-US');
        const pch = Math.min(P * 1.15, h / 11, w * .9 / (textW(txt, 1) + 1.4 + textW('PTS', .48)));
        for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) dot(cx, cy, .05);
        const sp2 = pch * .48, groupW = textW(txt, pch) + pch * 1.4 + textW('PTS', sp2);   // number + PTS, centred as one group
        const x0 = (w - groupW) / 2, y0 = h * .12, tw = dotText(g, txt, x0, y0, pch, ink, .95);
        dotText(g, 'PTS', x0 + tw + pch * 1.4, y0 + 7 * pch - 7 * sp2, sp2, acc, 1);     // subscript: sits on the number's baseline
        const fill = Math.round(cols * (.35 + .5 * ((pts - 2480) / 400)));
        for (let cx = 0; cx < cols; cx++) dot(cx, rows - 1, cx < fill ? 1 : .2, cx < fill ? acc : ink, 2);
      } else if (c.kind === 2) {                // GPS: radar rings, a sweeping beam and a pinned car
        const cx0 = (cols - 1) / 2, cy0 = (rows - 1) / 2, beam = t * 1.3 % (Math.PI * 2), pin = [cx0 + 4.5, cy0 - 2.5];
        for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) {
          const dx = cx - cx0, dy = cy - cy0, d = Math.hypot(dx, dy), ring = [3, 6, 9].some(r => Math.abs(d - r) < .5) || d < .6;
          let da = (beam - Math.atan2(dy, dx)) % (Math.PI * 2); if (da < 0) da += Math.PI * 2;
          const sweep = d < 10 && da < 1.1 ? (1 - da / 1.1) : 0;
          dot(cx, cy, ring ? .35 + .65 * sweep : d < 10 ? .05 + .35 * sweep : .04);
        }
        const pp = .5 + .5 * Math.sin(t * 3.2); dot(pin[0], pin[1], 1, acc, 2.4 + 1.2 * pp); dot(pin[0], pin[1], .25 * (1 - pp), acc, 6 + 6 * pp);
      } else if (c.kind === 3) {                // branded: LOGO / COLORS / MESSAGING in dot type, the highlight passing smoothly from word to word
        const words = ['LOGO', 'COLORS', 'MESSAGING'], gapU = 2.6, lp = Math.min(5.6, w * .92 / textW('MESSAGING', 1), h / (21 + 2 * gapU));
        const y0 = (h - (21 + 2 * gapU) * lp) / 2, x0 = w * .03, ph = (t / 1.8) % 3;
        words.forEach((wd, k) => { let d = Math.abs(ph - k); d = Math.min(d, 3 - d); const on = Math.max(0, 1 - d), a2 = .4 + .6 * on * on * (3 - 2 * on);
          dotText(g, wd, x0, y0 + k * (7 + gapU) * lp, lp, a2 > .78 ? acc : ink, a2); });
      } else {                                  // autopilot: an endless loop with a comet running it, three milestones
        const N = 160, path = [...Array(N)].map((_, j) => { const a2 = j / N * Math.PI * 2, d = 1 + Math.sin(a2) ** 2;
          return [(cols - 1) / 2 + (cols * .42) * Math.cos(a2) / d, (rows - 1) / 2 + (rows * .9) * Math.sin(a2) * Math.cos(a2) / d]; });
        const seen = new Set(); path.forEach(([x, y]) => { const k = Math.round(x) + ',' + Math.round(y); if (seen.has(k)) return; seen.add(k); dot(Math.round(x), Math.round(y), .3); });
        const head = t * 34 % N;
        for (let k = 0; k < 26; k++) { const j = Math.floor((head - k + N) % N), [x, y] = path[j]; dot(Math.round(x), Math.round(y), 1 - k / 26, k < 2 ? acc : ink, k < 2 ? 2.2 : 1.8); }
        for (const m of [.12, .45, .78]) { const [x, y] = path[Math.floor(m * N)]; dot(Math.round(x), Math.round(y), 1, acc, 2.2); }
      }
      g.globalAlpha = 1;
    });
  }
  // visibility: draw and advance only while the row is on screen
  let onScreen = false, raf = 0;
  const loop = now => { draw(now); raf = onScreen ? ctx.raf(loop) : 0; };
  ctx.track(new IntersectionObserver(es => es.forEach(e => { onScreen = e.isIntersecting; if (onScreen) { sec.classList.add('in'); if (!raf) raf = ctx.raf(loop); } }), { threshold: .15 })).observe(sec);
  // the row: slide one card's width, then move that card to the end, so it loops forever
  let busy = false, hover = false;
  const step = () => { const a2 = track.children[0], b2 = track.children[1]; return b2.getBoundingClientRect().left - a2.getBoundingClientRect().left; };
  const slide = (dir, manual) => {                 // dir 1 = next, -1 = back; the auto timer skips while paused, clicks always go
    if (busy || (!manual && (hover || ctx.editing || reduced || !onScreen))) return;
    if (reduced) { if (dir > 0) track.appendChild(track.firstElementChild); else track.insertBefore(track.lastElementChild, track.firstElementChild); return; }
    busy = true; const d = step(), ease = 'transform .8s cubic-bezier(.22,1,.36,1)';
    if (dir > 0) { track.style.transition = ease; track.style.transform = `translateX(${-d}px)`; }
    else { track.style.transition = 'none'; track.insertBefore(track.lastElementChild, track.firstElementChild); track.style.transform = `translateX(${-d}px)`;
      void track.offsetWidth; track.style.transition = ease; track.style.transform = 'translateX(0)'; }
    let safety = 0;
    const done = e => { if (e && (e.target !== track || e.propertyName !== 'transform')) return; track.removeEventListener('transitionend', done); clearTimeout(safety);
      track.style.transition = 'none'; if (dir > 0) { track.appendChild(track.firstElementChild); track.style.transform = 'translateX(0)'; } void track.offsetWidth; busy = false; };
    safety = ctx.timeout(done, 1100); ctx.listen(track, 'transitionend', done);
  };
  let timer = ctx.interval(() => slide(1), 3800);
  const manual = dir => { slide(dir, true); clearInterval(timer); timer = ctx.interval(() => slide(1), 3800); };
  ctx.listen($('bnPrev'), 'click', () => manual(-1)); ctx.listen($('bnNext'), 'click', () => manual(1));
  ctx.listen(sec, 'keydown', e => { const k = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (k && sec.contains(document.activeElement)) { e.preventDefault(); e.stopPropagation(); manual(k); } });   // arrows inside the row move the cards, not the hero stages
  ctx.listen(view, 'mouseenter', () => { hover = true; }); ctx.listen(view, 'mouseleave', () => { hover = false; });
  ctx.listen(view, 'focusin', () => { hover = true; }); ctx.listen(view, 'focusout', () => { hover = false; });
}

}
