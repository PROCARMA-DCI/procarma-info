// @ts-nocheck
/**
 * PROCARMA HQ (#hq): the office map under the overview video, drawn on a canvas. Staff cards, department chips,
 * zoom/drag/pinch, and an explore mode with hidden easter eggs and toy cars. Staff copy comes from _data/hq.ts
 * (seats and looks below are keyed by the person's name).
 * Verbatim port of the original <script id="hq-js">; only DOM scoping and cleanup were added.
 */
export function initHq(page: HTMLElement, team: unknown[]): () => void {
if (!page.querySelector('#hq')) return () => {};
let dead = false;
const offs = [], timers = new Set();
const on = (t, type, fn, opts) => { t.addEventListener(type, fn, opts); offs.push(() => t.removeEventListener(type, fn, opts)); };
const watch = (Kind, cb, opts) => { const o = new Kind(cb, opts); offs.push(() => o.disconnect()); return o; };
const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!dead) fn(); }, ms); timers.add(id); return id; };
/* PROCARMA HQ. One office, drawn on a canvas, in three looks: 'line' (the site's line art), 'color' (brand color blocks), 'game' (toy world).
   Geometry is isometric (30 degrees), 30 units to a floor tile. The scene is a depth-sorted list of simple shapes; colors are looked up by material name. */
const S = 30, C30 = .8660254, S30 = .5, FW = 34, FD = 18, GX = 40, GY = 23, OX = 1090, OY = 350;
let zo = 0, SKIN = 'line', LIFT = 0;
const P = (x, y, z = 0) => [OX + (x - y) * C30 * S, OY + (x + y) * S30 * S - (z + zo) * S];
const floorAt = (X, Y) => { const a = (X - OX) / (C30 * S), b = (Y - OY) / (S30 * S); return [(a + b) / 2, (b - a) / 2]; };

/* ---------- color helpers ---------- */
const hx = h => { h = h.slice(1); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const toHex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const [r, g, b] = hx(h); return (.3 * r + .59 * g + .11 * b) / 255; };
const shade = (h, f) => f < 0 ? (lum(h) > .8 ? mix(h, '#2f86ab', -f * 1.05) : mix(h, '#04222c', -f)) : mix(h, '#ffffff', f);   // pale things shade toward blue, so white stays fresh instead of turning grey

/* ---------- rooms ---------- */
const ROOMS = [
  { id: 'um', name: 'Leadership', dept: 'Leadership', x0: 0, x1: 6.5, y0: 0, y1: 7, blurb: 'Where the big decisions happen, on a lot of screens.' },
  { id: 'dev', name: 'Development', dept: 'Development', x0: 6.5, x1: 12.5, y0: 0, y1: 7, blurb: 'The engine room behind every PROCARMA platform.' },
  { id: 'cre', name: 'Creative Studio', dept: 'Creative', x0: 12.5, x1: 21, y0: 0, y1: 7, blurb: 'Design, video, motion and the kiosk prototypes.' },
  { id: 'wc', name: 'Restroom', dept: null, x0: 27.6, x1: 30, y0: 0, y1: 4.2, blurb: 'Nobody needs to go right now. We just think every office deserves one.' },
  { id: 'cafe', name: 'Coffee Bar', dept: null, x0: 21, x1: 30, y0: 0, y1: 7, blurb: 'Whoever is grabbing a refill right now.' },
  { id: 'adm', name: 'Admin', dept: 'Admin', x0: 0, x1: 8, y0: 9, y1: 18, blurb: 'Keeping dealer programs and daily operations on track, with a little help from the office cat.' },
  { id: 'ces', name: 'BDC / CES', dept: 'BDC / CES', x0: 8, x1: 16, y0: 9, y1: 18, blurb: 'Headsets on, helping customers and dealers every day.' },
  { id: 'acc', name: 'Accounting', dept: 'Accounting', x0: 16, x1: 23.5, y0: 9, y1: 18, blurb: 'Billing, claims payouts and the books that keep it all running.' },
  { id: 'conf', name: 'Conference Room', dept: null, x0: 30, x1: 34, y0: 0, y1: 7, blurb: 'Whoever is in a meeting right now.' },
  { id: 'lob', name: 'Lobby', dept: null, x0: 23.5, x1: 34, y0: 9, y1: 18, blurb: 'Say hi at the kiosk, and to the fish, on your way in.' },
];
const roomAt = (x, y) => ROOMS.find(r => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1) || null;
const inRoom = (o, r) => o.x >= r.x0 && o.x < r.x1 && o.y >= r.y0 && o.y < r.y1;
const DEPT = { 'Leadership': '#0e5b76', 'Admin': '#ffcd05', 'Development': '#126f8d', 'Creative': '#00b8ff', 'BDC / CES': '#228bb8', 'Accounting': '#f99d1c' };

/* ---------- materials: [line-art role, brand color, game color] ----------
   line-art roles: n surface, s shaded surface, d dark body, c live cyan, a pale cyan, g sage leaf, G deep sage, w wall */
const MAT = {
  desk: ['n', '#ffffff', '#fff6e6'], leg: ['n', '#c4e2ef', '#d9a869'], cab: ['n', '#f4fbfe', '#f3f9fc'], chair: ['s', '#0e5b76', '#1c4d63'],
  dark: ['d', '#12465a', '#1b3a48'], black: ['d', '#0a303b', '#142c37'], screen: ['c', '#00aeef', '#1fc2ff'], kb: ['s', '#c9e2ee', '#cfe0e8'], cup: ['n', '#ffffff', '#ffffff'], coffee: ['s', '#0e5b76', '#7a4e33'],
  metal: ['s', '#8fb9cb', '#a5bcc6'], bar: ['n', '#f4fbfe', '#fff6e6'], barf: ['s', '#0e5b76', '#0e6e90'], rack: ['s', '#0e4a60', '#173f50'], book1: ['n', '#0e5b76', '#0e5b76'], book2: ['a', '#00aeef', '#00aeef'], book3: ['n', '#f99d1c', '#f99d1c'], book4: ['s', '#21a3dd', '#ffcd05'],
  carton: ['n', '#ffd98a', '#e8b878'], mat: ['s', '#9bd7ef', '#8fd3b0'], paper: ['n', '#ffffff', '#ffffff'], pot: ['n', '#ffffff', '#ff8f5a'], soil: ['s', '#0e5b76', '#6b4a35'],
  leaf: ['g', '#4fb3a4', '#46b97c'], leaf2: ['G', '#2f8f8d', '#2f9a63'], trunk: ['s', '#8fb9cb', '#a87b52'], can: ['n', '#7fd0dc', '#54c487'], can2: ['n', '#57b8cc', '#3fae74'],
  sofa: ['n', '#21a3dd', '#21a3dd'], cu1: ['a', '#ffcd05', '#ffcd05'], cu2: ['s', '#ffffff', '#f99d1c'], stool: ['s', '#00aeef', '#ff9a3d'], cyan: ['c', '#00aeef', '#00aeef'], deep: ['s', '#0e5b76', '#0e6e90'], gold: ['n', '#ffcd05', '#ffcd05'], orange: ['n', '#f99d1c', '#f99d1c'], az: ['a', '#21a3dd', '#21a3dd'],
  bean: ['s', '#126f8d', '#f99d1c'], tank: ['a', '#8fdcf8', '#6fd6fb'], sand: ['n', '#ffe9a6', '#ffe19a'], sign: ['d', '#0a303b', '#0e5b76'], safe: ['d', '#12465a', '#31505e'], steel: ['s', '#cfe5ef', '#d5e3ea'],
  carA: ['n', '#00aeef', '#00b8ff'], carB: ['n', '#ffffff', '#ff7e4d'], carC: ['s', '#0e5b76', '#ffcd05'], carD: ['a', '#ffcd05', '#ffffff'], carE: ['s', '#8fd3ee', '#2fbf8a'], tire: ['d', '#12465a', '#22343d'], cglass: ['a', '#c8eefb', '#c9f0ff'],
  lamp: ['s', '#126f8d', '#3b5866'], wall: ['w', '#e3f3fa', '#fdfaf3'], cap: ['n', '#ffffff', '#ffffff'], part: ['n', '#bfe5f6', '#ffffff'], pcap: ['a', '#00aeef', '#00aeef'], slab: ['n', '#126f8d', '#0e5b76'], toy1: ['c', '#f99d1c', '#f99d1c'], toy2: ['c', '#00aeef', '#00b8ff'], toy3: ['c', '#ffcd05', '#ffcd05'],
};
const FLOORS = {   // floor per room: [brand, game]
  um: ['#a9cfde', '#5aa9c4'], dev: ['#8cc9e0', '#3f9fc6'], cre: ['#8fdffb', '#2cc3fb'], cafe: ['#ffe7a3', '#ffb347'], wc: ['#d8f1fb', '#c4ecfa'], conf: ['#c3e6f4', '#86d3f0'],
  adm: ['#fff0b5', '#ffd63d'], ces: ['#abdcf1', '#46b4e4'], acc: ['#ffdcaa', '#ffa843'], lob: ['#d5f2fd', '#b5e9fb'], hall: ['#eaf7fc', '#e9f3f6'],
};
/* builds the color table for one look and theme */
function palette(skin, dark) {
  const C = {}, tri = (k, t, l, r) => { C[k + '.t'] = t; C[k + '.l'] = l; C[k + '.r'] = r; C[k] = t; };
  const G = skin === 'game';
  // night: pale things take on moonlight blue, saturated colors keep their hue and only dim a little
  const nite = c => { const v = hx(c), mx = Math.max(...v), sat = mx ? (mx - Math.min(...v)) / mx : 0, w = Math.min(1, sat * 1.25), lo = G ? [.2, .4, .53] : [.1, .29, .37], hi = G ? [.78, .8, .84] : [.72, .78, .84]; return toHex(v.map((x, i) => x * (lo[i] + (hi[i] - lo[i]) * w))); };
  if (skin === 'line') {
    const R = dark ? { n: ['#0e2930', '#0a1e23', '#07161a'], s: ['#17393f', '#112b31', '#0d2227'], d: ['#24505b', '#1a3d46', '#143038'], c: ['#4dd0ff', '#00b8ff', '#008fc8'], a: ['#0d4a60', '#0b3a4c', '#082c3a'], g: ['#3c6a5c', '#2f5448', '#264539'], G: ['#2c5146', '#234137', '#1c342c'], w: ['#0f2a30', '#091b20', '#06151a'] }
      : { n: ['#ffffff', '#e9edf1', '#d9e0e6'], s: ['#e3e8ed', '#d0d8df', '#bfc9d2'], d: ['#8f9ca8', '#6d7b88', '#5a6875'], c: ['#6bd8ff', '#00b8ff', '#0095d4'], a: ['#d6f3ff', '#bfeafc', '#a4def6'], g: ['#c9dccd', '#b3cdb9', '#9dbda5'], G: ['#a9c6b0', '#94b59d', '#80a58b'], w: ['#fbfcfd', '#eef1f4', '#e2e7ec'] };
    for (const k in MAT) tri(k, ...R[MAT[k][0]]);
    for (const k in FLOORS) { C['f.' + k] = dark ? '#05171b' : '#eceff3'; C['g.' + k] = dark ? '#082026' : '#e1e6eb'; }
    Object.assign(C, dark ? { ln: '#b4cbd1', lna: .66, lawn: '#02120f', lawn2: '#02120f', road: '#041418', walk: '#061a1f', lane: '#2e4a50', grid: '#24414a', win: '#0a3342', winl: '#7fb9c9', ui: '#eafaff', ui2: '#0a5877', wood: '#17393f', txt: '#8ea6ac', txt2: '#e4eef0', hi: '#ffffff', glow: '#00b8ff', bub: '#0c2a31', bubl: '#3a5a62' }
      : { ln: '#35414d', lna: .72, lawn: '#eef1f4', lawn2: '#eef1f4', road: '#e6eaee', walk: '#f6f8fa', lane: '#a9b4be', grid: '#c3ccd4', win: '#d4f1fd', winl: '#7d8a96', ui: '#ffffff', ui2: '#bfeafc', wood: '#dde3e8', txt: '#66727e', txt2: '#35414d', hi: '#ffffff', glow: '#00b8ff', bub: '#ffffff', bubl: '#c3ccd4' });
    C.lw = 1; C.hiw = 0;
  } else {
    const g = skin === 'game', i = g ? 2 : 1;
    for (const k in MAT) { let b = MAT[k][i]; const live = /^(screen|cyan)$/.test(k); if (dark && !live) b = nite(b); tri(k, b, shade(b, g ? -.13 : -.12), shade(b, g ? -.28 : -.25)); }
    for (const k in FLOORS) { let b = FLOORS[k][g ? 1 : 0]; if (dark) b = g ? mix(nite(b), '#062a38', .12) : mix(nite(b), '#062a38', .5); C['f.' + k] = b; C['g.' + k] = shade(b, g ? (dark ? .07 : .13) : (dark ? .05 : .28)); C['F.' + k + '.l'] = shade(b, -.24); C['F.' + k + '.r'] = shade(b, -.38); }
    const D = c => dark ? nite(c) : c;
    Object.assign(C, g ? { ln: dark ? '#9fe3ff' : '#0b3a4c', lna: 0, lawn: D('#8fdd9b'), lawn2: D('#7fd18f'), soilL: D('#b98a5e'), soilR: D('#97704b'), soil2: D('#a47a52'), soil3: D('#84613f'), road: D('#6c8593'), walk: D('#f2e9d6'), lane: dark ? '#c9d9df' : '#ffffff', grid: '#ffffff', hi: '#ffffff', lw: 1, hiw: 1.15, hia: dark ? .22 : .6 }
      : { ln: dark ? '#8fdcf8' : '#0e5b76', lna: dark ? .5 : .62, lawn: dark ? '#04222b' : '#d3f0ee', lawn2: dark ? '#04222b' : '#d3f0ee', road: dark ? '#0a3240' : '#b9dcea', walk: dark ? '#114253' : '#f1fafd', lane: dark ? '#3f93ae' : '#ffffff', grid: '#9fd6ea', hi: '#ffffff', lw: 1, hiw: 0 });
    Object.assign(C, { win: dark ? '#0f6d92' : '#bdeafb', winl: '#ffffff', ui: '#ffffff', ui2: '#0e5b76', wood: '#e8b878', txt: dark ? '#a9dcee' : '#0e5b76', txt2: dark ? '#ffffff' : '#082830', glow: '#00b8ff', bub: dark ? '#0b3444' : '#ffffff', bubl: dark ? '#2c7d9b' : '#9fd6ea' });
    if (dark) C['screen.l'] = '#35caff';
    if (dark) for (const k of ['wall', 'part']) { const b = g ? (k === 'wall' ? '#235a76' : '#2f6f8f') : (k === 'wall' ? '#0c3646' : '#12475a'); tri(k, b, shade(b, -.08), shade(b, -.3)); }
  }
  C.dark = dark; C.skin = skin;
  C.lite = skin === 'line' ? (dark ? '#0e2930' : '#ffffff') : (dark ? '#2b6a82' : '#ffffff');
  C.good = skin === 'line' ? '#00b8ff' : '#ffcd05'; C.fish1 = skin === 'line' ? '#00b8ff' : '#f99d1c'; C.fish2 = skin === 'line' ? (dark ? '#e4eef0' : '#35414d') : '#ffcd05';
  C.warm = '#ffd98a'; C.white = '#ffffff';
  return C;
}

/* ---------- shapes ---------- */
let items = [], BL = [], fx = [], hull = {};
const poly = (q, f, a) => ({ k: 0, q, f, a });
const edge = (e, c, w) => ({ k: 1, e, c, w });
const path = (d, f, o = {}) => ({ k: 2, p: new Path2D(d), f, ...o });
const ell = (cx, cy, rx, ry, f, o = {}) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); return { k: 2, p, f, L: 3.3 * (rx + ry), b: [cx - rx, cy - ry, cx + rx, cy + ry], ...o }; };
const text = (s, m, o = {}) => ({ k: 3, s, m, ...o });
const glow = (cx, cy, rx, ry, c, a) => ({ k: 4, cx, cy, rx, ry, c, a });
const seg = (a, b, c, w) => edge([[...a, ...b]], c, w);
const add = (d, sh, o = {}) => { const it = { d, sh, zo, ...o }; items.push(it); return it; };
const blk = (x0, y0, x1, y1) => BL.push([Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)]);
const quad = (x0, y0, x1, y1, z = 0) => [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)];
const wallX = (x, z, y = 0) => { const p = P(x, y, z); return [C30, S30, 0, 1, p[0], p[1]]; };          // text plane on walls that run along x
const wallY = (y, z, x = 0) => { const p = P(x, y, z); return [C30, -S30, 0, 1, p[0], p[1]]; };
const onFloor = (x, y) => { const p = P(x, y); return [C30, S30, -C30, S30, p[0], p[1]]; };
const faceX = (x0, x1, z0, z1, y = 0) => [P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)];
const faceY = (y0, y1, z0, z1, x = 0) => [P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)];
const ring = q => [...q.flat(), ...q[0]];
const boxHull = (x, y, z, w, d, h) => [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z), P(x, y + d, z + h)];
/* one block: three visible faces, its outline, and the two lit front edges the game look uses.
   n0/n1/m0/m1 switch off the outline where a long wall is split into pieces for depth sorting */
function boxSh(x, y, z, w, d, h, m, o = {}) {
  const A = P(x, y, z + h), B = P(x + w, y, z + h), C = P(x + w, y + d, z + h), D = P(x, y + d, z + h), b = P(x + w, y, z), c = P(x + w, y + d, z), e = P(x, y + d, z), L = [], k = (p, q) => L.push([...p, ...q]);
  if (!o.m0) k(A, B); if (!o.n1) k(B, C); if (!o.m1) k(C, D); if (!o.n0) k(D, A);
  if (!o.n1 && !o.m0) k(B, b); if (!o.n1 && !o.m1) k(C, c); if (!o.n0 && !o.m1) k(D, e);
  if (!o.m1) k(e, c); if (!o.n1) k(c, b);
  const hi = []; if (!o.m1) hi.push([...D, ...C]); if (!o.n1) hi.push([...C, ...B]);
  return [poly([e, c, C, D], o.l || m + '.l', o.a), poly([b, c, C, B], o.r || m + '.r', o.a), poly([A, B, C, D], o.t || m + '.t', o.a), { k: 1, e: L, hi, c: o.c, w: o.w, a: o.a }];
}
function box(x, y, z, w, d, h, m, o = {}) {
  const it = add(o.depth ?? (x + w / 2 + y + d / 2), boxSh(x, y, z, w, d, h, m, o), { sil: boxHull(x, y, z, w, d, h) });
  it.wall = { x0: x, y0: y, x1: x + w, y1: y + d, z0: z, h: z + h }; return it;
}
function segX(x, y, z, w, d, h, m, o = {}, s = 1) { blk(x, y, x + w, y + d); for (let a = 0; a < w - 1e-6; a += s) { const u = Math.min(s, w - a), n = a + u < w - 1e-6; box(x + a, y, z, u + (n ? .03 : 0), d, h, m, { ...o, n0: a > 0, n1: n, depth: x + a + u / 2 + y + d / 2 }).thin = d < .2 && 'x'; } }
function segY(x, y, z, w, d, h, m, o = {}, s = 1) { blk(x, y, x + w, y + d); for (let a = 0; a < d - 1e-6; a += s) { const u = Math.min(s, d - a), n = a + u < d - 1e-6; box(x, y + a, z, w, u + (n ? .03 : 0), h, m, { ...o, m0: a > 0, m1: n, depth: x + w / 2 + y + a + u / 2 }).thin = w < .2 && 'y'; } }
function cyl(x, y, z, r, h, m, o = {}) {
  const [cx, cy] = P(x, y, z), ct = P(x, y, z + h)[1], rx = r * S * 1.06, ry = r * S * .61, sh = [];
  sh.push(path(`M${cx - rx},${cy}L${cx - rx},${ct}A${rx},${ry} 0 0 1 ${cx + rx},${ct}L${cx + rx},${cy}A${rx},${ry} 0 0 1 ${cx - rx},${cy}Z`, o.side || m + '.l', { ln: 1, L: 2 * (h * S + rx * 3), b: [cx - rx, ct - ry, cx + rx, cy + ry] }));
  sh.push(ell(cx, ct, rx, ry, m + '.t', { ln: 1 })); if (o.inner) sh.push(ell(cx, ct, rx * .72, ry * .72, o.inner));
  return add(o.depth ?? x + y, sh);
}
/* a block that narrows toward the top: car cabins, tree crowns, lamp heads */
function taper(x, y, z, w, d, h, i, m, o = {}) {
  const D0 = P(x, y + d, z), C0 = P(x + w, y + d, z), B0 = P(x + w, y, z), A1 = P(x + i, y + i, z + h), B1 = P(x + w - i, y + i, z + h), C1 = P(x + w - i, y + d - i, z + h), D1 = P(x + i, y + d - i, z + h);
  return [poly([D0, C0, C1, D1], o.l || m + '.l'), poly([B0, C0, C1, B1], o.r || m + '.r'), poly([A1, B1, C1, D1], o.t || m + '.t'), { k: 1, e: [ring([D0, C0, C1, D1]), [...C0, ...B0, ...B1, ...C1], [...D1, ...A1, ...B1]], hi: [[...D1, ...C1, ...B1]] }];
}

