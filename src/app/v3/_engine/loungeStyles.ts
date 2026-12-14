/**
 * Tailwind utilities for the kiosk / waiting-room drawing (#lgScene), which lounge.ts builds as SVG.
 * lounge.ts passes every class string through K(): each legacy `k-*` token expands to utilities and is kept as a hook class,
 * so state/compound rules read as arbitrary variants:
 *   [#lounge.in_&]  section revealed          [#lounge.lit_&]  kiosk lit          [.still_&]  reduced motion (no animation)
 *   [&.k-top] etc.  compound tokens on the same element (e.g. `.k-f.k-kb.k-top`)
 * Colour variables (--k-out, --k-fill, --k-leafc …) are declared on the section in LoungeSection.
 * Tailwind only sees complete strings: never build these by concatenation.
 */

/** Wrapper classes for <svg id="lgScene"> (all shapes use non-scaling hairlines unless a group opts out). */
export const SCENE =
  "block w-full h-auto overflow-visible " +
  "[&_path]:[vector-effect:non-scaling-stroke] [&_circle]:[vector-effect:non-scaling-stroke] " +
  "[&_path]:[stroke-linejoin:round] [&_circle]:[stroke-linejoin:round] [&_path]:[stroke-linecap:round] [&_circle]:[stroke-linecap:round]";

// shared pieces
const DRAW = "[stroke-dasharray:1] [stroke-dashoffset:1]";
const DRAW_IN = "[#lounge.in_&]:animate-[kLine_.7s_ease_var(--d)_forwards,kFill_.5s_ease_calc(var(--d)_+_.3s)_forwards]";
const STILL_LINE = "[.still_&]:[stroke-dashoffset:0] [.still_&]:animate-none!";
const FILL_IN = "[fill-opacity:0] [#lounge.in_&]:animate-[kFill_.6s_ease_var(--d)_forwards] [.still_&]:[fill-opacity:1] [.still_&]:animate-none!";

