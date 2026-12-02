// @ts-nocheck
/**
 * Footer animation: a dot-matrix infinity loop (two lights chasing round it) on #footLoop and,
 * when present, the live-chat bubble on #footChat. Toggles `.at-foot` on the root while the footer is on screen.
 * Verbatim port of the original <script>; only DOM scoping and cleanup were added.
 */
export function initFooterLoop(root: HTMLElement): () => void {
  const foot = root.querySelector('#siteFoot'), loopCv = root.querySelector('#footLoop'), chatCv = root.querySelector('#footChat');
  if (!foot || !loopCv) return () => {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vis = false;
  let dead = false, raf = 0;
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; root.classList.toggle('at-foot', vis); }, { threshold: .02 });
  io.observe(foot);
  const fitCv = cv => { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight, W = Math.round(w * d), H = Math.round(h * d);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h]; };
  // the loop: grid cells along a lemniscate, in path order
  const NX = 43, NY = 15, path = [];
  for (let i = 0; i < 1400; i++) { const t = i / 1400 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t), d = 1 + s * s;
    const cx = Math.round((NX - 1) / 2 + c / d * (NX - 3) / 2), cy = Math.round((NY - 1) / 2 + s * c / d / .3536 * (NY - 3) / 2);
    const k = path[path.length - 1]; if (!k || k[0] !== cx || k[1] !== cy) path.push([cx, cy]); }
  if (path.length > 1 && path[0][0] === path[path.length - 1][0] && path[0][1] === path[path.length - 1][1]) path.pop();
  const onPath = new Set(path.map(([x, y]) => y * NX + x));
  const drawLoop = (t, ink, acc) => {
    const [g, w, h] = fitCv(loopCv), P = Math.min(w / NX, h / NY), R = P * .26, ox = (w - NX * P) / 2 + P / 2, oy = (h - NY * P) / 2 + P / 2;
    const A = new Float32Array(NX * NY), K = new Array(NX * NY).fill(ink), L = path.length;
    path.forEach(([x, y]) => { A[y * NX + x] = .3; });
    const head = (ph, col, len, peak) => { const hd = Math.floor(ph * L); for (let j = 0; j < len; j++) { const [x, y] = path[(hd - j + L) % L], k = y * NX + x, a = peak * (1 - j / len) ** 1.6; if (a > A[k]) { A[k] = a; K[k] = col; } } return path[hd % L]; };
    const ph = reduced ? .18 : (t / 6000) % 1, a1 = head(ph, acc, 18, 1), a2 = head((ph + .5) % 1, ink, 12, .8);
    for (let k = 0; k < NX * NY; k++) { const a = A[k] || .05; g.globalAlpha = a; g.fillStyle = A[k] ? K[k] : ink; g.beginPath(); g.arc(ox + (k % NX) * P, oy + Math.floor(k / NX) * P, R, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = .35; g.fillStyle = acc; g.beginPath(); g.arc(ox + a1[0] * P, oy + a1[1] * P, P * .9, 0, Math.PI * 2); g.fill();   // soft glow on the lead light
    g.globalAlpha = 1;
  };
  // the chat: their message, and a reply with a typing indicator bouncing in it
  const drawChat = (t, ink, acc) => {
    if (!chatCv) return; const N = 11, [g, w, h] = fitCv(chatCv), P = w / N, R = P * .27, o = P / 2;
    const A = new Float32Array(N * N), K = new Array(N * N).fill(ink);
    const bub = (x0, y0, bw, bh, a, col) => { for (let x = 0; x < bw; x++) for (let y = 0; y < bh; y++) { const e = x === 0 || y === 0 || x === bw - 1 || y === bh - 1, c = (x === 0 || x === bw - 1) && (y === 0 || y === bh - 1);
      if (e && !c) { const k = (y0 + y) * N + x0 + x; A[k] = a; K[k] = col; } } };
    bub(0, 0, 8, 4, .7, ink); A[4 * N + 1] = .7; for (let x = 2; x < 6; x++) A[2 * N + x] = .35;
    bub(3, 6, 8, 5, 1, acc); A[5 * N + 9] = 1; K[5 * N + 9] = acc;
    for (let k = 0; k < N * N; k++) { g.globalAlpha = A[k] || .06; g.fillStyle = A[k] ? K[k] : ink; g.beginPath(); g.arc(o + (k % N) * P, o + Math.floor(k / N) * P, R, 0, Math.PI * 2); g.fill(); }
    for (let k = 0; k < 3; k++) { const hop = reduced ? 0 : Math.max(0, Math.sin(t / 1000 * 6 - k * .7)); g.globalAlpha = .6 + .4 * hop; g.fillStyle = acc; g.beginPath(); g.arc(o + (5 + k * 1.5) * P, o + 8 * P - hop * P * .5, P * .33, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
  };
  let drawn = false;
  const tick = t => {
    if (dead) return;
    if (vis && (!reduced || !drawn)) { const cs = getComputedStyle(root), ink = cs.getPropertyValue('--ink').trim() || '#e4eef0', acc = cs.getPropertyValue('--accent').trim() || '#00b8ff';
      drawLoop(t, ink, acc); drawChat(t, ink, acc); drawn = true; }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  let mo = null;
  if (reduced) { mo = new MutationObserver(() => { drawn = false; }); mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] }); }

  return () => {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    if (mo) mo.disconnect();
    root.classList.remove('at-foot');
  };
}