/* ---------- furniture and props ---------- */
function plant(x, y, k = 1) {
  blk(x - .28 * k, y - .28 * k, x + .28 * k, y + .28 * k); cyl(x, y, 0, .25 * k, .4 * k, 'pot', { inner: 'soil' });
  const [cx, cy] = P(x, y, .4 * k), sh = [], blade = (a, l, w, f) => { const s = Math.sin(a), c = -Math.cos(a), X = cx + s * l, Y = cy + c * l, nx = -c * w, ny = s * w, mx = cx + s * l * .55, my = cy + c * l * .55; sh.push(path(`M${cx},${cy}Q${mx + nx},${my + ny} ${X},${Y}Q${mx - nx},${my - ny} ${cx},${cy}Z`, f, { ln: .8, L: l * 2.2, b: [Math.min(cx, X) - w, Math.min(cy, Y) - w, Math.max(cx, X) + w, Math.max(cy, Y) + w] })); };
  [[-1.15, 19, 6, 'leaf2.t'], [1.15, 19, 6, 'leaf2.t'], [-.7, 25, 7, 'leaf2.t'], [.75, 25, 7, 'leaf.t'], [-.25, 30, 7, 'leaf.t'], [.3, 31, 7, 'leaf.t'], [.02, 24, 6, 'leaf.t']].forEach(([a, l, w, f]) => blade(a, l * k, w * k, f));
  add(x + y + .01, sh);
}
function flowers(x, y, z = 0, f = 'gold', k = 1) {
  cyl(x, y, z, .13 * k, .2 * k, 'pot', { inner: 'soil', depth: x + y + (z ? .6 : 0) }); const [cx, cy] = P(x, y, z + .2 * k);
  add(x + y + (z ? .61 : .01), [edge([[cx, cy, cx - 3, cy - 9], [cx, cy, cx + 1, cy - 12], [cx, cy, cx + 4, cy - 8]], 'leaf2.t', 1.2), ell(cx - 3, cy - 10, 3, 3, f + '.t', { ln: .7 }), ell(cx + 4, cy - 9, 2.8, 2.8, f + '.l', { ln: .7 }), ell(cx + 1, cy - 13, 3.2, 3.2, f + '.t', { ln: .7 })]);
}
function chair(x, y, o = 'S') {
  box(x - .21, y - .21, .38, .42, .42, .08, 'chair', { depth: x + y - .3 }); cyl(x, y, 0, .05, .38, 'metal', { depth: x + y - .31 });
  if (o === 'S') box(x - .21, y - .29, .42, .42, .08, .48, 'chair', { depth: x + y - .5 }); else if (o === 'N') box(x - .21, y + .21, .42, .42, .08, .48, 'chair', { depth: x + y + .6 });
  else if (o === 'E') box(x - .29, y - .21, .42, .08, .42, .48, 'chair', { depth: x + y - .5 }); else box(x + .21, y - .21, .42, .08, .42, .48, 'chair', { depth: x + y + .6 });
}
const LIGHTS = [];
/* a monitor: dark back, or a lit screen when it faces us */
function monX(mx, my, mz, mw, mh, d, lit) { box(mx, my, mz, mw, .05, mh, 'dark', { depth: d, l: lit ? 'screen.l' : 0 }); if (lit) { const y = my + .055; add(d + .004, [edge([[...P(mx + .06, y, mz + mh - .09), ...P(mx + mw * .6, y, mz + mh - .09)], [...P(mx + .06, y, mz + mh - .17), ...P(mx + mw * .8, y, mz + mh - .17)], [...P(mx + .06, y, mz + mh - .25), ...P(mx + mw * .45, y, mz + mh - .25)]], 'ui', .9)], { fine: 1 }); } LIGHTS.push([mx + mw / 2, my + .03, mz + mh / 2, d + .02, lit]); }
function monY(mx, my, mz, md, mh, d, lit) { box(mx, my, mz, .05, md, mh, 'dark', { depth: d, r: lit ? 'screen.l' : 0 }); if (lit) { const x = mx + .055; add(d + .004, [edge([[...P(x, my + .06, mz + mh - .09), ...P(x, my + md * .6, mz + mh - .09)], [...P(x, my + .06, mz + mh - .17), ...P(x, my + md * .8, mz + mh - .17)]], 'ui', .9)], { fine: 1 }); } LIGHTS.push([mx + .03, my + md / 2, mz + mh / 2, d + .02, lit]); }
function desk(x, y, w, d, o) {
  blk(x, y, x + w, y + d); const N = o.ori === 'N', dd = x + w / 2 + y + d / 2, my = N ? y + .1 : y + .42, ky = N ? y + .45 : y + .2;
  box(x + .04, y + d - .12, 0, .06, .08, .72, 'leg'); box(x + w - .1, y + d - .12, 0, .06, .08, .72, 'leg'); box(x + .06, y + .05, .2, w - .12, .05, .5, 'leg', { depth: x + w / 2 + y + .05 }); box(x, y, .72, w, d, .07, 'desk');
  if (o.dual) { monX(x + .06, my, .79, .42, .34, dd + .05, N); monX(x + .5, my, .79, .42, .34, dd + .05, N); } else if (o.imac) monX(x + .1, my, .79, .62, .44, dd + .05, N); else monX(x + .1, my, .79, .52, .34, dd + .05, N);
  if (o.calc) box(x + .8, ky, .79, .24, .3, .04, 'orange', { depth: dd + .04 }); else box(x + (o.kbx ?? .78), ky, .79, .4, .2, .02, 'kb', { depth: dd + .04 });
  if (o.phone) box(x + 1.05, N ? y + .5 : y + .18, .79, .22, .18, .06, 'black', { depth: dd + .045 }); cyl(x + w - .16, N ? y + .2 : y + .56, .79, .06, .12, 'cup', { inner: 'coffee', depth: dd + .06 });
}
function deskSide(x, y, ori, o) {
  const w = .75, d = 1.4, E = ori === 'E', dd = x + w / 2 + y + d / 2, lx = E ? x + w - .12 : x + .04, mx = E ? x + .55 : x + .12, kx = E ? x + .2 : x + .4; blk(x, y, x + w, y + d);
  box(lx, y + .04, 0, .08, .06, .72, 'leg'); box(lx, y + d - .1, 0, .08, .06, .72, 'leg'); box(E ? x + w - .1 : x + .05, y + .06, .2, .05, d - .12, .5, 'leg', { depth: dd - .3 }); box(x, y, .72, w, d, .07, 'desk');
  if (o.dual) { monY(mx, y + .12, .79, .5, .34, dd + .05, !E); monY(mx, y + .66, .79, .5, .34, dd + .05, !E); } else monY(mx, y + .2, .79, o.imac ? .62 : .55, o.imac ? .44 : .34, dd + .05, !E);
  if (o.calc) box(kx, y + .85, .79, .3, .24, .04, 'orange', { depth: dd + .04 }); else box(kx, y + .85, .79, .2, .4, .02, 'kb', { depth: dd + .04 });
  if (o.phone) box(kx, y + .25, .79, .18, .22, .06, 'black', { depth: dd + .045 }); cyl(E ? x + .25 : x + .5, y + d - .15, .79, .06, .12, 'cup', { inner: 'coffee', depth: dd + .06 });
}
/* desk plus chair; returns where its owner sits and where small props can stand */
function ws(x, y, ori, o = {}) {
  const w = o.w || 1.4, R = (a, sp) => { sp.dd = ori === 'S' || ori === 'N' ? x + w / 2 + y + .375 : x + .375 + y + .7; a.spots = sp; return a; };
  if (ori === 'S') { desk(x, y, w, .75, o); chair(x + w / 2, y - .25, 'S'); return R([x + w / 2, y - .1, 'S'], [[x + .85, y + .6], [x + .2, y + .22]]); }
  if (ori === 'N') { desk(x, y, w, .75, { ...o, ori: 'N' }); chair(x + w / 2, y + 1, 'N'); return R([x + w / 2, y + 1.05, 'N'], [[x + .85, y + .12], [x + .2, y + .55]]); }
  deskSide(x, y, ori, o); if (ori === 'E') { chair(x - .3, y + .7, 'E'); return R([x - .15, y + .7, 'E'], [[x + .3, y + .2], [x + .55, y + 1.25]]); }
  chair(x + 1.05, y + .7, 'W'); return R([x + 1.05, y + .7, 'W'], [[x + .55, y + .2], [x + .2, y + 1.25]]);
}
function cooler(x, y) { blk(x, y, x + .5, y + .5); box(x, y, 0, .5, .5, .95, 'cab'); cyl(x + .25, y + .25, .95, .19, .42, 'tank'); cyl(x + .25, y + .25, 1.37, .08, .06, 'cyan'); }
function prop(x, y, t, z, d) {
  const [a, b] = P(x, y, z), G = sh => add(d, sh), r = (X, Y, w, h, f, ln = .8) => ({ ...path(`M${a + X},${b + Y}h${w}v${h}h${-w}Z`, f, { ln, L: 2 * (w + h) }), b: [a + X, b + Y, a + X + w, b + Y + h] });
  if (t === 'frame') G([r(-5, -12, 10, 12, 'paper.t'), r(-3.4, -10.4, 6.8, 6.5, 'az.l', 0)]);
  else if (t === 'succulent') { cyl(x, y, z, .08, .1, 'gold', { depth: d }); const p = P(x, y, z + .1); G([path(`M${p[0]},${p[1]}q-5 -6 -2 -9q2 4 2 9q0 -7 4 -9q1 5 -4 9`, 'leaf.t', { ln: .7, L: 40, b: [p[0] - 6, p[1] - 10, p[0] + 6, p[1]] })]); }
  else if (t === 'stickies') G([r(-6, -3, 5, 4, 'gold.t'), r(0, -4, 5, 4, 'cyan.t'), r(-3, -1, 5, 4, 'paper.t')]);
  else if (t === 'headphones') G([path(`M${a - 6},${b - 2}q0 -9 6 -9q6 0 6 9`, 0, { ln: 2, c: 'black.l', L: 26, b: [a - 8, b - 12, a + 8, b + 2] }), r(-7.5, -3, 3.5, 5, 'black.l', 0), r(4, -3, 3.5, 5, 'black.l', 0)]);
  else if (t === 'trophy') G([r(-3, -2, 6, 2, 'orange.l'), r(-1, -6, 2, 4, 'orange.l', 0), path(`M${a - 5},${b - 13}h10q0 7 -5 7q-5 0 -5 -7z`, 'gold.t', { ln: .8, L: 32, b: [a - 5, b - 13, a + 5, b - 6] })]);
  else if (t === 'camera') G([r(-7, -8, 14, 8, 'dark.l'), ell(a + 1, b - 4, 3.2, 3.2, 'steel.t', { ln: .8 })]);
  else if (t === 'snack') G([r(-3, -7, 6, 7, 'orange.t'), r(-3, -7, 6, 2, 'paper.t', 0)]);
  else if (t === 'books') G([r(-6, -3, 12, 3, 'book2.t'), r(-5, -6, 11, 3, 'book1.t'), r(-6.5, -9, 12, 3, 'book3.t')]);
  else flowers(x, y, z, 'az', .7);
}
function kiosk(x, y, k, X) {
  blk(x, y, x + .9 * k, y + .9 * k); box(x, y, 0, .9 * k, .9 * k, .08, 'dark'); box(x + .3 * k, y + .3 * k, .08, .3 * k, .3 * k, k, 'dark');
  const lines = (q, c) => edge(q.map(([u0, z0, u1, z1]) => [...c(u0, z0), ...c(u1, z1)]), 'ui', 1.6), f = X ? x + .61 * k + .006 : y + .61 * k + .006, q = X ? (u, z) => P(f, y + .9 * k - u * k, z * k) : (u, z) => P(x + u * k, f, z * k), d = X ? x + .75 * k + y + .45 * k : x + .45 * k + y + .75 * k;
  if (X) box(x + .45 * k, y, .95 * k, .16 * k, .9 * k, 1.55 * k, 'dark', { depth: x + .53 * k + y + .45 * k + .2 }); else box(x, y + .45 * k, .95 * k, .9 * k, .16 * k, 1.55 * k, 'dark', { depth: x + .45 * k + y + .53 * k + .2 });
  const rect = (a, b, c, e) => [q(a, c), q(b, c), q(b, e), q(a, e)];
  add(d, [poly(rect(.08, .82, 1.02, 2.42), 'screen.l'), poly(rect(.08, .82, 2.27, 2.42), 'ui2'), ...[1.98, 1.66, 1.34].map(z => poly(rect(.15, .75, z - .12, z + .12), 'ui')), ...[1.98, 1.66, 1.34].map(z => { const c = q(.25, z); return ell(c[0], c[1], 3 * k, 3 * k, 'screen.l'); }), edge([1.98, 1.66, 1.34].map(z => [...q(.36, z), ...q(.66, z)]), 'ui2', 1.4), edge([ring(rect(.08, .82, 1.02, 2.42))])], { sil: rect(.08, .82, 1.02, 2.42) });
  const c = q(.45, 1.7), g = P(X ? x + 1.5 * k : x + .45 * k, X ? y + .45 * k : y + 1.5 * k); fx.push({ t: 'kiosk', x: c[0], y: c[1], k, d: d + .01 }); add(-3950, [glow(g[0], g[1], 78 * k, 40 * k, 'glow', .55)], { glow: 1 }); add(d + .02, [glow(c[0], c[1], 46 * k, 62 * k, 'glow', .4)], { glow: 1 });
}

/* ---------- outside ---------- */
let ISLE = [-8, -8, 47, 29];
const GZ = -.45, fade = (x, y) => { if (SKIN === 'game') return x > ISLE[0] && x < ISLE[2] - .2 && y > ISLE[1] && y < ISLE[3] - .1 ? 1 : 0; const dx = Math.max(0, -1.5 - x, x - 38) / 5, dy = Math.max(0, -1.5 - y, y - 19.6) / 4.6; return Math.max(0, 1 - Math.hypot(dx, dy)); };
function tree(x, y, k = 1) {
  const al = fade(x, y); if (al < .08) return; const f = SKIN === 'game', sh = [];
  sh.push(ell(...P(x, y, GZ), 17 * k, 8.5 * k, 'black.r', { a: .1 }), ...boxSh(x - .07 * k, y - .07 * k, GZ, .14 * k, .14 * k, .5 * k, 'trunk'));
  if (f) sh.push(...boxSh(x - .42 * k, y - .42 * k, GZ + .5 * k, .84 * k, .84 * k, .62 * k, 'can'), ...boxSh(x - .28 * k, y - .28 * k, GZ + 1.12 * k, .56 * k, .56 * k, .42 * k, 'can2'), ...boxSh(x - .13 * k, y - .13 * k, GZ + 1.54 * k, .26 * k, .26 * k, .24 * k, 'can'));
  else sh.push(...taper(x - .5 * k, y - .5 * k, GZ + .42 * k, k, k, .7 * k, .24 * k, 'can'), ...taper(x - .38 * k, y - .38 * k, GZ + .98 * k, .76 * k, .76 * k, .85 * k, .36 * k, 'can2'));
  add(x + y, sh, { al, out: 1 });
}
function car(x, y, m, X = true) {
  const z = GZ, L = X ? 2.1 : 1, D = X ? 1 : 2.1, sh = [ell(...P(x + L / 2, y + D / 2 + .1, z), 44, 20, 'black.r', { a: .1 })], wh = (a, b, side) => { const p = P(a, b, z + .2); sh.push(ell(p[0], p[1], 6, 5.4, 'tire.l', { ln: .9 }), ell(p[0], p[1], 2.4, 2.2, 'steel.t')); };
  sh.push(...boxSh(x, y, z + .17, L, D, .36, m), ...(X ? taper(x + .42, y + .06, z + .53, 1.2, .88, .36, .14, 'cglass', { t: m + '.t' }) : taper(x + .06, y + .42, z + .53, .88, 1.2, .36, .14, 'cglass', { t: m + '.t' })));
  if (X) { wh(x + .45, y + D); wh(x + L - .45, y + D); } else { wh(x + L, y + .45); wh(x + L, y + D - .45); }
  blk(x, y, x + L, y + D); add(x + L / 2 + y + D / 2, sh, { al: fade(x + L / 2, y), out: 1 });
}
function lamp(x, y, s = 1) {
  const al = fade(x, y); if (!al) return; const b = P(x, y, GZ), t = P(x, y, GZ + 2.3), h = [t[0] + 10 * s, t[1] + 2], g = P(x + .3 * s, y + .3 * s, GZ);
  add(x + y + .05, [ell(b[0], b[1], 4.5, 2.4, 'lamp.r'), edge([[...b, ...t, ...h]], 'lamp.l', 2), path(`M${h[0] - 6},${h[1] - 1}h12l-2 4h-8z`, 'lamp.t', { ln: .8, L: 34, b: [h[0] - 6, h[1] - 1, h[0] + 6, h[1] + 3] })], { al, out: 1 });
  add(x + y + .06, [glow(h[0], h[1] + 4, 24, 20, 'warm', .85 * al)], { glow: 1, night: 1 }); add(-9500, [glow(g[0], g[1], 80, 40, 'warm', .38 * al)], { glow: 1, night: 1 });
}
function outside() {
  const Z = GZ, G = SKIN === 'game', X0 = G ? -2 : -8, X1 = G ? 41 : 47, SX = G ? -2 : -3, lnq = (a, b, c, w) => seg(P(...a, Z), P(...b, Z), c, w), box4 = (x0, y0, x1, y1, f) => [poly(quad(x0, y0, x1, y1, Z), f)];
  if (SKIN === 'line') { // the site's dot grid
    const p = new Path2D(); for (let i = -7; i <= 46; i++) for (let j = -7; j <= 28; j++) { const [a, b] = P(i, j, Z); p.moveTo(a + 1, b); p.arc(a, b, 1, 0, 6.3); } add(-10100, [{ k: 2, p, f: 'grid', dots: 1, b: [50, 100, 2550, 1550] }], { out: 1 });
  } else {
    const [a, b, c, d] = ISLE = G ? [-2, -2, 41, 24] : [-8, -8, 47, 29];
    if (G) { const T = .34, B = 1.15; add(-10101, [...boxSh(a, b, Z - T - B, c - a, d - b, B, 'pot', { t: 'soil2', l: 'soilL', r: 'soilR' }), ...boxSh(a, b, Z - T, c - a, d - b, T, 'can', { t: 'lawn' }), { k: 5, f: 'soil3', q: [[1, .5, 1.6], [6, .8, 1.1], [12.5, .45, 1.9], [19, .85, 1.3], [26, .5, 1.5], [33, .75, 1.8], [38, .45, 1]].map(([x, z, w]) => [P(x, d, Z - T - z), P(x + w, d, Z - T - z), P(x + w, d, Z - T - z - .16), P(x, d, Z - T - z - .16)]) }, { k: 5, f: 'soil2', q: [[1, .7, 1.5], [6, .45, 1.2], [11, .8, 1.7], [17, .5, 1.3], [21.5, .8, 1.1]].map(([y, z, w]) => [P(c, y, Z - T - z), P(c, y + w, Z - T - z), P(c, y + w, Z - T - z - .16), P(c, y, Z - T - z - .16)]) }], { out: 1 }); }
    add(-10100, box4(a, b, c, d, 'lawn'), { out: 1 });
    if (G) { const q = []; for (let i = a; i < c; i++) for (let j = b; j < d; j++) if ((i + j) & 1) q.push(quad(i, j, i + 1, j + 1, Z)); add(-10099, [{ k: 5, q, f: 'lawn2' }], { out: 1 }); }
  }
  // street, parking lot, sidewalks, front path
  add(-10050, [...box4(X0, 20.4, X1, 23.4, 'road'), edge([[...P(X0, 20.4, Z), ...P(X1, 20.4, Z)], [...P(X0, 23.4, Z), ...P(X1, 23.4, Z)]], 0, .8)], { out: 1 });
  add(-10049, [edge(Array.from({ length: G ? 19 : 25 }, (_, i) => [...P((G ? -1.2 : -7.5) + i * 2.2, 21.9, Z), ...P((G ? -.1 : -6.4) + i * 2.2, 21.9, Z)]), 'lane', 1.8)], { out: 1 });
  add(-10048, [...box4(35.9, .4, 39.7, 20.4, 'road'), edge([[...P(35.9, 20.4, Z), ...P(35.9, .4, Z), ...P(39.7, .4, Z), ...P(39.7, 20.4, Z)]], 0, .8), edge([2, 4.4, 6.8, 9.2, 11.6, 14, 16.4].map(y => [...P(36.3, y, Z), ...P(38.9, y, Z)]), 'lane', 1.5)], { out: 1 });
  add(-10047, [...box4(SX, 18.75, 35.6, 19.8, 'walk'), ...box4(34.55, -1.6, 35.6, 18.75, 'walk'), ...box4(25.9, 18, 28.1, 18.75, 'walk'), edge([[...P(SX, 19.8, Z), ...P(35.6, 19.8, Z), ...P(35.6, -1.6, Z)], [...P(SX, 18.75, Z), ...P(34.55, 18.75, Z), ...P(34.55, -1.6, Z)]], 0, .8), edge([...Array.from({ length: 24 }, (_, i) => [...P(-1.5 + i * 1.5, 18.75, Z), ...P(-1.5 + i * 1.5, 19.8, Z)]), ...Array.from({ length: 12 }, (_, i) => [...P(34.55, .5 + i * 1.5, Z), ...P(35.6, .5 + i * 1.5, Z)])], 'lane', .7)], { out: 1 });
  [[36.6, 1.25, 'carA'], [36.6, 5.95, 'carD'], [36.6, 10.75, 'carB'], [36.6, 13.15, 'carC'], [2.5, 20.6, 'carC'], [13.5, 20.6, 'carE'], [31.2, 22.1, 'carA']].forEach(c => car(...c));
  [[2, 20.1], [6.5, 20.1], [11, 20.1], [17.6, 20.1], [30.5, 20.1], [35.1, 20.15], [40.4, 4], [40.4, 9.5], [40.4, 15], [-1.4, 21], [-1.3, 16.5], [5, 24.5], [14, 24.6], [22, 24.5], [30, 24.6], [38.5, 24.4], [42.4, 12], [42.4, 1.5]].forEach(([x, y], i) => { tree(x, y, i % 3 ? 1.1 : 1.35); if (y < 20.3 && y > 19) blk(x - .3, y - .3, x + .3, y + .3); });
  [[4.2, 20.3], [13.2, 20.3], [19.4, 20.3], [33.2, 20.3]].forEach(([x, y]) => lamp(x, y)); [[9, 23.7], [18.5, 23.7], [27, 23.7]].forEach(([x, y]) => lamp(x, y, -1));
  // monument sign
  box(20.4, 18.15, Z, 3.4, .42, .85, 'sign').out = 1; add(40.6, [text('PROCARMA', wallX(20.72, Z + .3, 18.58), { f: 'white', size: 13, w: 600, ls: 2, head: 1 })], { out: 1 }); blk(20.4, 18.15, 23.8, 18.57);
  zo = 0; [[19.95, 18.35], [24.25, 18.35]].forEach(([x, y]) => flowers(x, y, Z, 'gold', 1));
}