const S: Record<string, string> = {
  // ───────── lines + faces (they trace on, then fill)
  "k-f":
    `[stroke:color-mix(in_srgb,var(--ink)_60%,transparent)] [stroke-width:1.1] ${DRAW} [fill-opacity:0] ${DRAW_IN} ` +
    `${STILL_LINE} [.still_&]:[fill-opacity:1]`,
  "k-l":
    `fill-none [stroke:color-mix(in_srgb,var(--ink)_55%,transparent)] [stroke-width:1.1] ${DRAW} ${DRAW_IN} ${STILL_LINE}`,
  "k-thin": "[stroke-width:.8]! opacity-60",
  "k-tile": `fill-[color-mix(in_srgb,var(--ink)_6%,var(--bg))] stroke-none ${FILL_IN}`,
  "k-dot": `fill-[color-mix(in_srgb,var(--accent)_55%,var(--ink))] ${FILL_IN}`,
  "k-leaf": "[stroke:color-mix(in_srgb,var(--accent)_45%,var(--ink))]! [stroke-width:2.6]!",
  "k-ui":
    "[stroke:var(--accent)] [stroke-width:2.4] opacity-90 " +
    "[#lounge.in_.k-tvui_&]:animate-[kLine_.9s_ease_var(--d)_forwards,kTv_3.4s_ease-in-out_calc(var(--d)_+_1s)_infinite]",

  // ───────── surfaces
  "k-top": "fill-[color-mix(in_srgb,var(--surface)_60%,var(--bg))]",
  "k-sx": "fill-[color-mix(in_srgb,var(--ink)_7%,var(--bg))]",
  "k-sy": "fill-[color-mix(in_srgb,var(--ink)_13%,var(--bg))]",
  "k-wall": "fill-[color-mix(in_srgb,var(--ink)_5%,var(--bg))]",
  "k-wall2": "fill-[color-mix(in_srgb,var(--ink)_8%,var(--bg))]",
  "k-floor": "fill-[color-mix(in_srgb,var(--ink)_3%,var(--bg))]",
  "k-glass": "fill-[color-mix(in_srgb,var(--accent)_12%,var(--bg))]",
  "k-door": "fill-[color-mix(in_srgb,var(--ink)_9%,var(--bg))]",
  "k-tv": "fill-[color-mix(in_srgb,var(--accent)_22%,var(--bg))]",
  "k-acc": "[&.k-f]:fill-(--accent)",
  "k-cap": "[&.k-f.k-top]:fill-(--accent)",
  // the all-blue slim kiosk body
  "k-kb":
    "[&.k-f]:[stroke:color-mix(in_srgb,var(--accent)_55%,var(--ink))] " +
    "[&.k-f.k-top]:fill-[color-mix(in_srgb,var(--accent)_40%,var(--surface))] " +
    "[&.k-f.k-sx]:fill-[color-mix(in_srgb,var(--accent)_78%,var(--surface))] " +
    "[&.k-f.k-sy]:fill-[color-mix(in_srgb,var(--accent)_70%,var(--ink))] " +
    "[&.k-f.k-cap.k-top]:fill-[color-mix(in_srgb,var(--accent)_55%,#fff)]",

  // ───────── reveal-in groups
  "k-sit": "opacity-0 transition-opacity duration-[.8s] delay-[1.7s] [#lounge.in_&]:opacity-100",
  "k-kp":
    "opacity-0 [transform:translateY(-46px)] " +
    "[#lounge.in_&]:animate-[kDrop_.7s_cubic-bezier(.2,1.3,.4,1)_calc(1.5s_+_var(--i)_*_.16s)_both] " +
    "[.still_&]:opacity-100 [.still_&]:[transform:none] [.still_&]:animate-none!",
  "k-plant":
    "opacity-0 transition-opacity duration-1000 delay-(--d) [#lounge.in_&]:opacity-100 " +
    "[&_path]:[vector-effect:none] [&_ellipse]:[vector-effect:none]",

  // ───────── kiosk screen
  "k-screen": "transition-[fill] duration-[.8s] [#lounge.lit_&]:fill-(--accent)",
  "k-glow":
    "fill-(--accent) opacity-0 [filter:blur(16px)] transition-opacity duration-1000 [#lounge.lit_&]:opacity-55 " +
    "[#lounge.lit_&]:animate-[kGlow_3s_ease-in-out_infinite]",
  "k-kui": "opacity-0 transition-opacity duration-[.7s] delay-[.3s] [#lounge.lit_&]:opacity-100 [&_path]:[vector-effect:none]",
  "k-pool": "fill-(--accent) opacity-0 [filter:blur(18px)] transition-opacity duration-[1.2s] [#lounge.lit_&]:opacity-[.22]",
  "k-cust": "opacity-0 transition-opacity duration-[.8s] delay-[.3s] [#lounge.lit_&]:opacity-100",
  "k-tap": "fill-none stroke-(--accent) [stroke-width:1.6] opacity-0",
  "k-s-bg": "fill-[#e9eef2]",
  "k-s-ink": "fill-white",
  "k-s-ink2": "fill-[rgba(255,255,255,.6)]",
  "k-s-ic": "fill-(--accent)",
  "k-s-icw": "fill-white",
  "k-s-icl": "fill-none! stroke-white [stroke-width:1.6] [stroke-linecap:round]",
  "k-s-grey": "fill-[#a3b3be]",
  "k-s-dark": "fill-[#2b3a44]",
  "k-s-ov": "fill-[#0b2530] opacity-0",
  "k-s-card": "fill-white",
  "k-s-halo": "fill-[color-mix(in_srgb,var(--accent)_16%,#fff)]",
  "k-s-btn":
    "fill-white stroke-[#d5dee5] [stroke-width:.7] transition-[fill,stroke] duration-200 " +
    "[&.on]:fill-[color-mix(in_srgb,var(--accent)_16%,#fff)] [&.on]:stroke-(--accent) [&.on]:[stroke-width:1.3]",
  "k-s-big": "[font:700_12px/1_var(--font-head),sans-serif] fill-[#22313a] [text-anchor:middle]",
  "k-s-small": "[font:500_5.2px_var(--font-body),sans-serif] fill-[#6d8592] [text-anchor:middle]",

  // ───────── plants + vessels
  "k-lf": "fill-(--k-leafc) stroke-(--k-out) [stroke-width:.7]",
  "k-lfd": "[&.k-lf]:fill-(--k-leafd)",
  "k-lfo": "[&.k-lf]:fill-(--k-leafo) [&.k-lf]:[stroke-width:.5]",
  "k-rib": "fill-none stroke-(--k-out) [stroke-width:.45] opacity-55",
  "k-stem":
    "fill-none [stroke:color-mix(in_srgb,#7a6a58_55%,var(--ink))] [stroke-width:1.3] " +
    "[&.k-vine]:[stroke:color-mix(in_srgb,#5f9373_60%,var(--ink))]! [&.k-vine]:[stroke-width:.7]!",
  "k-pot":
    "fill-[color-mix(in_srgb,var(--ink)_5%,var(--surface))] stroke-(--k-out) [stroke-width:.8] " +
    "[&.k-rim]:fill-[color-mix(in_srgb,var(--surface)_85%,var(--bg))]",
  "k-potT":
    "[&.k-pot]:fill-[color-mix(in_srgb,#c98a64_34%,var(--surface))]! " +
    "[&.k-pot.k-rim]:fill-[color-mix(in_srgb,#c98a64_22%,var(--surface))]!",
  "k-soil": "fill-[color-mix(in_srgb,#5b4a3c_42%,var(--surface))] stroke-none",
  "k-vase": "stroke-(--k-out) [stroke-width:.8]",
  "k-vstone":
    "fill-[color-mix(in_srgb,var(--ink)_9%,var(--surface))] " +
    "[&.k-vase.k-vrim]:fill-[color-mix(in_srgb,var(--ink)_4%,var(--surface))]",
  "k-vslate":
    "fill-[color-mix(in_srgb,var(--ink)_30%,var(--surface))] " +
    "[&.k-vase.k-vrim]:fill-[color-mix(in_srgb,var(--ink)_20%,var(--surface))]",
  "k-vshade": "fill-[url(#kVsh)] stroke-none",
  "k-vband": "fill-none stroke-(--accent) [stroke-width:1.1] opacity-85",
  "k-sh": "fill-[color-mix(in_srgb,var(--ink)_9%,transparent)] stroke-none",
  "k-phone": "fill-[color-mix(in_srgb,var(--ink)_55%,var(--surface))]",
  "k-phglow": "fill-(--accent) opacity-[.22] [filter:blur(4px)]",
  "k-oline": "fill-none stroke-(--k-out) [stroke-width:.9]",
  // the line-art customers are switched off in the design ("remove this to bring them back")
  "k-person": "hidden",
};

/** Expands legacy class tokens to utilities; keeps every token as a hook class (unknown tokens pass through). */
export const K = (cls: string): string =>
  cls
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => (S[t] ? `${S[t]} ${t}` : t))
    .join(" ");
