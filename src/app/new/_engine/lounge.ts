// @ts-nocheck
/**
 * Lounge (#lounge): an isometric line drawing of the dealership waiting room, framed close on the kiosk. The room traces itself in,
 * the kiosk builds piece by piece and lights up, and a customer taps through its screen; six feature cards (#lgCards) loop on the right.
 * Builds the scene into #lgScene and draws the dot-matrix art onto each card's .dnum / .ac-art canvases.
 * Verbatim port of the original <script>; only DOM scoping and cleanup were added.
 */
import { K } from './loungeStyles';

export function initLounge(root: HTMLElement): () => void {
  const sec = root.querySelector('#lounge'), svg = root.querySelector('#lgScene'); if (!sec || !svg) return () => {};
  let dead = false, raf1 = 0, raf2 = 0, litT = null;
  svg.replaceChildren();   // start from an empty scene (a remount must not stack a second room)
  const NS = 'http://www.w3.org/2000/svg', C = .866, S = .5, U = 44;
  const P = (x, y, z = 0) => [+((x - y) * C * U).toFixed(1), +(((x + y) * S - z) * U).toFixed(1)];
  const el = (tag, at, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, k === 'class' ? K(at[k]) : at[k]); parent.append(e); return e; };
  const poly = (pts, cls, d, parent) => el('path', { d: 'M' + pts.map(p => P(...p).join(' ')).join('L') + 'Z', class: cls, pathLength: 1, style: `--d:${d.toFixed(2)}s` }, parent);
  const line = (a, b, cls, d, parent) => el('path', { d: 'M' + P(...a).join(' ') + 'L' + P(...b).join(' '), class: cls, pathLength: 1, style: `--d:${d.toFixed(2)}s` }, parent);
  const box = (x, y, z, dx, dy, dz, d, parent, k = '') => {             // a box shows its top and its two near faces (+x, +y)
    poly([[x + dx, y, z], [x + dx, y + dy, z], [x + dx, y + dy, z + dz], [x + dx, y, z + dz]], 'k-f k-sx ' + k, d, parent);
    poly([[x, y + dy, z], [x + dx, y + dy, z], [x + dx, y + dy, z + dz], [x, y + dy, z + dz]], 'k-f k-sy ' + k, d + .05, parent);
    poly([[x, y, z + dz], [x + dx, y, z + dz], [x + dx, y + dy, z + dz], [x, y + dy, z + dz]], 'k-f k-top ' + k, d + .1, parent); };
  const g = (cls, parent = svg) => el('g', { class: cls }, parent);
  const leaves = (p, base, list, d) => list.forEach(([dx, dy, h], i) => { const [x, y, z] = base;
    el('path', { d: `M${P(x, y, z).join(' ')}Q${P(x + dx * .3, y + dy * .3, z + h * .7).join(' ')} ${P(x + dx, y + dy, z + h).join(' ')}`, class: 'k-l k-leaf', pathLength: 1, style: `--d:${(d + .15 + i * .04).toFixed(2)}s` }, p); });
  const W = 8, D = 8.4, H = 3;
  // ── room shell
  const shell = g('k-shell');
  poly([[0, 0, 0], [0, D, 0], [0, D, H], [0, 0, H]], 'k-f k-wall', 0, shell);
  poly([[0, 0, 0], [W, 0, 0], [W, 0, H], [0, 0, H]], 'k-f k-wall2', .1, shell);
  poly([[-.18, -.18, H], [W, -.18, H], [W, 0, H], [0, 0, H], [0, D, H], [-.18, D, H]], 'k-f k-top', .2, shell);
  poly([[0, 0, 0], [W, 0, 0], [W, D, 0], [0, D, 0]], 'k-f k-floor', .15, shell);
  for (let i = 0; i < W; i++) for (let j = 0; j < Math.ceil(D); j++) if ((i + j) % 2) poly([[i, j, 0], [i + 1, j, 0], [i + 1, Math.min(D, j + 1), 0], [i, Math.min(D, j + 1), 0]], 'k-tile', .3 + (i + j) * .02, shell);
  poly([[W, 0, -.25], [W, D, -.25], [W, D, 0], [W, 0, 0]], 'k-f k-sx', .2, shell); poly([[0, D, -.25], [W, D, -.25], [W, D, 0], [0, D, 0]], 'k-f k-sy', .25, shell);
  // ── walls: window, door, TV
  const wallg = g('k-wallg');
  poly([[.01, 1.2, 1.0], [.01, 3.3, 1.0], [.01, 3.3, 2.4], [.01, 1.2, 2.4]], 'k-f k-glass', .45, wallg);
  [1.9, 2.6].forEach(y => line([.02, y, 1.0], [.02, y, 2.4], 'k-l', .55, wallg)); line([.02, 1.2, 1.7], [.02, 3.3, 1.7], 'k-l', .6, wallg);
  poly([[1.3, .01, 0], [2.3, .01, 0], [2.3, .01, 2.1], [1.3, .01, 2.1]], 'k-f k-door', .5, wallg); line([2.15, .02, .95], [2.15, .02, 1.15], 'k-l', .65, wallg);
  poly([[2.9, .02, 1.45], [4.7, .02, 1.45], [4.7, .02, 2.45], [2.9, .02, 2.45]], 'k-f k-tv', .55, wallg);
  const tvBars = g('k-tvui', wallg); [[3.15, 2.2, .95], [3.15, 2.0, .65], [3.15, 1.75, 1.2]].forEach(([x, z, w], i) => line([x, .03, z], [x + w, .03, z], 'k-l k-ui', .85 + i * .05, tvBars));
  // ── furniture and props (sorted back to front below)
  const items = [];
  const add = (key, fn) => items.push({ key, fn });
  add(6.9, d => { const p = g('k-obj'); box(.05, 5.85, 0, .8, 1.75, 1.0, d, p); box(.05, 5.85, 1.0, .82, 1.77, .05, d + .15, p);   // coffee bar along the left wall
    box(.2, 6.05, 1.05, .45, .45, .55, d + .25, p); box(.62, 6.18, 1.25, .08, .2, .1, d + .35, p, 'k-acc');                // machine with a lit panel
    [[.3, 6.75], [.45, 6.75], [.3, 6.92]].forEach(([x, y], i) => box(x, y, 1.05, .1, .1, .14 - i * .02, d + .4, p));        // cups
  });
  // ── plants, drawn as line-art foliage rather than strokes: a fiddle-leaf fig, a snake plant, a trailing pothos and a little olive tree
  const plantAt = (key, base, draw) => add(key, d => { const p = g('k-obj k-plant'), at = P(...base); p.setAttribute('transform', `translate(${at[0]} ${at[1]})`); p.style.setProperty('--d', d.toFixed(2) + 's'); draw(p); });
  const pth = (p, d, cls) => el('path', { d, class: cls }, p);
  const f1 = v => v.toFixed(1);
  const pot = (p, rx, h, cls = 'k-pot') => { const ry = rx * .5;                                  // a round pot in the room's isometric view
    pth(p, `M${-rx} ${-h}L${-rx} 0A${rx} ${ry} 0 0 0 ${rx} 0L${rx} ${-h}Z`, cls); el('ellipse', { cx: 0, cy: -h, rx, ry, class: cls + ' k-rim' }, p);
    el('ellipse', { cx: 0, cy: -h + .6, rx: rx * .8, ry: ry * .8, class: 'k-soil' }, p); };
  const leaf = (p, x, y, len, ang, wid, kind = 'pt', cls = 'k-lf') => {         // a leaf from (x, y) toward ang (0 = straight up), with its midrib
    const dx = Math.sin(ang), dy = -Math.cos(ang), nx = -dy, ny = dx, tx = x + dx * len, ty = y + dy * len;
    let d;
    if (kind === 'broad') d = `M${f1(x)} ${f1(y)}C${f1(x + dx * len * .1 + nx * wid)} ${f1(y + dy * len * .1 + ny * wid)} ${f1(tx - dx * len * .12 + nx * wid * 1.25)} ${f1(ty - dy * len * .12 + ny * wid * 1.25)} ${f1(tx)} ${f1(ty)}C${f1(tx - dx * len * .12 - nx * wid * 1.25)} ${f1(ty - dy * len * .12 - ny * wid * 1.25)} ${f1(x + dx * len * .1 - nx * wid)} ${f1(y + dy * len * .1 - ny * wid)} ${f1(x)} ${f1(y)}Z`;
    else if (kind === 'heart') d = `M${f1(x)} ${f1(y)}C${f1(x + nx * wid * 1.4 - dx * len * .2)} ${f1(y + ny * wid * 1.4 - dy * len * .2)} ${f1(tx + nx * wid * .9 - dx * len * .5)} ${f1(ty + ny * wid * .9 - dy * len * .5)} ${f1(tx)} ${f1(ty)}C${f1(tx - nx * wid * .9 - dx * len * .5)} ${f1(ty - ny * wid * .9 - dy * len * .5)} ${f1(x - nx * wid * 1.4 - dx * len * .2)} ${f1(y - ny * wid * 1.4 - dy * len * .2)} ${f1(x)} ${f1(y)}Z`;
    else d = `M${f1(x)} ${f1(y)}Q${f1(x + dx * len * .45 + nx * wid)} ${f1(y + dy * len * .45 + ny * wid)} ${f1(tx)} ${f1(ty)}Q${f1(x + dx * len * .45 - nx * wid)} ${f1(y + dy * len * .45 - ny * wid)} ${f1(x)} ${f1(y)}Z`;
    pth(p, d, cls); pth(p, `M${f1(x)} ${f1(y)}L${f1(x + dx * len * .86)} ${f1(y + dy * len * .86)}`, 'k-rib'); };
  // a turned vessel seen in the room's isometric view: profile = [[height, radius], …] from the foot up; shaded across, with a blue band
  const vessel = (p, prof, cls, band) => { const H = prof[prof.length - 1][0], rt = prof[prof.length - 1][1], r0 = prof[0][1], h0 = prof[0][0];
    const up = prof.map(([h, r]) => `${f1(-r)} ${f1(-h)}`).join('L'), dn = [...prof].reverse().map(([h, r]) => `${f1(r)} ${f1(-h)}`).join('L');
    const d = `M${up}A${rt} ${rt * .5} 0 0 1 ${dn}A${r0} ${r0 * .5} 0 0 1 ${f1(-r0)} ${f1(-h0)}Z`;
    if (!svg.querySelector('#kVsh')) { const gr = el('linearGradient', { id: 'kVsh', x1: 0, y1: 0, x2: 1, y2: 0 }, el('defs', {}, svg));
      [[0, .0], [.5, 0], [1, .26]].forEach(([o, a]) => el('stop', { offset: o, style: `stop-color:var(--ink);stop-opacity:${a}` }, gr)); }
    pth(p, d, 'k-vase ' + cls); pth(p, d, 'k-vshade');
    if (band) { const [bh, br] = band; pth(p, `M${f1(-br)} ${f1(-bh)}A${br} ${br * .5} 0 0 0 ${f1(br)} ${f1(-bh)}`, 'k-vband'); }
    el('ellipse', { cx: 0, cy: -H, rx: rt, ry: rt * .5, class: 'k-vase k-vrim ' + cls }, p); el('ellipse', { cx: 0, cy: -H + .7, rx: rt * .8, ry: rt * .4, class: 'k-soil' }, p); };
  // fiddle-leaf fig beside the kiosk, in a tall vase that swells at the shoulder and flares at the lip
  plantAt(3.95, [.43, 3.71, 0], p => { pth(p, 'M0 -21C-2.5 -38 2.5 -54 .6 -78', 'k-stem');
    [[.34, -1, 14, 6.2], [.42, 1, 15, 6.6], [.52, -1, 16, 7], [.6, 1, 15, 6.6], [.7, -1, 15, 6.8], [.78, 1, 14, 6.2], [.88, -1, 13, 5.8], [.95, 1, 12, 5.4], [1, 0, 12, 5.4]].forEach(([u, sd, len, wid], i) => {
      const y = -21 - 57 * u, x = Math.sin(u * 5) * 1.6; leaf(p, x, y, len, sd * (.75 + .25 * Math.sin(i * 2.1)) + (sd ? 0 : .08), wid, 'broad'); });
    vessel(p, [[0, 5.2], [2.5, 6.6], [7, 9.4], [12, 10.8], [16.5, 10.2], [19.5, 8.4], [21, 8.9]], 'k-vstone', [16.5, 10.2]); });
  // olive tree in the back corner, in a low bowl raised on a slim foot
  plantAt(.95, [.5, .5, 0], p => { pth(p, 'M0 -15C2.5 -33 -3.5 -46 .5 -62M.2 -44C-6 -50 -10 -54 -12 -62M.4 -52C6 -56 9 -60 11 -68M.5 -62C-1.5 -68 -.5 -73 1 -78', 'k-stem');
    [[-12, -62], [11, -68], [1, -78], [-7, -55], [6, -58], [-3, -70]].forEach(([cx, cy], j) => { for (let k = 0; k < 7; k++) { const a = -1.4 + k * .47 + j * .3; leaf(p, cx, cy, 6.5, a, 1.7, 'pt', 'k-lf k-lfo'); } });
    vessel(p, [[0, 6.2], [1, 6.2], [2.2, 4.4], [4.2, 4.4]], 'k-vslate');                                            // foot
    vessel(p, [[4.2, 5.6], [6.5, 9.6], [9.5, 12.6], [12.5, 14], [14.5, 14.2]], 'k-vslate', [12.5, 14]); });
  // trailing pothos on the coffee bar: heart-shaped leaves along vines spilling over the edge
  plantAt(7.05, [.42, 7.28, 1.05], p => { pot(p, 6, 8);
    const vines = ['M3.5 -7C12 -6 19 1 21 20', 'M.5 -8C8 -12 15 -4 13.5 13', 'M-3 -7C-9 -3 -10 7 -7 17'];
    vines.forEach(v => pth(p, v, 'k-stem k-vine'));
    [[7, -6.6, .9], [13, -3, 1.4], [17.5, 3, 1.9], [20, 11, 2.6], [20.6, 18, 3], [5, -10.2, .4], [10.5, -9.4, 1.2], [14.6, -3, 1.9], [14.3, 5.5, 2.7], [13.6, 11.5, 3.1], [-6.6, -5, -1.3], [-9.2, 1.5, -2.6], [-8.4, 9.5, -2.9], [-7.2, 15.5, -3.1], [0, -10, .2], [-2, -9.6, -.6]].forEach(([x, y, a]) => leaf(p, x, y, 6.2, a, 3.2, 'heart')); });
  const couch = (x, y, dx, dy, back, d) => { const p = g('k-obj'); const [bx, by, bdx, bdy] = back;
    box(bx, by, .4, bdx, bdy, .55, d, p); box(x, y, 0, dx, dy, .42, d + .1, p);
    if (dx > dy) { box(x - .02, y, .42, .2, dy, .24, d + .2, p); box(x + dx - .18, y, .42, .2, dy, .24, d + .25, p); }
    else { box(x, y - .02, .42, dx, .2, .24, d + .2, p); box(x, y + dy - .18, .42, dx, .2, .24, d + .25, p); }
    const n = Math.round(Math.max(dx, dy) / 1.05); for (let i = 1; i < n; i++) dx > dy ? line([x + dx * i / n, y, .42], [x + dx * i / n, y + dy, .42], 'k-l k-thin', d + .3, p) : line([x, y + dy * i / n, .42], [x + dx, y + dy * i / n, .42], 'k-l k-thin', d + .3, p); return p; };
  add(5.6, d => couch(2.0, 2.0, 2.6, .8, [2.0, 2.0, 2.6, .22], d));
  add(6.3, d => { const p = g('k-obj'); box(2.5, 3.8, 0, 1.4, .7, .28, d, p); box(2.3, 3.62, .28, 1.8, 1.06, .1, d + .1, p);   // coffee table, magazine, cup
    box(2.6, 3.85, .38, .5, .35, .03, d + .3, p); box(3.6, 4.2, .38, .12, .12, .14, d + .35, p); });
  add(9.7, d => couch(2.0, 6.3, 2.6, .8, [2.0, 6.88, 2.6, .22], d));
    add(5.2, d => { const p = g('k-obj'); [[5.3, 0], [6.25, .1]].forEach(([x, dd]) => { box(x, .05, 0, .85, .75, 2.5, d + dd, p);    // drinks coolers
      for (let r = 0; r < 5; r++) line([x + .08, .81, .4 + r * .42], [x + .78, .81, .4 + r * .42], 'k-l k-thin', d + .3 + r * .03, p);
      for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const [cx, cy] = P(x + .18 + c * .17, .82, .52 + r * .42); el('circle', { cx, cy, r: 2.2, class: 'k-dot', style: `--d:${(d + .5 + (r + c) * .02).toFixed(2)}s` }, p); } }); });
  // ── people, redrawn from the line-art references: each body part is one smooth outlined shape (a centre line with a width at each point)
  const f2 = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1);
  const tube = (pts, ws, mode = 'closed') => {
    const S = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      for (let k = 0; k < 8; k++) { const t = k / 8, t2 = t * t, t3 = t2 * t, cr = j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
        S.push([cr(0), cr(1), ws[i] + (ws[i + 1] - ws[i]) * t]); } }
    S.push([pts[n - 1][0], pts[n - 1][1], ws[n - 1]]);
    const L = [], R = [];
    S.forEach((q, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const h = q[2] / 2;
      L.push([q[0] - dy * h, q[1] + dx * h]); R.push([q[0] + dy * h, q[1] - dx * h]); });
    const e = S[S.length - 1][2] / 2, s0 = S[0][2] / 2;
    const cap = `A${e.toFixed(2)} ${e.toFixed(2)} 0 0 0 `, Rr = [...R].reverse();
    if (mode === 'line') return 'M' + L.map(f2).join('L') + cap + f2(R[R.length - 1]) + 'L' + Rr.map(f2).join('L');   // outline without the start
    if (mode === 'flat') return 'M' + L.map(f2).join('L') + cap + f2(R[R.length - 1]) + 'L' + Rr.map(f2).join('L') + 'Z';
    return 'M' + L.map(f2).join('L') + cap + f2(R[R.length - 1]) + 'L' + Rr.map(f2).join('L') + `A${s0.toFixed(2)} ${s0.toFixed(2)} 0 0 0 ` + f2(L[0]) + 'Z'; };
  const shape = (p, d, cls = '') => el('path', { d, class: 'k-shape ' + cls }, p);
  const det = (p, d) => el('path', { d, class: 'k-det' }, p);
  const part = (p, pts, ws, cls = '') => shape(p, tube(pts, ws), cls);
  const grow = (p, pts, ws, cls = '') => { el('path', { d: tube(pts, ws, 'flat'), class: 'k-shape k-nos ' + cls }, p); el('path', { d: tube(pts, ws, 'line'), class: 'k-oline' }, p); };   // grows out of the body: no seam where it joins
  // the customer on the back couch: hunched forward over his phone, elbows near his knees
  const seat = P(3.3, 2.45, .42), sit = g('k-person k-sit'); sit.setAttribute('transform', `translate(${seat[0]} ${seat[1]})`);
  part(sit, [[-19.6, 7], [-20.4, 15.8], [-20.8, 23.4]], [4.6, 3.8, 3.2]);                                            // far shin
  shape(sit, 'M-23.4 22.4C-25.8 25.2 -26.6 28.2 -22.8 28.4L-17.2 26.2C-16.4 24.4 -17 22.8 -18.2 22Z', 'k-shoe'); det(sit, 'M-24.6 26.6L-18.2 24.2');
  part(sit, [[-11.4, 11.2], [-12, 19.8], [-12.4, 27.4]], [4.8, 4, 3.4]);                                           // near shin
  shape(sit, 'M-15.2 26.4C-17.8 29.2 -18.4 32.2 -14.4 32.4L-8.6 30C-7.8 28.2 -8.4 26.6 -9.6 25.8Z', 'k-shoe'); det(sit, 'M-16.6 30.6L-9.8 28');
  shape(sit, 'M-5.4 -1C-8.4 -7 -11.8 -14 -13 -21C-13.2 -24.4 -10.8 -25.6 -7.6 -23.8C-4.6 -22 -1.6 -19.4 .8 -17.4C2.8 -15.4 3.8 -11.6 4.4 -6.8C4.8 -3.4 4.4 -.4 3.4 2C.4 2.4 -3 1.2 -5.4 -1Z');      // T-shirt, leaning in
  shape(sit, 'M-5.4 -1C-8.4 -7 -11.8 -14 -13 -21C-12 -21 -10.2 -18 -8.4 -14C-6.8 -10 -5.2 -5 -4.4 -.6Z', 'k-sh');
  part(sit, [[-3.2, -2.6], [-11.8, 2], [-19.2, 6.4]], [8.4, 7.6, 6.4]); det(sit, 'M-17 3.4C-18.4 5.6 -18.8 8 -18 9.8');            // shorts over the thighs
  part(sit, [[3.6, 1.4], [-4.4, 6.2], [-11, 10.4]], [8.6, 7.8, 6.6]); det(sit, 'M-8.8 7.2C-10 9.4 -10.4 11.8 -9.6 13.6'); det(sit, 'M-4.4 -.6C-3 1 -1.4 2 .8 2.4');
  part(sit, [[-6.6, -22.4], [-7.8, -25.4]], [3.6, 3.4]);                                                               // neck
  shape(sit, 'M-8.6 -35C-12.8 -35 -14.2 -31.4 -13.6 -28.6C-13 -25.8 -11 -24.2 -8.6 -24.2C-5.8 -24.2 -4 -26.4 -3.8 -29.4C-3.6 -32.6 -5.2 -35 -8.6 -35Z');   // face, tipped down
  shape(sit, 'M-13.8 -29.8C-14.6 -34.6 -10.6 -37.6 -6.8 -36.8C-3.6 -36.2 -2.8 -33.2 -3.6 -30.4C-4.6 -32.4 -6.8 -33.6 -9.2 -33C-11.2 -32.6 -12.8 -31.4 -13.8 -29.8Z', 'k-hairc');
  det(sit, 'M-3.8 -30.2c1.2 .2 1.3 2.2 .1 2.6'); det(sit, 'M-10.6 -24.4C-9.8 -22.6 -7.4 -21.8 -5.6 -22.8');               // ear, collar
  grow(sit, [[-12.2, -21], [-16.8, -11.4], [-15.6, -4.8]], [3.4, 3, 2.6]); grow(sit, [[-10.8, -24.2], [-13, -18.4]], [5.4, 4.6]);   // far arm and sleeve
  el('ellipse', { cx: -14.6, cy: -6.6, rx: 6.5, ry: 5, class: 'k-phglow' }, sit);
  shape(sit, 'M-17.8 -6.4L-12.6 -9.4L-10.8 -4.6L-16 -1.6Z', 'k-phone'); det(sit, 'M-17 -5.8L-12.4 -8.4');               // phone, its back to us
  grow(sit, [[-1, -18], [-2.4, -8.6], [-11.4, -4]], [3.6, 3.2, 2.6]); grow(sit, [[-.6, -18.8], [-1.6, -12.8]], [5.8, 4.8]);    // near arm and sleeve
  el('ellipse', { cx: -15.6, cy: -4.4, rx: 2.1, ry: 1.7, class: 'k-shape' }, sit); el('ellipse', { cx: -11.6, cy: -3.8, rx: 2.2, ry: 1.7, class: 'k-shape' }, sit);   // hands on the phone
  // ── the kiosk: one solid slab in shades of the brand blue, floor to top; the screen fills the top four-fifths of its face
  const kd = 1.5, kiosk = g('k-kiosk');
  const kp = i => { const p = g('k-kp', kiosk); p.style.setProperty('--i', i); return p; };
  box(.3, 4.02, 0, .14, 1.36, 2.78, kd, kp(0), 'k-kb');
  const scr = kp(1), SX = .45, Y0 = 4.1, Y1 = 5.3, Z0 = .62, Z1 = 2.7;
  const TL = P(SX, Y1, Z1), TR = P(SX, Y0, Z1), BL = P(SX, Y1, Z0), SWp = 90, SHp = 160;   // larger y sits to the left on this face
  const scrPts = [[SX, Y0, Z0], [SX, Y1, Z0], [SX, Y1, Z1], [SX, Y0, Z1]];
  el('path', { d: 'M' + scrPts.map(p => P(...p).join(' ')).join('L') + 'Z', class: 'k-glow' }, scr);
  poly(scrPts, 'k-f k-screen', kd + .5, scr);
  const M = [(TR[0] - TL[0]) / SWp, (TR[1] - TL[1]) / SWp, (BL[0] - TL[0]) / SHp, (BL[1] - TL[1]) / SHp, TL[0], TL[1]];
  const toSvg = (u, v) => [TL[0] + M[0] * u + M[2] * v, TL[1] + M[1] * u + M[3] * v];
  const ui = el('g', { class: 'k-kui', id: 'lgScreen', transform: `matrix(${M.map(v => v.toFixed(4)).join(' ')})` }, scr);
  const defs = el('defs', {}, svg);
  const lg = (id, stops, x2 = 1, y2 = 0) => { const gr = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs); stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, gr)); };
  lg('kHead', [[0, '#00b8ff'], [1, '#0b4a6e']]);
  // big, bold kiosk UI: a header, a greeting, three large buttons; each tap opens a modal with a big icon
  el('rect', { x: 0, y: 0, width: 90, height: 160, class: 'k-s-bg' }, ui);
  el('rect', { x: 0, y: 0, width: 90, height: 19, fill: 'url(#kHead)' }, ui);
  el('rect', { x: 8, y: 7.6, width: 24, height: 4, rx: 2, class: 'k-s-ink' }, ui); el('circle', { cx: 80, cy: 9.6, r: 4.2, class: 'k-s-ink2' }, ui);
  el('rect', { x: 8, y: 26, width: 52, height: 6.4, rx: 2, class: 'k-s-dark' }, ui); el('rect', { x: 8, y: 36, width: 36, height: 3.6, rx: 1.8, class: 'k-s-grey' }, ui);
  const GLYPH = {
    star: 'M0 -6.4L1.9 -2 6.6 -1.7 3 1.4 4.1 6 0 3.5 -4.1 6 -3 1.4 -6.6 -1.7 -1.9 -2Z',
    gear: (() => { let d = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = a + Math.PI / 8, r1 = 4.4, r2 = 6.4;
      d += `${i ? 'L' : 'M'}${(Math.cos(a - .16) * r2).toFixed(2)} ${(Math.sin(a - .16) * r2).toFixed(2)}L${(Math.cos(a + .16) * r2).toFixed(2)} ${(Math.sin(a + .16) * r2).toFixed(2)}L${(Math.cos(b) * r1).toFixed(2)} ${(Math.sin(b) * r1).toFixed(2)}`; }
      return d + 'ZM2.2 0A2.2 2.2 0 1 0 -2.2 0A2.2 2.2 0 1 0 2.2 0Z'; })(),
    pct: 'M-4.6 4.6L4.6 -4.6M-3 -4.2A1.6 1.6 0 1 0 -3 -1A1.6 1.6 0 1 0 -3 -4.2ZM3 1A1.6 1.6 0 1 0 3 4.2A1.6 1.6 0 1 0 3 1Z' };
  const btns = ['star', 'gear', 'pct'].map((k, i) => { const y = 46 + i * 36;
    const r = el('rect', { x: 6, y, width: 78, height: 30, rx: 5, class: 'k-s-btn' }, ui);
    el('circle', { cx: 21, cy: y + 15, r: 9.5, class: 'k-s-ic' }, ui); el('path', { d: GLYPH[k], class: 'k-s-icw' + (k === 'pct' ? ' k-s-icl' : ''), transform: `translate(21 ${y + 15})` }, ui);
    el('rect', { x: 36, y: y + 9, width: 36, height: 5, rx: 2, class: 'k-s-dark' }, ui); el('rect', { x: 36, y: y + 17.5, width: 24, height: 3.4, rx: 1.7, class: 'k-s-grey' }, ui);
    return { r, u: 45, v: y + 15 }; });
  const tap = el('circle', { cx: 0, cy: 0, r: 4, class: 'k-tap' }, ui);
  const ov = el('rect', { x: 0, y: 0, width: 90, height: 160, class: 'k-s-ov' }, ui);
  const MOD = [['star', '+250', 'points earned'], ['gear', 'In service', 'we\u2019ll text you'], ['pct', '20% OFF', 'your next visit']].map(([k, big, small]) => {
    const m = el('g', { class: 'k-s-mod' }, ui);
    el('rect', { x: 9, y: 40, width: 72, height: 84, rx: 7, class: 'k-s-card' }, m);
    el('circle', { cx: 45, cy: 68, r: 17, class: 'k-s-halo' }, m);
    let icon;
    if (k === 'pct') { el('path', { d: 'M27 58h36v6a4 4 0 0 0 0 8v6h-36v-6a4 4 0 0 0 0-8Z', class: 'k-s-ic' }, m); icon = el('path', { d: GLYPH.pct, class: 'k-s-icw k-s-icl', transform: 'translate(45 68) scale(1.25)' }, m); }
    else icon = el('path', { d: GLYPH[k], class: 'k-s-ic', transform: 'translate(45 68) scale(2)' }, m);
    const t1 = el('text', { x: 45, y: 100, class: 'k-s-big' }, m); t1.textContent = big;
    const t2 = el('text', { x: 45, y: 109, class: 'k-s-small' }, m); t2.textContent = small;
    el('rect', { x: 27, y: 113.5, width: 36, height: 6, rx: 3, class: 'k-s-ic' }, m);
    return { m, icon, k }; });
  el('path', { d: 'M' + [[.62, 3.8, 0], [2.3, 3.8, 0], [2.3, 5.6, 0], [.62, 5.6, 0]].map(p => P(...p).join(' ')).join('L') + 'Z', class: 'k-pool' }, shell);
  // the customer at the kiosk, three-quarter from behind: ponytail, fitted top, A-line skirt, flats; she reaches to tap the screen
  const feet = P(.9, 4.78, 0), cust = g('k-person k-cust'); cust.setAttribute('transform', `translate(${feet[0]} ${feet[1]})`);
  part(cust, [[4.6, -24], [5.2, -14], [4.8, -4.6]], [4.2, 3.6, 2.6]);                                                // far calf
  shape(cust, 'M2.6 -4.8C2.2 -1.8 4.2 0 8.8 -.8C9.6 -1.8 8.6 -3.8 7.2 -4.8Z', 'k-shoe');
  part(cust, [[-2.8, -23.4], [-3.6, -13], [-3.4, -3.2]], [4.2, 3.6, 2.6]);                                           // near calf
  shape(cust, 'M-5.6 -3.8C-6.2 -.8 -4.2 1 .2 .4C1 -.6 .2 -2.6 -1 -3.8Z', 'k-shoe');
  part(cust, [[8, -60.8], [10, -55.4]], [5, 4.6]); part(cust, [[9.6, -56], [11.2, -49], [10.8, -42.6]], [3.2, 2.8, 2.4]);   // resting arm, behind the body
  el('ellipse', { cx: 10.8, cy: -41.2, rx: 1.8, ry: 2.2, class: 'k-shape' }, cust);
  const armG = g('', cust), armO = shape(armG, 'M0 0'), sleeve = shape(armG, 'M0 0'), hand = el('ellipse', { rx: 1.8, ry: 2.1, class: 'k-shape' }, armG), armF = { setAttribute() {} };
  shape(cust, 'M-5.8 -36.8C-7.4 -31 -8.8 -26.6 -9.8 -22.6C-4 -20.2 4.6 -20.6 10 -23.4C9.2 -27.6 8.6 -32.4 7.4 -38.8C2.6 -39.6 -2 -38.8 -5.8 -36.8Z');      // A-line skirt
  shape(cust, 'M4.6 -38.8C5.6 -33 6.6 -27.4 7.4 -22.2C8.6 -22.4 9.4 -22.8 10 -23.4C9.2 -27.6 8.6 -32.4 7.4 -38.8Z', 'k-sh');
  det(cust, 'M-.2 -37.8C-.8 -31 -1.4 -26 -2 -21.2'); det(cust, 'M3.8 -38.6C4.4 -32 5 -27 5.6 -21.6');
  shape(cust, 'M-5.6 -37.2C-6.2 -41.6 -5.4 -45.6 -6.2 -50C-6.8 -53.6 -6.6 -56.6 -4.8 -58.4C-2.6 -60.4 .4 -61.4 3 -62.2C5.6 -62.9 8 -62.6 9.2 -60.8C10.2 -57 9.2 -53.2 8.6 -49.6C8.2 -46 9 -42 7.8 -39C3 -38.6 -1.4 -38.4 -5.6 -37.2Z');   // fitted top: sloped shoulders, a waist
  shape(cust, 'M6.2 -62.4C7.8 -62.8 8.6 -62 9.2 -60.8C10.2 -57 9.2 -53.2 8.6 -49.6C8.2 -46 9 -42 7.8 -39C7 -38.9 6.2 -38.8 5.6 -38.8C6.6 -46 6.8 -54 6.2 -62.4Z', 'k-sh');
  det(cust, 'M1.8 -61.8C1.6 -53 1.2 -45 1 -38.6'); det(cust, 'M-6 -37.4C-1.6 -38.4 3 -38.8 7.8 -39.2');
  part(cust, [[2.2, -62.2], [2.4, -65.8]], [3.6, 3.4]);                                                                // neck
  shape(cust, 'M2.4 -75.4C-2 -75.4 -3.2 -71.6 -2.6 -69C-2 -66.6 .2 -65.2 2.6 -65.4C5.2 -65.6 6.8 -67.6 6.8 -70.4C6.8 -73.4 5.6 -75.4 2.4 -75.4Z');      // head
  shape(cust, 'M-2.8 -70.6C-3.2 -75 .6 -77.6 4.4 -76.8C7.6 -76 8.4 -72.6 7.2 -69.2C6.2 -66.8 4 -65.8 2.2 -66.2C3.2 -68.6 2.2 -70.8 .2 -71.2C-1 -71.4 -2 -71.2 -2.8 -70.6Z', 'k-hairc');   // hair
  part(cust, [[4.2, -74.2], [6.6, -70.6], [7.2, -65], [6.2, -60]], [3.2, 3.8, 3, 1.2], 'k-hairc');                      // ponytail
  det(cust, 'M3.2 -74.8C4.6 -74.2 5.4 -73 5.4 -71.6'); det(cust, 'M-1.6 -72.4C.4 -75.2 3.2 -76 6 -74.8'); det(cust, 'M-.8 -69.8c-1.1 .2 -1.2 2 0 2.4');   // tie, strands, ear
  items.push({ key: 5.0, fn: () => svg.append(kiosk) }, { key: 5.9, fn: () => svg.append(cust) }, { key: 5.75, fn: () => svg.append(sit) });
  items.sort((a, b) => a.key - b.key).forEach((it, i) => it.fn(.4 + i * .07));
  svg.setAttribute('viewBox', '-350 -118 600 420');
  // she taps a button every few seconds; each tap opens its modal: a star for points, a spinning gear for service, a coupon
  const ACT = 3.4, backE = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; }, rest = [-9.5, -43];
  const tick = t => { if (dead) return; if (sec.classList.contains('lit')) { const s = t / 1000, k = Math.floor(s / ACT) % 3, ph = (s % ACT) / ACT;
      const reach = ph < .16 ? ph / .16 : ph < .28 ? 1 : Math.max(0, 1 - (ph - .28) / .18), e = reach * reach * (3 - 2 * reach);
      btns.forEach((b, i) => b.r.classList.toggle('on', i === k && ph > .12 && ph < .5));
      const B = btns[k], tp = toSvg(B.u, B.v), hx = rest[0] + (tp[0] - feet[0] - rest[0]) * e, hy = rest[1] + (tp[1] - feet[1] - rest[1]) * e, sx = -4.2, sy = -57.6;
      const mx = (sx + hx) / 2 - 1, my = (sy + hy) / 2 + 8 * e + 1.5;
      armO.setAttribute('d', tube([[sx, sy], [mx, my], [hx, hy]], [3.4, 3, 2.4])); sleeve.setAttribute('d', tube([[sx, sy], [sx + (mx - sx) * .42, sy + (my - sy) * .42]], [5.2, 4.6]));
      hand.setAttribute('cx', hx.toFixed(1)); hand.setAttribute('cy', hy.toFixed(1));
      tap.setAttribute('cx', B.u); tap.setAttribute('cy', B.v); tap.style.opacity = ph > .12 && ph < .34 ? (1 - Math.abs(ph - .2) / .14).toFixed(2) : 0; tap.setAttribute('r', (2 + 22 * Math.max(0, ph - .14)).toFixed(1));
      let show = 0;
      MOD.forEach((q, i) => { let sc = 0; if (i === k && ph > .24) sc = ph < .36 ? backE((ph - .24) / .12) : ph < .86 ? 1 : Math.max(0, 1 - (ph - .86) / .09);
        q.m.style.display = sc > .01 ? '' : 'none'; q.m.style.opacity = Math.min(1, sc * 1.6).toFixed(2); q.m.setAttribute('transform', `translate(45 82) scale(${Math.max(.01, sc).toFixed(3)}) translate(-45 -82)`); show = Math.max(show, Math.min(1, sc));
        if (q.k === 'gear') q.icon.setAttribute('transform', `translate(45 68) scale(2) rotate(${(s * 140 % 360).toFixed(1)})`); });
      ov.style.opacity = (show * .45).toFixed(2); }
    raf1 = requestAnimationFrame(tick); };
  raf1 = requestAnimationFrame(tick);

  // ── the six cards: numbers, pixel art, and a looping highlight
  const cards = [...root.querySelectorAll('#lgCards .ac-card')];
  const css = () => { const s = getComputedStyle(root); return [s.getPropertyValue('--ink').trim(), s.getPropertyValue('--accent').trim()]; };
  const fit = cv => { const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; };
  const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111' };
  const ART = [
    (A, nx, ny, t) => { const cx = Math.floor(nx / 2), tilt = Math.round(Math.sin(t * 3.2) * 2.2);                              // giveaways: a retro arcade joystick, rocking, buttons blinking
      for (let i = -7; i <= 7; i++) for (let j = 8; j <= 10; j++) { const edge = j === 8 || j === 10 || Math.abs(i) === 7; if (edge && !(Math.abs(i) === 7 && j !== 9)) A(cx + i, j, .8); }   // base
      for (let k = 0; k <= 4; k++) { const f = k / 4; A(cx + Math.round(tilt * f), 7 - k, .9); }                                                        // stick
      [[0, 0], [1, 0], [0, -1], [1, -1], [-1, 0], [-1, -1], [0, -2], [0, 1]].forEach(([u, v]) => A(cx + tilt + u, 2 + v, 1, 1));                       // ball top
      const blink = Math.floor(t * 2.5) % 2; A(cx + 4, 9, blink ? 1 : .35, true); A(cx + 6 - 1, 9, blink ? .35 : 1, true); A(cx - 4, 9, .6); },
    (A, nx, ny, t) => { const cx = Math.floor(nx / 2), st = ['..#..', '.###.', '#####', '.#.#.', '#...#'];                     // loyalty: three stars flashing one after another
      [-9, 0, 9].forEach((dx, k) => { const ph = (t * 1.4 - k * .33) % 1, on = ph < .45, a = on ? 1 : .28, pop = on && ph < .2 ? 1 : 0;
        st.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') A(cx + dx - 2 + i, 3 + j - pop, a, on); }));
        if (on && ph < .3) [[-4, 1], [4, 1], [0, -2], [0, 8]].forEach(([u, v]) => A(cx + dx + u, 3 + v, .7, true)); }); },
    (A, nx, ny, t) => { const f = (t / 2.6) % 1, sx = Math.floor(nx / 2) - 9 + Math.floor(Math.min(1, f / .5) * 8);              // express pay: card slides into the reader, then a tick
      for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) if (i === 0 || j === 0 || j === 8 || i === 17) A(Math.floor(nx / 2) - 1 + i - 8 + 8, 1 + j, .3);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) if (i === 0 || j === 0 || j === 5 || i === 8 || j === 2) A(sx + i, 2 + j, .9, j === 2);
      if (f > .55) [[0,2],[1,3],[2,4],[3,3],[4,2],[5,1],[6,0]].forEach(([u, v]) => A(Math.floor(nx / 2) + 4 + u, 3 + v, 1, 1)); },
    (A, nx, ny, t) => { const cx = Math.floor(nx / 2), b = .55 + .45 * Math.sin(t * 3);                                          // offers: a percent sign with sparkles
      for (let k = 0; k < 9; k++) A(cx - 4 + k, 9 - k, 1, 1); [[cx - 3, 2], [cx + 3, 7]].forEach(([x, y]) => [[0,0],[1,0],[0,1],[1,1]].forEach(([u, v]) => A(x + u - 1, y + v - 1, .9)));
      [[cx - 9, 2], [cx + 8, 3], [cx - 7, 8], [cx + 10, 8]].forEach(([x, y], i) => { const a = Math.max(0, Math.sin(t * 2.4 + i * 1.6)); A(x, y, a * b, 1); A(x - 1, y, a * .5, 1); A(x + 1, y, a * .5, 1); A(x, y - 1, a * .5, 1); A(x, y + 1, a * .5, 1); }); },
  ];
  let live = 0, liveT = 0, last = 0, seen = false;
  const setLive = i => { live = i; liveT = 0; cards.forEach((c, k) => c.classList.toggle('live', k === i)); };
  const enters = cards.map((c, i) => { const f = () => setLive(i); c.style.setProperty('--i', i); c.addEventListener('mouseenter', f); return f; });
  const draw = now => { if (dead) return; const t = now / 1000, dt = last ? Math.min(.1, t - last) : 0; last = t;
    if (seen) { liveT += dt; if (liveT > 3.6) setLive((live + 1) % cards.length); cards[live].style.setProperty('--sp', Math.min(1, liveT / 3.6).toFixed(3)); }
    const [ink, acc] = css();
    cards.forEach((c, i) => {
      { const [x, w, h] = fit(c.querySelector('.dnum')), d = String(i + 1).padStart(2, '0'), p = h / 6;          // dot-matrix number
        [...d].forEach((ch, k) => [...FONT[ch]].forEach((b, n) => { x.globalAlpha = b === '1' ? .85 : .08; x.fillStyle = ink; x.beginPath(); x.arc(p / 2 + (k * 4 + n % 3) * p, p / 2 + Math.floor(n / 3) * p, p * .32, 0, 7); x.fill(); })); }
      const [x, w, h] = fit(c.querySelector('.ac-art')), P2 = 6, nx = Math.floor(w / P2), ny = Math.floor(h / P2), ox = (w - nx * P2) / 2, oy = (h - ny * P2) / 2, M = new Map();
      ART[i]((cx, cy, a, accent) => { if (cx < 0 || cy < 0 || cx >= nx || cy >= ny) return; const k = cy * nx + cx, o = M.get(k); if (!o || a > o[0]) M.set(k, [a, accent]); }, nx, ny, t + i * .7);
      for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const o = M.get(j * nx + k); x.globalAlpha = o ? o[0] * (i === live ? 1 : .8) : .06; x.fillStyle = o && o[1] ? acc : ink;
        x.beginPath(); x.arc(ox + k * P2 + P2 / 2, oy + j * P2 + P2 / 2, 1.35, 0, 7); x.fill(); } });
    raf2 = requestAnimationFrame(draw); };
  // play when it comes into view; the kiosk lights once it has assembled
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; sec.classList.add('in'); setLive(0); litT = setTimeout(() => sec.classList.add('lit'), 2700); } }, { threshold: .25 });
  io.observe(sec);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { sec.classList.add('in', 'lit', 'still'); seen = true; }
  raf2 = requestAnimationFrame(draw);

  return () => {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf1); cancelAnimationFrame(raf2);
    clearTimeout(litT);
    io.disconnect();
    cards.forEach((c, i) => { c.removeEventListener('mouseenter', enters[i]); c.classList.remove('live'); c.style.removeProperty('--i'); c.style.removeProperty('--sp'); });
    sec.classList.remove('in', 'lit', 'still');
    svg.replaceChildren(); svg.removeAttribute('viewBox');
  };
}