/* ---------- the building ---------- */
let SEATS = {}, CARS = [], EGGS = [];
function toyCar(id, x, y, z, m, t, d) {
  const w = .36, D = .2, sh = [...boxSh(x, y, z + .03, w, D, .07, m), ...taper(x + .07, y + .02, z + .1, .2, .16, .07, .03, 'cglass')];[[x + .07, y + D], [x + w - .07, y + D]].forEach(([a, b]) => { const p = P(a, b, z + .03); sh.push(ell(p[0], p[1], 2, 2, 'tire.l')); });
  add(x + y + w / 2 + D / 2 + .9, sh); CARS.push({ id, t, d, q: boxHull(x - .15, y - .15, z, w + .3, D + .3, .35) });
}
const egg = (id, t, d, q) => EGGS.push({ id, t, d, q });
function build(skin) {
  SKIN = skin; LIFT = skin === 'game' ? .3 : 0; items = []; BL = []; fx = []; SEATS = {}; CARS = []; EGGS = []; LIGHTS.length = 0; zo = 0;
  const L = LIFT, line = skin === 'line', PH = 1.25; outside();
  // slab, hall and room floors
  add(-9999, boxSh(0, 0, -.45, FW, FD, .45, 'slab', { t: 'f.hall' }));
  const chk = (x0, y0, x1, y1, z, f) => { const q = []; for (let i = Math.floor(x0); i < x1; i++) for (let j = Math.floor(y0); j < y1; j++) if ((i + j) & 1) { const a = Math.max(x0, i), b = Math.max(y0, j), c = Math.min(x1, i + 1), d = Math.min(y1, j + 1); if (c - a > .02 && d - b > .02) q.push(quad(a, b, c, d, z)); } return { k: 5, q, f }; };
  add(-9998, [chk(0, 7, FW, 9, 0, 'g.hall')]);
  [...ROOMS].sort((a, b) => a.x0 + a.y0 - b.x0 - b.y0).forEach((r, i) => {
    const g = L ? .07 : 0, x0 = r.x0 + g, y0 = r.y0 + g, x1 = r.x1 - g, y1 = r.y1 - g;
    if (L) add(-9990 + i * .01, [...boxSh(x0, y0, 0, x1 - x0, y1 - y0, L, 'slab', { t: 'f.' + r.id, l: 'F.' + r.id + '.l', r: 'F.' + r.id + '.r' }), chk(x0, y0, x1, y1, L, 'g.' + r.id)]);
    else add(-9990 + i * .01, [poly(quad(x0, y0, x1, y1), 'f.' + r.id), chk(x0, y0, x1, y1, 0, 'g.' + r.id)]);
  });
  // back walls with windows
  const WH = 3; add(-9000, [poly(faceY(-.3, FD, -.45, WH), 'wall.r'), poly([P(-.3, -.3, WH), P(0, 0, WH), P(0, FD, WH), P(-.3, FD, WH)], 'cap.t'), poly(faceX(-.3, 0, -.45, WH, FD), 'wall.l'), edge([[...P(0, 0, WH), ...P(0, FD, WH), ...P(0, FD, -.45)], [...P(0, FD, WH), ...P(-.3, FD, WH), ...P(-.3, -.3, WH)], [...P(-.3, FD, WH), ...P(-.3, FD, -.45), ...P(0, FD, -.45)], [...P(0, 0, 0), ...P(0, FD, 0)]])]);
  add(-9000, [poly(faceX(0, FW, 0, WH), 'wall.l'), poly([P(-.3, -.3, WH), P(FW, -.3, WH), P(FW, 0, WH), P(0, 0, WH)], 'cap.t'), poly([P(FW, 0, -.45), P(FW, -.3, -.45), P(FW, -.3, WH), P(FW, 0, WH)], 'wall.r'), edge([[...P(0, 0, 0), ...P(0, 0, WH), ...P(FW, 0, WH), ...P(FW, 0, -.45)], [...P(-.3, -.3, WH), ...P(FW, -.3, WH), ...P(FW, 0, WH)], [...P(FW, -.3, WH), ...P(FW, -.3, -.45), ...P(FW, 0, -.45)], [...P(0, 0, 0), ...P(FW, 0, 0)]])]);
  zo = L; const win = q => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; add(-8999, [poly(q, 'win'), edge([ring(q), [...m(q[0], q[1]), ...m(q[2], q[3])], [...m(q[1], q[2]), ...m(q[3], q[0])]], 'winl', 1)]); };
  win(faceX(4.75, 6.1, 1.0, 2.4)); win(faceX(17.6, 20.2, 1.0, 2.4)); win(faceY(13.0, 15.8, 1.0, 2.4)); win(faceY(9.6, 10.6, 1.0, 2.4));
  // partitions: x runs, then y runs. In the game look they start at hall level so the raised rooms keep their walls
  zo = 0; const h = PH + L, pw = { t: 'pcap.t' };
  [[0, 6.95, 4.4], [5.7, 6.95, .8], [6.5, 6.95, 2.5], [10.3, 6.95, 2.2], [12.5, 6.95, 3.7], [17.5, 6.95, 3.5], [30.05, 6.95, 1.15], [32.4, 6.95, 1.6], [0, 9, 2.9], [4.3, 9, 3.7], [8, 9, 3.3], [12.7, 9, 3.3], [16, 9, 2.3], [19.7, 9, 3.8], [27.6, 4.15, 2.4]].forEach(([x, y, w]) => segX(x, y, 0, w, .1, h, 'part', pw));
  [[6.45, 0, 7], [12.45, 0, 7], [20.95, 0, 5.2], [7.95, 9, 9], [15.95, 9, 9], [23.45, 9.1, 8.85], [27.55, 0, 2.5], [27.55, 3.5, .7], [29.95, 0, 7]].forEach(([x, y, d]) => segY(x, y, 0, .1, d, h, 'part', pw));
  zo = L;
  // room names: on the wall face for the back rooms, on the floor for the front ones
  const lab = (s, m, d, k = 9.5, ls = 1.6) => add(d, [text(s, m, { f: 'txt', size: k, w: 600, ls })], { lab: 1 });
  lab('LEADERSHIP', wallX(.5, .62, 7.06), 11.2); lab('DEVELOPMENT', wallX(6.68, .62, 7.06), 17.4, 9, .9); lab('CREATIVE STUDIO', wallX(12.8, .62, 7.06), 24.6); lab('MEETINGS', wallX(32.5, .62, 7.06), 41.4, 7.6, .7);
  [['ADMIN', 3.2, 17.72], ['BDC / CES', 11.0, 17.72], ['ACCOUNTING', 17.1, 17.72]].forEach(([s, x, y]) => lab(s, onFloor(x, y), -3980));

  /* Leadership: Kazmi's office */
  const rug = (x0, y0, x1, y1, f) => add(-3995, [poly(quad(x0, y0, x1, y1), f), edge([ring(quad(x0, y0, x1, y1)), ring(quad(x0 + .16, y0 + .16, x1 - .16, y1 - .16))], 0, .6)]);
  rug(1.5, 2.3, 5.7, 5.8, 'az.t'); box(.6, .15, 0, 3.4, .6, .62, 'cab');
  { const s = [poly(faceX(1.2, 3.7, .92, 2.48), 'dark.r')], bar = (a, b, z0, z1, f) => s.push(poly(faceX(a, b, z0, z1), f)); // the rainy lo-fi screen: a skyline
    [[1.3, 1.6, 1.5], [1.6, 1.8, 1.85], [1.85, 2.2, 1.6], [2.2, 2.4, 2.05], [2.45, 2.8, 1.7], [2.8, 3.05, 1.95], [3.1, 3.6, 1.55]].forEach(([a, b, z]) => bar(a, b, 1, z, 'screen.l')); const m = P(3.2, 0, 2.2); s.push(ell(m[0], m[1], 5, 5, 'ui'), edge([ring(faceX(1.2, 3.7, .92, 2.48))]));
    [[.5, 1.05], [3.85, 4.4]].forEach(([a, b], k) => [[1.05, 1.6], [1.72, 2.27]].forEach(([z0, z1], r) => { s.push(poly(faceX(a, b, z0, z1), 'dark.r'), edge([ring(faceX(a, b, z0, z1))])); const l = []; for (let q = 0; q <= 4; q++) l.push(...P(a + .06 + (b - a - .12) * q / 4, 0, z0 + .08 + (z1 - z0 - .16) * [.3, .55, .4, .7, .6][(q + k + r) % 5])); s.push(edge([l], k ^ r ? 'good' : 'screen.t', 1.6)); }));
    s.push(poly(faceY(5, 6.6, 1, 2.2), 'dark.r'), edge([ring(faceY(5, 6.6, 1, 2.2))]), text('+24%', wallY(6.25, 1.42), { f: 'good', size: 14, w: 600, head: 1 }), poly(faceY(.6, 1.9, 1, 2.2), 'dark.r'), edge([ring(faceY(.6, 1.9, 1, 2.2))]), ...[.4, .65, .5, .9].map((v, k) => poly(faceY(.75 + k * .28, .93 + k * .28, 1.1, 1.1 + v), k === 3 ? 'good' : 'screen.l'))); add(-8990, s); }
  box(.12, 2.2, 0, .45, 2.6, 2, 'cab', { depth: 3.8 }); { const s = [];[2.35, 2.95, 3.55, 4.15].forEach((y, i) => [1.3, .6].forEach((z, j) => s.push(poly(faceY(y, y + .45, z, z + .42, .575), 'book' + ((i + j) % 4 + 1) + '.t'), edge([ring(faceY(y, y + .45, z, z + .42, .575))], 0, .7)))); add(3.85, s); }
  box(2.3, 3.7, 0, .08, .85, .72, 'leg'); box(4.62, 3.7, 0, .08, .85, .72, 'leg'); box(2.2, 3.6, .72, 2.6, 1, .08, 'desk');[[2.45, .6], [3.1, .75], [3.9, .6]].forEach(([x, w]) => monX(x, 4.05, .8, w, .42, 8.2, false)); chair(3.5, 3.25, 'S');
  cyl(5.4, 5.5, 0, .45, .36, 'desk'); plant(5.9, .7, 1.2); flowers(5.4, 5.5, .36, 'gold', .9); prop(4.4, 3.85, 'trophy', .8, 9.15); SEATS['Mudassir Kazmi'] = [3.5, 3.4, 'S'];
  /* Development */
  [[6.9, .2], [7.75, .2]].forEach(([x, y]) => { box(x, y, 0, .75, .8, 2.2, 'rack'); const s = []; for (let i = 0; i < 7; i++) { s.push(seg(P(x + .08, y + .8, .35 + i * .26), P(x + .67, y + .8, .35 + i * .26), 'metal.t', .8)); const l = P(x + .15 + ((i * 3) % 4) * .12, y + .8, .43 + i * .26); fx.push({ t: 'led', x: l[0], y: l[1], ph: i * .37 + x, d: x + y + .8 }); } add(x + .375 + y + .41, s); });
  { const s = [poly(faceX(9, 12, 1, 2.45), 'dark.r'), edge([ring(faceX(9, 12, 1, 2.45))])]; for (let i = 0; i < 8; i++) { const a = 9.25 + (i % 3) * .25, l = .5 + ((i * 7) % 5) * .28; s.push(seg(P(a, 0, 2.3 - i * .15), P(a + l, 0, 2.3 - i * .15), i % 4 === 2 ? 'good' : i % 2 ? 'ui' : 'screen.t', 2)); } add(-8990, s); }
  SEATS['Farwah Zaidi'] = ws(5.6, 1.5, 'E'); SEATS['Irfan Ahmed'] = ws(6.7, 3.1, 'W', { dual: 1 }); SEATS['Azhar Iqbal'] = ws(9, 2.2, 'S', { dual: 1 }); SEATS['Muhammad T.'] = ws(9, 2.95, 'N', { dual: 1 }); SEATS['Umar'] = ws(8.4, 5.25, 'S', { dual: 1 });
  cyl(11.55, 6.25, 0, .42, .3, 'bean'); plant(6.95, 6.4, .9); box(10.85, .15, 0, 1.4, .6, .6, 'cab'); box(11.05, .3, .6, .35, .3, .2, 'dark'); SEATS['Shahzad'] = ws(11.55, 3.4, 'E', { dual: 1 });
  /* Creative studio */
  add(-8990, [poly(faceX(13, 16.2, 1, 2.45), 'paper.t'), edge([ring(faceX(13, 16.2, 1, 2.45))]), ...['black', 'deep', 'cyan', 'az', 'orange', 'gold'].flatMap((c, i) => [poly(faceX(13.25 + i * .32, 13.5 + i * .32, 1.95, 2.3), c + '.t'), edge([ring(faceX(13.25 + i * .32, 13.5 + i * .32, 1.95, 2.3))], 0, .6)]), ...[[13.25, 14.6, 1.2, 1.8, 'screen.t'], [14.8, 15.95, 1.2, 1.8, 'gold.t'], [15.25, 15.95, 1.95, 2.3, 'steel.t']].flatMap(([a, b, c, d, f]) => [poly(faceX(a, b, c, d), f), edge([ring(faceX(a, b, c, d))], 0, .6)])]);
  rug(12.9, 2.4, 16.6, 5.6, 'gold.t'); SEATS['Marcus Parrish'] = ws(13.3, 3, 'S', { imac: 1 }); SEATS['Owen Smith'] = ws(14.8, 3, 'S', { imac: 1 }); SEATS['Aravind Menon'] = ws(13.3, 3.75, 'N', { imac: 1 }); SEATS['Isabella Salazar'] = ws(14.8, 3.75, 'N', { imac: 1, kbx: .42 }); plant(16.75, 5.4, .85);
  { const x = 16.02, y = 4.32, b = P(x, y, .79), t = P(x, y, 1.57); add(19.75, [seg(b, t, 'metal.r', 1.4)]); fx.push({ t: 'flag', x: t[0], y: t[1], d: 19.76 }); egg('texas', 'Everything’s bigger in Texas', 'Isabella’s desk flag. She’s from Texas, and if you haven’t heard yet, give it five minutes. She’ll mention it.', boxHull(15.8, 4.15, .79, .5, .35, .95)); }
  { const x = 18.9, y = 2, b = P(x, y), t = P(x, y, 1.25); add(x + y, [edge([[b[0] - 10, b[1] + 4, ...t], [b[0] + 10, b[1] + 4, ...t], [b[0], b[1] + 7, ...t]], 'dark.l', 1.8), { ...path(`M${t[0] - 9},${t[1] - 12}h18v12h-18Z`, 'dark.l', { ln: 1, L: 60 }), b: [t[0] - 9, t[1] - 12, t[0] + 9, t[1]] }, ell(t[0] - 1, t[1] - 6, 4, 4, 'steel.t', { ln: .9 })]); }
  kiosk(16.62, .22, 1.15); blk(18.3, 4, 20.6, 5.05); box(18.3, 4, 0, 2.3, 1.05, .82, 'cab'); box(18.4, 4.1, .82, 2.1, .85, .03, 'mat', { depth: 24 }); box(18.5, 4.25, .85, .9, .62, .05, 'steel', { depth: 24.05 });
  { const a = P(18.5, 4.3, .92), b = P(19.4, 4.3, .92), c = P(18.75, 4.55, 1.33); add(24.2, [seg(a, b, 'dark.l', 1.6), seg(b, c, 'dark.l', 2.4), ell(...b, 2.2, 2.2, 'cyan.t')]); }
  [[19.6, 4.25, 'paper', .14], [19.65, 4.6, 'gold', .1], [20.1, 4.25, 'az', .12], [20.15, 4.62, 'paper', .18]].forEach(([x, y, c, h]) => box(x, y, .85, .38, .3, h, c, { depth: x + y + .6 })); box(20, 5.5, 0, .75, .6, .5, 'carton'); box(20.08, 5.55, .5, .6, .5, .38, 'carton'); box(19.1, 5.5, 0, .7, .55, .4, 'carton'); blk(19.1, 5.5, 20.75, 6.1); plant(12.95, 6.4, .9);
  /* Coffee bar */
  for (let a = 0; a < 5.3; a += .9) { const w = Math.min(.9, 5.3 - a), e = { n0: a > 0, n1: a + w < 5.29 }; box(22.2 + a, .15, 0, w, .9, .95, 'barf', { ...e, depth: 22.4 + a + w / 2 }); box(22.2 + a, .1, .95, w, 1, .08, 'bar', { ...e, depth: 22.45 + a + w / 2 }); }
  box(23.5, .25, 1.03, .85, .6, .6, 'steel', { depth: 24.82 }); box(23.55, .82, 1.24, .75, .05, .26, 'black', { depth: 24.87 }); cyl(23.9, .95, 1.03, .08, .12, 'cup', { inner: 'coffee', depth: 24.92 }); fx.push({ t: 'steam', x: P(23.85, .95, 1.35)[0], y: P(23.85, .95, 1.35)[1], d: 25.02 });
  egg('espresso', 'The espresso machine', 'Not on payroll. Easily the most valuable employee in the building.', boxHull(23.45, .2, .95, .95, .75, .8)); cyl(24.85, .5, 1.03, .16, .48, 'black', { inner: 'coffee', depth: 25.75 });[25.4, 25.7, 26].forEach((x, i) => cyl(x, .45, 1.03, .09, .13, i % 2 ? 'cyan' : 'cup', { depth: x + .9 }));
  box(26.35, .3, 1.03, .9, .5, .32, 'tank', { depth: 27.7, a: .55 }); cyl(26.65, .55, 1.03, .1, .07, 'orange', { depth: 27.6 }); cyl(27, .55, 1.03, .1, .07, 'gold', { depth: 27.62 }); box(21.15, 1.3, 0, .85, .85, 1.95, 'steel'); { const a = P(21.7, 2.16, 1.0), b = P(21.7, 2.16, 1.4); add(23.8, [seg(a, b, 'dark.l', 1.8)]); }
  { const o = wallX(22.4, 2.45); add(-8990, [{ ...path('M4 -20h104a12 12 0 0 1 12 12v3a12 12 0 0 1 -12 12h-104a12 12 0 0 1 -12 -12v-3a12 12 0 0 1 12 -12Z', 'dark.r', { ln: 1, L: 290, m: o }), b: [o[4] - 20, o[5] - 30, o[4] + 120, o[5] + 80] }, text('COFFEE BAR', [o[0], o[1], o[2], o[3], o[4] + 9 * C30, o[5] + 9 * S30], { f: 'white', dy: -2.6, size: 11.5, w: 600, ls: 2 })]); add(-8989, [glow(o[4] + 48, o[5] + 20, 90, 44, 'glow', .35)], { glow: 1 }); }
  add(-8990, boxSh(22.4, 0, 1.85, 4.6, .25, .06, 'desk'));[22.75, 23.4, 24.05, 25.95].forEach((x, i) => add(-8989, boxSh(x, .03, 1.91, .3, .18, .3, ['carton', 'cup', 'cyan', 'carton'][i])));
  rug(22.6, 3.2, 28.2, 5.8, 'paper.t');[[23.9, 4.4], [27, 4.4]].forEach(([x, y]) => { cyl(x, y, 0, .06, .72, 'metal', { depth: x + y - .1 }); cyl(x, y, .72, .55, .06, 'desk'); });[23, 24.2, 25.4].forEach(x => { cyl(x, 1.85, 0, .05, .68, 'metal', { depth: x + 1.75 }); cyl(x, 1.85, .68, .23, .08, 'stool'); });
  plant(29.5, 6.4, 1.1); plant(21.5, 4.6, 1); flowers(27, 4.4, .78, 'cyan', .8); prop(23.75, 4.25, 'books', .78, 28.9); cooler(21.25, 2.45);
  /* Restroom */
  box(27.85, .15, 0, 1, .6, .78, 'cab'); box(27.9, .2, .78, .9, .5, .04, 'steel'); { const c = P(28.35, .47, .82); add(29.9, [ell(c[0], c[1], 11, 6, 'win', { ln: .8 })]); } box(28.3, .2, .82, .08, .08, .22, 'metal', { depth: 29.6 }); add(-8990, [poly(faceX(27.95, 28.75, 1.15, 2.05), 'win'), edge([ring(faceX(27.95, 28.75, 1.15, 2.05))])]);
  box(29.05, .12, .35, .62, .26, .62, 'cab'); cyl(29.36, .62, 0, .17, .3, 'cab', { depth: 29.93 }); cyl(29.36, .7, .3, .3, .12, 'cab', { inner: 'win', depth: 30.11 }); plant(29.6, 3.6, .8);[[27.85, .15, 28.85, .75], [29, .1, 29.7, 1.05]].forEach(b => blk(...b)); egg('wc', 'The restroom', 'Nobody needs to go. We just wanted you to know it exists.', boxHull(27.8, .1, 0, 2.1, 1.1, 1.1));
  /* Conference room */
  rug(30.5, 1.4, 33.7, 4.7, 'az.t'); add(-8990, [poly(faceX(30.7, 33.3, 1, 2.35), 'dark.r'), edge([ring(faceX(30.7, 33.3, 1, 2.35))]), text('Q4 KICKOFF', wallX(30.95, 2.02), { f: 'white', size: 8.5, w: 600, ls: 1 }), ...[8, 12, 10, 17].map((h, k) => poly(faceX(30.95 + k * .34, 31.18 + k * .34, 1.15, 1.15 + h / 26), k === 3 ? 'good' : 'screen.l'))]);
  egg('conf', 'The conference room', 'Where a “quick sync” goes to become an hour-long meeting.', faceX(30.7, 33.3, 1, 2.35)); cyl(31.6, 3, 0, .1, .72, 'metal', { depth: 34.4 }); cyl(32.7, 3, 0, .1, .72, 'metal', { depth: 35.5 }); box(30.9, 2.25, .72, 2.5, 1.5, .08, 'desk'); blk(30.9, 2.25, 33.4, 3.75);[31.35, 32.15, 32.95].forEach(x => { chair(x, 1.95, 'S'); chair(x, 4.05, 'N'); }); chair(33.75, 3, 'W'); flowers(32.15, 3, .8, 'gold', .9); prop(31.4, 2.6, 'books', .8, 35.4); plant(33.6, .6, 1); plant(30.4, 6.4, .9);
  /* Admin */
  [10.8, 11.6, 12.4].forEach(y => { box(.15, y, 0, .7, .75, 1.25, 'cab'); add(.89 + y, [edge([.35, .75, 1.1].flatMap(z => [[...P(.855, y + .25, z), ...P(.855, y + .5, z)], ...(z > .4 ? [[...P(.855, y, z - .2), ...P(.855, y + .75, z - .2)]] : [])]), 'metal.r', 1.1)]); });
  box(.3, 16.2, 0, 1, .8, .75, 'cab'); box(.4, 16.3, .75, .8, .6, .25, 'steel'); { const c = P(0, 11.6, 2.25), m = [C30, -S30, 0, 1, c[0], c[1]]; add(-8990, [{ ...ell(0, 0, 13, 13, 'paper.t', { ln: 1.2, m }), b: [c[0] - 14, c[1] - 22, c[0] + 14, c[1] + 22] }, { ...path('M0 0V-8M0 0H6', 0, { ln: 1.4, c: 'cyan.l', m }), b: [c[0] - 14, c[1] - 22, c[0] + 14, c[1] + 22] }]); }
  SEATS['Sarah Barnes'] = ws(2.2, 11.6, 'S', { phone: 1 }); SEATS['Jake Williams'] = ws(3.6, 11.6, 'S', { phone: 1 }); SEATS['Suman Muzafar'] = ws(2.2, 12.35, 'N', { phone: 1 }); SEATS['Zubair Moeen'] = ws(3.6, 12.35, 'N', { phone: 1 }); SEATS['Shaban Ahmad'] = ws(7.15, 13.9, 'E', { phone: 1 }); SEATS['Aazim Ahmed'] = ws(7.15, 15.6, 'E', { phone: 1 });
  plant(7.4, 17.4, 1.1); rug(2, 15.2, 5.6, 17.4, 'mat.t'); cyl(3, 16.6, 0, .42, .12, 'cu1', { inner: 'paper.t' }); flowers(1, 14.2, 0, 'az', 1);
  /* BDC / CES */
  SEATS['Kendall McDuffie'] = ws(8.5, 10, 'N', { phone: 1, w: 1.5 }); SEATS['Abeera Ijlal'] = ws(9.95, 10, 'S', { phone: 1 }); SEATS['Sana Rahim'] = ws(13, 10, 'S', { phone: 1 }); SEATS['Aizah Awais'] = ws(10.6, 13.2, 'S', { phone: 1 }); ws(10.6, 13.95, 'N', { phone: 1 }); SEATS['Farrukh Abbas'] = ws(15.1, 13.4, 'E', { phone: 1 }); cooler(14.45, 9.3);
  { const x = 15.3, y = 10.2; cyl(x, y, 0, .25, .05, 'metal'); add(x + y, [seg(P(x, y, .05), P(x, y, 1.3), 'metal.r', 2.4)]); box(x - .06, y - .6, 1.1, .08, 1.2, .75, 'dark', { depth: x + y + .1 }); fx.push({ t: 'bars', q: (i, v) => faceY(y - .42 + i * .36, y - .22 + i * .36, 1.2, 1.2 + v * .55, x + .025), d: x + y + .2, x: P(x, y, 1.5)[0], y: P(x, y, 1.5)[1] }); }
  plant(8.5, 17.4, 1); plant(15.4, 17.4, 1); rug(9.6, 15.4, 14.4, 17.2, 'az.t'); flowers(14.6, 9.6, 0, 'gold', 1);
  /* Accounting */
  SEATS['Trae Thompson'] = ws(17.6, 11.6, 'S', { calc: 1 }); SEATS['Ijaz Qayyum'] = ws(19, 11.6, 'S', { calc: 1 }); SEATS['Anum Durrani'] = ws(17.6, 12.35, 'N', { calc: 1 }); SEATS['Haleigh Hogge'] = ws(19, 12.35, 'N', { calc: 1 }); SEATS['Aqeel Yaqoob'] = ws(22.6, 12.4, 'E', { calc: 1 }); SEATS['Zirva Ahad'] = ws(22.6, 14.2, 'E', { calc: 1 }); SEATS['Keri Williams'] = ws(19, 15.7, 'S', { calc: 1, w: 1.8 }); ws(22.6, 16, 'E', { calc: 1 });
  [15.2, 16].forEach(y => box(16.15, y, 0, .7, .75, 1.25, 'cab')); box(16.2, 16.85, 0, .65, .65, .8, 'safe'); { const p = P(16.85, 17.2, .45); add(34.1, [ell(p[0], p[1], 4, 4, 'steel.t', { ln: 1 })]); } cooler(16.25, 9.35);
  box(22.9, 10, 0, .06, 1.2, 1.7, 'paper', { depth: 33.5 }); add(33.6, [.35, .55, .45, .8].flatMap((v, i) => [poly(faceY(10.12 + i * .25, 10.29 + i * .25, .7, .7 + v * .8, 22.965), i === 3 ? 'good' : 'az.l'), edge([ring(faceY(10.12 + i * .25, 10.29 + i * .25, .7, .7 + v * .8, 22.965))], 0, .6)])); plant(23, 17.4, 1);
  /* Lobby */
  rug(24.6, 12.6, 31.4, 16.6, 'az.t'); for (let a = 0; a < 3.4; a += .85) { const e = { n0: a > 0, n1: a < 2.5 }; box(25 + a, 10.3, 0, .85, .7, 1.05, 'barf', { ...e }); box(25 + a, 10.3, 1.05, .85, .7, .05, 'bar', { ...e, depth: 36.1 + a }); }
  chair(26.7, 10.05, 'S'); flowers(25.35, 10.65, 1.1, 'gold', .8); prop(27.9, 10.6, 'books', 1.1, 39.6); SEATS['Kelly Thrasher'] = [26.7, 10.2, 'S']; kiosk(24.4, 15.6, 1.3, true); cooler(30.25, 10.55);
  { box(23.62, 12.4, 0, .7, 1.7, .62, 'cab', { depth: 38.4 }); box(23.66, 12.44, .62, .62, 1.62, .78, 'tank', { depth: 38.44 }); add(38.45, [poly(faceY(12.44, 14.06, .62, .72, 24.285), 'sand.t')]); items[items.length - 2].wall = { x0: 23.62, y0: 12.4, x1: 24.32, y1: 14.1, z0: 0, h: 1.45 }; blk(23.62, 12.4, 24.32, 14.1);
    fx.push({ t: 'tank', X: 24.285, d: 38.46, x: P(24.285, 13.25, 1)[0], y: P(24.285, 13.25, 1)[1], p: (y, z) => P(24.285, y, z) }); const g = P(25, 13.25), c = P(24.28, 13.25, 1); add(-3950, [glow(g[0], g[1], 60, 32, 'glow', .3)], { glow: 1 }); add(38.47, [glow(c[0], c[1], 40, 36, 'glow', .22)], { glow: 1 }); egg('fish', 'The lobby aquarium', 'The only team members with zero deadlines. Kazmi likes to stop by and say hi to them.', boxHull(23.62, 12.4, 0, .7, 1.7, 1.45)); }
  box(27.2, 13.8, 0, 1.1, 1.3, .36, 'desk'); blk(27.2, 13.8, 28.3, 15.1); box(27.35, 13.95, .36, .48, .36, .02, 'orange', { depth: 42.6 }); box(27.5, 14.05, .38, .48, .36, .02, 'cyan', { depth: 42.85 }); box(27.75, 14.55, .36, .4, .42, .02, 'gold', { depth: 43.6 }); flowers(28.05, 14, .36, 'az', .8); egg('mags', 'Lobby magazines', 'Technically for guests. Mostly read by whoever is waiting on the espresso machine.', boxHull(27.2, 13.8, 0, 1.1, 1.3, .7));
  { box(25.75, 17.92, 0, .12, .12, 2.25, 'cab'); box(28.15, 17.92, 0, .12, .12, 2.25, 'cab'); box(25.9, 17.95, 0, 1.1, .05, 2, 'tank', { a: .3 }); box(27.03, 17.95, 0, 1.1, .05, 2, 'tank', { a: .3 }); box(25.75, 17.92, 2.05, 2.52, .12, .3, 'sign', { depth: 45.4 }); add(45.5, [text('WELCOME', wallX(26.15, 2.12, 18.05), { f: 'white', size: 9, w: 600, ls: 2.4 })]); add(-3989, [poly(quad(25.6, 17.35, 28.4, 17.95), 'steel.t'), edge([ring(quad(25.6, 17.35, 28.4, 17.95))], 0, .7)]); }
  box(32.6, 12.8, 0, .85, 2.6, .42, 'sofa'); box(33.1, 12.8, .42, .35, 2.6, .5, 'sofa', { depth: 47.2 }); box(32.7, 13.3, .42, .25, .55, .32, 'cu1', { depth: 46.5 }); box(32.7, 14.4, .42, .25, .55, .32, 'cu2', { depth: 47.6 });
  box(30, 9.6, 0, .9, .6, 1.9, 'cab');[0, 1, 2].forEach(k => add(40.7 + k * .01, [edge([[...P(30.04, 10.205, .5 + k * .5), ...P(30.86, 10.205, .5 + k * .5)]], 0, .9)])); plant(33.5, 9.7, 1.3); plant(24, 17.5, 1.1); plant(33.5, 17.4, 1); plant(31, 17.4, 1); flowers(28.6, 17.5, 0, 'gold', 1); flowers(25.3, 17.5, 0, 'az', 1);
  for (const n in PROPS) { const s = SEATS[n]; if (s && s.spots) PROPS[n].forEach((t, i) => { const q = s.spots[i]; if (q && t !== 'none') prop(q[0], q[1], t, .79, s.spots.dd + .07 + i * .001); }); }
  toyCar('toy1', 1.6, .3, .62, 'toy1', 'Toy car on Kazmi’s credenza', 'Right under the lo-fi screen. Probably a gift from a dealer.'); toyCar('toy2', 20, 4.3, .85, 'toy2', 'Toy car on the cutting table', 'Creative uses it as a paperweight. Allegedly.'); toyCar('toy3', 27.6, 10.5, 1.1, 'toy1', 'Toy car at reception', 'Kelly’s desk buddy. Do not take it.');
  toyCar('toy4', 32.55, 2.55, .8, 'toy3', 'Toy car in the conference room', 'Someone fidgets with it in every meeting.'); toyCar('toy5', 20.15, 15.85, .79, 'toy2', 'Toy car on Keri’s desk', 'Accounting’s official mascot. It has never once been over budget.'); toyCar('toy6', 4.9, 15.9, 0, 'toy3', 'Toy car on the Admin rug', 'Trouble knocked it off a desk. Classic Trouble.');
  egg('screens', 'Kazmi’s screens', 'Four dashboards and one rainy lo-fi stream. Very serious business, very chill soundtrack.', faceX(.5, 4.4, .92, 2.48)); zo = 0; egg('sign', 'The afternoon lap', 'See people strolling down the sidewalk? That’s a real PROCARMA thing. Fresh air, then back to work.', boxHull(20.4, 18.15, -.45, 3.4, .42, .85)); egg('cat', 'Trouble', 'Sarah’s cat and unofficial member of the Admin team. The name checks out. Specialties: naps, desk inspections and sitting on keyboards.', null); zo = L;
  LIGHTS.forEach(([x, y, z, d, lit]) => { const p = P(x, y, z); add(d, [glow(p[0], p[1], 22, 17, 'glow', lit ? .3 : .16)], { glow: 1, night: lit ? 0 : 1 }); }); zo = 0;
  [[.6, .15, 4, .75], [.12, 2.2, .57, 4.8], [2.2, 3.6, 4.8, 4.6], [5, 5.1, 5.8, 5.9], [6.9, .2, 8.5, 1], [11.1, 5.8, 12, 6.7], [10.85, .15, 12.25, .75], [18.65, 1.75, 19.15, 2.25], [22.15, .1, 27.55, 1.05], [21.15, 1.3, 22, 2.15], [23.4, 3.9, 24.4, 4.9], [26.5, 3.9, 27.5, 4.9], [22.8, 1.65, 23.2, 2.05], [24, 1.65, 24.4, 2.05], [25.2, 1.65, 25.6, 2.05], [.15, 10.8, .85, 13.15], [.3, 16.2, 1.3, 17], [15, 9.6, 15.6, 10.8], [16.15, 15.2, 16.85, 16.75], [16.2, 16.85, 16.85, 17.5], [22.85, 10, 23, 11.2], [25, 10.3, 28.4, 11], [32.6, 12.8, 33.45, 15.4], [30, 9.6, 30.9, 10.2], [0, 17.97, 25.8, 18.06], [28.22, 17.97, FW, 18.06], [FW - .03, 0, FW + .06, 18.06]].forEach(b => blk(...b));
  return finish();
}
const PROPS = { 'Farwah Zaidi': ['flower', 'books'], 'Isabella Salazar': ['none', 'camera'], 'Keri Williams': ['trophy', 'frame'], 'Irfan Ahmed': ['succulent', 'headphones'], 'Azhar Iqbal': ['headphones', 'books'], 'Muhammad T.': ['succulent', 'stickies'], 'Umar': ['headphones', 'snack'], 'Shahzad': ['books', 'succulent'], 'Owen Smith': ['frame', 'snack'], 'Kendall McDuffie': ['succulent', 'frame'], 'Sarah Barnes': ['frame', 'flower'], 'Jake Williams': ['snack', 'stickies'], 'Trae Thompson': ['books'], 'Haleigh Hogge': ['flower', 'stickies'], 'Farrukh Abbas': ['frame', 'trophy'], 'Abeera Ijlal': ['succulent'], 'Sana Rahim': ['flower'], 'Aizah Awais': ['stickies'], 'Shaban Ahmad': ['books', 'stickies'], 'Aazim Ahmed': ['headphones'], 'Zubair Moeen': ['books', 'snack'], 'Suman Muzafar': ['succulent', 'frame'], 'Aqeel Yaqoob': ['frame'], 'Ijaz Qayyum': ['succulent'], 'Anum Durrani': ['flower', 'frame'], 'Zirva Ahad': ['stickies', 'succulent'] };

