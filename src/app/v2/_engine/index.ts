import { ASSETS, BODY_LOCK_CLASS } from "./constants";
import type { EngineHandle, EngineOptions } from "./types";

export type { CanvasText, EngineContent, EngineHandle, EngineOptions, LifecycleStep } from "./types";

/**
 * Starts every animation on the page and returns a handle that tears them all down.
 *
 * The original page was one script sharing a single global scope. It is now split by feature
 * (core, loopScene, hero, phone, lifecycle, runtime, intro, benefits, dealerApp, frame) and each file is a
 * `setupX(ctx)` function that runs in the ORIGINAL order. `ctx` is the shared scope: names one file defines for
 * another are published on it. It also owns all teardown: every listener / rAF / timer / observer the setups
 * create goes through ctx.listen / ctx.raf / ctx.timeout / ctx.interval / ctx.track.
 */
export async function startRetentionEngine({ root, content }: EngineOptions): Promise<EngineHandle> {
  // binary assets that used to be base64 inside the HTML
  const [carMesh, carMeta] = await Promise.all([
    fetch(ASSETS.carMesh).then((r) => r.arrayBuffer()),
    fetch(ASSETS.carMeta).then((r) => r.json()),
  ]);

  // modules load together, after the data: keeps three.js out of the initial route bundle
  const [core, text, loopScene, hero, phone, lifecycle, runtime, intro, benefits, dealerApp, frame, dashTour, footerLoop, ride, lounge] =
    await Promise.all([
      import("./core"), import("./text"), import("./loopScene"), import("./hero"), import("./phone"),
      import("./lifecycle"), import("./runtime"), import("./intro"), import("./benefits"), import("./dealerApp"),
      import("./frame"), import("./dashTour"), import("./footerLoop"), import("./ride"), import("./lounge"),
    ]);

  // ---------- shared scope + teardown registry
  const disposers: Array<() => void> = [];
  const rafs = new Set<number>();
  const timers = new Set<number>();
  const observers: Array<{ disconnect(): void }> = [];
  const ctx: any = { root, content, assets: ASSETS, carMesh, carMeta, dead: false };

  ctx.$ = (id: string) => root.querySelector("#" + id);
  ctx.onDispose = (fn: () => void) => { disposers.push(fn); };
  ctx.listen = (target: EventTarget, type: string, fn: EventListener, opts?: boolean | AddEventListenerOptions) => {
    target.addEventListener(type, fn, opts);
    disposers.push(() => target.removeEventListener(type, fn, opts));
  };
  ctx.raf = (fn: FrameRequestCallback) => {
    if (ctx.dead) return 0;
    const id = requestAnimationFrame((now) => { rafs.delete(id); if (!ctx.dead) fn(now); });
    rafs.add(id);
    return id;
  };
  ctx.timeout = (fn: (...a: unknown[]) => void, ms?: number, ...a: unknown[]) => {
    const id = window.setTimeout(() => { timers.delete(id); if (!ctx.dead) fn(...a); }, ms);
    timers.add(id);
    return id;
  };
  ctx.interval = (fn: (...a: unknown[]) => void, ms?: number, ...a: unknown[]) => {
    const id = window.setInterval(() => { if (!ctx.dead) fn(...a); }, ms, ...a);
    timers.add(id);
    return id;
  };
  ctx.track = <T extends { disconnect(): void }>(o: T) => { observers.push(o); return o; };
  /** `.intro` on the root drives the CSS while the loader runs; the body is only scroll-locked meanwhile. */
  ctx.setIntro = (on: boolean) => {
    root.classList.toggle("intro", on);
    document.body.classList.toggle(BODY_LOCK_CLASS, on);
  };
  // the original authoring tools (layout editor, text panel, control bar) are not ported: inert stand-ins
  ctx.editing = false;
  ctx.layout = { styles: {}, move: {} };
  ctx.moveOf = () => ({});
  ctx.updateFrames = () => {};
  ctx.NAV_DROP = 40; // px the hero scene sits below its old position to clear the nav bar (matches --drop)

  // ---------- remember what React rendered so destroy() can put it back (StrictMode re-mounts the same DOM)
  const snap = snapshotDom(root);

  // ---------- run the setups in the original order, then the self-contained scenes
  const run: Array<[(c: unknown) => void]> = [
    [core.setupCore], [text.setupText], [loopScene.setupLoopScene], [hero.setupHero], [phone.setupPhone],
    [lifecycle.setupLifecycle], [runtime.setupRuntime], [intro.setupIntro], [benefits.setupBenefits],
    [dealerApp.setupDealerApp], [frame.setupFrame],
  ];
  try {
    run.forEach(([fn]) => fn(ctx));
    [dashTour.initDashTour, footerLoop.initFooterLoop, ride.initRide, lounge.initLounge].forEach((init) => {
      disposers.push(init(root));
    });
  } catch (err) {
    destroy();
    throw err;
  }

  let destroyed = false;
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    ctx.dead = true;
    rafs.forEach((id) => cancelAnimationFrame(id));
    timers.forEach((id) => { clearTimeout(id); clearInterval(id); });
    observers.forEach((o) => o.disconnect());
    disposers.splice(0).reverse().forEach((fn) => { try { fn(); } catch { /* keep tearing down */ } });
    disposeThree(ctx);
    document.body.classList.remove(BODY_LOCK_CLASS);
    root.classList.remove("at-foot");
    restoreDom(root, snap);
  }

  return { destroy };
}

