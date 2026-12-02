// @ts-nocheck
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */
import * as THREE from "three";

export function setupRuntime(ctx) {
const { C, PRE, T0, cam2, dealerFill, dotsMat, fillMat, homeFill, lineMats, r2, r3, readTheme, renderer, spriteMats, textDraws, updateScroll } = ctx;

/* ───────── theme / resize / controls / loop ───────── */
function applyTheme() {
  readTheme(); renderer.setClearColor(C.bg, 0); [fillMat, dealerFill, homeFill].forEach(m => m.color.copy(C.bg)); dotsMat.color.copy(C.ink);
  lineMats.forEach(m => m.color.copy(m.userData.role === 'accent' ? C.accent : C.ink));
  spriteMats.forEach(m => { m.color.copy(m.userData.role === 'ink' ? C.ink : C.accent); m.blending = C.dark ? THREE.AdditiveBlending : THREE.NormalBlending; m.needsUpdate = true; });
  textDraws.forEach(f => f());
}

function resize() {
  ctx.W = window.innerWidth; ctx.H = window.innerHeight; ctx.aspect = ctx.W / ctx.H; ctx.narrow = ctx.W < 760;
  renderer.setSize(ctx.W, ctx.H, false); lineMats.forEach(m => m.resolution.set(ctx.W, ctx.H));
  if (typeof r2 !== 'undefined') { r2.setSize(ctx.W, ctx.H, false); cam2.aspect = ctx.W / ctx.H; cam2.updateProjectionMatrix(); updateScroll(); }
  if (typeof r3 !== 'undefined') r3.setSize(ctx.W, ctx.H, false);
}

ctx.listen(window, 'resize', resize);
 resize();

ctx.listen(window.matchMedia('(prefers-color-scheme: dark)'), 'change', applyTheme);
// React owns data-theme on the root (useThemeMode); re-read the CSS colours whenever it changes
ctx.track(new MutationObserver(applyTheme)).observe(ctx.root, { attributes: true, attributeFilter: ['data-theme'] });

applyTheme();

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let t = reduced ? T0 + PRE + .01 : 0, playing = !reduced, last = performance.now(), hold = !reduced;
Object.defineProperty(ctx, "t", { get: () => t, set: v => { t = v; }, configurable: true });
Object.defineProperty(ctx, "playing", { get: () => playing, set: v => { playing = v; }, configurable: true });
Object.defineProperty(ctx, "last", { get: () => last, set: v => { last = v; }, configurable: true });
Object.defineProperty(ctx, "hold", { get: () => hold, set: v => { hold = v; }, configurable: true });


const setPlaying = v => { playing = v; };

setPlaying(playing);

ctx.reduced = reduced;
ctx.setPlaying = setPlaying;
ctx.applyTheme = applyTheme;
ctx.resize = resize;
}