/* sorts the scene, measures every item and files it in a coarse grid so people can find what stands in front of them */
function finish() {
  // a thin wall is cut into short pieces; each one is slotted between what stands behind it and what stands in front of it
  const bb = q => q.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]), solid = items.filter(i => i.wall && i.sil); solid.forEach(i => i.bb = bb(i.sil));
  for (const w of solid) if (w.thin) { let lo = -1e9, hi = 1e9; const a = w.wall, A = w.bb; for (const o of solid) { if (o === w || o.thin) continue; const b = o.wall, B = o.bb; if (B[0] > A[2] || B[2] < A[0] || B[1] > A[3] || B[3] < A[1]) continue; const X = w.thin === 'y', gap = X ? (b.x1 <= a.x0 + .03 ? a.x0 - b.x1 : b.x0 >= a.x1 - .03 ? -(b.x0 - a.x1) - 1e-6 : null) : (b.y1 <= a.y0 + .03 ? a.y0 - b.y1 : b.y0 >= a.y1 - .03 ? -(b.y0 - a.y1) - 1e-6 : null); if (gap == null || Math.abs(gap) > 1.7) continue; if (gap >= 0) lo = Math.max(lo, o.d + .1); else hi = Math.min(hi, o.d - .02); } w.d = lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, w.d)); }
  items.sort((a, b) => a.d - b.d); const depth = [], walls = [], grid = new Map(), CS = 60;
  items.forEach((it, i) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const ex = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
    for (const s of it.sh) {
      if (s.k === 0) s.q.forEach(p => ex(p[0], p[1])); else if (s.k === 5) s.q.forEach(q => q.forEach(p => ex(p[0], p[1]))); else if (s.k === 1) s.e.forEach(l => { for (let j = 0; j < l.length; j += 2) ex(l[j], l[j + 1]); });
      else if (s.k === 2) { if (s.b) { ex(s.b[0], s.b[1]); ex(s.b[2], s.b[3]); } } else if (s.k === 3) { ex(s.m[4], s.m[5] - 14); ex(s.m[4] + s.s.length * 9, s.m[5] + s.s.length * 5); } else { ex(s.cx - s.rx, s.cy - s.ry); ex(s.cx + s.rx, s.cy + s.ry); }
      if (s.k === 1) s.Ls = s.e.map(l => { let n = 0; for (let j = 2; j < l.length; j += 2) n += Math.hypot(l[j] - l[j - 2], l[j + 1] - l[j - 1]); return n; });
    }
    it.b = [x0, y0, x1, y1]; it.i = i; depth.push(it.d); if (it.sil) { it.silP = new Path2D(); it.sil.forEach((p, j) => j ? it.silP.lineTo(p[0], p[1]) : it.silP.moveTo(p[0], p[1])); it.silP.closePath(); }
    if (it.wall) { const w = it.wall, z = it.zo; walls.push({ i, ...w, sx0: x0, sx1: x1, sy0: y0, sy1: y1 }); }
    if (it.d > 0 && !it.glow && !it.lab && !it.fine) for (let gx = Math.floor(x0 / CS); gx <= Math.floor(x1 / CS); gx++) for (let gy = Math.floor(y0 / CS); gy <= Math.floor(y1 / CS); gy++) { const k = gx * 1000 + gy; grid.has(k) ? grid.get(k).push(i) : grid.set(k, [i]); }
  });
  const near = (b, from) => { const s = new Set(); for (let gx = Math.floor(b[0] / CS); gx <= Math.floor(b[2] / CS); gx++) for (let gy = Math.floor(b[1] / CS); gy <= Math.floor(b[3] / CS); gy++) { const a = grid.get(gx * 1000 + gy); if (a) for (const i of a) if (i >= from) { const c = items_[i].b; if (c[0] < b[2] && c[2] > b[0] && c[1] < b[3] && c[3] > b[1]) s.add(i); } } return s; };
  const items_ = items; return { skin: SKIN, lift: LIFT, items, depth, walls, near, fx, SEATS, CARS, EGGS, BL };
}

/* ---------- people: small block figures drawn straight to the canvas. Local axes: x = their right, y = forward, z = up, 1 unit = 1 px ---------- */
const TEAM = team.map(p => ({ ...p }));   // copy: the scene writes seats and poses onto these
const LOOK = {
  'Mudassir Kazmi': { skin: 2, hair: 'dark', beard: 1 }, 'Farwah Zaidi': { skin: 1, hijab: '#8E6A96' }, 'Sarah Barnes': { skin: 0, hair: 'auburn', long: 21, glasses: 1, dress: 1 }, 'Jake Williams': { skin: 0, hair: 'light', beard: 1 }, 'Suman Muzafar': { skin: 1, hair: 'dark', long: 20 },
  'Shaban Ahmad': { skin: 2, hair: 'black', beard: 1, glasses: 1 }, 'Aazim Ahmed': { skin: 2, hair: 'black', beard: 1 }, 'Zubair Moeen': { skin: 1, hair: 'black', beard: 1 }, 'Irfan Ahmed': { skin: 2, hair: 'black', beard: 1, glasses: 1 }, 'Azhar Iqbal': { skin: 1, hair: 'grey', beard: 1 },
  'Muhammad T.': { skin: 2, hair: 'black', beard: 1 }, 'Umar': { skin: 2, hair: 'dark' }, 'Shahzad': { skin: 1, hair: 'dark' }, 'Marcus Parrish': { skin: 0, hair: 'light', beard: 1 }, 'Owen Smith': { skin: 0, hair: 'brown', beard: 1, long: 20 }, 'Aravind Menon': { skin: 3, hair: 'black', beard: 1 },
  'Isabella Salazar': { skin: 2, hair: 'dark', long: 20 }, 'Kendall McDuffie': { skin: 1, hair: 'black', long: 20 }, 'Kelly Thrasher': { skin: 0, hair: 'dark', long: 19 }, 'Farrukh Abbas': { skin: 2, hair: 'grey' }, 'Abeera Ijlal': { skin: 1, hair: 'black', long: 18 }, 'Sana Rahim': { skin: 1, hair: 'dark', long: 18 }, 'Aizah Awais': { skin: 1, hijab: '#9C3D6B', glasses: 1 },
  'Keri Williams': { skin: 0, hair: 'dark', long: 18 }, 'Trae Thompson': { skin: 5, hair: 'black' }, 'Haleigh Hogge': { skin: 0, hair: 'light', long: 20, glasses: 1 }, 'Aqeel Yaqoob': { skin: 2, hair: 'black', beard: 1 }, 'Ijaz Qayyum': { skin: 3, hair: 'black', beard: 1 }, 'Anum Durrani': { skin: 1, hair: 'black', long: 18 }, 'Zirva Ahad': { skin: 1, hair: 'brown', long: 19 },
};
const SKINS = ['#f2d3bd', '#e8be9c', '#d9a47f', '#c68a63', '#a26a47', '#7e4e35'], HAIR = { light: '#9c7a54', dark: '#2a2321', brown: '#5c3b28', auburn: '#8a4a2b', grey: '#9aa0a3', black: '#1b1a1c' };
function tones(o, C) {   // a person's colors in the current look
  if (o._t && o._tc === C) return o._t; const D = C.dark, t = {}, set = (k, c, s, h) => { t[k] = c; t[k + 'S'] = s || shade(c, -.2); t[k + 'T'] = h || shade(c, .16); };
  if (C.skin === 'line') {
    if (D) { set('skin', '#1b3d45', '#132e35', '#24505a'); set('hair', '#54737b', '#3f5c64', '#6a8991'); set('top', '#0a6388', '#084d6b', '#0c7aa6'); set('pants', '#12313a', '#0c252c', '#1a3f49'); set('shoe', '#54737b'); t.ink = '#e4eef0'; t.cheek = 0; }
    else { set('skin', '#ffffff', '#e6ebf0', '#ffffff'); set('hair', '#7b8996', '#66727e', '#919eaa'); set('top', '#bdeafd', '#93dbf8', '#d9f4ff'); set('pants', '#dfe5ea', '#c9d2da', '#eef1f4'); set('shoe', '#66727e'); t.ink = '#35414d'; t.cheek = 0; }
    if (o.hair === 'light' || o.hair === 'grey' || o.hair === 'auburn') set('hair', D ? '#8ea6ac' : '#b9c3cc', D ? '#728c93' : '#a0acb7', D ? '#a9bec4' : '#d0d8df'); if (o.hijab) set('hij', D ? '#2f5660' : '#c3cdd6', D ? '#23454e' : '#a9b5c0', D ? '#3d6974' : '#d9e0e6'); t.head = '#00b8ff';
  } else {
    const n = c => D ? mix(c, '#0a3a4e', .14) : c, dc = DEPT[o.dept]; set('skin', n(SKINS[o.skin]), n(shade(SKINS[o.skin], -.14)), n(shade(SKINS[o.skin], .12))); set('hair', n(C.skin === 'color' ? mix(HAIR[o.hair || 'dark'], '#0e4a60', .28) : HAIR[o.hair || 'dark'])); set('top', n(dc)); let h = 7; for (const c of o.name) h = (h * 31 + c.charCodeAt(0)) | 0; set('pants', n((h >>> 3) & 1 ? '#22404e' : '#c3d6de')); set('shoe', n('#16323e'));
    if (o.dress) set('pants', t.skin, t.skinS, t.skinT); if (o.hijab) set('hij', n(C.skin === 'game' ? o.hijab : (o.name[0] === 'F' ? '#21a3dd' : '#126f8d'))); t.ink = '#16242b'; t.cheek = 1; t.head = '#00b8ff';
  }
  t.skinD = shade(t.skin, -.28); t.white = C.lite; o._t = t; o._tc = C; return t;
}
const Q3 = (x, y, z) => [(x - y) * C30, (x + y) * S30 - z];
function softPoly(c, q, r) { const n = q.length; c.beginPath(); for (let i = 0; i < n; i++) { const p = q[i], a = q[(i - 1 + n) % n], b = q[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1, lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, k = Math.min(r, la / 2, lb / 2); const s = [p[0] + (a[0] - p[0]) * k / la, p[1] + (a[1] - p[1]) * k / la], e = [p[0] + (b[0] - p[0]) * k / lb, p[1] + (b[1] - p[1]) * k / lb]; i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); c.quadraticCurveTo(p[0], p[1], e[0], e[1]); } c.closePath(); }
const P2 = new Map(), p2 = d => { let p = P2.get(d); if (!p) P2.set(d, p = new Path2D(d)); return p; };
/* pose: walk phase, sitting, back view, mug, breathing */
function drawPerson(c, o, C, ps) {
  const t = tones(o, C), LN = C.lna > 0, back = ps.back, dress = o.dress; c.lineJoin = c.lineCap = 'round';
  const fill = (q, f, r) => { softPoly(c, q, r); c.fillStyle = f; c.fill(); }, line = (w = 1) => { if (LN) { c.globalAlpha = ps.a * Math.min(1, C.lna + .12); c.strokeStyle = C.ln; c.lineWidth = ps.lw * w; c.stroke(); c.globalAlpha = ps.a; } };
  const B = (x0, y0, z0, w, d, h, k, r = 1.2, no = 0) => { const x1 = x0 + w, y1 = y0 + d, z1 = z0 + h, F = t[k] || k, S_ = t[k + 'S'] || shade(k, -.2), T_ = t[k + 'T'] || shade(k, .14), A = Q3(x0, y1, z0), b = Q3(x1, y1, z0), cc = Q3(x1, y0, z0), A2 = Q3(x0, y1, z1), B2 = Q3(x1, y1, z1), C2 = Q3(x1, y0, z1), D2 = Q3(x0, y0, z1); fill([A, b, cc, C2, D2, A2], S_, r); if (!(no & 4)) line(); if (!(no & 1)) fill([A2, B2, C2, D2], T_, r * .8); fill([A, b, B2, A2], F, r * .8); if (LN && !(no & 2)) { c.beginPath(); c.moveTo(...A2); c.lineTo(...B2); c.lineTo(...C2); c.moveTo(...B2); c.lineTo(...b); line(.6); } };
  const plane = (f, m) => { c.save(); c.transform(...m); f(); c.restore(); }, front = (Y, f) => plane(f, [C30, S30, 0, 1, -Y * C30, Y * S30]), side = (X, f) => plane(f, [-C30, S30, 0, 1, X * C30, X * S30]);
  const pf = (d, f) => { c.fillStyle = f; c.fill(p2(d)); }, pst = (d, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.stroke(p2(d)); }, off = (fw, up, f) => { c.save(); c.translate(-C30 * fw, S30 * fw - up); f(); c.restore(); };
  const s = ps.walk ? Math.sin(ps.ph * 6.2832) : 0;
  if (!ps.sit && !ps.bust) { c.fillStyle = '#04222c'; c.globalAlpha = ps.a * .13; c.beginPath(); c.ellipse(0, 0, 12, 5.4, 0, 0, 7); c.fill(); c.globalAlpha = ps.a; }
  if (!ps.sit && !ps.bust) [[-5.6, 1], [1.5, -1]].forEach(([x, g]) => off(3.2 * s * g, 1.6 * Math.max(0, s * g), () => { B(x + .2, -1.6, 3.4, 3.8, 3.4, 13.8, 'pants', 2, 1); B(x, back ? -4.4 : -2.2, 0, 4.2, 6.8, 3.4, 'shoe', 2.2); }));
  c.save(); c.translate(0, (ps.sit ? 3 : 0) - (ps.walk ? 1.1 * Math.abs(s) : 0) + ps.br);
  if (o.long && !o.hijab) B(-8.4, -5.6, 49 - o.long, 16.8, 5.2, o.long + 1, 'hair', 5, 3);
  const hand = (x, z) => B(x + .3, -1.5, z + .4, 3, 3.2, 3.4, 'skin', 3, 2), arm = (x, g) => off(-2.4 * s * g, 0, () => { B(x + .5, -1.1, 20.8, 2.4, 2.4, 6.4, 'skin', 2, 3); hand(x - .1, 16.6); B(x + .2, -1.5, 26.8, 3, 3, 7.4, 'top', 2.6, 2); });
  arm(-10.8, 1); B(-7.4, -3.2, 17, 14.8, 6.4, 18, 'top', 4);
  if (dress) { fill([Q3(9.3, 4.4, 8.6), Q3(9.3, -4.4, 8.6), Q3(7.4, -3.2, 17.6), Q3(7.4, 3.2, 17.6)], t.topS, 1.6); line(); fill([Q3(-9.3, 4.4, 8.6), Q3(9.3, 4.4, 8.6), Q3(7.4, 3.2, 17.6), Q3(-7.4, 3.2, 17.6)], t.top, 1.8); line(); }
  if (!back) front(3.2, () => { pf('M-3.4 -35.8L0 -31.4L3.4 -35.8Z', t.skinS); pf('M-4.8 -36.3L-.7 -32.2L-2.5 -36.3ZM4.8 -36.3L.7 -32.2L2.5 -36.3Z', t.topT); pf('M3.6 -30.9L5.6 -29.75V-27.45L3.6 -26.3L1.6 -27.45V-29.75Z', C.skin === 'line' ? '#00b8ff' : '#ffffff'); });
  if (ps.cup && !back) { B(7.8, -1.7, 26.5, 3.4, 3.4, 8, 'top', 1.6); B(8.05, -1.4, 24.6, 2.9, 8.2, 2.9, 'skin', 1.3); off(5, 0, () => { hand(7.8, 23.2); B(7.7, 2.4, 27.4, 4, 4, 5.4, C.lite, 1); }); } else arm(7.8, -1);
  // head
  const X = 7.6, Y = 4.8, e = -46.8, soft = C.skin === 'color' ? 4 : 0; B(-2, -1.6, 35, 4, 3.2, 4.4, t.skinS, 1.6, 3); if (o.headset) B(-12.4, -2, 42, 2, 4, 6.4, t.head, 2.4, 2); B(-X, -Y, 39.4, X * 2, Y * 2, 13.2, 'skin', 5); B(X - .4, -1.9, 42.6, 1.5, 2.8, 4.4, t.skinS, 1.2, soft | 3);
  if (!back) {
    front(Y, () => {
      if (t.cheek) { c.globalAlpha = ps.a * .32; pf('M-7.8 -42.4a1.8 1.3 0 1 0 3.6 0a1.8 1.3 0 1 0 -3.6 0M4.2 -42.4a1.8 1.3 0 1 0 3.6 0a1.8 1.3 0 1 0 -3.6 0', '#f29b8a'); c.globalAlpha = ps.a; }
      pst(`M-5.8 ${e - 3.2}q1.8 -1.3 3.6 -.1M2.2 ${e - 3.3}q1.8 -1.2 3.6 .1`, o.hijab ? t.ink : t.hairS, 1.5);
      if (ps.blink) pst(`M-5.2 ${e}h2.6M2.6 ${e}h2.6`, t.ink, 1); else { c.fillStyle = t.ink; c.beginPath(); c.ellipse(-3.9, e, 1.4, 1.8, 0, 0, 7); c.ellipse(3.9, e, 1.4, 1.8, 0, 0, 7); c.fill(); c.fillStyle = C.dark && C.skin === 'line' ? '#0a1e23' : '#fff'; c.beginPath(); c.arc(-3.45, e - .7, .55, 0, 7); c.arc(4.35, e - .7, .55, 0, 7); c.fill(); }
      if (o.beard) { pf('M-8.4 -45.4V-40.8Q-8.4 -35.2 0 -34.8Q8.4 -35.2 8.4 -40.8V-45.4Q7 -41.4 4.4 -41.2Q2 -42 0 -41Q-2 -42 -4.4 -41.2Q-7 -41.4 -8.4 -45.4Z', t.hair); pst('M-2.2 -39Q0 -37.6 2.2 -39', C.skin === 'line' ? t.skinT : shade(t.hair, -.45), 1.1); } else pst('M-2.6 -40.2Q0 -37.7 2.6 -40.2', C.skin === 'line' ? t.ink : '#8a4436', 1.3);
      if (o.glasses) { c.fillStyle = 'rgba(255,255,255,.18)'; c.strokeStyle = t.ink; c.lineWidth = 1.1; c.fill(p2('M-6.7 -49.1h5.5v4.6h-5.5ZM1.2 -49.1h5.5v4.6h-5.5Z')); c.stroke(p2('M-6.7 -49.1h5.5v4.6h-5.5ZM1.2 -49.1h5.5v4.6h-5.5ZM-1.2 -47.2H1.2')); }
    });
    B(-.95, Y - .4, 43.2, 1.9, 2.1, 3, 'skin', .9, soft | 2);
    if (o.beard) side(X, () => pf('M4.7 -45.4V-40.4Q4.6 -36.2 1.9 -36L.9 -41.4Q2.2 -44.6 4.7 -45.4Z', t.hairS)); if (o.glasses) side(X, () => pst('M4.3 -47.4H-.4', t.ink, 1.1));
  }
  if (o.hijab) {
    const x = X + .9, yf = Y + .7, yb = -Y - 1.1, zb = 33.4, zt = 56, q = [Q3(-x, yf, zb), Q3(x, yf, zb), Q3(x, yb, zb), Q3(x, yb, zt), Q3(-x, yb, zt), Q3(-x, yf, zt)];
    softPoly(c, q, 7.5); if (!back) { const h = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; h.push(Q3(6.1 * Math.cos(a), Y + .25, 45.4 + 7.4 * Math.sin(a))); } h.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
    const gr = c.createLinearGradient(-x * C30 - yf * C30, 0, (x - yb) * C30, 0); gr.addColorStop(0, t.hijT); gr.addColorStop(.5, t.hij); gr.addColorStop(1, t.hijS); c.fillStyle = gr; c.fill('evenodd'); line();
  } else {
    B(-X - .5, -Y - .5, 49, X * 2 + 1, Y * 2 + 1, 8, 'hair', 4.5, 2);
    if (!back) front(Y, () => { c.save(); c.scale(.88, 1); pf(o.long ? 'M-9 -37.6V-54Q-9 -57.6 -5.6 -57.6H5.8Q9 -57.6 9 -54V-37.6H6.4V-49.6Q4 -52.2 1 -52.6Q-1 -50.4 -4.6 -50.8Q-6.4 -50.6 -6.4 -48.6V-37.6Z' : 'M-8.8 -44.6V-54Q-8.8 -57.6 -5.6 -57.6H5.8Q9 -57.6 9 -54V-47Q8 -50.6 5.4 -51.4Q1.6 -52.4 -2.4 -50.6Q-5.6 -50.8 -7.2 -48.4Q-8.2 -47 -8.8 -44.6Z', t.hair); c.restore(); });
    else front(Y, () => pf(`M-8 -58.2H8V${o.long ? -36 + (o.long - 16) : -39.5}Q8 ${o.long ? -34 + (o.long - 16) : -37.5} 5 ${o.long ? -34 + (o.long - 16) : -37.5}H-5Q-8 ${o.long ? -34 + (o.long - 16) : -37.5} -8 ${o.long ? -36 + (o.long - 16) : -39.5}Z`, t.hair));
    side(X, () => { c.save(); c.scale(.62, 1); pf(o.long ? 'M7.6 -56.6H-7.6V-36Q-7.6 -33 -4.6 -33H-1Q1.4 -33 1.4 -36V-49Q4 -52 7.6 -50.4Z' : back ? 'M7.6 -56.6H-7.6V-40H7.6Z' : 'M7.6 -56.6H-7.6V-44.4Q-7.6 -42.4 -5.6 -43.2L-2.8 -45.8Q-.4 -49.4 3.6 -49.8Q6.4 -50 7.6 -51.4Z', t.hairS); c.restore(); });
  }
  if (o.headset) { c.beginPath(); const a = Q3(-11.4, 0, 47), b = Q3(-11.6, 0, 61), m = Q3(0, 0, 61.2), d = Q3(11.6, 0, 61), f = Q3(11.4, 0, 47); c.moveTo(...a); c.quadraticCurveTo(...b, ...m); c.quadraticCurveTo(...d, ...f); c.strokeStyle = t.head; c.lineWidth = 1.9; c.stroke(); B(10.4, -2, 42, 2, 4, 6.4, t.head, 2.4, 2); if (!back) { const g = Q3(11, 1.6, 42.6), h = Q3(10.4, 7.4, 40), i = Q3(4.2, 7.6, 40.6); c.beginPath(); c.moveTo(...g); c.quadraticCurveTo(...h, ...i); c.lineWidth = 1.2; c.stroke(); c.fillStyle = t.head; c.beginPath(); c.arc(i[0], i[1], 1.4, 0, 7); c.fill(); } }
  c.restore();
}
/* Trouble, the office cat */
function drawCat(c, o, C, ps) {
  const L = C.skin === 'line', D = C.dark, a = L ? (D ? '#2f5660' : '#ffffff') : '#f2994a', b = L ? (D ? '#1b3d45' : '#e3e8ed') : '#e0863a', w = L ? (D ? '#4a727c' : '#ffffff') : '#ffffff', k = L ? (D ? '#e4eef0' : '#35414d') : '#1b2a30', s = ps.walk ? Math.sin(ps.ph * 6.2832) : 0, st = () => { if (C.lna > 0) { c.strokeStyle = C.ln; c.globalAlpha = ps.a * C.lna; c.lineWidth = ps.lw; c.stroke(); c.globalAlpha = ps.a; } }, el = (x, y, rx, ry, f) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = f; c.fill(); };
  c.lineCap = c.lineJoin = 'round'; c.globalAlpha = ps.a * .12; el(0, 0, 9, 3.2, '#04222c'); c.globalAlpha = ps.a; c.save(); c.scale(-1, 1); if (ps.sleep) { c.translate(0, 3); c.scale(1, .9); }
  const tl = Math.sin(ps.t * (ps.sleep ? 1.2 : 2.8)) * 2; c.beginPath(); c.moveTo(7, -6); c.quadraticCurveTo(15, -8, 14 + tl, -17); if (C.lna > 0) { c.strokeStyle = C.ln; c.lineWidth = 3 + ps.lw * 2; c.stroke(); } c.strokeStyle = a; c.lineWidth = 3; c.stroke();
  if (!ps.sleep) [[-3.8, 1], [-.3, -1], [3.7, -1], [6.7, 1]].forEach(([x, g], i) => { c.save(); c.translate(x, -4); c.rotate(s * g * .25); c.beginPath(); c.rect(-1.2, 0, 2.4, 5); c.fillStyle = i % 2 ? a : b; c.fill(); st(); c.restore(); });
  el(1, -6.5, 8.5, 4.6, a); st(); el(-1.5, -4.2, 5.4, 1.9, w); el(-6.5, -11, 5, 5, a); st(); c.fillStyle = a; c.beginPath(); c.moveTo(-10.5, -14); c.lineTo(-10, -19); c.lineTo(-7, -15.4); c.closePath(); c.moveTo(-6, -15.6); c.lineTo(-3, -19); c.lineTo(-2.5, -13.6); c.closePath(); c.fill(); st(); el(-6.8, -9, 2.6, 1.9, w);
  c.strokeStyle = k; c.fillStyle = k; c.lineWidth = .9; if (ps.sleep) c.stroke(p2('M-9.6 -11.3q1.1 1 2.2 0M-6.1 -11.3q1.1 1 2.2 0')); else { c.beginPath(); c.arc(-8.5, -11.5, .95, 0, 7); c.arc(-5, -11.5, .95, 0, 7); c.fill(); } el(-6.8, -9.4, .7, .6, '#00b8ff'); c.restore();
}

