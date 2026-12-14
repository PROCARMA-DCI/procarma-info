// @ts-nocheck
/**
 * hero → dealer app → lifecycle as one ride: the first scroll past the hero starts a timed glide (the page moves down,
 * the app headline types in, the camera flies through the phone and lands on the lifecycle scene, where the car builds itself).
 * Scrolling back up from there rides back to the hero. Input is held for the few seconds the ride takes.
 * Verbatim port of the original <script>; only DOM scoping and cleanup were added.
 */
export function initRide(root: HTMLElement): () => void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const track = root.querySelector('#phoneTrack'); if (!track) return () => {};
  let dead = false, raf = 0;
  const H = () => innerHeight, top = () => track.offsetTop;
  const yApp = () => H() * .35 + (top() + H() * 3.4 - H() * .35) * .17;    // the phone, headline typed in
  const yRead = () => H() * .35 + (top() + H() * 3.4 - H() * .35) * .29;   // still on the copy, drifting toward the phone
  const yEnd = () => top() + H() * 3.45 + 2;                                // first lifecycle chapter: the car assembles here
  const ease = u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, easeOut = u => 1 - (1 - u) ** 3;
  // forward path: [time, y] keyframes with the easing used to arrive at each one
  const ramp = u => .28 * u + .72 * u * u * u;   // leaves the glide at the same speed, then keeps accelerating into a hard zoom through the screen
  const path = () => [[0, 0, null], [1.2, yApp(), ease], [2.7, yRead(), u => u], [5.1, yEnd(), ramp]];
  const yAt = (P, t) => { for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const u = (t - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * P[i][2](Math.min(1, Math.max(0, u))); } return P[P.length - 1][1]; };
  let ride = null, lastY = scrollY, navT = -1e9;
  const go = y => window.scrollTo({ top: y, behavior: 'instant' });
  const startFwd = y => { const P = path(); let a = 0, b = P[P.length - 1][0]; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (yAt(P, m) < y) a = m; else b = m; }   // pick up from where we are
    ride = { kind: 'fwd', P, t0: performance.now() / 1000 - a }; };
  const startBack = y => { ride = { kind: 'back', y0: y, t0: performance.now() / 1000, dur: 1.4 + 1.2 * Math.min(1, y / yEnd()) }; };
  const inZone = y => y > 2 && y < yEnd() - 4;
  const onClick = e => { if (e.target.closest && e.target.closest('[data-nav]')) { navT = performance.now(); ride = null; } };
  // the ride starts from the input itself (wheel, swipe, keys) so the browser never scrolls on its own underneath it
  const blocked = () => performance.now() - navT < 1800 || root.classList.contains('intro');
  const intent = (dir, e) => { const y = scrollY;
    if (ride) { e.cancelable && e.preventDefault(); if (ride.kind === 'fwd' && dir < 0) startBack(y); return; }
    if (blocked()) return;
    if (dir > 0 && y < 2 && window.__heroGate && window.__heroGate()) { e.cancelable && e.preventDefault(); return; }   // phones: next card first
    if (dir > 0 && y < yEnd() - 4) { e.cancelable && e.preventDefault(); startFwd(y); }
    else if (dir < 0 && y > 2 && y <= yEnd() + 4) { e.cancelable && e.preventDefault(); startBack(y); } };
  const onWheel = e => { if (Math.abs(e.deltaY) >= 2) intent(Math.sign(e.deltaY), e); };
  let ty = null, tx = null;
  const onTouchStart = e => { ty = e.touches[0].clientY; tx = e.touches[0].clientX; };
  const onTouchMove = e => { if (ride) { e.preventDefault(); return; } if (ty == null) return; const d = ty - e.touches[0].clientY, dx = Math.abs(tx - e.touches[0].clientX);
    if (dx > Math.abs(d) && dx > 8) { if (scrollY < 2) e.cancelable && e.preventDefault(); ty = null; return; }   // sideways: the hero's cards, not a scroll
    if (Math.abs(d) > 8) { intent(Math.sign(d), e); ty = null; } };
  const onKeyDown = e => { if (e.target.closest && e.target.closest('input,textarea,[contenteditable="true"]')) return;
    const k = e.key, dir = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) ? 1 : (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) ? -1 : 0;
    if (dir) intent(dir, e); else if (ride && (k === 'Home' || k === 'End')) e.preventDefault(); };
  // fallback for anything else that moves the page into the stretch between hero and lifecycle (the scrollbar, the scroll hint)
  const onScroll = () => { const y = scrollY;
    if (!ride && !blocked() && y > 2 && y < yEnd() - 4 && Math.abs(y - lastY) > 1) (y > lastY ? startFwd : startBack)(y);
    lastY = y; };
  const tick = () => {
    if (dead) return;
    if (ride) { const t = performance.now() / 1000 - ride.t0;
      if (ride.kind === 'fwd') { const end = ride.P[ride.P.length - 1][0]; go(yAt(ride.P, Math.min(t, end))); if (t >= end) ride = null; }
      else { const u = Math.min(1, t / ride.dur); go(ride.y0 * (1 - ease(u))); if (u >= 1) ride = null; }
      lastY = scrollY; }
    raf = requestAnimationFrame(tick); };

  addEventListener('click', onClick, true);
  addEventListener('wheel', onWheel, { passive: false });
  addEventListener('touchstart', onTouchStart, { passive: true });
  addEventListener('touchmove', onTouchMove, { passive: false });
  addEventListener('keydown', onKeyDown);
  addEventListener('scroll', onScroll, { passive: true });
  raf = requestAnimationFrame(tick);

  return () => {
    if (dead) return;
    dead = true; ride = null;   // nothing left to hold the page: input and scrolling are native again
    cancelAnimationFrame(raf);
    removeEventListener('click', onClick, true);
    removeEventListener('wheel', onWheel, { passive: false });
    removeEventListener('touchstart', onTouchStart, { passive: true });
    removeEventListener('touchmove', onTouchMove, { passive: false });
    removeEventListener('keydown', onKeyDown);
    removeEventListener('scroll', onScroll, { passive: true });
  };
}
