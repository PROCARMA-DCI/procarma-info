// @ts-nocheck
/* Generated from the original single-file page (new.html) — verbatim animation code.
   Cross-file names come from `ctx`: stable ones are destructured below, mutable / later-defined ones are read as ctx.<name>. */

export function setupFrame(ctx) {
const { DPR, IDLY, appSec, brandGo, cam, cam2, cam3, intro, r2, r3, renderer, resize, scene, scene2, scene3, trackEl, typeStage, update, updateApp, updateDrive, updateIntro, updateOverlay, updatePhone2, updateSteps } = ctx;

const perf = { n: 0, sum: 0 };
let glSlept = false;

function frame(now) {
  const raw = now - ctx.last, dt = Math.min(.05, raw / 1000); ctx.last = now;
  if (++perf.n > 30 && perf.n <= 150) perf.sum += raw;
  if (perf.n === 150 && perf.sum / 120 > 22 && ctx.quality > DPR) { ctx.quality = Math.max(DPR, ctx.quality - 1); renderer.setPixelRatio(ctx.quality); r2.setPixelRatio(ctx.quality); r3.setPixelRatio(ctx.quality); resize(); }
  if (intro.active) {
    intro.t += dt; updateIntro(intro.t);
    if (intro.t >= 3.5 + IDLY && ctx.hold) { ctx.hold = false; ctx.setIntro(false); brandGo(); }
    if (intro.t >= 4.5 + IDLY) { intro.active = false; intro.el.classList.add('gone'); }
  }
  if (ctx.playing && !ctx.hold) ctx.t += dt;
  ctx.updateFrames(); typeStage(ctx.scrollQ);
  const st = update(ctx.t); if (ctx.heroVisible) renderer.render(scene, cam); updateSteps(st); updateOverlay(st);
  const y = window.scrollY || 0;
  { const far = ctx.W < 760 && y > trackEl.offsetTop + trackEl.offsetHeight + ctx.H * 1.2;   // phones: free the 3D buffers while the page is far below them
    if (far && !glSlept) { glSlept = true; renderer.setSize(1, 1, false); r2.setSize(1, 1, false); r3.setSize(1, 1, false); } else if (!far && glSlept) { glSlept = false; resize(); } }
  if (y > ctx.H * .25 && y < trackEl.offsetTop + ctx.H * 3.45) { updatePhone2(ctx.scrollQ, now / 1000); r2.render(scene2, cam2); }
  if ((y > trackEl.offsetTop + ctx.H * 2.9 || ctx.lcQ > .001) && y < trackEl.offsetTop + trackEl.offsetHeight) { updateDrive(now / 1000); r3.render(scene3, cam3); }
  if (y > appSec.offsetTop - ctx.H * 1.2 || ctx.appA > .001) updateApp(now);   // keeps running until the car has rewound, so it never freezes on screen
  ctx.raf(frame);
}

ctx.raf(frame);

}