/* ---------- small moving details ---------- */
function drawFx(c, f, C, t, lw) {
  if (f.t === 'led') { c.globalAlpha = Math.sin((t + f.ph) * 3.9) > -.3 ? 1 : .25; c.fillStyle = f.ph % 1.1 < .37 ? C.good : '#00b8ff'; c.beginPath(); c.arc(f.x, f.y, 1.4, 0, 7); c.fill(); c.globalAlpha = 1; }
  else if (f.t === 'steam') { c.strokeStyle = C.skin === 'line' && !C.dark ? '#9ba6b1' : '#ffffff'; c.lineWidth = 1.5; c.lineCap = 'round'; const a = .55 + .35 * Math.sin(t * 2.1); c.globalAlpha = a; c.translate(f.x, f.y - 2 * a); c.stroke(p2('M-2 0q-4 -6 0 -12q4 -6 0 -12M4 1q-4 -6 0 -11q4 -6 0 -11')); c.globalAlpha = 1; }
  else if (f.t === 'flag') { c.save(); c.transform(C30, S30 + Math.sin(t * 2.1) * .05, 0, 1, f.x, f.y); const L = C.skin === 'line', r = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x, y, w, h); }; r(.6, 0, 7, 12, L ? '#00b8ff' : '#0e3f8c'); r(7.6, 0, 10, 6, '#ffffff'); r(7.6, 6, 10, 6, L ? (C.dark ? '#54737b' : '#b9c3cc') : '#bf2a3c'); c.fillStyle = '#ffffff'; c.fill(p2('M4.1 3.2l.8 2.3h2.4l-1.95 1.4.75 2.3-2-1.45-2 1.45.75-2.3-1.95-1.4h2.4z')); if (C.lna) { c.strokeStyle = C.ln; c.lineWidth = lw * .8; c.strokeRect(.6, 0, 17, 12); } c.restore(); }
  else if (f.t === 'bars') [.6, .9, .45].forEach((v, i) => { const h = v * (.72 + .28 * Math.sin(t * 1.6 + i * 1.9)), q = f.q(i, h); c.fillStyle = i === 1 ? C.good : '#00b8ff'; c.beginPath(); q.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); });
  else if (f.t === 'kiosk') { const a = .2 + .16 * Math.sin(t * 1.7), g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, 58 * f.k); g.addColorStop(0, `rgba(0,184,255,${a})`); g.addColorStop(1, 'rgba(0,184,255,0)'); c.fillStyle = g; c.fillRect(f.x - 60 * f.k, f.y - 60 * f.k, 120 * f.k, 120 * f.k); }
  else if (f.t === 'tank') {
    const fish = (y, z, k, sp, dl, s, dir) => { const u = Math.sin(t * 6.28 / sp + dl), p = f.p(y + u * .26, z + .03 * Math.sin(t * 1.3 + dl)), d = Math.cos(t * 6.28 / sp + dl) > 0 ? 1 : -1; c.save(); c.translate(p[0], p[1]); c.scale(-d * s, s); c.fillStyle = k; c.beginPath(); c.ellipse(0, 0, 6, 3.4, 0, 0, 7); c.fill(); c.fill(p2('M5 0L10 -3.4L10 3.4Z')); c.fillStyle = C.dark ? '#04222c' : '#ffffff'; c.beginPath(); c.arc(-3, -.6, .8, 0, 7); c.fill(); c.restore(); };
    c.strokeStyle = C['leaf2.l']; c.lineWidth = 2; c.lineCap = 'round';[12.7, 13.85].forEach((y, i) => { const p = f.p(y, .7), w = Math.sin(t + i) * 1.6; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] - 3, p[1] - 9, p[0] + w, p[1] - 17 + i * 3); c.moveTo(p[0] + 4, p[1] - 1); c.quadraticCurveTo(p[0] + 7, p[1] - 7, p[0] + 4 + w, p[1] - 12); c.stroke(); });
    fish(13.05, 1.14, C.fish1, 9, 0, .72, 1); fish(13.45, .92, C.fish2, 12, 2.1, .66, 1); fish(13.25, 1.26, C.fish1, 10, 4, .58, 1); c.strokeStyle = '#ffffff'; c.lineWidth = .8; for (let i = 0; i < 3; i++) { const u = (t / 2.7 + i / 3) % 1, p = f.p(13.8, .8 + u * .5); c.globalAlpha = 1 - u; c.beginPath(); c.arc(p[0], p[1], 1.4, 0, 7); c.stroke(); } c.globalAlpha = 1;
  }
}
const BUB = { coffee: 'M-5 -4h8v6a3 3 0 0 1 -3 3h-2a3 3 0 0 1 -3 -3zM3 -2h1.5a2 2 0 0 1 0 4H3M-3 -6.4q-1 -1.4 0 -2.6M0 -6.4q-1 -1.4 0 -2.6', fish: 'M4 0C1 -4.4 -4 -3.8 -6 0C-4 3.8 1 4.4 4 0L7.5 -3V3Z', idea: 'M-2 2.4C-5.4 -.6 -4 -6 0 -6C4 -6 5.4 -.6 2 2.4V4H-2ZM-1.6 6H1.6', file: 'M-4 -5.5H1.6L4 -3V5.5H-4ZM-1.6 -.6H1.6M-1.6 2.2H1.6', check: 'M-4.5 .4L-1.3 3.6L4.8 -3', chart: 'M-4.6 4.4V.6M-1.5 4.4V-2M1.6 4.4V-.4M4.7 4.4V-4.6', music: 'M-1.6 3.6V-4.4L4 -5.4V2.4M-1.6 3.8a1.7 1.7 0 1 1 -3.4 0a1.7 1.7 0 1 1 3.4 0M4 2.6a1.7 1.7 0 1 1 -3.4 0a1.7 1.7 0 1 1 3.4 0', heart: 'M0 4.6L-4.6 0A2.7 2.7 0 0 1 0 -3.6A2.7 2.7 0 0 1 4.6 0Z', smile: 'M-5.4 0a5.4 5.4 0 1 0 10.8 0a5.4 5.4 0 1 0 -10.8 0M-2.4 1.2Q0 3.6 2.4 1.2M-1.9 -1.6v.3M1.9 -1.6v.3' };
function drawBubble(c, type, C, t, a) {
  c.save(); c.scale(a, a); c.globalAlpha = Math.min(1, a); c.beginPath(); c.moveTo(-3, 7); c.lineTo(-5, 12.6); c.lineTo(3, 7); c.fillStyle = C.bub; c.fill(); c.beginPath(); c.roundRect(-12, -11, 24, 19, 6.5); c.fill(); c.strokeStyle = C.bubl; c.lineWidth = .9; c.stroke(); c.translate(0, -1.5); c.lineCap = c.lineJoin = 'round';
  const k = C.dark ? '#5ed3f8' : '#0876a3';
  if (type === 'chat' || type === 'typing') { c.fillStyle = k; for (let i = -1; i < 2; i++) { c.globalAlpha = .45 + .55 * Math.max(0, Math.sin(t * 5 - i * .9)); c.beginPath(); c.arc(i * 4.8, 0, 1.5, 0, 7); c.fill(); } }
  else if (type === 'zzz') { c.fillStyle = k; c.font = "600 9px 'Lexend',sans-serif"; c.textAlign = 'center'; c.fillText('z z', 0, 3.2); } else { c.strokeStyle = k; c.lineWidth = 1.35; c.stroke(p2(BUB[type] || BUB.check)); }
  c.restore();
}