// ───────────────────────── teardown helpers

function disposeThree(ctx: any) {
  [ctx.scene, ctx.scene2, ctx.scene3].forEach((scene) => {
    scene?.traverse?.((o: any) => {
      o.geometry?.dispose?.();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach((m: any) => { m.map?.dispose?.(); m.dispose?.(); });
    });
  });
  // dispose only: forcing a context loss would leave React's re-used <canvas> permanently dead on a StrictMode remount
  [ctx.renderer, ctx.r2, ctx.r3].forEach((r) => r?.dispose?.());
}

/** Containers React renders empty and the engine fills; elements it rewrites; classes it toggles. */
const FILLED = ["#steps", "#labels", "#intro-svg", "#brand svg", "#streaks svg", ".lcb-ticks"];
const ENGINE_CLASSES = ["in", "typed", "live", "on", "now", "go", "gone", "active", "done", "fresh"];

interface DomSnapshot {
  html: Map<Element, string>;
  stepsClass: string | null;
  introMark: boolean;
  track: { el: Element; children: Element[] } | null;
}

function snapshotDom(root: HTMLElement): DomSnapshot {
  const html = new Map<Element, string>();
  // text the typing effect splits into per-character spans, and the lifecycle chip the engine swaps nodes in
  [".stage-copy h2", ".stage-copy p", ".lcb-chip"].forEach((sel) => {
    root.querySelectorAll(sel).forEach((el) => html.set(el, el.innerHTML));
  });
  const steps = root.querySelector("#steps");
  const bn = root.querySelector("#bnTrack");
  return {
    html,
    stepsClass: steps ? steps.className : null,
    introMark: !!root.querySelector("#intro .i-marksvg"),
    track: bn ? { el: bn, children: [...bn.children] } : null,
  };
}

function restoreDom(root: HTMLElement, s: DomSnapshot) {
  FILLED.forEach((sel) => root.querySelectorAll(sel).forEach((el) => {
    el.replaceChildren();
    if (el.tagName.toLowerCase() === "svg") el.removeAttribute("viewBox");
  }));
  if (!s.introMark) root.querySelectorAll("#intro .i-marksvg").forEach((el) => el.remove());
  s.html.forEach((h, el) => { el.innerHTML = h; });
  if (s.track) {
    s.track.el.replaceChildren(...s.track.children); // the carousel rotates the real <li>s: put them back in order
    s.track.children.forEach((li) => { li.className = li.className.replace(/\bbn-c\d+\b/g, "").trim(); });
    (s.track.el as HTMLElement).style.cssText = "";
  }
  const steps = root.querySelector("#steps");
  if (steps && s.stepsClass !== null) steps.className = s.stepsClass;
  root.querySelectorAll("#benefits, #after, .lc-note, .lc-step, .lcb-pts li, .ac-card, #brand, #intro, .stage-copy h2, .stage-copy p").forEach((el) => {
    el.classList.remove(...ENGINE_CLASSES);
  });
}
