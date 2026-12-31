// @ts-nocheck
/**
 * Dashboard tour (#dashTour), v2: a headline, then a flat line-art monitor draws itself on a desk line; the Retention Map builds on
 * its screen one component at a time and the screen pulses; the camera pans and zooms (never tilts) over the map, AI Beth and the
 * account column; the screen swipes to the dealer dashboard, which builds card by card and is toured the same way.
 * The headline scrolling into place starts a timed sequence; the page holds until it ends (phones: stop by stop, swipe or tap the dots).
 * Builds all of its DOM into #dtDash / #dtMap. Port of the v2 <script>; only DOM scoping and cleanup were added.
 */
import { K } from './dashTourStyles';
import { MV } from './constants';

export function initDashTour(root: HTMLElement): () => void {
  const sec = root.querySelector('#dashTour'), stage = root.querySelector('#dtStage'), dash = root.querySelector('#dtDash');
  if (!sec || !dash) return () => {};
  let dead = false, raf = 0;
  const offs = [];
  const on = (el, type, fn, opts) => { el.addEventListener(type, fn, opts); offs.push(() => el.removeEventListener(type, fn, opts)); };
  dash.replaceChildren();   // start from an empty canvas (a remount must not stack a second dashboard)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { navy: '#0a6f99', blue: '#0a7aa8', cyan: '#00b8ff', sky: '#86d9f7', teal: '#13c4ac', amber: '#ffbe55', red: '#c8102e', orange: '#f26a3d', black: '#4a5663', slate: '#a7b4c2', ink: '#4c566a', mute: '#7d8698', tile: '#f2f5f5', orangeBtn: '#fca62b' };
  const h = (tag, cls, css, html) => { const e = document.createElement(tag); if (cls) e.className = K(cls); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; };
  const at = (x, y, w, hh) => `left:${x}px;top:${y}px;` + (w != null ? `width:${w}px;` : '') + (hh != null ? `height:${hh}px;` : '');
  const fmt = (v, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

  // icons: simple line glyphs drawn here (the Figma icon assets could not be downloaded into this environment)
  const P = {
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    docs: '<path d="M8 3.5h7l4 4V18a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 18V5A1.5 1.5 0 0 1 8 3.5z"/><path d="M15 3.5V7.5h4M9.5 11h6M9.5 14h6"/>',
    shield: '<path d="M12 3.5l7 2.8v5.2c0 4.3-3 7.6-7 9-4-1.4-7-4.7-7-9V6.3z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
    users: '<circle cx="12" cy="9" r="3.2"/><path d="M6.5 18.5c.9-2.8 3-4.2 5.5-4.2s4.6 1.4 5.5 4.2"/><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/>',
    chat: '<path d="M4.5 6.5A2 2 0 0 1 6.5 4.5h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4.5 3.5v-3.5h-1z"/><path d="M8.5 10.5h7"/>',
    report: '<path d="M5 19.5V4.5M5 19.5h15"/><path d="M8.5 16v-4M12 16V8.5M15.5 16v-6"/>',
    cap: '<path d="M3 9.5L12 5l9 4.5-9 4.5z"/><path d="M7 11.5V16c1.4 1.3 3 2 5 2s3.6-.7 5-2v-4.5M21 9.5V14"/>',
    pin: '<path d="M18 10c0 4.5-6 10-6 10s-6-5.5-6-10a6 6 0 0 1 12 0z"/><circle cx="12" cy="10" r="2.2"/>',
    gauge: '<path d="M4.5 16a7.5 7.5 0 1 1 15 0"/><path d="M12 16l3.5-4.5"/><circle cx="12" cy="16" r="1.2"/>',
    stat: '<path d="M6 18V11M10 18V6M14 18v-8M18 18v-4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6"/>',
    wrench: '<path d="M14.5 5.5a4 4 0 0 0-5 5L4.5 15.5a2 2 0 0 0 3 3l5-5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.4 2.3 3.5 5 3.5 8s-1.1 5.7-3.5 8c-2.4-2.3-3.5-5-3.5-8s1.1-5.7 3.5-8z"/>',
    star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
    car: '<path d="M5 15.5V12l1.8-4.2A2 2 0 0 1 8.6 6.5h6.8a2 2 0 0 1 1.8 1.3L19 12v3.5z"/><path d="M5 12h14"/><circle cx="8" cy="15.5" r="1.6"/><circle cx="16" cy="15.5" r="1.6"/>',
    timer: '<circle cx="12" cy="13" r="7"/><path d="M12 13V9.5M10 3.5h4M18 7l1.2-1.2"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M12 12.5v5M9.5 15h5"/>',
    wallet: '<path d="M4.5 7.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V6.5A1.5 1.5 0 0 1 5.5 5H17"/><circle cx="16" cy="13.5" r="1.2"/>',
    filter: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    off: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M9 19.5h6M12 16v3.5"/>',
    play: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M10.5 9.5l4 2.5-4 2.5z"/>',
    plus: '<path d="M12 6v12M6 12h12"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L20 20"/>',
    chev: '<path d="M7 10l5 5 5-5"/>',
    arrow: '<path d="M10 7l5 5-5 5"/>',
  };
  const ico = (k, size = 24, col = C.mute, sw = 1.6) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
  const tile = (x, y, k, size = 46, col = C.mute) => h('div', 'dt-tile', at(x, y, size, size), ico(k, size > 42 ? 28 : 24, col));
  const dots3 = (x, y) => h('div', 'dt-more', at(x, y), '<i></i><i></i><i></i>');
  const head = (card, k, title, x, y, date, dx) => { card.append(tile(x, y, k)); card.append(h('div', 'dt-h', at(x + 65, y + 12), title)); if (date) card.append(h('div', 'dt-date', at(dx, y + 12), date)); };

  // the dashboard canvas (1920 × 2533, Figma coordinates)
  dash.style.cssText = 'width:1920px;height:2533px';
  const cards = {};
  const card = (id, x, y, w, hh, cls = 'dt-c') => { const c = h('div', cls, at(x, y, w, hh)); c.dataset.k = id; dash.append(c); cards[id] = { el: c, x, y, w, h: hh, play: null, anims: [] }; return c; };
  const R = (c, x, y) => [x - cards[c].x, y - cards[c].y];   // absolute → card-relative

  // ── sidebar
  { const s = card('side', 0, 0, 303, 1010, 'dt-side');   // the sidebar's colour runs down the canvas background; only its content is a layer
    s.append(h('div', 'dt-logo', at(53, 64), '<i></i>PROCARMA'));
    s.append(h('div', 'dt-ava', at(43, 190, 48, 48), 'AS'));
    s.append(h('div', 'dt-role', at(103, 192), 'FINANCE MANAGER'));
    s.append(h('div', 'dt-name', at(103, 212), 'Andrew Smith'));
    s.append(h('div', 'dt-rule', at(19, 271, 256, 1)));
    const items = [['Dashboard', 'grid', 304], ['AV INSIGHTS <b>(Beta)</b>', 'report', 372], ['Contracts', 'docs', 418], ['Coverages', 'shield', 466], ['Users', 'users', 524], ['Chats', 'chat', 580], ['Reports', 'report', 634], ['Spitzer University', 'cap', 692]];
    const pill = h('div', 'dt-pill', at(43, 304, 208, 52)); s.append(pill);
    const rows = items.map(([t, k, y], i) => { const r = h('div', 'dt-nav' + (i === 0 ? ' on' : ''), at(43, y, 208, 52), ico(k, 22, 'currentColor') + `<span>${t}</span>`); s.append(r); return r; });
    const promo = h('div', 'dt-promo', at(43, 821, 208, 173), '<b>Need Help?</b><p>Our team is just one click away!</p>');
    promo.append(h('div', 'dt-btn', at(16, 113, 176, 44), ico('chat', 20, '#fff') + 'Live Chat Support')); s.append(promo);
    const order = [0, 2, 3, 4, 5, 6, 7, 0]; let tm = null;
    cards.side.play = () => { clearInterval(tm); let k = 0; const go = () => { const i = order[k % order.length]; pill.style.top = rows[i].style.top; rows.forEach((r, j) => r.classList.toggle('on', j === i)); k++; }; go(); tm = setInterval(go, 820); };
    cards.side.stop = () => { clearInterval(tm); pill.style.top = '304px'; rows.forEach((r, j) => r.classList.toggle('on', j === 0)); };
  }
  // ── top bar + filters
  { const t = card('top', 303, 0, 1617, 123, 'dt-top');
    const field = (x, y, w, txt, chev = true) => { const f = h('div', 'dt-field', at(x, y, w, 46), `<span>${txt}</span>` + (chev ? ico('chev', 18, C.mute) : '')); return f; };
    t.append(field(101, 57, 223, 'Account Name')); t.append(field(353, 57, 222, 'Search By Contract #'));
    const cn = field(595, 57, 223, '<em>Contract #</em>', false); cn.classList.add('dt-input'); t.append(cn);
    const sbtn = h('div', 'dt-btn', at(838, 57, 171, 46), 'Search Contract'); t.append(sbtn);
    t.append(h('div', 'dt-btn dt-orange', at(1148, 57, 176, 43), ico('play', 20, '#fff') + 'Video Tutorials'));
    t.append(h('div', 'dt-btn dt-orange', at(1340, 57, 176, 46), ico('plus', 20, '#fff') + 'Add New Contract'));
    const f = card('filt', 384, 168, 1455, 86);
    f.append(field(20, 20, 223, 'Bradley Chevrolet of Lake'));
    const d1 = field(270, 20, 141, '<em>mm/dd/yyyy</em>'), d2 = field(438, 20, 142, '<em>mm/dd/yyyy</em>'); f.append(d1); f.append(d2);
    const fb = h('div', 'dt-btn', at(1354, 20, 81, 46), 'Search'); f.append(fb);
    const typeIn = (el, txt, t0) => { const sp = el.querySelector('em'), base = sp.dataset.ph || (sp.dataset.ph = sp.textContent);
      sp.textContent = base; sp.classList.remove('typed');
      for (let i = 1; i <= txt.length; i++) cards.top.anims.push(setTimeout(() => { sp.textContent = txt.slice(0, i); sp.classList.add('typed'); }, t0 + i * 70)); };
    const press = (el, t0) => cards.top.anims.push(setTimeout(() => { el.classList.remove('press'); void el.offsetWidth; el.classList.add('press'); }, t0));
    cards.top.play = () => { cards.top.anims.forEach(clearTimeout); cards.top.anims = []; typeIn(cn, 'PCP-104882', 250); press(sbtn, 1150); typeIn(d1, '05/06/2022', 1500); typeIn(d2, '07/01/2024', 2300); press(fb, 3150); };
    cards.filt.play = () => {};
  }
  // ── available policies + active features
  { const c = card('pol', 384, 281, 302, 309); head(c, 'docs', 'Available Policies', 20, 20);
    [['Maintenance', 'wrench', 94], ['GPS', 'globe', 171], ['Loyalty', 'star', 246]].forEach(([t, k, y], i) => { const it = h('div', 'dt-feat', at(20, y), ''); it.append(tile(0, 0, k, 40, C.cyan)); it.append(h('span', '', '', t)); it.style.setProperty('--i', i); c.append(it); });
    const f = card('feat', 704, 281, 899, 309); f.append(tile(21, 20, 'gear')); f.append(h('div', 'dt-h', at(86, 29), 'Active Features')); f.append(dots3(865, 22));
    const F = [['Maintenance (Subscription)', 'car', 320, 20, 0], ['Maintenance (Pre-Paid)', 'car', 636, 20, 1], ['Maintenance (Pre-Load)', 'car', 21, 94, 1], ['Maintenance (Express)', 'timer', 320, 94, 1], ['Maintenance (Web)', 'car', 636, 94, 0],
      ['Sell My Car', 'car', 21, 171, 1], ['GPS - Telematics', 'globe', 320, 171, 1], ['LP - Loyalty Points', 'star', 636, 171, 0], ['Schedule an Appointment', 'cal', 21, 249, 1], ['Glovie', 'wallet', 320, 249, 1], ['View All', 'grid', 636, 249, 0]];
    F.forEach(([t, k, x, y, on], i) => { const it = h('div', 'dt-feat' + (on ? '' : ' dim'), at(x, y), ''); it.append(tile(0, 0, k, 40, on ? C.cyan : '#b9c6d3')); it.append(h('span', '', '', t)); it.style.setProperty('--i', i + 3); f.append(it); });
    const lg = card('logo', 1623, 281, 216, 211); lg.append(h('div', 'dt-yourlogo', '', 'YOUR<br>LOGO'));
    const ch = card('chat', 1623, 508, 216, 82); ch.append(h('div', 'dt-btn', at(20, 19, 176, 44), ico('chat', 20, '#fff') + 'Live Chat Support'));
  }
  // ── donut charts
  const donut = (c, cx, cy, size, segs, center, sub, money) => {
    const r = size / 2 - 12, L = 2 * Math.PI * r, tot = segs.reduce((a, s) => a + s[1], 0), gap = 10;
    let a0 = 0, svg = `<svg class="${K('dt-donut')}" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="${at(cx, cy)}" aria-hidden="true"><g transform="rotate(-90 ${size / 2} ${size / 2})">`;
    segs.forEach(([col, v], i) => { const len = Math.max(4, v / tot * L - gap); svg += `<circle class="${K('dt-seg')}" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="15" stroke-linecap="round" style="--len:${len};--off:${-a0};--i:${i}" stroke-dasharray="${len} ${L}" stroke-dashoffset="${-a0}"/>`; a0 += v / tot * L; });
    svg += `</g><circle cx="${size / 2}" cy="${size / 2}" r="${size * .398}" fill="#f8fafb"/><circle cx="${size / 2}" cy="${size / 2}" r="${size * .368}" fill="#f2f5f5"/></svg>`;
    c.insertAdjacentHTML('beforeend', svg);
    const num = h('div', 'dt-dnum' + (money ? ' money' : ''), at(cx, cy + size / 2 - 26, size), ''), lab = h('div', 'dt-dsub', at(cx, cy + size / 2 + (money ? 0 : 6), size), sub);
    c.append(num); c.append(lab); return num;
  };
  const legend = (c, x, y, rows, gapY = 31, cols = [216, 264], money) => rows.map(([col, name, a, b], i) => {
    const r = h('div', 'dt-leg', at(x, y + i * gapY, 305), (col ? `<i style="border-color:${col};background:${col}55"></i>` : '<i style="visibility:hidden"></i>') + `<span>${name}</span>`);
    const va = h('b', '', `left:${cols[0]}px`), vb = h('b', '', `left:${cols[1]}px`); r.append(va); r.append(vb); r.style.setProperty('--i', i); c.append(r);
    return { va, vb, a, b };
  });
  const counter = (k, el, to, dur, fmtF, delay = 0) => { const t0 = performance.now() + delay; cards[k].anims.push({ el, to, dur, fmtF, t0 }); };
  const runCounters = () => { const now = performance.now(); let live = false;
    Object.values(cards).forEach(cd => cd.anims.forEach(a => { if (typeof a !== 'object' || !a.el) return; const u = Math.min(1, Math.max(0, (now - a.t0) / a.dur)), e = 1 - (1 - u) ** 3; a.el.textContent = a.fmtF(a.to * e); if (u < 1) live = true; })); return live; };
  const setLegend = (k, rows, fa, fb, delay = 300) => rows.forEach((r, i) => { counter(k, r.va, r.a, 900, fa, delay + i * 90); counter(k, r.vb, r.b, 900, fb, delay + i * 90); });
  const pct = v => Math.round(v) + '%', int = v => fmt(Math.round(v));
  { const c = card('sold', 384, 617, 722, 360); head(c, 'docs', 'Total Contracts Sold', 17, 16, '05/06/2022 - 07012024', 297); c.append(dots3(686, 22));
    const S = [[C.blue, 'Classic', 46, 1242], [C.cyan, 'Complimentary', 24, 642], [C.sky, 'Express', 15, 21], [C.teal, 'Loyalty', 8, 10], [C.amber, 'Marketplace', 7, 6], [C.red, 'GPS', 7, 6]];
    const num = donut(c, 65, 95, 216, [S[1], S[0], S[3], S[4], S[5], S[2]].map(s => [s[0], s[2]]), '', 'Total');
    const rows = legend(c, 360, 116, S.map(s => [s[0], s[1], s[2], s[3]]));
    cards.sold.play = () => { counter('sold', num, 4256, 1500, int, 200); setLegend('sold', rows, pct, int); };
    cards.sold.num = num; cards.sold.rows = rows;
    cards.sold.final = () => { num.textContent = '4,256'; rows.forEach(r => { r.va.textContent = pct(r.a); r.vb.textContent = int(r.b); }); };
  }
  { const c = card('status', 1123, 617, 717, 360); head(c, 'gauge', 'Contract Status', 18, 16, '05/06/2022 - 07012024', 252); c.append(dots3(681, 22));
    const S = [[C.teal, 'Active', 46, 1242], [C.blue, 'Pending Remittance', 24, 642], [C.orange, 'Cancelled', 15, 21], [C.black, 'Matured', 8, 10], [C.amber, 'Pending Matured', 7, 6], [C.slate, 'Suspended', 7, 6]];
    const num = donut(c, 65, 95, 216, [S[0], S[1], S[2], S[3], S[4], S[5]].map(s => [s[0], s[2]]), '', 'Total');
    const rows = legend(c, 360, 116, S.map(s => [s[0], s[1], s[2], s[3]]));
    cards.status.play = () => { counter('status', num, 4256, 1500, int, 200); setLegend('status', rows, pct, int); }; cards.status.num = num; cards.status.rows = rows;
    cards.status.final = () => { num.textContent = '4,256'; rows.forEach(r => { r.va.textContent = pct(r.a); r.vb.textContent = int(r.b); }); };
  }
  // ── bar charts (bar x positions and heights straight from the Figma layers; baseline at the "0" gridline)
  const grid = (c, x, y, w) => ['10,000', '1,000', '100', '0'].forEach((t, i) => { c.append(h('div', 'dt-gl', at(x + 50, y + 5 + i * 87.4, w)) ); c.append(h('div', 'dt-gt', at(x, y + i * 87.4), t)); });
  const bars = (c, list, base, w = 18) => list.map(([x, hh, col], i) => { const b = h('div', 'dt-bar', at(x - cards[c.dataset.k].x, base - hh - cards[c.dataset.k].y, w, hh) + `background:${col};--d:${i}`); c.append(b); return b; });
  const legRow = (c, items, y) => items.forEach(([col, name, a, b, x]) => c.append(h('div', 'dt-leg dt-leg-s', at(x - cards[c.dataset.k].x, y - cards[c.dataset.k].y), `<i style="border-color:${col};background:${col}55"></i><span>${name}</span><b class="s">${a}</b><b class="s">${b}</b>`)));
  { const c = card('dist', 386, 1004, 1455, 529); head(c, 'stat', 'Contract Distribution Timeline', 18, 17, '05/06/2022 - 07012024', 394); c.append(dots3(1420, 22));
    c.append(h('div', 'dt-cmp', at(1000, 21), ico('filter', 22, C.mute) + 'Previous Years Comparison'));
    const sel = h('div', 'dt-field', at(1250, 17, 188, 46), '<span>Total Contracts</span>' + ico('chev', 18, C.mute)); c.append(sel);
    const SER = [C.blue, C.cyan, C.sky, C.teal, C.amber, C.red];
    legRow(c, [[C.blue, 'Classic', '46%', '1,242', 471], [C.cyan, 'Complimentary', '24%', '642', 670], [C.sky, 'Express', '15%', '21', 934], [C.teal, 'Loyalty', '8%', '10', 1123], [C.amber, 'Marketplace', '7%', '6', 1333], [C.red, 'GPS', '7%', '6', 1582]], 1114);
    grid(c, 22, 185, 1350);
    const M = [['Jan', 482, [187, 157, 139, 69, 51, 18]], ['Feb', 593, [241, 204, 142, 130, 90, 36]], ['March', 704, [218, 204, 175, 130, 106, 78]], ['April', 815, [178, 149, 139, 84, 56, 39]],
      ['May', 926, [187, 157, 139, 69, 47, 18]], ['June', 1037, [241, 204, 142, 130, 100, 36]], ['July', 1148, [218, 204, 175, 130, 61, 78]], ['Aug', 1259, [178, 149, 139, 84, 67, 18]],
      ['Sept', 1370, [187, 157, 119, 69, 57, 32]], ['Oct', 1481, [241, 204, 142, 130, 62, 36]], ['Nov', 1592, [218, 204, 175, 130, 49, 78]], ['Dec', 1703, [178, 149, 139, 84, 63, 29]]];
    const list = []; M.forEach(([m, x0, hs], mi) => { hs.forEach((hh, k) => list.push([x0 + k * 13, hh, SER[k]])); c.append(h('div', 'dt-ax', at(x0 - 384, 1482 - 1004, 78), m)); });
    bars(c, list, 1457).forEach((b, i) => b.style.setProperty('--d', Math.floor(i / 6) * 1.4 + (i % 6) * .35));
    cards.dist.play = () => {};
  }
  { const c = card('sdist', 386, 1560, 720, 529); head(c, 'stat', 'Service Distribution', 18, 17); c.append(dots3(686, 22));
    legRow(c, [[C.blue, 'Total', '46%', '1,242', 446], [C.cyan, 'New Cars', '24%', '642', 649], [C.sky, 'Used Cars', '15%', '21', 898]], 1658);
    grid(c, 22, 185, 625);
    const D = [['Sunday', 486, [238, 157, 139]], ['Monday', 573, [187, 52, 70]], ['Tuesday', 660, [206, 40, 106]], ['Wednesday', 747, [178, 126, 98]], ['Thursday', 831, [229, 84, 112]], ['Friday', 918, [187, 157, 92]], ['Saturday', 1008, [175, 121, 139]]];
    const list = []; D.forEach(([d, x0, hs]) => { hs.forEach((hh, k) => list.push([x0 + k * 13, hh, [C.blue, C.cyan, C.sky][k]])); c.append(h('div', 'dt-ax', at(x0 - 11 - 386, 2038 - 1560, 66), d)); });
    bars(c, list, 2013).forEach((b, i) => b.style.setProperty('--d', Math.floor(i / 3) * 1.6 + (i % 3) * .4));
    cards.sdist.play = () => {};
    const r = card('sred', 1122, 1560, 713, 529); head(r, 'stat', 'Service Redemption', 18, 17); r.append(dots3(678, 22));
    r.append(h('div', 'dt-cmp dt-cmp-pill', at(291, 17, 254, 46), ico('filter', 22, C.mute) + 'Previous Years Comparison'));
    legRow(r, [[C.amber, 'Previous Year', '46%', '1,242', 1175], [C.blue, 'Current Year', '24%', '642', 1415]], 1658);
    grid(r, 26, 185, 625);
    const E = [['Sunday', 1228.9, [199, 178]], ['Monday', 1315.1, [192, 243]], ['Tuesday', 1401.3, [206, 224]], ['Wednesday', 1487.4, [171, 151]], ['Thursday', 1573.6, [224, 156]], ['Friday', 1659.7, [199, 178]], ['Saturday', 1745.9, [248, 222]]];
    const l2 = []; E.forEach(([d, x0, hs]) => { hs.forEach((hh, k) => l2.push([x0 + k * 17.8, hh, [C.amber, C.blue][k]])); r.append(h('div', 'dt-ax', at(x0 - 15 - 1122, 2038 - 1560, 66), d)); });
    bars(r, l2, 2013, 17.8).forEach((b, i) => b.style.setProperty('--d', Math.floor(i / 2) * 1.6 + (i % 2) * .5));
    cards.sred.play = () => {};
  }
  // ── reserves, app usage, reports
  { const c = card('res', 384, 2116, 917, 360); head(c, 'docs', 'Total Reserve Breakdown', 17, 16, '05/06/2022 - 07012024', 350); c.append(dots3(878, 22));
    const num = donut(c, 65, 107, 217, [[C.navy, 152090], [C.cyan, 703930], [C.sky, 191540]], '', 'Total Reserve', true);
    const rows = legend(c, 360, 154, [[null, '<b class="' + K('dt-strong') + '">Contract Reserve</b>', 6624, 1076310], [C.navy, 'Service Redeemed', 1952, 152090], [C.cyan, 'Service Pending', 33488, 703930], [C.sky, 'Matured Contracts', 3272, 191540]], 32, [213, 298]);
    const usd = v => '$' + fmt(v, 2);
    cards.res.play = () => { counter('res', num, 1076310, 1700, usd, 200); setLegend('res', rows, int, usd); }; cards.res.num = num; cards.res.rows = rows;
    cards.res.final = () => { num.textContent = usd(1076310); rows.forEach(r => { r.va.textContent = int(r.a); r.vb.textContent = usd(r.b); }); };
    const a = card('app', 1317, 2116, 254, 360); a.append(tile(18, 16, 'off')); a.append(h('div', 'dt-h', at(83, 28), 'App Usage'));
    const U = [['iOS', 25.5, 195, 84], ['Android', 8.9, 68, 143], ['Web', 65.7, 503, 202]].map(([t, p, n, y]) => { const r = h('div', 'dt-use', at(40, y, 200), `<em>${t}</em>`); const vp = h('b', '', 'left:61px'), vn = h('b', '', 'left:137px'); r.append(vp); r.append(vn); a.append(r); return { vp, vn, p, n }; });
    const l1 = h('div', 'dt-use2', at(43, 252, 190), '<span style="color:#13a89e">Users that have logged in</span>'), l2 = h('div', 'dt-use2', at(43, 302, 190), '<span style="color:#f5a524">Users that have not logged in</span>');
    const n1 = h('b', '', ''), n2 = h('b', '', ''); l1.append(n1); l2.append(n2); a.append(l1); a.append(l2);
    cards.app.play = () => { U.forEach((u, i) => { counter('app', u.vp, u.p, 1000, v => v.toFixed(1) + '%', 200 + i * 120); counter('app', u.vn, u.n, 1000, int, 200 + i * 120); }); counter('app', n1, 766, 1100, int, 600); counter('app', n2, 5936, 1100, int, 700); };
    cards.app.final = () => { U.forEach(u => { u.vp.textContent = u.p.toFixed(1) + '%'; u.vn.textContent = int(u.n); }); n1.textContent = '766'; n2.textContent = '5,936'; };
    const rp = card('rep', 1587, 2116, 254, 360);
    [['Reserves + Claims', 42, 40], ['Reserves + Claims (Detailed)', 160, 58], ['Reserves Breakdown', 296, 40]].forEach(([t, y, hh]) => rp.append(h('div', 'dt-btn dt-btn-c', at(39, y, 176, hh), t)));
    cards.rep.play = () => {};
  }

  // ════════ page 2: Retention Map (Figma frame 1406:454, 1920 × 1200) ════════
  const map = root.querySelector('#dtMap');
  map.replaceChildren();
  map.style.cssText = 'width:1920px;height:1200px';
  map.append(h('div', 'dt-bg dt-bg2'));
  const pn = {};
  const panel = (id, x, y, w, hh, cls = 'dt-c') => { const c = h('div', cls, at(x, y, w, hh)); c.dataset.k = id; map.append(c); pn[id] = { el: c, x, y, w, h: hh }; return c; };
  const P2 = { mic: '<rect x="7" y="7" width="10" height="10" rx="3"/><path d="M12 3.5V7M9 12h.01M15 12h.01M4 12h3M17 12h3"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>', mega: '<path d="M4 10v4h3l7 4V6l-7 4zM17.5 9.5a3.5 3.5 0 0 1 0 5"/>',
    speed: '<path d="M4.5 16a7.5 7.5 0 1 1 15 0"/><path d="M12 16l4-3"/>', layers: '<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>', sun: '<circle cx="12" cy="12" r="3.5"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4"/>',
    loc: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/>', minus: '<path d="M6 12h12"/>', send: '<path d="M4 12l16-7-6 16-3-6z"/><path d="M11 15l9-10"/>',
    expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', link: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    phone: '<rect x="7" y="3.5" width="10" height="17" rx="2.2"/><path d="M11 17.5h2"/>', mon: '<rect x="3.5" y="5" width="17" height="11" rx="1.5"/><path d="M9 19.5h6M12 16v3.5"/>',
    bolt: '<path d="M13 3.5L6 13h5l-1 7.5L17 11h-5z"/>', cash: '<rect x="4" y="7" width="16" height="10" rx="1.5"/><circle cx="12" cy="12" r="2.2"/>', tire: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M12 15v5M4 12h5M15 12h5"/>',
    award: '<circle cx="12" cy="9" r="5"/><path d="M9.5 13.5L8 20.5l4-2 4 2-1.5-7"/>', box: '<path d="M12 3.5l8 4v9l-8 4-8-4v-9z"/><path d="M4 7.5l8 4 8-4M12 11.5v9"/>', mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>' };
  Object.assign(P, P2);
  // sidebar
  { const s = panel('side', 0, 0, 303, 1200, 'dt-side');
    s.append(h('div', 'dt-logo', at(47, 34), '<i></i>PROCARMA')); s.append(h('div', '', at(235, 40) + 'opacity:.6', ico('grid', 20, C.mute)));
    s.append(h('div', 'dt-rule', at(47, 93, 208, 1)));
    s.append(h('div', 'dt-ava', at(47, 114, 44, 44), 'MP')); s.append(h('div', 'dt-role', at(103, 118), 'MARKETING')); s.append(h('div', 'dt-name', at(103, 135), 'Marcus Parrish'));
    s.append(h('div', 'dt-rule', at(47, 178, 208, 1)));
    s.append(h('div', 'dt-pill', at(47, 249, 208, 46)));
    [['Dashboard', 'grid', 199], ['AV Insights', 'mic', 249, 1], ['Customer Opportunity Dashboard', 'target', 299], ['Coverages', 'shield', 389], ['Contracts', 'docs', 439], ['Campaign Manager', 'mega', 489], ['Reports', 'report', 539], ['Users', 'users', 589], ['Trakometer', 'speed', 639]]
      .forEach(([t, k, y, on]) => s.append(h('div', 'dt-nav' + (on ? ' on' : '') + (y === 299 ? ' tall' : ''), at(47, y, 208, y === 299 ? 86 : 46), ico(k, 20, 'currentColor') + `<span>${t}</span>`)));
    const promo = h('div', 'dt-promo', at(47, 995, 208, 173), '<b>Need Help?</b><p>Our team is just one click away!</p>');
    promo.append(h('div', 'dt-btn', at(16, 113, 176, 44), ico('chat', 20, '#fff') + 'Live Chat Support')); s.append(promo);
  }
  // header
  { const t = panel('head', 303, 0, 1617, 104, 'dt-top');
    t.append(h('div', 'dt-field', at(32, 29, 236, 46), `<span style="display:flex;gap:10px;align-items:center">${ico('car', 18, C.mute)}UJ Chevrolet</span>` + ico('chev', 16, C.mute)));
    t.append(h('div', 'dt-field dt-srch', at(284, 29, 501, 46), ico('search', 18, '#9aa3b2') + '<em>Search by VIN</em>'));
    t.append(h('div', 'dt-field dt-srch', at(801, 29, 501, 46), ico('users', 18, '#9aa3b2') + '<em>Search by customer name</em>'));
    t.append(h('div', 'dt-btn', at(1318, 29, 114, 46), ico('search', 18, '#fff') + 'Search'));
    t.append(h('div', 'dt-btn dt-dark', at(1448, 29, 137, 46), ico('mail', 18, '#fff') + 'Campaign'));
  }
  // map: basemap drawn from the Figma layer bounds; 170 pins at their Figma positions
  const PINS = [[553,244],[527,258],[606,487],[570,447],[676,588],[579,281],[709,175],[605,185],[518,313],[749,79],[511,464],[579,643],[585,500],[488,481],[608,287],[611,125],[583,426],[701,275],[709,141],[473,265],[610,84],[565,278],[514,260],[653,367],[588,176],[655,476],[686,431],[567,509],[539,420],[661,107],[630,338],[624,306],[566,434],[643,203],[737,392],[615,405],[619,324],[625,245],[664,121],[665,391],[658,732],[537,216],[747,217],[701,384],[486,588],[721,397],[587,311],[617,497],[662,509],[532,387],[648,100],[619,280],[625,517],[652,169],[630,129],[684,338],[563,210],[719,348],[483,201],[622,228],[747,415],[521,350],[642,352],[577,228],[683,527],[716,369],[632,323],[674,328],[514,181],[554,293],[523,331],[559,176],[437,208],[620,171],[593,103],[606,197],[594,232],[504,83],[538,126],[555,202],[495,138],[520,165],[608,103],[516,62],[538,144],[690,148],[639,184],[491,251],[498,156],[659,231],[698,201],[743,113],[593,215],[599,163],[652,281],[547,183],[451,671],[529,450],[597,774],[445,694],[536,746],[506,586],[481,578],[547,782],[511,630],[478,771],[530,722],[526,598],[545,637],[555,653],[546,606],[526,731],[506,609],[440,778],[477,702],[575,670],[461,731],[605,713],[599,589],[470,466],[550,550],[604,508],[489,628],[555,537],[627,878],[508,819],[579,893],[589,757],[584,789],[558,817],[452,855],[553,768],[589,841],[570,846],[629,805],[472,843],[683,804],[936,311],[1000,285],[976,307],[1051,452],[948,361],[975,332],[978,345],[957,540],[943,296],[1022,281],[989,307],[1002,492],[1012,486],[965,101],[1023,165],[983,321],[1047,619],[1095,505],[1103,466],[1068,368],[1091,415],[1078,659],[1093,545],[1061,424],[1077,816],[437,310],[443,521],[462,585],[423,332],[456,278],[457,622],[467,63],[457,657],[426,374],[419,514],[459,139],[482,232]];
  const PCOL = { t: '#13b8a6', r: '#c8102e', o: '#f59e0b', b: '#00b8ff' };
  const pinEls = [];
  { const m = panel('map', 335, 132, 1129, 1036, 'dt-c dt-mapc');
    const road = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke-width="${w}"/>`;
    m.insertAdjacentHTML('beforeend', `<svg class="${K('dt-base')}" viewBox="0 0 1129 1036" width="1129" height="1036" aria-hidden="true">
      <rect width="1129" height="1036" fill="#e9eef1"/>
      <path d="M762 0H900L905 150 925 280 940 420 950 560 961 690 975 830 982 1036H620L687 830 714 690 745 560 770 420 779 280 770 150Z" fill="#cfe6f2"/>
      <rect x="690" y="110" width="64" height="44" rx="6" fill="#dcebe2"/><rect x="1005" y="520" width="44" height="70" rx="6" fill="#dcebe2"/><rect x="455" y="720" width="56" height="40" rx="6" fill="#dcebe2"/>
      <g stroke="#fff" stroke-linecap="round" fill="none">${road(420,200,760,200,5)}${road(440,262,770,280,5)}${road(450,470,740,480,5)}${road(430,620,700,600,5)}${road(475,120,475,900,5)}${road(695,140,695,520,5)}${road(380,820,620,820,5)}
        ${road(1000,300,1129,300,5)}${road(990,640,1129,620,5)}${road(1010,780,1129,760,5)}${road(640,880,760,862,5)}${road(560,60,760,40,5)}${road(435,380,435,700,5)}${road(560,700,760,600,5)}
        ${road(300,720,1129,380,11)}${road(520,0,617,560,11)}${road(300,420,780,330,11)}${road(600,560,540,960,11)}${road(952,180,1000,860,9)}${road(1072,250,1072,1036,7)}${road(886,0,925,205,5)}${road(640,557,776,540,6)}</g>
      <g class="${K('dt-lbl')}" font-size="13" fill="#8a94a6">${[['Prichard',560,140],['Tillmans Corner',452,560],['Theodore',505,702],['Belle Fontaine',640,790],['Mon Louis',612,910],['Bayou La Batre',420,952],['Spanish Fort',968,250],['Daphne',978,442],['Fairhope',970,662],['Point Clear',998,812],['Loxley',1086,330],['Silverhill',1084,712]].map(([t, x, y]) => `<text x="${x}" y="${y}">${t}</text>`).join('')}
        <text x="690" y="312" font-size="16" font-weight="700" fill="#4c566a">Mobile</text><text x="808" y="566" font-size="12" letter-spacing="3" fill="#8fb3c9" transform="rotate(10 858 575)">MOBILE BAY</text></g></svg>`);
    PINS.forEach(([x, y], i) => { const r = (Math.sin(i * 12.9898 + 7.1) * 43758.5453) % 1, u = Math.abs(r), col = u < .15 ? 'b' : u < .53 ? 't' : u < .78 ? 'r' : 'o';
      const e = h('i', 'dt-pin', at(x + 7, y + 7) + `background:${PCOL[col]}`); m.append(e);
      const d = Math.hypot(x - 700, y - 300); pinEls.push({ e, t0: d / 700 * 1.5 + (u * 7 % 1) * .35 }); });
    const ctx = h('div', 'dt-chip', at(412, 16, 256, 36), ico('pin', 16, C.cyan) + '<b id="dtAcc">1,064 accounts</b><span>· Mobile, AL area</span>'); m.append(ctx);
    m.append(h('div', 'dt-chip dt-legend', at(412, 984, 453, 36), [['t', '1+ services used'], ['r', '0 services used'], ['o', '0 used · last 4 mo'], ['b', 'Guest']].map(([c2, t]) => `<span><i style="background:${PCOL[c2]}"></i>${t}</span>`).join('')));
    [['layers', 16], ['sun', 64], ['loc', 887]].forEach(([k, y]) => m.append(h('div', 'dt-mbtn', at(1073, y, 40, 40), ico(k, 18, C.mute))));
    m.append(h('div', 'dt-mbtn dt-zoom', at(1073, 939, 40, 81), ico('plus', 18, C.mute) + ico('minus', 18, C.mute)));
  }
  // AI Beth
  const chat = {};
  { const c = panel('chat', 351, 148, 380, 1004, 'dt-c dt-chat');
    c.append(h('div', 'dt-tile dt-beth', at(20, 18, 40, 40), ico('mic', 22, C.cyan)));
    c.append(h('div', 'dt-ctitle', at(72, 16), '<b>AI Beth</b><span><i></i>Retention assistant · UJ Chevrolet</span>'));
    c.append(h('div', '', at(295, 29), ico('expand', 17, C.mute))); c.append(h('div', '', at(339, 29), ico('x', 17, C.mute)));
    c.append(h('div', 'dt-rule', at(0, 76, 380, 1)));
    const av = y => h('div', 'dt-tile dt-mini', at(20, y, 24, 24), ico('mic', 14, C.cyan));
    const greet = 'Hi Marcus! This is Beth. Ask me about expiring contracts, contract reserve amounts, or upsell opportunities for UJ Chevrolet.';
    chat.a1 = av(97); chat.b1 = h('div', 'dt-bub', at(52, 97, 308, 112), '<p></p>'); c.append(chat.a1); c.append(chat.b1); chat.t1 = chat.b1.firstChild; chat.greet = greet;
    chat.u = h('div', 'dt-bub dt-me', at(192, 223, 168, 40), 'Expiring in 6 months'); c.append(chat.u);
    chat.typing = h('div', 'dt-bub dt-typing', at(52, 277, 70, 36), '<i></i><i></i><i></i>'); c.append(chat.typing);
    chat.a2 = av(277); c.append(chat.a2);
    const b2 = h('div', 'dt-bub', at(52, 277, 308, 283), '<p>Here are the contracts expiring in the next 6 months for UJ Chevrolet:</p>');
    const tbl = h('div', 'dt-tbl', at(16, 68, 276, 173));
    chat.rows = [['Maintenance', 313], ['Vehicle Service (VSC)', 0], ['GAP', 0], ['Tire &amp; Wheel', 0], ['Total contracts', 313, 1]].map(([t, v, tot], i) => { const r = h('div', 'dt-tr' + (tot ? ' tot' : ''), at(14, 6 + i * 32 + (tot ? 1 : 0), 248, 32), `<span>${t}</span><b>${v}</b>`); tbl.append(r); return { r, b: r.querySelector('b'), v }; });
    tbl.append(h('div', 'dt-rule', at(14, 134, 248, 1))); b2.append(tbl);
    b2.append(h('div', 'dt-dr', at(16, 253), ico('cal', 14, C.mute) + '11/24/2026 – 05/31/2027')); c.append(b2); chat.b2 = b2;
    const act = h('div', 'dt-act', at(52, 574, 308, 121));
    [['Maintenance', 5], ['All contracts', 61]].forEach(([t, y]) => act.append(h('div', 'dt-arow', at(15, y, 280, 55), `<div><b>${t}</b><span>313 contracts</span></div><em>View</em><strong>${ico('mail', 14, '#fff')}Campaign</strong>`)));
    act.append(h('div', 'dt-rule', at(15, 60, 280, 1))); c.append(act); chat.act = act;
    c.append(h('div', 'dt-sug', at(20, 715), 'SUGGESTED'));
    chat.chips = [['Expiring in 6 months (no services used)', 0, 0, 260], ['Expiring in 3 months (no services used)', 0, 44, 260], ['Expiring in 6 months', 0, 88, 152], ['Expiring in 3 months', 160, 88, 152], ['Red dot 4 months back (no services used)', 0, 132, 275]]
      .map(([t, x, y, w]) => { const e = h('div', 'dt-chipq', at(20 + x, 739 + y, w, 36), t); c.append(e); return e; });
    c.append(h('div', 'dt-rule', at(0, 927, 380, 1)));
    c.append(h('div', 'dt-field', at(16, 942, 292, 46), '<em>Type a message…</em>')); c.append(h('div', 'dt-btn', at(318, 942, 46, 46), ico('send', 18, '#fff')));
  }
  // account summary column
  const acc = {};
  { const a = panel('acct', 1488, 132, 400, 373);
    a.append(tile(24, 24, 'car', 40, C.cyan)); a.append(h('div', 'dt-h2', at(76, 32), 'Total Accounts'));
    a.append(h('div', 'dt-seg2', at(304, 27, 72, 34), `<span class="on">${ico('speed', 16, C.cyan)}</span><span>${ico('search', 16, C.mute)}</span>`));
    a.append(h('div', 'dt-seg2 dt-per', at(24, 82, 170, 36), '<span>ITD</span><span class="on">YTD</span><span>MTD</span>'));
    a.append(h('div', 'dt-field dt-drbtn', at(254, 82, 122, 36), ico('cal', 16, C.mute) + 'Date Range'));
    const segs = [['#13b8a6', 444], ['#c8102e', 317], ['#f59e0b', 303]], tot = 1064, r = 66, L = 2 * Math.PI * r;
    let a0 = 0; const arcs = segs.map(([col, v]) => { const len = v / tot * L - 6, s0 = a0; a0 += v / tot * L; return { col, len, s0 }; });
    a.insertAdjacentHTML('beforeend', `<svg class="${K('dt-donut2')}" viewBox="0 0 156 156" width="156" height="156" style="${at(24, 136)}"><g transform="rotate(-90 78 78)">${arcs.map(s => `<circle cx="78" cy="78" r="${r}" fill="none" stroke="${s.col}" stroke-width="20" stroke-dasharray="0 ${L}" stroke-dashoffset="${-s.s0}"/>`).join('')}</g><circle cx="78" cy="78" r="56" fill="#f2f5f7"/></svg>`);
    acc.arcs = [...a.querySelectorAll('.dt-donut2 circle[stroke]')].map((e, i) => ({ e, len: arcs[i].len, L }));
    acc.num = h('div', 'dt-anum', at(24, 190, 156), '1,064'); a.append(acc.num); a.append(h('div', 'dt-asub', at(24, 222, 156), 'Accounts'));
    acc.leg = [[444, '42%', '1+ services used', '#13b8a6'], [317, '30%', '0 services used', '#c8102e'], [303, '28%', '0 used, last 4 mo', '#f59e0b']].map(([v, p, t, col], i) => {
      const e = h('div', 'dt-aleg', at(204, 143 + i * 52, 172, 38), `<i style="background:${col}"></i><b>${v}</b><em>${p}</em><span>${t}</span>`); a.append(e); return { e, b: e.querySelector('b'), v }; });
    a.append(h('div', 'dt-rule', at(24, 310, 352, 1)));
    a.append(h('div', 'dt-guest', at(24, 329, 352, 20), `<i></i><span>Guest contracts</span><b>203</b>${ico('link', 15, C.cyan)}`));
    const p = panel('prod', 1488, 521, 400, 473); p.append(tile(22, 22, 'box', 40, C.cyan)); p.append(h('div', 'dt-h2', at(74, 30), 'Products')); p.append(h('div', 'dt-ytd', at(354, 34), 'YTD'));
    acc.prod = [['Maintenance', 'wrench', '1,064', 1064], ['GPS', 'pin', '280', 280], ['Loyalty Service', 'award', 'N/A'], ['Loyalty Sales', 'star', 'N/A'], ['Loyalty Cash', 'cash', '0'], ['EVSC', 'bolt', '0'], ['GAP', 'shield', '0'], ['Tire &amp; Wheel', 'tire', '0']]
      .map(([t, k, v, n], i) => { const e = h('div', 'dt-prow', at(22, 76 + i * 50, 356, 42), `<span class="${K('dt-tile')}">${ico(k, 16, C.cyan)}</span><span>${t}</span><b>${v}</b>`); p.append(e); return { e, b: e.querySelector('b'), n, v }; });
    const u = panel('app2', 1488, 1010, 400, 158); u.append(tile(22, 22, 'phone', 40, C.cyan)); u.append(h('div', 'dt-h2', at(74, 30), 'App Usage')); u.append(h('div', 'dt-ytd', at(324, 34), '110 users'));
    acc.app = [['iOS', 58, 'phone'], ['Android', 19, 'phone'], ['Web', 33, 'mon']].map(([t, v, k], i) => { const e = h('div', 'dt-plat', at(22 + i * 122, 76, 112, 60), ico(k, 22, '#9aa3b2') + `<div><b>${v}</b><span>${t}</span></div>`); u.append(e); return { e, b: e.querySelector('b'), v }; });
  }

  Object.values(cards).forEach(cd => cd.final && cd.final());

  // ════════ the monitor: a flat line-art desktop screen standing on a horizon line; both dashboard pages live inside its screen ════════
  dash.prepend(h('div', 'dt-bg'));
  const SVGN = 'http://www.w3.org/2000/svg', HZ = 1366;                       // world units: the screen is 1920 × 1200 at the origin, the desk line at y = HZ
  const cam = stage.querySelector('.dt-cam'), world = h('div', 'dt-world'), scr = h('div', 'dt-scr'), flash = h('div', 'dt-flash');
  const mon = document.createElementNS(SVGN, 'svg');
  [['class', K('dt-mon')], ['viewBox', '0 0 1920 1200'], ['width', '1920'], ['height', '1200'], ['aria-hidden', 'true']].forEach(([k, v]) => mon.setAttribute(k, v));
  const LINES = [   // [path, draw start, draw end, ease]: each outline draws out from its centre, both halves together
    ['M960 1366H3560', 1.35, 2.3, 'o'], ['M960 1366H-1640', 1.35, 2.3, 'o'],                                                          // horizon / desk line
    ['M960 1236H1918A24 24 0 0 0 1942 1212V2A24 24 0 0 0 1918 -22H960', 1.6, 2.6, 'io'], ['M960 1236H2A24 24 0 0 1 -22 1212V2A24 24 0 0 1 2 -22H960', 1.6, 2.6, 'io'],   // frame
    ['M960 1202H1910A12 12 0 0 0 1922 1190V10A12 12 0 0 0 1910 -2H960', 1.85, 2.7, 'io'], ['M960 1202H10A12 12 0 0 1 -2 1190V10A12 12 0 0 1 10 -2H960', 1.85, 2.7, 'io'],   // glass
    ['M880 1236L862 1338', 2.1, 2.5, 'o'], ['M1040 1236L1058 1338', 2.1, 2.5, 'o'],                                                   // neck
    ['M960 1338H1212A16 16 0 0 1 1228 1354V1366', 2.3, 2.85, 'o'], ['M960 1338H708A16 16 0 0 0 692 1354V1366', 2.3, 2.85, 'o']];      // foot
  mon.innerHTML = `<defs><linearGradient id="dtDeskG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="${K('dt-dk0')}"/><stop offset="1" class="${K('dt-dk1')}"/></linearGradient>
      <radialGradient id="dtPoolG"><stop offset="0" class="${K('dt-pl0')}"/><stop offset="1" class="${K('dt-pl1')}"/></radialGradient></defs>
    <rect class="${K('dt-desk')}" x="-1640" y="${HZ}" width="5200" height="900" fill="url(#dtDeskG)"/>
    <ellipse class="${K('dt-pool')}" cx="960" cy="${HZ + 30}" rx="1300" ry="150" fill="url(#dtPoolG)"/>
    <path class="${K('dt-bodyf')}" d="M2 -22H1918A24 24 0 0 1 1942 2V1212A24 24 0 0 1 1918 1236H2A24 24 0 0 1 -22 1212V2A24 24 0 0 1 2 -22ZM880 1236L862 1338H1058L1040 1236ZM708 1338H1212A16 16 0 0 1 1228 1354V1366H692V1354A16 16 0 0 1 708 1338Z"/>
    <g class="${K('dt-ml')}">${LINES.map(l => `<path d="${l[0]}" pathLength="1"/>`).join('')}</g>
    <circle class="${K('dt-dot')}" cx="960" cy="-9" r="4.5"/><circle class="${K('dt-led')}" cx="1898" cy="1219" r="4"/>`;
  const lineEls = [...mon.querySelectorAll('.dt-ml path')], monFill = mon.querySelector('.dt-bodyf'), desk = mon.querySelector('.dt-desk'), pool = mon.querySelector('.dt-pool'), mdots = mon.querySelectorAll('.dt-dot,.dt-led');
  scr.append(map, dash, flash);
  const rings = [0, 1].map(() => h('div', 'dt-ring'));
  world.append(mon, scr, ...rings); cam.append(world);
  const accEl = root.querySelector('#dtAcc');

  // ════════ timeline: scroll picks the beat; each beat plays as a timed animation, forward or (faster) in reverse ════════
  // 0 headline · 1 monitor draws, the Retention Map builds, the screen pulses · 2 map · 3 AI Beth · 4 account column ·
  // 5 back out, the screen swipes to the dealer dashboard, which builds · 6 Total Contracts Sold · 7 distribution timeline · 8 services and reserves · 9 back out
  const BEATS = [1.2, 7.4, 9.7, 12.7, 15.0, 19.2, 21.8, 24.2, 27.2, 28.6];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (T, a, b) => clamp((T - a) / (b - a));
  const eio = u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, eout = u => 1 - (1 - u) ** 3;
  const back = u => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
  const W = () => stage.clientWidth, H = () => stage.clientHeight, narrow = () => W() < 760;
  let NAV = 64; const readNav = () => { NAV = parseFloat(getComputedStyle(root).getPropertyValue('--navH')) || 64; }; readNav(); on(window, 'resize', readNav);
  const view = () => { const top = NAV + 12, bot = narrow() ? MV.dtBot : 34; return { cx: W() / 2, cy: (top + H() - bot) / 2, w: W(), h: H() - top - bot }; };
  // camera poses: a focus point in screen units and a scale (pixels per unit). The camera only pans and zooms; it never tilts
  const wide = () => { const v = view(), s = Math.min(v.w * (narrow() ? MV.dtW : .92) / 1964, v.h * .97 / 1388); return { f: [960, 672 - (narrow() ? v.h * MV.dtUp / s : 0)], s }; };
  const fitTo = (f, box) => () => { const v = view(), n = narrow(); return { f, s: Math.min(v.w * (n ? .94 : .84) / box[0], v.h * (n ? .6 : .86) / box[1]) }; };
  const chatA = fitTo([541, 635], [440, 900]), chatN = fitTo([541, 470], [420, 640]);
  const PA = { chatAll: () => (narrow() ? chatN : chatA)(), map: fitTo([1010, 480], [640, 560]), chatTop: fitTo([541, 400], [420, 540]), chatBot: fitTo([541, 860], [420, 560]), accTop: fitTo([1688, 318], [440, 400]), accBot: fitTo([1688, 845], [440, 680]) };
  const PB = { sold: fitTo([745, 797], [760, 400]), dist: fitTo([1113, 848], [1500, 560]), serv: fitTo([1110, 824], [1500, 560]), res: fitTo([1112, 963], [1500, 400]) };
  const same = (P, Q) => Math.abs(P.f[0] - Q.f[0]) < .5 && Math.abs(P.f[1] - Q.f[1]) < .5 && Math.abs(P.s - Q.s) < 1e-4;
  const mix = (P, Q, u) => ({ f: [P.f[0] + (Q.f[0] - P.f[0]) * u, P.f[1] + (Q.f[1] - P.f[1]) * u],
    s: Math.exp(Math.log(P.s) + (Math.log(Q.s) - Math.log(P.s)) * u) * (same(P, Q) ? 1 : 1 - .1 * Math.sin(Math.PI * u)) });   // a quick swoop out and back in on each move
  const track = (T, keys) => { if (T <= keys[0][0]) return keys[0][1](); for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) return mix(keys[i - 1][1](), keys[i][1](), eio(seg(T, keys[i - 1][0], keys[i][0]))); return keys[keys.length - 1][1](); };
  const numAt = (T, keys) => { if (T <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * eio(seg(T, keys[i - 1][0], keys[i][0])); return keys[keys.length - 1][1]; };
  const KC = [[7.5, wide], [8.2, PA.map], [9.9, PA.map], [10.7, wide], [15.8, wide],
    [19.3, wide], [20.0, PB.sold], [21.9, PB.sold], [22.6, PB.dist], [24.3, PB.dist], [25.2, wide]];
  const KS = [[21.9, 0], [22.6, 420], [24.3, 420], [25.2, 0]];   // the dealer dashboard scrolls inside the screen
  const headEl = root.querySelector('#dtHead'), spot = root.querySelector('#dtSpot');
  let now = 0, T = 0, target = 0, flags = {};
  const flag = (k, on, fOn, fOff) => { if (on && !flags[k]) { flags[k] = 1; fOn && fOn(); } else if (!on && flags[k]) { flags[k] = 0; fOff && fOff(); } };
  const setGo = (cd, on) => { cd.el.classList.toggle('dt-reset', !on); cd.el.classList.toggle('go', on); if (on) { void cd.el.offsetWidth; } };
  const lit = (el, u, y = 14) => { el.style.opacity = u.toFixed(3); el.style.transform = u >= 1 ? '' : `translateY(${((1 - u) * y).toFixed(1)}px)`; };
  // a component arriving on the screen: slides in from its own side with a small overshoot
  const enter = (el, u, dx = 0, dy = 0, s0 = 1) => { if (u >= 1) { el.style.opacity = ''; el.style.transform = ''; return; }
    const e = back(clamp(u)); el.style.opacity = clamp(u * 1.8).toFixed(3);
    el.style.transform = `translate(${(dx * (1 - e)).toFixed(1)}px,${(dy * (1 - e)).toFixed(1)}px) scale(${(s0 + (1 - s0) * Math.min(1, e)).toFixed(4)})`; };
  lineEls.forEach(l => { l.style.strokeDasharray = '1 1'; });
  Object.values(cards).forEach(cd => { if (cd.el !== cards.sold.el) setGo(cd, false); });
  const B_ORDER = ['side', 'top', 'filt', 'pol', 'feat', 'logo', 'chat', 'sold', 'status', 'dist', 'sdist', 'sred', 'res', 'app', 'rep'];
  const usd = v => '$' + fmt(v, 2);
  // touch devices: pops and bar growth follow the playhead (see .dt-flat in _styles/mobile.css for why)
  const FLAT = matchMedia('(max-width:759px),(pointer:coarse)'), setFlat = () => sec.classList.toggle('dt-flat', FLAT.matches);
  setFlat(); on(FLAT, 'change', setFlat);
  const fl = { feat: [...dash.querySelectorAll('.dt-feat')], stat: [...cards.status.el.querySelectorAll('.dt-leg')], leg: [...cards.dist.el.querySelectorAll('.dt-leg')],
    bar: [...cards.dist.el.querySelectorAll('.dt-bar')].map(e => ({ e, d: parseFloat(e.style.getPropertyValue('--d')) || 0 })) };
  const flatMoves = () => {
    fl.feat.forEach((e, i) => lit(e, eout(seg(T, 17.7 + i * .06, 18.3 + i * .06)), 8));
    fl.stat.forEach((e, i) => lit(e, eout(seg(T, 18.0 + i * .09, 18.6 + i * .09)), 8));
    fl.leg.forEach((e, i) => lit(e, eout(seg(T, 22.35 + i * .09, 22.85 + i * .09)), 8));
    fl.bar.forEach(({ e, d }) => { const u = seg(T, 22.4 + d * .065, 23.0 + d * .065); e.style.transform = u >= 1 ? '' : `scaleY(${(u <= 0 ? 0 : back(u)).toFixed(3)})`; }); };
  const render = () => {
    const v = view(), CP = T < 7.5 ? wide() : track(T, KC);
    world.style.transform = `translate(${(v.cx - CP.f[0] * CP.s).toFixed(2)}px,${(v.cy - CP.f[1] * CP.s).toFixed(2)}px) scale(${CP.s.toFixed(5)})`;
    mon.style.setProperty('--sw', (1.3 / CP.s).toFixed(3)); world.style.setProperty('--rw', (2.2 / CP.s).toFixed(3));
    // headline: where there's room above the monitor (phones, tall windows) it settles there; otherwise it clears off as the monitor draws
    { const a = eout(seg(T, .05, 1.1)), W0 = wide(), yTop = v.cy + (-22 - W0.f[1]) * W0.s, keep = yTop - NAV > 150, m = eio(seg(T, 1.25, 1.95));
      const gone = keep ? eio(seg(T, 7.35, 7.75)) : m, ty = keep ? m * ((NAV + yTop) / 2 - H() / 2) : -m * 70;
      headEl.style.opacity = (a * (1 - gone)).toFixed(3);
      headEl.style.transform = `translateY(${((1 - a) * 30 + ty).toFixed(1)}px) scale(${((.96 + .04 * a) * (keep ? 1 - .22 * m : 1)).toFixed(3)})`; }
    // the monitor draws itself in hairline, then fills
    lineEls.forEach((l, i) => { const [, a, b, e] = LINES[i], u0 = seg(T, a, b), u = e === 'o' ? eout(u0) : eio(u0); l.style.strokeDashoffset = (1 - u).toFixed(4); l.style.opacity = u > 0 ? '' : 0; });
    monFill.style.opacity = seg(T, 2.5, 3.0).toFixed(3); desk.style.opacity = seg(T, 2.0, 3.0).toFixed(3); mdots.forEach(d => { d.style.opacity = seg(T, 2.6, 2.9).toFixed(3); });
    scr.style.opacity = seg(T, 2.55, 2.95).toFixed(3);
    // the pulse once the Retention Map is complete: the screen flashes, the frame lights, two rings of light spread off the monitor
    const hot = seg(T, 5.95, 6.1) * (1 - seg(T, 6.45, 7.4));
    mon.style.setProperty('--hot', hot.toFixed(3));
    flash.style.opacity = (seg(T, 5.98, 6.12) * (1 - eout(seg(T, 6.12, 7.0)))).toFixed(3);
    rings.forEach((r, i) => { const u = seg(T, 6.02 + i * .28, 7.2 + i * .28), e = eout(u), d = 170 * e;
      r.style.opacity = u > 0 && u < 1 ? ((1 - u) * .95).toFixed(3) : 0; r.style.transform = `scale(${(1 + 2 * d / 1964).toFixed(4)},${(1 + 2 * d / 1258).toFixed(4)})`; });
    pool.style.opacity = clamp(.35 * seg(T, 3.0, 3.6) + .65 * hot).toFixed(3);
    spot.style.opacity = clamp(.45 * seg(T, 1.3, 2.4) + .55 * hot).toFixed(3);
    // the screen swipes from the Retention Map to the dealer dashboard, which scrolls inside the screen later on
    const sw = eio(seg(T, 15.85, 16.45)), sy = numAt(T, KS);
    map.style.visibility = sw < 1 ? 'visible' : 'hidden'; dash.style.visibility = sw > 0 ? 'visible' : 'hidden';
    map.style.transform = sw > 0 ? `translateX(${(-1920 * sw).toFixed(1)}px)` : '';
    dash.style.transform = `translate(${(1920 * (1 - sw)).toFixed(1)}px,${(-sy).toFixed(1)}px)`;
    // ── page A: the Retention Map builds onto the screen one component at a time, each with its own entrance
    if (sw < 1) {
      map.querySelector('.dt-bg2').style.opacity = seg(T, 2.95, 3.3).toFixed(3);
      enter(pn.side.el, seg(T, 3.3, 3.8), -70, 0); enter(pn.head.el, seg(T, 3.5, 4.0), 0, -60);
      enter(pn.map.el, seg(T, 3.75, 4.3), 0, 40, .96); enter(pn.chat.el, seg(T, 4.05, 4.6), 0, 60);
      enter(pn.acct.el, seg(T, 4.35, 4.9), 80, 0); enter(pn.prod.el, seg(T, 4.6, 5.15), 80, 0); enter(pn.app2.el, seg(T, 4.85, 5.4), 80, 0);
      // pins pop outward from downtown Mobile as the map lands, and ripple again when the camera arrives
      pinEls.forEach(p => { const u = seg(T, 4.0 + p.t0 * .7, 4.45 + p.t0 * .7), w = Math.sin(Math.PI * seg(T, 8.1 + p.t0 * .35, 8.45 + p.t0 * .35));
        p.e.style.transform = `translate(-50%,-50%) scale(${((u <= 0 ? 0 : back(u)) * (1 + .45 * w)).toFixed(3)})`; p.e.classList.toggle('ring', (u > 0 && u < 1) || w > .05); });
      accEl.textContent = `${int(1064 * eout(seg(T, 4.0, 5.8)))} accounts`;
      // Beth greets as the chat lands; the conversation carries on when the camera reaches it
      lit(chat.a1, seg(T, 4.45, 4.7)); lit(chat.b1, eout(seg(T, 4.45, 4.8)));
      chat.t1.textContent = chat.greet.slice(0, Math.round(chat.greet.length * seg(T, 4.6, 5.6)));
      { const u = eout(seg(T, 10.6, 10.9)); chat.u.style.opacity = u.toFixed(3); chat.u.style.transform = `translateX(${((1 - u) * 30).toFixed(1)}px)`; }
      chat.typing.style.opacity = (seg(T, 11.0, 11.1) * (1 - seg(T, 11.5, 11.6))).toFixed(3);
      lit(chat.a2, seg(T, 11.0, 11.2)); lit(chat.b2, eout(seg(T, 11.55, 11.85)));
      chat.rows.forEach((r, i) => { lit(r.r, eout(seg(T, 11.75 + i * .08, 12.05 + i * .08)), 6); r.b.textContent = int(r.v * eout(seg(T, 11.75 + i * .08, 12.35 + i * .08))); });
      lit(chat.act, eout(seg(T, 12.05, 12.35))); chat.chips.forEach((e, i) => lit(e, eout(seg(T, 12.25 + i * .07, 12.55 + i * .07)), 8));
      // the account column counts up as it lands
      acc.arcs.forEach((a, i) => { const u = eout(seg(T, 4.6 + i * .2, 5.4 + i * .2)); a.e.setAttribute('stroke-dasharray', `${(a.len * u).toFixed(1)} ${a.L}`); });
      acc.num.textContent = int(1064 * eout(seg(T, 4.6, 5.8)));
      acc.leg.forEach((l, i) => { lit(l.e, eout(seg(T, 4.8 + i * .12, 5.2 + i * .12)), 8); l.b.textContent = int(l.v * eout(seg(T, 4.8 + i * .12, 5.6 + i * .12))); });
      acc.prod.forEach((r, i) => { lit(r.e, eout(seg(T, 4.9 + i * .07, 5.3 + i * .07)), 8); if (r.n) r.b.textContent = int(r.n * eout(seg(T, 5.0 + i * .07, 5.9))); });
      acc.app.forEach((a, i) => { lit(a.e, eout(seg(T, 5.15 + i * .1, 5.55 + i * .1)), 8); a.b.textContent = int(a.v * eout(seg(T, 5.15 + i * .1, 5.9))); });
      const fA = T < 7.9 || T > 9.95 ? null : ['map'];
      map.classList.toggle('touring', !!fA); Object.entries(pn).forEach(([k, p]) => p.el.classList.toggle('on', !!fA && fA.includes(k)));
    }
    // ── page B: the dealer dashboard arrives, builds card by card, then the camera visits its charts
    if (sw > 0) {
      B_ORDER.forEach((k, i) => { const t0 = 16.45 + Math.min(i, 9) * .14 + (i > 9 ? .1 : 0), u = seg(T, t0, t0 + .5);
        if (k === 'side') enter(cards[k].el, u, -70, 0); else if (k === 'top') enter(cards[k].el, u, 0, -60); else enter(cards[k].el, u, 0, 50); });
      const goSet = ks => on => ks.forEach(k => setGo(cards[k], on));
      const g1 = ['side', 'top', 'filt', 'pol', 'feat', 'logo', 'chat', 'status'], g2 = ['dist'], g3 = ['sdist', 'sred'], g4 = ['res', 'app', 'rep'];
      flag('b1', T >= 17.9, () => goSet(g1)(true), () => goSet(g1)(false)); flag('b2', T >= 22.35, () => goSet(g2)(true), () => goSet(g2)(false));
      flag('b3', T >= 24.75, () => goSet(g3)(true), () => goSet(g3)(false)); flag('b4', T >= 26.25, () => goSet(g4)(true), () => goSet(g4)(false));
      { const St = cards.status, u = eout(seg(T, 17.9, 19.0)); St.num.textContent = int(4256 * u); St.rows.forEach((r, i) => { const w = eout(seg(T, 18.0 + i * .09, 18.9 + i * .09)); r.va.textContent = pct(r.a * w); r.vb.textContent = int(r.b * w); }); }
      if (FLAT.matches) flatMoves();
      // Total Contracts Sold: its ring and counts follow the playhead directly, so they also rewind
      const S = cards.sold; S.el.classList.add('go', 'dt-pure');
      S.el.querySelectorAll('.dt-seg').forEach((e, i) => { const u = eout(seg(T, 20.0 + i * .13, 21.0 + i * .13)); e.style.strokeDasharray = `${(parseFloat(e.style.getPropertyValue('--len')) * u).toFixed(1)}px 2000px`; });
      { const uc = eout(seg(T, 19.9, 21.3)); S.num.textContent = int(4256 * uc); S.rows.forEach((r, i) => { const w = eout(seg(T, 20.2 + i * .09, 21.1 + i * .09)); r.va.textContent = pct(r.a * w); r.vb.textContent = int(r.b * w); lit(r.va.parentNode, Math.min(1, w * 3), 8); }); }
      S.el.classList.toggle('dt-hero', T > 19.6 && T < 22.0);
      { const R2 = cards.res, u = eout(seg(T, 26.25, 27.2)); R2.num.textContent = usd(1076310 * u); R2.rows.forEach((r, i) => { const w = eout(seg(T, 26.35 + i * .09, 27.1 + i * .09)); r.va.textContent = int(r.a * w); r.vb.textContent = usd(r.b * w); }); }
      const fB = T < 19.7 || T > 24.4 ? null : T < 22.0 ? ['sold'] : ['dist'];
      dash.classList.toggle('touring', !!fB); Object.entries(cards).forEach(([k, cd]) => cd.el.classList.toggle('on', !!fB && fB.includes(k)));
    }
  };
  // the headline scrolling up starts the whole sequence, which then plays through on its own; the page holds here until it ends.
  // Scrolling back up past the headline stops it and rewinds, so it plays again next time
  const dtSpd = T => (T < 7.4 ? 2.2 : T < 10.7 ? 1.5 : T < 15.6 ? 14 : T < 19.3 ? 2.2 : 1.6) * (innerWidth < 760 ? 1.25 : 1);   // whole sequence: about 12 seconds
  const END = 25.4, RATE = 1, secTop = () => sec.getBoundingClientRect().top + scrollY;
  const MOB = () => innerWidth < 760, STOPS = [7.4, 9.9, 19.3, 21.9, 24.3, 25.4];
  let mi = 0, mw = 0, mOn = false, mFast = false, capI = -1;
  const capEls = [...root.querySelectorAll('#dtCap .dtc')], dotEls = [...root.querySelectorAll('#dtCap .dtc-dots button')];
  const setCap = i => { if (i === capI) return; capI = i; capEls.forEach((e, k) => e.classList.toggle('on', k === i)); dotEls.forEach((e, k) => { e.classList.toggle('on', k === i); e.setAttribute('aria-current', k === i ? 'step' : 'false'); }); };
  const goStop = i => { mi = Math.max(0, Math.min(STOPS.length - 1, i)); mw = 0; mOn = true; mFast = true; };
  dotEls.forEach((b, k) => on(b, 'click', () => goStop(k)));
  { let sx = null, sy = 0; on(stage, 'touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    on(stage, 'touchend', e => { if (sx == null || !MOB()) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) goStop(mi + (dx < 0 ? 1 : -1)); }, { passive: true }); }
  let last = 0, run = false, done = false, drawn = '';
  const setRun = v => { run = v; if (v) runAt = performance.now(); else skipEl.classList.remove('on'); root.classList.toggle('dt-playing', v); };
  // keep scrolling for about a second and a half while it plays (or press the pill) and it lets go, straight to the footer
  const skipEl = root.querySelector('#dtSkip'), HOLD = 1500; let runAt = 0, try0 = 0, tryN = 0, hideT = 0;
  const skip = () => { setRun(false); done = true; T = END; const f = root.querySelector('#siteFoot'); scrollTo({ top: f.getBoundingClientRect().top + scrollY - 64, behavior: reduced ? 'auto' : 'smooth' }); };
  const intent = () => { const n = performance.now(); if (!run || n - runAt < 900) return; if (n - tryN > 900) try0 = n; tryN = n;   // the first moment is ignored: it is the flick that brought them here
    skipEl.style.setProperty('--p', Math.min(1, (n - try0) / HOLD)); skipEl.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(() => skipEl.classList.remove('on'), 1800); if (n - try0 >= HOLD) skip(); };
  on(skipEl, 'click', skip);
  const holding = () => run && scrollY >= secTop() - 4;
  on(window, 'wheel', e => { if (holding() && e.deltaY > 0) { e.preventDefault(); intent(); } }, { passive: false });
  { let ty = null; on(window, 'touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
    on(window, 'touchmove', e => { if (ty != null && holding() && e.touches[0].clientY < ty) { e.cancelable && e.preventDefault(); intent(); } }, { passive: false }); }
  on(window, 'keydown', e => { if (holding() && ['ArrowDown', 'PageDown', 'End', ' '].includes(e.key) && !e.target.isContentEditable && !/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) { e.preventDefault(); intent(); } }, { capture: true });
  on(window, 'scroll', () => { if (run && scrollY > secTop() + 2) { scrollTo({ top: secTop(), behavior: 'instant' }); intent(); } }, { passive: true });
  const loop = t => { if (dead) return; const dt = last ? Math.min(.1, (t - last) / 1000) : 0; last = t; now = t;
    const r = sec.getBoundingClientRect(), vis = r.bottom > 0 && r.top < innerHeight;
    if (MOB()) {                                                                                     // phones: no scroll hold; rest at each stop, swipe or tap a dot to move
      const inView = r.top < innerHeight * .4 && r.bottom > innerHeight * .6;
      if (r.top > innerHeight * .6) { mi = 0; T = 0; mw = 0; mOn = false; mFast = false; }
      else if (inView) mOn = true;
      if (mOn) { const goal = STOPS[mi];
        if (reduced) T = goal;
        if (T === goal) { mFast = false; if (inView && mi < STOPS.length - 1 && (mw += dt) > 1.2) { mi++; mw = 0; } }
        else { const sp = (mFast ? 5 : RATE * dtSpd(T)) * dt; T = T < goal ? Math.min(goal, T + sp) : Math.max(goal, T - sp * 1.6); } }
      setCap(mi);
      const key = T.toFixed(4) + '|' + W() + '|' + H();                                               // at rest nothing moves, so nothing is redrawn
      if (vis && key !== drawn) { drawn = key; render(); }
      raf = requestAnimationFrame(loop); return; }
    if (!run && !done && r.top <= innerHeight * .35 && r.bottom > innerHeight * .5) {
      setRun(true); if (Math.abs(r.top) > 2) scrollTo({ top: secTop(), behavior: reduced ? 'auto' : 'smooth' }); }
    if ((run || done) && r.top > innerHeight * .6) { setRun(false); done = false; }                    // left upward: reset
    if (run) { T = reduced ? END : Math.min(END, T + dt * RATE * dtSpd(T)); if (T >= END) { setRun(false); done = true; } }
    else if (!done && T > 0) T = Math.max(0, T - dt * 6);
    if (vis) render();
    raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);

  return () => {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(hideT); skipEl.classList.remove('on'); skipEl.style.cssText = ''; sec.classList.remove('dt-flat');
    root.classList.remove('dt-playing');
    offs.forEach((f) => f());
    // timers started by the cards' play() hooks (typing, button presses, the sidebar pill)
    Object.values(cards).forEach(cd => cd.anims.forEach(a => { if (typeof a === 'number') clearTimeout(a); }));
    if (cards.side && cards.side.stop) cards.side.stop();
    // hand the containers back empty and in their React-rendered place, exactly as React rendered them
    dash.replaceChildren(); map.replaceChildren();
    cam.replaceChildren(dash, map);
    dash.style.cssText = ''; map.style.cssText = ''; headEl.style.cssText = ''; spot.style.cssText = '';
    map.classList.remove('touring', 'lite');
  };
}