/* ---------- who goes where: routines, path finding and polite walking ---------- */
const R = {
  'Mudassir Kazmi': { start: 3000, steps: [[24.95, 13.25], { wait: 6500, bubble: 'fish', look: [24.2, 13.25] }, 'home', { wait: 12000 }] },
  'Kendall McDuffie': { start: 1500, steps: [[27, 17.6], [27, 19.15], [9, 19.15], { wait: 2200, bubble: 'chat' }, [27, 19.15], [27, 17.6], 'home', { wait: 9000 }, [23.6, 2.2], { wait: 2600, bubble: 'coffee', cup: 1 }, 'home', { wait: 12000 }] },
  'Kelly Thrasher': { start: 1900, steps: [[27.4, 17.6], [27.4, 19.5], [9.4, 19.5], { wait: 2200, bubble: 'chat' }, [27.4, 19.5], [27.4, 17.6], 'home', { wait: 16000 }, [25.2, 14.55], { wait: 5000, bubble: 'fish', look: [24.3, 13.7] }, 'home', { wait: 16000 }] },
  'Haleigh Hogge': { start: 2400, steps: [[26.6, 17.6], [26.6, 19.35], [10, 19.35], { wait: 2200, bubble: 'heart' }, [26.6, 19.35], [26.6, 17.6], 'home', { wait: 14000 }, [11.6, 10.4], { wait: 6000, bubble: 'chat', partner: 'Abeera Ijlal' }, 'home', { wait: 17000 }] },
  'Farwah Zaidi': { start: 16000, steps: [[4.4, 2.95], { wait: 6500, bubble: 'chat', partner: 'Mudassir Kazmi' }, 'home', { wait: 14000 }, [28.9, 8], [32.95, 6], { wait: 3500, look: [32.2, 3] }, 'home', { wait: 16000 }] },
  'Owen Smith': { start: 6000, steps: [[19.45, 3.55], { wait: 5500, bubble: 'file', look: [19.45, 4.4] }, 'home', { wait: 11000 }] },
  'Jake Williams': { start: 1500, steps: [{ follow: 'Mudassir Kazmi', ms: 110000 }, { wait: 5000, bubble: 'idea', partner: 'Mudassir Kazmi' }, 'home', { wait: 4000 }, [24.8, 2.2], { wait: 2400, bubble: 'coffee', cup: 1 }, 'home', { wait: 5000 }, [1.35, 11.2], { wait: 3500, bubble: 'file', look: [.6, 11.2] }, 'home', { wait: 12000 }] },
  'Sarah Barnes': { start: 4500, steps: [[23.3, 5.3], { wait: 7000, bubble: 'chat', look: [24.6, 5.3] }, 'home', { wait: 16000 }] },
  'Keri Williams': { start: 7600, steps: [[24.6, 5.3], { wait: 7000, bubble: 'chat', look: [23.3, 5.3] }, 'home', { wait: 15000 }] },
  'Trae Thompson': { start: 5200, steps: [[17.45, 15.65], { wait: 3500, bubble: 'file', look: [16.6, 15.6] }, 'home', { wait: 13000 }] },
  'Aravind Menon': { start: 2500, steps: [[19.6, 2.75], { wait: 3500, bubble: 'idea', look: [18.9, 2] }, 'home', { wait: 10000 }] },
  'Isabella Salazar': { start: 11000, steps: [[15, 1.75], { wait: 4200, bubble: 'idea', look: [15, .5] }, 'home', { wait: 16000 }] },
  'Marcus Parrish': { start: 8000, steps: [[8.6, 3], { wait: 6500, bubble: 'chat', partner: 'Irfan Ahmed' }, 'home', { wait: 15000 }] },
  'Farrukh Abbas': { start: 13000, steps: [[6.2, 14], { wait: 6500, bubble: 'chat', partner: 'Shaban Ahmad' }, 'home', { wait: 16000 }] },
  'Aqeel Yaqoob': { start: 24000, steps: [[14.75, 2.2], { wait: 6000, bubble: 'chat', partner: 'Owen Smith' }, 'home', { wait: 16000 }] },
  'Suman Muzafar': { start: 30000, steps: [[25.7, 9.7], { wait: 6000, bubble: 'chat', partner: 'Kelly Thrasher' }, 'home', { wait: 18000 }] },
  'Zubair Moeen': { start: 36000, steps: [[11.75, 2.6], { wait: 6000, bubble: 'chat', partner: 'Azhar Iqbal' }, 'home', { wait: 20000 }] },
  'Sana Rahim': { start: 42000, steps: [[18.7, 10.6], { wait: 6000, bubble: 'chat', partner: 'Trae Thompson' }, 'home', { wait: 20000 }] },
  'Aazim Ahmed': { start: 10000, steps: [[31.35, 1.6], [31.35, 2.1], { wait: 14000, bubble: 'chat', sit: 'S' }, 'home', { wait: 26000 }] },
  'Ijaz Qayyum': { start: 9000, steps: [[32.15, 4.6], [32.15, 4.1], { wait: 15000, bubble: 'chat', sit: 'N' }, 'home', { wait: 25000 }] },
  'Aizah Awais': { start: 11000, steps: [[32.95, 1.6], [32.95, 2.1], { wait: 13000, bubble: 'chat', sit: 'S' }, 'home', { wait: 27000 }] },
};
const RES = .2, GW = Math.round(GX / RES), GH = Math.round(GY / RES); let GRID = null, scene = null;
const people = [], cat = { name: 'Trouble', isCat: 1, x: 3, y: 16.8, speed: .6, bubY: -30, routine: { k: -1, t: 0, steps: [[3, 16.8], { wait: 11000, bubble: 'zzz', sleep: 1 }, [1.75, 11], { wait: 5000, bubble: 'heart', look: [2.9, 11.5] }, [5.4, 10.3], { wait: 2500 }, [6.2, 15], { wait: 3000, look: [7, 14.6] }] } };
let actors = [];
function buildGrid() { GRID = new Uint8Array(GW * GH); const f = .17; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = (i + .5) * RES, y = (j + .5) * RES; if (x < .25 || y < .25 || x > GX - .25 || y > GY - .25 || y > 20.3) { GRID[j * GW + i] = 1; continue; } for (const b of scene.BL) if (x > b[0] - f && x < b[2] + f && y > b[1] - f && y < b[3] + f) { GRID[j * GW + i] = 1; break; } } }
const cell = (x, y) => [Math.max(0, Math.min(GW - 1, Math.floor(x / RES))), Math.max(0, Math.min(GH - 1, Math.floor(y / RES)))], free = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && !GRID[j * GW + i];
function nearestFree(i, j) { if (free(i, j)) return [i, j]; for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) if (Math.max(Math.abs(di), Math.abs(dj)) === r && free(i + di, j + dj)) return [i + di, j + dj]; return [i, j]; }
function los(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .08) || 1; for (let k = 0; k <= n; k++) if (!free(...cell(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n))) return false; return true; }
function findPath(from, to) {   // A* on a 0.2-tile grid, then pull the string tight
  const [si, sj] = nearestFree(...cell(...from)), [ti, tj] = nearestFree(...cell(...to)), N = GW * GH, g = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), done = new Uint8Array(N), heap = [];
  const push = (n, f) => { heap.push([f, n]); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (; ;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
  const s = sj * GW + si, t = tj * GW + ti, h = (i, j) => Math.hypot(i - ti, j - tj); g[s] = 0; push(s, 0);
  while (heap.length) { const [, n] = pop(); if (done[n]) continue; done[n] = 1; if (n === t) break; const i = n % GW, j = (n / GW) | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const a = i + di, b = j + dj; if (!free(a, b) || (di && dj && (!free(a, j) || !free(i, b)))) continue; const m = b * GW + a, c = g[n] + (di && dj ? 1.4142 : 1); if (c < g[m]) { g[m] = c; came[m] = n; push(m, c + h(a, b)); } } }
  const path = []; let n = t; if (came[t] < 0 && t !== s) return los(from, to) ? [to.slice(0, 2)] : []; while (n !== -1 && n !== s) { path.push([(n % GW + .5) * RES, (((n / GW) | 0) + .5) * RES]); n = came[n]; } path.reverse();
  const out = []; let a = [from[0], from[1]], k = 0; while (k < path.length) { let far = k; for (let q = path.length - 1; q > k; q--) if (los(a, path[q])) { far = q; break; } out.push(path[far]); a = path[far]; k = far + 1; } out.push([to[0], to[1]]); return out;
}
const trim = (o, p) => { while (p.length > 1 && Math.hypot(p[0][0] - o.x, p[0][1] - o.y) < .15) p.shift(); return p; }, by = n => people.find(p => p.name === n);
const SPEED = 1.25, MAXW = 4;
function seatPose(o) { if (o.isCat) { o.back = false; return; } o.flip = o.ori === 'W' || o.ori === 'E'; o.back = o.ori === 'N' || o.ori === 'W'; if (!o.sit) o.back = o.flip = false; }
function faceTo(o, x, y) { const dx = x - o.x, dy = y - o.y; if (o.isCat) { o.flip = dx - dy < 0; return; } if (Math.abs(dx) < .02 && Math.abs(dy) < .02) return; if (Math.abs(dx) >= Math.abs(dy)) { o.flip = true; o.back = dx < 0; } else { o.flip = false; o.back = dy < 0; } }
function bubble(o, type, ms) { o.bub = type; o.bubT = 0; o.bubE = ms || 0; }
const walkers = () => people.filter(p => p.routine && p.routine.permit).length, taken = (o, t) => people.some(p => { if (p === o) return false; if (Math.hypot(p.x - t[0], p.y - t[1]) < .9) return true; const q = p.routine && p.routine.path; return q && q.length && Math.hypot(q[q.length - 1][0] - t[0], q[q.length - 1][1] - t[1]) < .9; });
function blocker(o, ux, uy, strict) { let best = null, bd = 9; for (const p of people) { if (p === o || p.sit) continue; const ex = p.x + p.lox - o.x - o.lox, ey = p.y + p.loy - o.y - o.loy, d = Math.hypot(ex, ey); if (d < (strict ? .42 : .6) && d > .001) { if (o.routine.passT > 0 && p.routine && p.routine.passT > 0 && d > .3) continue; const pr = (ex * ux + ey * uy) / d; if ((pr > (strict ? .82 : .35) || (d < .34 && pr > .05)) && d < bd) { bd = d; best = p; } } } return best; }
function velOf(p) { const c = p.walking && p.routine && p.routine.path && p.routine.path[0]; if (!c) return [0, 0]; const ex = c[0] - p.x, ey = c[1] - p.y, d = Math.hypot(ex, ey) || 1; return [ex / d * SPEED, ey / d * SPEED]; }
function conflict(o, ux, uy) { let best = null; for (const p of people) { if (p === o || p.sit) continue; const rx = p.x + p.lox - o.x - o.lox, ry = p.y + p.loy - o.y - o.loy, dd = Math.hypot(rx, ry); if (dd > 2.6 || dd < .001 || (rx * ux + ry * uy) / dd < .15) continue; const pv = velOf(p), wx = pv[0] - ux * SPEED, wy = pv[1] - uy * SPEED, ww = wx * wx + wy * wy; let t = ww > 1e-6 ? -(rx * wx + ry * wy) / ww : 0; t = Math.max(0, Math.min(1.7, t)); if (Math.hypot(rx + wx * t, ry + wy * t) > .52) continue; if (!best || t < best.t) { const v = Math.hypot(...pv), mv = v > .05, dot = mv ? (pv[0] * ux + pv[1] * uy) / v : 0; best = { p, t, head: mv && dot < -.5, still: !mv && !!(p.routine && p.routine.yielding), yieldMe: mv && (dot > .5 || o.i > p.i) }; best.idle = !mv && !best.still; } } return best; }
function around(o, tgt) { const saved = []; for (const p of people) { if (p === o || p.sit || Math.abs(p.x - o.x) > 8 || Math.abs(p.y - o.y) > 8) continue; const [ci, cj] = cell(p.x, p.y); for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= GW || j >= GH || Math.hypot(di, dj) * RES > .42) continue; const k = j * GW + i; if (!GRID[k]) { GRID[k] = 1; saved.push(k); } } } let p = null; try { p = trim(o, findPath([o.x, o.y], tgt)); } finally { saved.forEach(k => GRID[k] = 0); } return p && p.length === 1 && !los([o.x, o.y], p[0]) ? null : p; }
const okDetour = (o, p, ux, uy, any) => { if (!p || !p.length) return false; if (any) return true; const ex = p[0][0] - o.x, ey = p[0][1] - o.y, d = Math.hypot(ex, ey); return d < .05 || (ex * ux + ey * uy) / d > -.25; };
function catLogic() {   // Trouble steals Sarah's chair whenever she gets up
  const c = cat, sa = by('Sarah Barnes'), r = c.routine; if (!sa) return; const away = !sa.sit && !sa.routine.goHome;
  if (away && !c.chair) { c.chair = 'going'; bubble(c, null); c.sleep = false; r.wait = 0; c.sit = false; r.path = trim(c, findPath([c.x, c.y], sa.seat.slice(0, 2))); r.faced = false; r.goHome = false; }
  else if (c.chair === 'going' && r.path && !r.path.length) { c.chair = 'on'; c.sit = true; c.walking = false; c.flip = false; c.sleep = true; bubble(c, 'zzz'); r.wait = 1e9; }
  else if (c.chair && !away) { c.chair = null; c.sit = false; c.sleep = false; bubble(c, null); r.wait = 0; r.path = findPath([c.x, c.y], [3, 16.8]); r.faced = false; r.goHome = false; }
}
function follow(o, r, dt) {
  const F = r.follow, L = F.L; F.t -= dt; r.permit = F.seen; if (L.walking) F.seen = true; if (F.t <= 0 || (F.seen && !L.walking && L.sit)) { r.follow = null; r.path = []; o.walking = false; faceTo(o, L.x, L.y); return false; } if (!F.seen) return true; if (o.sit) { o.sit = false; o.back = false; }
  r.ft = (r.ft || 0) - dt; if (r.ft <= 0) { r.ft = 300; if (Math.hypot(L.x - o.x, L.y - o.y) > 1.05) { const p = trim(o, findPath([o.x, o.y], [L.x, L.y])); if (p.length) { const e = p[p.length - 1], q = p.length > 1 ? p[p.length - 2] : [o.x, o.y], sl = Math.hypot(e[0] - q[0], e[1] - q[1]); if (sl > .9) p[p.length - 1] = [e[0] - (e[0] - q[0]) * .9 / sl, e[1] - (e[1] - q[1]) * .9 / sl]; else p.pop(); } r.path = p; r.faced = false; } else { r.path = []; o.walking = false; faceTo(o, L.x, L.y); } }
  if (!r.path || !r.path.length) { o.walking = false; return true; } const c = r.path[0], dx = c[0] - o.x, dy = c[1] - o.y, d = Math.hypot(dx, dy), st = SPEED * 1.08 * dt / 1000; o.walking = true; o.ph = (o.ph + dt / 500) % 1; if (!r.faced && d > .05) { faceTo(o, c[0], c[1]); r.faced = true; } if (d <= st) { o.x = c[0]; o.y = c[1]; r.path.shift(); r.faced = false; } else { o.x += dx / d * st; o.y += dy / d * st; } return true;
}
let idleT = 2500;
function tick(dt) {
  catLogic();
  for (const o of actors) {
    const r = o.routine; if (o.bub) { o.bubT += dt; if (o.bubE && o.bubT > o.bubE) o.bub = null; } if (o.cupT > 0 && (o.cupT -= dt) <= 0) o.cup = 0;
    if (!r || o.frozen) continue; if (r.wait > 0) { r.wait -= dt; if (r.wait > 0) continue; bubble(o, null); if (r.pt) { bubble(r.pt, null); r.pt = null; } if (o.isCat) o.sleep = false; } if (r.t > 0) { r.t -= dt; continue; } if (r.follow && follow(o, r, dt)) continue;
    if (!r.path || !r.path.length) {
      r.k = (r.k + 1) % r.steps.length; const s = r.steps[r.k];
      if (s === 'home' || Array.isArray(s)) {
        const tg = s === 'home' ? o.seat : s; if (!o.isCat && !r.permit && o.sit && s !== 'home' && o.name !== 'Mudassir Kazmi' && (walkers() >= MAXW || taken(o, tg))) { r.k = (r.k - 1 + r.steps.length) % r.steps.length; r.t = 1400 + Math.random() * 3200; continue; }
        if (!o.isCat) r.permit = true; r.goHome = s === 'home'; r.path = trim(o, findPath([o.x, o.y], tg)); r.faced = false; if (o.sit) { o.sit = false; o.back = false; }
      } else {
        r.permit = false; if (s.follow) { r.follow = { L: by(s.follow), t: s.ms, seen: false }; r.path = []; continue; }
        if (s.partner) { const p = by(s.partner); r.pt = p; faceTo(o, p.x, p.y); bubble(p, 'chat'); p.bubT = -900; } else if (s.look) faceTo(o, ...s.look); if (s.sit) { o.sit = true; o.ori = s.sit; seatPose(o); } if (s.sleep) o.sleep = true; if (s.cup) o.cup = 1; o.walking = false; r.wait = s.wait; if (s.bubble) bubble(o, s.bubble); continue;
      }
      if (!r.path.length) continue;
    }
    const c = r.path[0], dx = c[0] - o.x, dy = c[1] - o.y, d = Math.hypot(dx, dy), ux = dx / (d || 1), uy = dy / (d || 1), st = (o.speed || SPEED) * dt / 1000; if (r.prer > 0) r.prer -= dt; if (r.passT > 0) r.passT -= dt; if (r.ghost > 0) r.ghost -= dt;
    if (!o.isCat) {
      let wx = 0, wy = 0, bo = 0; r.yielding = false;
      if (d > .05) { const q = conflict(o, ux, uy); if (q) { let B = 0; for (const b of [.38, .3, .22]) if (free(...cell(o.x - uy * b, o.y + ux * b)) && free(...cell(o.x + ux * .8 - uy * b, o.y + uy * .8 + ux * b))) { B = b; break; } if ((q.head || q.still) && B) { bo = B; r.passT = 900; } else if (q.idle) { if (!(r.prer > 0)) { const p = around(o, r.path[r.path.length - 1]); if (okDetour(o, p, ux, uy, 0)) { r.path = p; r.faced = false; } r.prer = 1600; } } else if (q.yieldMe) { r.hold = Math.max(r.hold || 0, 300); r.yielding = true; if (B) bo = B; } } if ((d > .5 && r.path.length > 1) || bo) { const N = bo || .24; if (free(...cell(o.x - uy * N, o.y + ux * N)) && free(...cell(c[0] - uy * N, c[1] + ux * N))) { wx = -uy * N; wy = ux * N; } } }
      const k = Math.min(1, dt / (bo ? 260 : 480)); o.lox += (wx - o.lox) * k; o.loy += (wy - o.loy) * k;
      if (!(r.ghost > 0) && d > .01) {
        const bl = blocker(o, ux, uy, r.rr); if (bl && !bl.walking && r.path.length === 1 && d < 1.1) { r.path[0] = [o.x, o.y]; r.hold = 0; }
        else if (bl || r.hold > 0) { r.bt = (r.bt || 0) + dt; if (bl) { r.hold = 420; if (!r.rr && r.bt > (bl.walking ? 700 : 300)) { const p = around(o, r.path[r.path.length - 1]); if (okDetour(o, p, ux, uy, r.bt > 2600)) { r.path = p; r.faced = false; r.hold = 0; r.rr = 1; } else if (r.bt > 2600) r.rr = 1; } if (r.bt > 4500) { r.ghost = 1200; r.bt = 0; r.rr = 0; r.hold = 0; } } else r.hold -= dt; if (r.hold > 0) { o.walking = false; continue; } } else { r.bt = 0; if (r.rr && !blocker(o, ux, uy, 0)) r.rr = 0; }
      }
    }
    o.walking = true; o.ph = (o.ph + dt / (o.isCat ? 480 : 520)) % 1; if (!r.faced && d > .05) { faceTo(o, c[0], c[1]); r.faced = true; }
    if (d <= st) { o.x = c[0]; o.y = c[1]; r.path.shift(); r.faced = false; if (!r.path.length) { o.walking = false; if (r.goHome) { r.permit = false; o.sit = true; o.ori = o.seat[2]; seatPose(o); if (o.cup) o.cupT = 20000; } } } else { o.x += ux * st; o.y += uy * st; }
  }
  if ((idleT -= dt) < 0) { idleT = 2600 + Math.random() * 2200; const ok = o => o.sit && !o.frozen && !o.bub && Math.hypot(o.x - o.seat[0], o.y - o.seat[1]) < .3, a = people.filter(ok); if (a.length) { const o = a[Math.random() * a.length | 0], nb = a.filter(q => q !== o && Math.hypot(q.x - o.x, q.y - o.y) < 2.1); if (nb.length && Math.random() < .5) { bubble(o, 'chat', 1500); const q = nb[Math.random() * nb.length | 0]; bubble(q, 'smile', 3000); q.bubT = -1400; } else bubble(o, ['idea', 'typing', 'typing', 'check', 'chart', 'file', 'music'][Math.random() * 7 | 0], 2600); } }
}
/* where a person stands in the drawing order: behind what is in front of them, never through a wall */
function place(o, dt) {
  const rm = roomAt(o.x, o.y), zt = (o.sit ? .45 : 0) + (rm ? scene.lift : o.y > 18 || o.x > FW ? GZ : 0); if (o.vz == null) o.vz = zt; o.vz += (zt - o.vz) * Math.min(1, dt / 120); if (o.sit) o.lox = o.loy = 0;
  const x = o.x + o.lox, y = o.y + o.loy; [o.sx, o.sy] = P(x, y, o.vz); const d = x + y + (o.sit ? .32 : .05), D = scene.depth; let lo = 0, hi = D.length; while (lo < hi) { const m = (lo + hi) >> 1; D[m] <= d ? lo = m + 1 : hi = m; } let idx = lo, a = -1, b = D.length, a2 = -1, b2 = D.length;
  for (const w of scene.walls) { if (w.sx1 < o.sx - 15 || w.sx0 > o.sx + 15 || w.sy1 < o.sy - 72 || w.sy0 > o.sy + 4 || (o.x > w.x0 - .05 && o.x < w.x1 + .05 && o.y > w.y0 - .05 && o.y < w.y1 + .05)) continue; const tall = w.h - w.z0 >= 1 || w.h >= 1.35, bh = o.x >= w.x1 - .02 || o.y >= w.y1 - .02; if (bh) { if (tall) a = Math.max(a, w.i); else a2 = Math.max(a2, w.i); } else if (tall) b = Math.min(b, w.i); else b2 = Math.min(b2, w.i); }
  let l = a, h = b; if (a2 < b) l = Math.max(l, a2); if (b2 > a) h = Math.min(h, b2); if (l + 1 <= h) { a = l; b = h; } if (idx < a + 1) idx = a + 1; if (idx > b) idx = b; o.idx = idx;
}
function whereIs(o) { const r = roomAt(o.x, o.y); return r ? r.name : o.y > 18 ? 'Out on a walk' : 'Hallway'; }

/* ---------- drawing: the still scene is painted once per view into a buffer, people are small sprites cut out by whatever stands in front of them ---------- */
const sec = page.querySelector('#hq'), stage = page.querySelector('#hqStage'), cv = page.querySelector('#hqCv'), g = cv.getContext('2d');
const $ = (s, r = sec) => r.querySelector(s), root = page, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, coarse = matchMedia('(pointer: coarse)').matches;
const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 1; return c; }, base = mk(), bg = base.getContext('2d'), far = mk(), fg = far.getContext('2d');
let C = null, W = 0, H = 0, dpr = 1, vis = false, look = 'color', phone = innerWidth < 760;
const cam = { x: 1300, y: 720, z: 1 }, bcam = { x: 0, y: 0, z: 0, ok: false, cost: 0, at: 0 };
let fly = null, hoverR = null, selR = null, hoverP = null, selP = null, explore = false, hlA = 0, dirty = true;
const isDark = () => getComputedStyle(root).getPropertyValue('--is-dark').trim() === '1';
const css = n => getComputedStyle(root).getPropertyValue(n).trim();

/* one shape list, drawn plain or part-way through its draw-in (u: 0..1 lines, v: 0..1 fills) */
function strokeE(c, ed, col, a, lw, u, Ls) {
  if (a <= 0 || !lw) return; c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
  if (u >= 1) for (const l of ed) { c.moveTo(l[0], l[1]); for (let j = 2; j < l.length; j += 2) c.lineTo(l[j], l[j + 1]); }
  else ed.forEach((l, i) => { let left = (Ls ? Ls[i] : 100) * u; c.moveTo(l[0], l[1]); for (let j = 2; j < l.length && left > 0; j += 2) { const dx = l[j] - l[j - 2], dy = l[j + 1] - l[j - 1], n = Math.hypot(dx, dy) || 1, k = Math.min(1, left / n); c.lineTo(l[j - 2] + dx * k, l[j - 1] + dy * k); left -= n; } });
  c.stroke();
}
function glowSh(c, s, a) { const gr = c.createRadialGradient(0, 0, 0, 0, 0, 1), k = hx(C[s.c] || '#00b8ff').join(','); gr.addColorStop(0, `rgba(${k},${s.a * a})`); gr.addColorStop(.45, `rgba(${k},${s.a * a * .4})`); gr.addColorStop(1, `rgba(${k},0)`); c.save(); c.globalAlpha = 1; c.translate(s.cx, s.cy); c.scale(s.rx, s.ry); c.fillStyle = gr; c.fillRect(-1, -1, 2, 2); c.restore(); }
function spell(c, s) { c.save(); c.transform(...s.m); c.font = `${s.w || 500} ${s.size || 10}px ${css(s.head ? '--font-head' : '--font-body') || 'sans-serif'}`; c.fillStyle = C[s.f] || s.f; c.textBaseline = 'alphabetic'; let x = 0; for (const ch of s.s) { c.fillText(ch, x, s.dy || 0); x += c.measureText(ch).width + (s.ls || 0); } c.restore(); }
function drawItem(c, it, lw, u = 1, v = 1, ink = 0) {
  if (it.night && !C.dark) return; const al = it.al == null ? 1 : it.al, I = ink > 0;
  for (const s of it.sh) {
    const a = al * (s.a == null ? 1 : s.a);
    switch (s.k) {
      case 0: if (v > 0) { c.globalAlpha = a * v; c.fillStyle = C[s.f] || s.f; const q = s.q; c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let j = 1; j < q.length; j++) c.lineTo(q[j][0], q[j][1]); c.closePath(); c.fill(); } break;
      case 5: if (v > 0) { c.globalAlpha = a * v; c.fillStyle = C[s.f]; c.beginPath(); for (const q of s.q) { c.moveTo(q[0][0], q[0][1]); for (let j = 1; j < q.length; j++) c.lineTo(q[j][0], q[j][1]); c.closePath(); } c.fill(); } break;
      case 1: {
        if (s.c) { strokeE(c, s.e, C[s.c] || s.c, al * (I ? Math.min(1, u * 3) : 1), Math.max(s.w || 1, lw * .8), u, s.Ls); break; }
        const w = lw * (s.w || 1), pale = s.a != null && s.a < 1 ? .7 : 1;
        if (I) strokeE(c, s.e, C.draw, al * ink * pale, w * 1.25, u, s.Ls);
        if (C.lna && v > 0) strokeE(c, s.e, C.ln, al * C.lna * v * pale * (s.w && s.w < 1 ? .8 : 1), w, 1);
        if (C.hiw && s.hi && v > 0) strokeE(c, s.hi, C.hi, al * C.hia * v * pale, C.hiw, 1);
      } break;
      case 2: {
        c.save(); if (s.m) c.transform(...s.m); if (s.f && v > 0) { c.globalAlpha = a * v * (s.dots ? (C.dark ? .8 : 1) : 1); c.fillStyle = C[s.f] || s.f; c.fill(s.p); }
        const line = s.c || (s.ln && (C.lna || I)); if (line) { if (I && u < 1 && s.L) { c.setLineDash([s.L, s.L]); c.lineDashOffset = s.L * (1 - u); } c.strokeStyle = s.c ? C[s.c] : I ? C.draw : C.ln; c.globalAlpha = al * (s.c ? 1 : I ? Math.max(ink, C.lna * v) : C.lna * (s.ln < 1 ? .85 : 1)); c.lineWidth = s.c ? s.ln || 1 : lw * (s.ln || 1); c.stroke(s.p); c.setLineDash([]); } c.restore();
      } break;
      case 3: if (v > 0) { c.globalAlpha = al * v; spell(c, s); } break;
      case 4: if (v > 0) glowSh(c, s, v * (C.dark ? 1.15 : C.skin === 'line' ? .8 : .7)); break;
    }
  }
  c.globalAlpha = 1;
}
const lwAt = z => (.62 + .34 * Math.min(2.6, z)) / z;
/* the ground melts into the page at its edges instead of ending in a hard corner */
function feather(c) {
  c.save(); c.globalCompositeOperation = 'destination-out'; zo = 0; const k = (x0, y0, x1, y1, a, b, q) => { const p = P(a[0], a[1], GZ), r = P(b[0], b[1], GZ), gr = c.createLinearGradient(p[0], p[1], r[0], r[1]); for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, `rgba(0,0,0,${1 - Math.pow(i / 6, 1.5) * (3 - 2 * Math.pow(i / 6, 1.5))})`); c.fillStyle = gr; c.beginPath(); quad(x0, y0, x1, y1, GZ).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); };
  // each gradient runs square to its edge on screen: one tile in, half a tile along
  if (C.skin === 'game') { c.restore(); return; } const F = 7.5, X0 = -8.2, X1 = 47.2, Y0 = -8.2, Y1 = 29.2, h = F / 2;
  k(X0, Y0, X0 + F, Y1, [X0, 10], [X0 + F, 10 + h]); k(X1 - F, Y0, X1, Y1, [X1, 10], [X1 - F, 10 - h]); k(X0, Y0, X1, Y0 + F, [20, Y0], [20 + h, Y0 + F]); k(X0, Y1 - F, X1, Y1, [20, Y1], [20 - h, Y1 - F]);
  c.restore();
}
function highlight(c, r, a, lw) {
  zo = r.id === '_' ? 0 : scene.lift; const g0 = scene.lift ? .07 : 0, q = quad(r.x0 + g0, r.y0 + g0, r.x1 - g0, r.y1 - g0); zo = 0; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], R = Math.hypot(q[1][0] - q[3][0], q[1][1] - q[3][1]) / 2, gr = c.createRadialGradient(m[0], m[1], 0, m[0], m[1], R), t = C.skin === 'line' ? '0,184,255' : C.skin === 'game' ? '255,255,255' : '0,184,255';
  gr.addColorStop(0, `rgba(${t},${.42 * a})`); gr.addColorStop(1, `rgba(${t},${.14 * a})`); c.fillStyle = gr; c.fill(); c.strokeStyle = C.skin === 'game' ? '#ffffff' : '#00b8ff'; c.globalAlpha = a; c.lineWidth = lw * 1.8; c.stroke(); c.globalAlpha = 1;
}
function paint(c, cx, cy, z, w, h, only) {   // the whole still scene for one camera
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); const s = w ? z : z; c.setTransform(s, 0, 0, s, c.canvas.width / 2 - cx * s, c.canvas.height / 2 - cy * s); c.lineJoin = c.lineCap = 'round';
  const x0 = cx - c.canvas.width / 2 / s, x1 = cx + c.canvas.width / 2 / s, y0 = cy - c.canvas.height / 2 / s, y1 = cy + c.canvas.height / 2 / s, lw = only ? 1.1 : lwAt(cam.z), small = s / dpr < .62; let st = 0;
  for (const it of scene.items) {
    if (st === 0 && it.d > -9999.5) { feather(c); st = 1; } if (st === 1 && it.d > -9000.5) { st = 2; if (!only) { if (hoverR && hoverR !== selR) highlight(c, hoverR, .5, lw); if (selR) highlight(c, selR, 1, lw); } }
    if (it.fine && small) continue; const b = it.b; if (b[2] < x0 || b[0] > x1 || b[3] < y0 || b[1] > y1) continue; drawItem(c, it, lw);
  }
}

/* ---------- people as sprites ---------- */
/* each person keeps their own small picture and it is only redrawn when their pose, their place or the view changes; while the camera moves the old picture is scaled along */
let budget = 0;
function poseOf(o, now) { const typing = o.sit && !o.sleep && Math.sin(now / 900 + o.i * 2.1) > .35; return { walk: o.walking ? 1 : 0, ph: o.ph, sit: o.sit, back: o.back, cup: o.cup, sleep: o.sleep, blink: ((now / 1000 + o.i * 1.37) % 4.1) < .13, br: o.walking ? 0 : typing ? Math.round(Math.sin(now / 150 + o.i)) * .35 : 0, t: now / 1000 }; }
function drawActor(o, now) {
  const f = o.a == null ? 1 : o.a; if (f <= 0) return; const z = cam.z * dpr, up = (o.isCat ? 26 : 70), pad = o === selP || o === hoverP ? 26 : 20, x0 = o.sx - pad, y0 = o.sy - up, w = pad * 2, h = up + 16, X = (x0 - cam.x) * z + cv.width / 2, Y = (y0 - cam.y) * z + cv.height / 2;
  if (X > cv.width || Y > cv.height || X + w * z < 0 || Y + h * z < 0) return; const ps = poseOf(o, now), S0 = o.spr || (o.spr = { c: mk(), k: '', v: '' });
  const pose = [o.sx.toFixed(1), o.sy.toFixed(1), o.idx, ps.walk && o.ph.toFixed(2), ps.sit, ps.back, o.flip, ps.cup, ps.blink, ps.br, ps.sleep, o.isCat ? (now / 90 | 0) : 0, o === selP ? 1 + (now / 60 | 0) : o === hoverP ? .5 : 0, f, look, C.dark].join(), view = cam.x + '|' + cam.y + '|' + cam.z, moving = fly || drag.on || pinch || cam.x !== bcam.x || cam.y !== bcam.y || cam.z !== bcam.z;
  let fresh = S0.k !== pose || S0.v !== view; if (fresh && moving && S0.k && S0.z && Math.abs(Math.log(S0.z / z)) < .3 && (S0.k === pose || budget > 5)) fresh = false;
  if (fresh) {
    budget++; const pw = Math.ceil(w * z) + 2, ph = Math.ceil(h * z) + 2, c = S0.c; if (c.width < pw || c.height < ph || c.width > pw * 2.2) { c.width = pw; c.height = ph; } const sg = S0.g || (S0.g = c.getContext('2d')), ix = Math.floor(X), iy = Math.floor(Y), tx = cv.width / 2 - cam.x * z - ix, ty = cv.height / 2 - cam.y * z - iy;
    sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1; sg.clearRect(0, 0, c.width, c.height); sg.setTransform(z, 0, 0, z, tx, ty); sg.translate(o.sx, o.sy); const pop = f < 1 ? 1 + 2.2 * Math.pow(f - 1, 3) + 1.2 * Math.pow(f - 1, 2) : 1; ps.a = Math.min(1, f * 2); ps.lw = lwAt(cam.z); sg.globalAlpha = ps.a;
    if (!o.sit && (o === selP || o === hoverP)) { const k = o === selP ? 1 : .6, r = 15 + (o === selP ? 1.4 * Math.sin(now / 320) : 0), yy = 0; sg.strokeStyle = C.skin === 'game' ? '#ffffff' : '#00b8ff'; sg.lineWidth = 2; sg.globalAlpha = k; sg.beginPath(); sg.ellipse(0, yy, r, r * .56, 0, 0, 7); sg.fillStyle = C.skin === 'game' ? 'rgba(255,255,255,.4)' : 'rgba(0,184,255,.3)'; sg.fill(); sg.stroke(); sg.globalAlpha = ps.a; }
    if (o.flip) sg.scale(-1, 1); sg.scale(pop, pop); o.isCat ? drawCat(sg, o, C, ps) : drawPerson(sg, o, C, ps);
    // furniture in front only paints over the person's own pixels
    sg.setTransform(z, 0, 0, z, tx, ty); sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-atop'; const n = scene.near([x0, y0, x0 + w, y0 + h], o.idx); if (n.size) { const l = [...n].sort((p, q) => p - q), lw = ps.lw; sg.lineJoin = sg.lineCap = 'round'; for (const i of l) drawItem(sg, scene.items[i], lw); }
    Object.assign(S0, { k: pose, v: view, z, w: pw, h: ph, wx: (ix - cv.width / 2) / z + cam.x, wy: (iy - cv.height / 2) / z + cam.y, ox: o.sx, oy: o.sy });
  }
  const q = z / S0.z, dx = (S0.wx + o.sx - S0.ox - cam.x) * z + cv.width / 2, dy = (S0.wy + o.sy - S0.oy - cam.y) * z + cv.height / 2; g.setTransform(1, 0, 0, 1, 0, 0); if (S0.v === view) g.drawImage(S0.c, 0, 0, S0.w, S0.h, Math.round(dx), Math.round(dy), S0.w, S0.h); else g.drawImage(S0.c, 0, 0, S0.w, S0.h, dx, dy, S0.w * q, S0.h * q);
}
const toScreen = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2], toWorld = (X, Y) => [(X - W / 2) / cam.z + cam.x, (Y - H / 2) / cam.z + cam.y];

/* ---------- the frame ---------- */
const FXA = { v: 1 };
function sceneFrame(now, dt) {
  const z = cam.z * dpr, moved = bcam.x !== cam.x || bcam.y !== cam.y || bcam.z !== cam.z;
  if (dirty || !bcam.ok || (moved && (!fly && !drag.on && !pinch || bcam.cost < 11 || now - bcam.at > bcam.cost * 4))) {
    const t0 = performance.now(); paint(bg, cam.x, cam.y, z, 1); const c = performance.now() - t0; bcam.cost = bcam.cost ? bcam.cost * .7 + c * .3 : c; bcam.x = cam.x; bcam.y = cam.y; bcam.z = cam.z; bcam.at = now; bcam.ok = true; dirty = false;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  if (bcam.x === cam.x && bcam.y === cam.y && bcam.z === cam.z) g.drawImage(base, 0, 0);
  else { const k = cam.z / bcam.z, dx = (bcam.x - cam.x) * z, dy = (bcam.y - cam.y) * z; if (far.width > 1) { const fz = z / FAR; g.save(); g.setTransform(fz, 0, 0, fz, cv.width / 2 + (1300 - cam.x) * z, cv.height / 2 + (800 - cam.y) * z); g.drawImage(far, -far.width / 2, -far.height / 2); g.restore(); const bw = base.width * k, bh = base.height * k, bx = cv.width / 2 + dx - bw / 2, by = cv.height / 2 + dy - bh / 2; g.clearRect(bx + 1, by + 1, bw - 2, bh - 2); } g.drawImage(base, cv.width / 2 + dx - base.width * k / 2, cv.height / 2 + dy - base.height * k / 2, base.width * k, base.height * k); }
  // small moving details, then people from back to front
  if (FXA.v > 0) { g.lineCap = g.lineJoin = 'round'; for (const f of scene.fx) { const [X, Y] = toScreen(f.x, f.y); if (X < -80 || Y < -80 || X > W + 80 || Y > H + 80) continue; if (cam.z < .5 && f.t !== 'kiosk' && f.t !== 'tank') continue; g.setTransform(z, 0, 0, z, cv.width / 2 - cam.x * z, cv.height / 2 - cam.y * z); g.globalAlpha = 1; g.save(); drawFx(g, f, C, now / 1000, lwAt(cam.z)); g.restore(); } }
  for (const o of actors) place(o, dt); actors.sort((a, b) => a.idx - b.idx || (a.x + a.y) - (b.x + b.y)); budget = 0; for (const o of actors) drawActor(o, now);
  overlay(now); edges();
}
function edges() {   // the drawing feathers out toward the top and bottom of the stage
  g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'destination-out'; const e = Math.min(110, H * .14) * dpr, f = (y0, y1, a, b) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.5, `rgba(0,0,0,${(a + b) / 2 * .9})`); gr.addColorStop(1, `rgba(0,0,0,${b})`); g.fillStyle = gr; g.fillRect(0, Math.min(y0, y1), cv.width, Math.abs(y1 - y0)); }; f(0, e, 1, 0); f(cv.height - e, cv.height, 0, 1);
  if (W > 1700) { const s = 120 * dpr, h = (x0, x1, a, b) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, `rgba(0,0,0,${b})`); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), cv.height); }; h(0, s, 1, 0); h(cv.width - s, cv.width, 0, 1); } g.restore();
}
/* speech bubbles, department markers, name tags and explore marks sit on top, at a steady size on screen */
function overlay(now) {
  const t = now / 1000, at = (wx, wy, s) => { const [X, Y] = toScreen(wx, wy); g.setTransform(dpr * s, 0, 0, dpr * s, X * dpr, Y * dpr); }, bs = Math.max(.62, Math.min(1.5, cam.z * .92));
  for (const o of actors) {
    if (o.a != null && o.a < 1) continue; const top = o.sy - (o.isCat ? 30 : o.sit ? 66 : 70);
    if (o.bub && o.bubT > 0 && o !== selP && cam.z > .42) { at(o.sx + 2, top - 10, bs); const k = Math.min(1, o.bubT / 180) * (o.bubE ? Math.min(1, (o.bubE - o.bubT) / 160) : 1); if (k > .02) drawBubble(g, o.bub, C, t + o.i, k); }
    else if (selR && selR.dept && o.dept === selR.dept || o === selP) { at(o.sx, top - 6 - 2 * Math.abs(Math.sin(t * 2.4 + (o === selP ? 0 : o.i))), Math.max(.8, Math.min(1.3, cam.z))); g.beginPath(); g.moveTo(0, 7); g.lineTo(-6.2, 0); g.lineTo(-6.2, -7); g.lineTo(6.2, -7); g.lineTo(6.2, 0); g.closePath(); g.fillStyle = '#00b8ff'; g.fill(); g.strokeStyle = C.dark ? '#01161b' : '#ffffff'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = C.dark ? '#01161b' : '#ffffff'; g.fillRect(-1.6, -4.6, 3.2, 3.2); }
  }
  if (explore) marks(now, at);
}

/* ---------- the draw-in: ground first, then a line sweeps from the back corner to the front, drawing every wall, desk and tree before its faces fill ---------- */
const intro = { on: false, done: false, t: 0, i: 0, D: 5600 };
function introPlan() {
  const N = scene.items, dmin = -4, dmax = 62; for (const it of N) { const d = it.d; let s, l;
    if (d < -10000) { s = 0 + (d + 10100) / 60 * .5; l = 1; } else if (d < -9500.5) { s = .55 + Math.max(0, (d + 9999) * .04) + (d > -9991 ? .18 : 0); l = .95; } else if (d < -8000) { s = 1.15 + (d > -9000 ? .55 : 0); l = 1.05; } else if (d < 0) { s = 1.75; l = .8; } else { s = 1.55 + 2.5 * Math.pow(Math.max(0, Math.min(1, (d - dmin) / (dmax - dmin))), .92); l = .85; } it.t0 = s; it.t1 = s + l; }
  let m = 0; for (const it of N) { m = Math.max(m, it.t0); it.t0 = Math.max(it.t0, m - .35); } // keeps the paint order close to the clock
  people.forEach(o => { o.a = 0; o.tA = 2.3 + 2.1 * Math.max(0, Math.min(1, (o.x + o.y) / 50)) + (o.i % 5) * .05; }); cat.a = 0; cat.tA = 4.3;
}
function introStart() { if (reduced) return introEnd(); intro.on = true; intro.done = false; intro.t = 0; intro.i = 0; introPlan(); bg.setTransform(1, 0, 0, 1, 0, 0); bg.clearRect(0, 0, base.width, base.height); bcam.x = cam.x; bcam.y = cam.y; bcam.z = cam.z; stage.classList.add('drawing'); sec.classList.add('in'); FXA.v = 0; }
function introEnd() { intro.on = false; intro.done = true; actors.forEach(o => o.a = 1); FXA.v = 1; dirty = true; stage.classList.remove('drawing'); sec.classList.add('in'); bcam.cost = 0; buildFar(); }
function introFrame(now, dt) {
  intro.t += dt / 1000; const t = intro.t, z = cam.z * dpr, N = scene.items, lw = lwAt(cam.z), T = c => { c.setTransform(z, 0, 0, z, cv.width / 2 - cam.x * z, cv.height / 2 - cam.y * z); c.lineJoin = c.lineCap = 'round'; };
  // bake what is finished, in paint order, then draw what is still in progress on top
  T(bg); while (intro.i < N.length && N[intro.i].t1 <= t) { const it = N[intro.i++]; if (it.glow && it.d > -4000 || (it.fine && cam.z < .62)) continue; drawItem(bg, it, lw); }
  if (!intro.f && intro.i && N[intro.i] && N[intro.i].d > -9999.5) { feather(bg); intro.f = 1; T(bg); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0); T(g);
  const oc = x => 1 - Math.pow(1 - x, 3), game = C.skin === 'game'; for (let i = intro.i; i < N.length; i++) { const it = N[i]; if (it.t0 > t) { if (it.t0 > t + .4) break; continue; } if (it.glow || (it.fine && cam.z < .62)) continue; const p = Math.min(1, (t - it.t0) / (it.t1 - it.t0)), u = oc(Math.min(1, p / .62)), v = Math.max(0, Math.min(1, (p - .42) / .5)), ink = 1 - Math.max(0, (p - .6) / .4);
    if (game && it.d > 0 && v < 1) { const k = 1 - v, y = -34 * k * k * k + 7 * Math.sin(Math.min(1, v) * 3.1416); drawItem(g, it, lw, u, 0, ink); if (v > 0) { g.save(); g.translate(0, y); drawItem(g, it, lw, 1, Math.min(1, v * 2.4)); g.restore(); } } else drawItem(g, it, lw, u, v, ink); }
  if (!intro.f) feather(g); for (const o of actors) { place(o, dt); o.a = Math.max(0, Math.min(1, (t - o.tA) / .38)); } actors.sort((a, b) => a.idx - b.idx); for (const o of actors) if (o.a > 0) drawActor(o, now); edges();
  if (t > N[N.length - 1].t1 + .15 || t > 6.5) { intro.f = 0; introEnd(); glowIn = 0; }
}
let glowIn = 1;

/* ---------- camera ---------- */
const Z = { min: .5, max: 4 }; let fit = .8; const HOME = { x: 1262, y: 700 }, HOMEG = { x: 1258, y: 806 };
const area = () => { const p = ui.free(); return p; };   // the part of the stage no card covers
function clampCam(c) { c.z = Math.max(Z.min, Math.min(Z.max, c.z)); c.x = Math.max(420, Math.min(2180, c.x)); c.y = Math.max(180, Math.min(1420, c.y)); return c; }
function homeCam() { const a = area(), z = fit; const h = look === 'game' ? HOMEG : HOME, hx = phone || look === 'game' ? h.x : Math.max(1168, 1981 - (W / 2 - 26) / z); /* on wide screens the office sits right of center, clear of the headline */ return { x: hx - (a.cx - W / 2) / z, y: h.y - (a.cy - H / 2) / z, z }; }
/* glide so that a point of the scene lands in the middle of the free area */
function focus(wx, wy, z, ms = 820) { const a = area(), nz = Math.max(Z.min, Math.min(Z.max, z)); glide(clampCam({ x: wx - (a.cx - W / 2) / nz, y: wy - (a.cy - H / 2) / nz, z: nz }), ms); }
function glide(to, ms = 820) { if (reduced) { Object.assign(cam, to); fly = null; dirty = true; ui.zoom(); return; } fly = { a: { ...cam }, b: to, t: 0, ms }; stage.classList.add('zoomed'); }
function flyStep(dt) { if (!fly) return; fly.t += dt; const k = Math.min(1, fly.t / fly.ms), e = k < .5 ? 8 * k * k * k * k : 1 - Math.pow(-2 * k + 2, 4) / 2, { a, b } = fly; /* zoom on a log curve, and the pan follows it, so the target travels straight to the middle */ cam.z = a.z * Math.pow(b.z / a.z, e); const s = Math.abs(b.z - a.z) < .001 ? e : (1 / a.z - 1 / cam.z) / (1 / a.z - 1 / b.z); cam.x = a.x + (b.x - a.x) * s; cam.y = a.y + (b.y - a.y) * s; ui.zoom(); if (k >= 1) { Object.assign(cam, b); fly = null; ui.zoom(); } }
function zoomAt(X, Y, z) { z = Math.max(fit * (pinch ? .86 : 1), Math.min(Z.max, z)); const [wx, wy] = toWorld(X, Y); cam.z = z; cam.x = wx - (X - W / 2) / z; cam.y = wy - (Y - H / 2) / z; clampCam(cam); fly = null; ui.zoom(); }

/* ---------- pointing: people first, then hidden things, then the floor ---------- */
const inPoly = (x, y, q) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
function pick(X, Y, touch) {
  const [x, y] = toWorld(X, Y), pad = (touch ? 12 : 3) / cam.z; if (explore) { const h = hiddenAt(x, y, touch ? 14 / cam.z : 4); if (h) return { h, x, y }; }
  let best = null, bd = 1e9; for (let i = actors.length - 1; i >= 0; i--) { const o = actors[i]; if (o.isCat) continue; if (x > o.sx - 13 - pad && x < o.sx + 13 + pad && y > o.sy - 64 - pad && y < o.sy + 3 + pad) { const d = Math.hypot(x - o.sx, (y - o.sy + 34) * .6) - i * .15; if (d < bd) { bd = d; best = o; } } } if (best) return { p: best, x, y };
  // floor, then the back walls, which belong to the room in front of them
  zo = 0; let [fx_, fy_] = floorAt(x, y + scene.lift * S), r = null; if (fx_ >= 0 && fy_ >= 0 && fx_ < FW && fy_ < FD) r = roomAt(fx_, fy_); else if (fx_ < 0 || fy_ < 0) { const wx = (x - OX) / (C30 * S), wz = x >= OX ? (P(wx, 0)[1] - y) / S : (P(0, -wx)[1] - y) / S; if (wz > -.1 && wz < 3.2) { if (wx >= 0 && wx < FW) r = roomAt(wx, .1); else if (wx < 0 && -wx < FD) r = roomAt(.1, -wx); } } return { r, x, y };
}

/* ---------- mouse, touch, wheel, keys ---------- */
const drag = { on: false, id: null, x: 0, y: 0, mv: 0, cx: 0, cy: 0 }, pts = new Map(); let pinch = null, armed = false, lastTap = 0;
const loc = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, zoomedIn = () => cam.z > fit * 1.06, touchMode = () => { cv.style.touchAction = zoomedIn() ? 'none' : 'pan-y'; };
const arm = v => { if (armed === v) return; armed = v; stage.classList.toggle('armed', v); };
on(cv, 'pointerdown', e => {
  if (e.button > 0) return; const [x, y] = loc(e); pts.set(e.pointerId, [x, y]); drag.type = e.pointerType; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z }; drag.on = false; fly = null; drag.mv = 99; return; }
  Object.assign(drag, { on: true, id: e.pointerId, x, y, mv: 0, cx: cam.x, cy: cam.y }); if (e.pointerType === 'mouse' || zoomedIn()) try { cv.setPointerCapture(e.pointerId); } catch (_) { }
});
on(cv, 'pointermove', e => {
  const [x, y] = loc(e); if (pts.has(e.pointerId)) pts.set(e.pointerId, [x, y]);
  if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, pinch.z * d / pinch.d); return; }
  if (drag.on && e.pointerId === drag.id) { drag.mv = Math.max(drag.mv, Math.hypot(x - drag.x, y - drag.y)); const free = e.pointerType === 'mouse' || zoomedIn(); if (drag.mv > (free ? 5 : 10) && !intro.on) { fly = null; cam.x = drag.cx - (x - drag.x) / cam.z; if (free) cam.y = drag.cy - (y - drag.y) / cam.z; /* a finger on the whole office slides it sideways; up and down stays with the page */ clampCam(cam); stage.classList.add('dragging'); ui.tip(null); } return; }
  if (e.pointerType === 'mouse' && !intro.on) hover(x, y);
});
const up = e => { pts.delete(e.pointerId); if (pinch) { if (pts.size < 2) { pinch = null; bcam.at = 0; if (cam.z < fit * 1.04) glide(homeCam(), 320); touchMode(); } return; } if (!drag.on || e.pointerId !== drag.id) return; drag.on = false; stage.classList.remove('dragging'); bcam.at = 0; if (e.type === 'pointercancel' || drag.mv > (e.pointerType === 'mouse' ? 5 : 10)) return; const [x, y] = loc(e); tap(x, y, e.pointerType !== 'mouse'); };
on(cv, 'pointerup', up); on(cv, 'pointercancel', up); on(stage, 'pointerleave', () => { setHover(null, null); ui.tip(null); }); on(sec, 'pointerleave', () => arm(false));
function setHover(r, p) { if (hoverR !== r) { hoverR = r; dirty = true; } hoverP = p; cv.style.cursor = p || r || (explore && hoverH) ? 'pointer' : 'grab'; }
let hoverH = null;
function hover(x, y) { const k = pick(x, y); hoverH = k.h || null; setHover(k.p || k.h ? null : k.r || null, k.p || null); if (k.p) { const [X, Y] = toScreen(k.p.sx, k.p.sy - 74); ui.tip(k.p.name, k.p.role, X, Y); } else if (k.r && k.r !== selR) ui.tip(k.r.name, null, x, y - 14); else ui.tip(null); }
function tap(x, y, touch) {
  if (intro.on) return introEnd(); if (!intro.done) return; arm(true); const k = pick(x, y, touch), step = fit * 1.7; ui.used();
  if (k.h) { focus(k.x, k.y, Math.max(cam.z, step)); found(k.h); return; }
  if (k.p) { ui.person(k.p); return; }
  if (k.r) { ui.room(k.r, 1); focus(k.x, k.y, Math.max(cam.z, step)); return; } ui.close(1); focus(k.x, k.y, Math.max(cam.z, fit * 1.35));
}
/* the wheel belongs to the page until someone clicks into the map, so nobody gets stuck scrolling past it; pinching on a trackpad always zooms */
on(stage, 'wheel', e => { if (e.target.closest('.hq-card,.hq-bar')) return; const pin = e.ctrlKey; if (!pin && !armed) { const t = stage.getBoundingClientRect().top; if (intro.done && t > -120 && t < 220) ui.hint(); return; } if (intro.on) return; const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; if (!pin && d > 0 && cam.z <= fit * 1.001) { arm(false); return; } e.preventDefault(); const [x, y] = loc(e); zoomAt(x, y, cam.z * Math.exp(-d * (pin ? .011 : .0016))); if (d > 0 && cam.z < fit * 1.02) glide(homeCam(), 420); }, { passive: false });
on(cv, 'keydown', e => { const s = 90 / cam.z, k = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (k || e.key === ' ') e.stopPropagation(); if (k) { e.preventDefault(); glide(clampCam({ x: cam.x + k[0], y: cam.y + k[1], z: cam.z }), 260); } else if (e.key === '+' || e.key === '=') ui.step(1); else if (e.key === '-') ui.step(-1); else if (e.key === '0') ui.reset(); });
on(stage, 'keydown', e => { if (e.key === 'Escape') { if (intro.on) introEnd(); else ui.close(); } });

/* ---------- set-up ---------- */
const fitZ = () => phone ? Math.max(W / (look === 'game' ? 1190 : 1090), .3) : Math.max(.34, look === 'game' ? Math.min((W - 40) / 1640, (H - 36) / 1100) : Math.min((W - 40) / 1560, (H - 104) / 905));
let FAR = 1; function buildFar() { FAR = phone ? .8 : 1.25; far.width = Math.round(2060 * FAR); far.height = Math.round(1400 * FAR); const h = hoverR, s = selR; fg.setTransform(1, 0, 0, 1, 0, 0); paint(fg, 1300, 800, FAR, 0, 0, true); }
function size() { const r = stage.getBoundingClientRect(); if (!r.width) return; const w = Math.round(r.width), h = Math.round(r.height), first = !W; phone = innerWidth < 760; const nd = Math.min(devicePixelRatio || 1, 2); if (w === W && h === H && nd === dpr) return; const was = W ? cam.z / fit : 1; W = w; H = h; dpr = nd; cv.width = base.width = Math.round(W * dpr); cv.height = base.height = Math.round(H * dpr); fit = fitZ(); Z.min = fit * .8; if (first || was < 1.06) Object.assign(cam, homeCam()); else cam.z = Math.min(Z.max, fit * was); bcam.ok = false; dirty = true; ui.zoom(); if (!intro.on) return; introEnd(); }
function setLook(name) {
  look = name; sec.dataset.look = name; const dark = isDark(); C = palette(name, dark); C.draw = dark ? '#5ed3f8' : '#00b8ff'; scene = build(name); if (!GRID) buildGrid();
  for (const o of people) { const s = SEATS[o.name]; if (s) o.seat = s; o._t = null; o.vz = null; } bcam.ok = false; dirty = true; const k = cam.z / fit; fit = fitZ(); Z.min = fit * .8; if (k < 1.06) Object.assign(cam, homeCam()); if (intro.done) buildFar(); else if (intro.on) introEnd(); ui.zoom();
}
function retint() { const d = isDark(); if (C && C.dark === d) return; C = palette(look, d); C.draw = d ? '#5ed3f8' : '#00b8ff'; dirty = true; if (intro.done) buildFar(); ui.repaint(); }
function seatAll() {
  let i = 0; const seated = n => SEATS[n]; for (const p of TEAM) { const s = SEATS[p.name]; if (!s) continue; const o = Object.assign(p, LOOK[p.name] || { skin: 1, hair: 'dark' }, { i: i++, seat: s, x: s[0], y: s[1], ori: s[2], sit: true, ph: Math.random(), lox: 0, loy: 0, back: false, flip: false }); o.headset = o.dept === 'Admin' || o.dept === 'BDC / CES' ? 1 : 0; seatPose(o); const r = R[p.name]; if (r) o.routine = { k: -1, t: r.start, steps: r.steps, wait: 0 }; people.push(o); }
  Object.assign(cat, { i: 40, ph: 0, lox: 0, loy: 0 }); actors = [...people, cat];
}

/* ---------- cards, chips and counters ---------- */
const IC = { back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>', x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>', mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.8" y="5.8" width="16.4" height="12.4" rx="2.4"/><path d="M4.6 7.4L12 13l7.4-5.6"/></svg>', phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 4.5H6.2a1.8 1.8 0 0 0-1.8 2c.7 7 6.1 12.4 13.1 13.100a1.8 1.8 0 0 0 2-1.800v-2.400l-4-1.7-1.8 1.900a12.5 12.5 0 0 1-5.3-5.300l1.9-1.800z"/></svg>', egg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.800c3.2 0 6 5.4 6 9.600a6 6 0 0 1-12 0c0-4.2 2.8-9.6 6-9.600z"/><path d="M6.3 12.200l2.9 1.8 2.8-1.8 2.8 1.8 2.9-1.8"/></svg>', car: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 16.500v-3.300l2-.8 1.8-3.900h7.600l2.8 3.7 2.2.9v3.400zM6.2 12.300h11.5"/><circle cx="7.8" cy="16.8" r="1.7"/><circle cx="16.3" cy="16.8" r="1.7"/></svg>' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), card = $('#hqCard'), tip = $('#hqTip'), hintEl = $('#hqHint'), toast = $('#hqToast'), chips = $('#hqChips');
const DEPTS = ['Leadership', 'Development', 'Creative', 'Admin', 'BDC / CES', 'Accounting'], roomOf = d => ROOMS.find(r => r.dept === d), dcol = d => look === 'line' || !d ? 'var(--accent)' : DEPT[d];
function status(o) {   // where someone is when they are away from their desk
  if (o.sit && Math.hypot(o.x - o.seat[0], o.y - o.seat[1]) < .4) return ''; const r = roomAt(o.x, o.y); if (!r) return o.y > 18 ? 'Out for a walk' : 'On the move'; if (r.dept === o.dept) return 'Up and about';
  return { cafe: 'On a coffee run', conf: 'In a meeting', lob: 'In the Lobby', wc: 'Back in a minute' }[r.id] || 'Visiting ' + r.name;
}
function portrait(c, o, w, h) {
  const d = Math.min(2, devicePixelRatio || 1); c.width = w * d; c.height = h * d; const x = c.getContext('2d'), k = w > 60 ? h / 52 : h / 40; x.setTransform(d, 0, 0, d, 0, 0);
  if (look === 'game') { const gr = x.createLinearGradient(0, 0, 0, h), b = mix(DEPT[o.dept], '#ffffff', C.dark ? 0 : .3); gr.addColorStop(0, mix(b, '#ffffff', C.dark ? .06 : .3)); gr.addColorStop(1, b); x.fillStyle = gr; } else x.fillStyle = look === 'color' ? (C.dark ? '#0d3f54' : '#c6ebf9') : C.dark ? '#0a2a34' : '#e3f5fd'; x.fillRect(0, 0, w, h);
  if (look !== 'game') { x.fillStyle = C.dark ? 'rgba(0,184,255,.3)' : 'rgba(0,140,200,.2)'; for (let i = 6; i < w; i += 9) for (let j = 6; j < h; j += 9) x.fillRect(i, j, 1.2, 1.2); }
  x.translate(w / 2, h + (w > 60 ? 17 : 26) * k); x.scale(k, k); drawPerson(x, o, C, { a: 1, lw: 1.1 / k * (w > 60 ? 1.1 : 1), walk: 0, ph: 0, sit: false, back: false, bust: 1, br: 0, blink: false });
}
let seen = 0, hints = 0, tT = 0, hT = 0, backTo = null, liveT = 0;
const FOUND = new Set();
const ui = {
  free() {   // the uncovered part of the map, in map pixels
    if (card.hidden) return { cx: W / 2, cy: phone ? H / 2 : H / 2 - (look === 'game' ? 6 : 26), w: W - 40, h: H - (phone ? 20 : 110) };
    if (phone) { const s = cv.getBoundingClientRect(), k = innerHeight - 16 - card.offsetHeight, b = Math.max(120, Math.min(H, k - s.top)), t = Math.max(0, 64 - s.top); return { cx: W / 2, cy: (Math.min(t, b - 80) + b) / 2, w: W - 20, h: b - t }; }
    const s = stage.getBoundingClientRect(), c = card.getBoundingClientRect(), w = Math.max(300, c.left - s.left - 24); return { cx: w / 2 + 12, cy: H / 2 - 10, w: w - 40, h: H - 120 };
  },
  tip(name, sub, x, y) { if (!name) { tip.classList.remove('on'); return; } tip.firstElementChild.textContent = name; tip.lastElementChild.textContent = sub || ''; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.transform = `translate(${Math.round(Math.max(8, Math.min(W - w - 8, x - w / 2)))}px,${Math.round(Math.max(8, y - h - 6))}px)`; tip.classList.add('on'); },
  hint(txt) { if (hints > 3 && !txt) return; if (!hintEl.classList.contains('on')) hints++; if (txt) hintEl.firstElementChild.textContent = txt; hintEl.classList.add('on'); clearTimeout(hT); hT = later(() => hintEl.classList.remove('on'), txt ? 4200 : 1600); },
  used() { hints = 9; hintEl.classList.remove('on'); },
  zoom() { sec.classList.toggle('near', (fly ? fly.b.z : cam.z) > fit * 1.08 || (fly ? 0 : Math.hypot(cam.x - homeCam().x, cam.y - homeCam().y) > 60 / cam.z)); $('#hqPct').textContent = Math.round(cam.z / fit * 100) + '%'; $('#hqOut').disabled = cam.z <= Z.min * 1.01; if (!drag.on) touchMode(); },
  step(d) { const a = ui.free(), [wx, wy] = toWorld(a.cx, a.cy), z = Math.max(fit, Math.min(Z.max, (fly ? fly.b.z : cam.z) * (d > 0 ? 1.45 : 1 / 1.45))); if (d < 0 && z <= fit * 1.02) return ui.reset(); focus(fly ? wx : wx, wy, z, 380); arm(true); },
  reset() { ui.close(1); glide(homeCam(), 760); },
  chips() { chips.innerHTML = DEPTS.map(d => `<button type="button" class="hq-b" data-d="${esc(d)}" aria-pressed="false">${esc(d)}<span class="n">${people.filter(p => p.dept === d).length}</span></button>`).join(''); on(chips, 'click', e => { const b = e.target.closest('button'); if (!b) return; if (intro.on) introEnd(); const r = roomOf(b.dataset.d); if (selR === r) return ui.reset(); ui.room(r); }); },
  mark() { const d = selP ? selP.dept : selR && selR.dept; chips.querySelectorAll('button').forEach(b => { const on = b.dataset.d === d; b.setAttribute('aria-pressed', on); if (on && phone) chips.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' }); }); },
  open(html, col) { const fresh = card.hidden; card.style.setProperty('--hq-dept', col); card.innerHTML = `<span class="aura"><i></i><b></b></span><span class="hq-grab" aria-hidden="true"></span>` + html; card.hidden = false; card.style.transform = ''; if (!fresh) card.style.animation = 'none'; else card.style.animation = ''; if (fresh) backTo = document.activeElement; const h = card.querySelector('h3'); h && h.focus({ preventScroll: true }); ui.tip(null); if (phone) { const r = cv.getBoundingClientRect(), room = innerHeight - 16 - card.offsetHeight - Math.max(r.top, 60); if (room < 170) scrollBy({ top: r.top - 66, behavior: reduced ? 'auto' : 'smooth' }), ui.late = 1; } },
  release() { if (selP) { selP.frozen = false; selP = null; } },
  person(o) {
    ui.release(); selR = null; hoverR = null; selP = o; o.frozen = true; o.walking = false; o.bub = null; if (!o.sit) o.back = false; dirty = true; const r = roomOf(o.dept);
    ui.open(`<div class="hq-hd"><button type="button" class="hq-back" data-a="room">${IC.back}${esc(r.name)}</button><button type="button" class="hq-x" data-a="close" aria-label="Close">${IC.x}</button></div>
      <div class="hq-bd"><div class="hq-who"><div class="hq-pt">${o.photo ? `<img src="${esc(o.photo)}" alt="">` : '<canvas aria-hidden="true"></canvas>'}</div><div><h3 id="hqCardT" tabindex="-1">${esc(o.name)}</h3><p class="hq-role">${esc(o.role)}</p><span class="hq-tag"><i></i>${esc(o.dept)}</span></div></div>
      <p class="hq-bio">${esc(o.bio)}</p>${o.email || o.phone ? `<ul class="hq-rows">${o.email ? `<li class="hq-row"><span class="hq-ic">${IC.mail}</span><span><small>Email</small><a href="mailto:${o.email}">${o.email.replace('@', '<wbr>@')}</a></span><button type="button" class="hq-copy-b" data-c="${o.email}" aria-label="Copy email">Copy</button></li>` : ''}${o.phone ? `<li class="hq-row"><span class="hq-ic">${IC.phone}</span><span><small>Phone</small><a href="tel:+1${o.phone.replace(/\D/g, '')}">${o.phone}</a></span><button type="button" class="hq-copy-b" data-c="${o.phone}" aria-label="Copy phone number">Copy</button></li>` : ''}</ul>` : ''}
      <p class="hq-now"><i class="sq-dot" aria-hidden="true"></i><span>Right now: <b>${esc(whereIs(o))}</b></span></p></div>`, dcol(o.dept));
    ui.faces(); ui.mark(); const go = () => focus(o.sx, o.sy - 32, Math.max(cam.z, fit * (phone ? 2.6 : 2.3))); ui.late ? later(go, 380) : go(); ui.late = 0;
  },
  room(r, here) {
    ui.release(); selR = r; hoverR = null; dirty = true; const list = ui.members(r), n = list.length;
    ui.open(`<div class="hq-hd"><span class="lb">${r.dept ? `${n} people` : `${n || 'Nobody'} here right now`}</span><button type="button" class="hq-x" data-a="close" aria-label="Close">${IC.x}</button></div><div class="hq-bd"><h3 id="hqCardT" tabindex="-1">${esc(r.name)}</h3><p class="hq-bio" style="margin-top:8px">${esc(r.blurb)}</p>
      ${n ? `<ul class="hq-list">${list.map(o => `<li><button type="button" data-p="${esc(o.name)}"><span class="hq-pt">${o.photo ? `<img src="${esc(o.photo)}" alt="">` : '<canvas aria-hidden="true"></canvas>'}</span><span><b>${esc(o.name)}</b><em>${esc(o.role)}</em></span><span class="st">${esc(r.dept ? status(o) : '')}</span></button></li>`).join('')}</ul>` : `<p class="hq-empty">Check back in a minute. People wander through here all day.</p>`}</div>`, dcol(r.dept));
    ui.faces(); ui.mark(); if (!here) { const go = () => { const a = area(), q = quad(r.x0, r.y0, r.x1, r.y1, 0), w = q[1][0] - q[3][0], h = q[2][1] - q[0][1] + 60; focus((q[1][0] + q[3][0]) / 2, (q[0][1] + q[2][1]) / 2 - 26, Math.max(fit * 1.15, Math.min(a.w / w, a.h / h, fit * 2.4) * .94)); }; ui.late ? later(go, 380) : go(); } ui.late = 0;
  },
  members: r => r.dept ? people.filter(p => p.dept === r.dept) : people.filter(p => inRoom(p, r)),
  close(keep) { if (card.hidden && !selR && !selP) return; const had = card.contains(document.activeElement); ui.release(); selR = null; card.hidden = true; dirty = true; ui.mark(); if (had && backTo && backTo.focus) backTo.focus({ preventScroll: true }); backTo = null; },
  faces() { card.style.setProperty('--hq-tile', 'transparent'); const big = card.querySelector('.hq-who canvas'); if (big && selP) portrait(big, selP, 92, 104); card.querySelectorAll('.hq-list button').forEach(b => { const c = b.querySelector('canvas'); c && portrait(c, people.find(p => p.name === b.dataset.p), 44, 44); }); },
  repaint() { if (!card.hidden) ui.faces(); },
  live() { if (card.hidden) return; if (selP) { const b = card.querySelector('.hq-now b'), t = whereIs(selP); if (b && b.textContent !== t) b.textContent = t; } else if (selR && selR.dept) card.querySelectorAll('.hq-list button').forEach(b => { const s = b.querySelector('.st'), t = status(people.find(p => p.name === b.dataset.p)); if (s.textContent !== t) s.textContent = t; }); else if (selR) { const k = ui.members(selR).map(p => p.name).join(); if (ui.k !== k) { const first = ui.k == null || ui.kr !== selR; ui.k = k; ui.kr = selR; if (!first) ui.room(selR, 1); } } },
};
on(card, 'click', e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'close') return ui.close(1); if (b.dataset.a === 'room') return ui.room(roomOf(selP.dept)); if (b.dataset.p) return ui.person(people.find(p => p.name === b.dataset.p));
  if (b.dataset.c) { const t = b.dataset.c, ok = () => { b.textContent = 'Copied'; b.classList.add('ok'); later(() => { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1600); }, old = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { document.execCommand('copy') && ok(); } catch (_) { } a.remove(); }; navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(ok, old) : old(); }
});
on(card, 'keydown', e => { if (e.key === 'Escape') ui.close(1); });
{ let y0 = null; on(card, 'pointerdown', e => { if (phone && e.target.closest('.hq-hd') && !e.target.closest('button')) { y0 = e.clientY; card.setPointerCapture(e.pointerId); } }); on(card, 'pointermove', e => { if (y0 != null) card.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; }); const end = e => { if (y0 == null) return; const d = e.clientY - y0; y0 = null; if (d > 70) ui.close(1); card.style.transform = ''; }; on(card, 'pointerup', end); on(card, 'pointercancel', end); }
on($('#hqIn'), 'click', () => ui.step(1)); on($('#hqOut'), 'click', () => ui.step(-1)); on($('#hqAll'), 'click', () => ui.reset()); on($('#hqSkip'), 'click', () => introEnd());

/* ---------- explore mode: 9 easter eggs and 6 toy cars ---------- */
on($('#hqX'), 'click', e => { explore = !explore; e.currentTarget.setAttribute('aria-pressed', explore); sec.classList.toggle('explore', explore); if (explore) say('egg', 'Explore mode is on', `Look around and tap anything that seems a little out of place. ${EGGS.length} easter eggs and ${CARS.length} toy cars are hidden in the office.`); else toast.classList.remove('on'); });
const hiddenList = () => [...EGGS.map(e => ({ ...e, k: 'egg' })), ...CARS.map(c => ({ ...c, k: 'car' }))], center = h => h.id === 'cat' ? [cat.sx, cat.sy - 9] : [h.q.reduce((s, p) => s + p[0], 0) / h.q.length, h.q.reduce((s, p) => s + p[1], 0) / h.q.length];
function hiddenAt(x, y, tol) { let best = null, bd = 1e9; for (const h of hiddenList()) { const [cx, cy] = center(h), d = Math.hypot(x - cx, y - cy), hit = h.id === 'cat' ? d < 14 + tol : inPoly(x, y, h.q) || d < 8 + tol; if (hit && d - (h.k === 'car' ? 40 : 0) < bd) { bd = d - (h.k === 'car' ? 40 : 0); best = h; } } return best; }
function say(k, t, d, s) { toast.innerHTML = `<span class="hq-ic">${IC[k]}</span><div><h4>${esc(t)}</h4><p>${esc(d)}</p>${s ? `<small>${esc(s)}</small>` : ''}</div><button type="button" class="hq-x" aria-label="Close">${IC.x}</button>`; toast.classList.add('on'); toast.querySelector('.hq-x').onclick = () => toast.classList.remove('on'); clearTimeout(tT); tT = later(() => toast.classList.remove('on'), 7000); }
function found(h) {
  const egg = h.k === 'egg', el = $(egg ? '#hqEggs' : '#hqCars'), all = egg ? EGGS.length : CARS.length, fresh = !FOUND.has(h.id); FOUND.add(h.id); const n = (egg ? EGGS : CARS).filter(e => FOUND.has(e.id)).length; el.querySelector('b').textContent = `${n}/${all}`; if (fresh) { el.classList.remove('up'); void el.offsetWidth; el.classList.add('up'); }
  ui.close(1); say(h.k, h.t, h.d, fresh && n === all ? (egg ? 'You found them all. Kazmi would be proud.' : 'Full garage. You found every hidden toy car.') : `${n} of ${all} ${egg ? 'easter eggs' : 'toy cars'} found`);
}
function marks(now, at) {   // found things keep a small check, and one thing still hidden gives off a glint every few seconds
  const L = hiddenList(), left = L.filter(h => !FOUND.has(h.id)), beat = 2600, k = (now % beat) / beat, pick1 = left[Math.floor(now / beat) * 7 % Math.max(1, left.length)];
  for (const h of L) if (FOUND.has(h.id)) { const [x, y] = center(h); at(x, y - 14, 1); g.globalAlpha = 1; g.beginPath(); g.roundRect(-7, -7, 14, 14, 4); g.fillStyle = '#00b8ff'; g.fill(); g.strokeStyle = C.dark ? '#01161b' : '#ffffff'; g.lineWidth = 1.8; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-3, .2); g.lineTo(-.8, 2.4); g.lineTo(3.2, -2.2); g.stroke(); }
  for (const h of [pick1, hoverH]) if (h && !FOUND.has(h.id)) { const hov = h === hoverH, p = hov ? .5 : k < .45 ? k / .45 : 1, [x, y] = center(h), s = Math.sin(p * 3.1416) * (hov ? 1.1 : 1); if (s <= .01) continue; at(x, y - 6, s * 1.25); g.globalAlpha = 1; g.rotate(p * .8); g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 2.2 : 9, a = i * Math.PI / 4; i ? g.lineTo(r * Math.cos(a), r * Math.sin(a)) : g.moveTo(r, 0); } g.closePath(); g.fillStyle = look === 'line' ? '#00b8ff' : '#ffcd05'; g.fill(); g.strokeStyle = C.dark ? '#01161b' : '#ffffff'; g.lineWidth = 1; g.stroke(); }
}

/* ---------- start ---------- */
let last = 0, raf = 0, acc = 0, booted = false, snap = null, snapA = 0;
const STEP = coarse || phone ? 1000 / 31 : 0;   // phones draw at 30 frames a second when nothing is being moved
function loop(now) {
  raf = 0; if (!vis) return; raf = requestAnimationFrame(loop); const gap = now - last; if (STEP && !fly && !drag.on && !pinch && !intro.on && gap < STEP) return; const dt = Math.min(intro.on ? 140 : 60, gap || 16); last = now;
  if (intro.on) { introFrame(now, dt); if (!intro.on) { snap = mk(); snap.width = cv.width; snap.height = cv.height; snap.getContext('2d').drawImage(cv, 0, 0); snapA = 1; if (phone) ui.hint('Tap anyone. Pinch to zoom'); } return; }
  tick(dt); flyStep(dt); sceneFrame(now, dt); if (snap) { snapA -= dt / 600; if (snapA <= 0 || fly || drag.on) snap = null; else { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = snapA; g.drawImage(snap, 0, 0); g.globalAlpha = 1; } }
  if ((liveT += dt) > 500) { liveT = 0; ui.live(); }
}
function run() { if (!dead && vis && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
function boot() { if (booted) return; booted = true; scene = null; C = palette(look, isDark()); C.draw = isDark() ? '#5ed3f8' : '#00b8ff'; scene = build(look); buildGrid(); seatAll(); ui.chips(); size(); watch(ResizeObserver, size).observe(stage); }
function begin() { if (!booted) boot(); if (!intro.done && !intro.on) (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { if (dead) return; if (!intro.done && !intro.on) introStart(); run(); }); }
watch(IntersectionObserver, es => es.forEach(e => { vis = e.isIntersecting; page.classList.toggle('hqview', vis && e.boundingClientRect.bottom > innerHeight * .4 && e.boundingClientRect.top < innerHeight * .7); if (vis) { boot(); if (intro.done || intro.on) run(); } else { if (raf) cancelAnimationFrame(raf); raf = 0; if (booted && phone) ui.close(1); } }), { rootMargin: '60px', threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(stage);
watch(IntersectionObserver, (es, io) => es.forEach(e => { if (e.isIntersecting && (e.intersectionRatio > .48 || e.intersectionRect.height > innerHeight * .5)) { io.disconnect(); begin(); } }), { threshold: [.1, .2, .3, .4, .5, .6] }).observe(stage);
watch(MutationObserver, retint).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); on(matchMedia('(prefers-color-scheme: dark)'), 'change', () => later(retint, 0));


return () => {
  if (dead) return;
  dead = true;
  cancelAnimationFrame(raf); raf = 0;
  offs.splice(0).forEach(f => f());
  timers.forEach(clearTimeout); clearTimeout(tT); clearTimeout(hT);
  // hand the React-rendered markup back as it was
  page.classList.remove('hqview');
  chips.replaceChildren(); card.replaceChildren(); card.hidden = true; card.style.cssText = '';
  toast.replaceChildren(); toast.classList.remove('on'); tip.classList.remove('on'); tip.style.cssText = ''; hintEl.classList.remove('on');
  stage.classList.remove('drawing', 'zoomed', 'armed', 'dragging'); sec.classList.remove('in', 'near', 'explore');
  cv.style.cssText = ''; $('#hqX').setAttribute('aria-pressed', 'false'); $('#hqOut').disabled = false; $('#hqPct').textContent = '100%';
  $('#hqEggs b').textContent = '0/9'; $('#hqCars b').textContent = '0/6';
};
}
