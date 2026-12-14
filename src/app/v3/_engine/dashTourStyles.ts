/**
 * Tailwind utilities for the dashboard tour (v2: monitor + screen). The dealer dashboard / Retention Map are built by dashTour.ts out of
 * absolutely positioned Figma boxes, so every legacy `.dt-*` class maps to a literal utility string here.
 *
 * K('dt-btn dt-orange') expands each legacy token to its utilities and ALSO keeps the token itself as a hook class:
 *   - the script queries/toggles some of them (.dt-c, .dt-seg, .dt-bg, .on, .go, .typed, .press, .dt-reset, .dt-pure …)
 *   - descendant/ancestor rules are written as arbitrary variants that match those hook classes, e.g. `[.go_&]:` or `[&.on]:`.
 * Dynamic geometry (left/top/width/height, --i, --d, --len) stays in inline styles written by the script.
 * Tailwind only sees complete strings: never build these by concatenation.
 */

/** Wrapper for #dtDash / #dtMap (rendered by DashTourSection). */
export const DASH =
  "absolute left-1/2 top-1/2 origin-[0_0] invisible text-[#4c566a] antialiased leading-[1.25] " +
  "[font-family:'Avenir_Next','Avenir','Nunito_Sans',system-ui,sans-serif] " +
  "[&>div]:absolute [&>div]:transition-[filter,box-shadow] [&>div]:duration-[.6s] [&>div]:ease-[ease] " +
  // while the camera visits one card the others blur back
  "[&.touring>div:not(.on):not(.dt-bg)]:[filter:opacity(.42)] " +
  "[&.lite.touring>div:not(.on):not(.dt-bg)]:[filter:opacity(.35)] " +
  "max-[759px]:[&.touring>div:not(.on):not(.dt-bg)]:[filter:opacity(.32)] " +
  "[&.touring>.dt-c.on]:shadow-[0_0_0_2px_rgba(0,184,255,.35),0_28px_70px_-24px_rgba(0,85,120,.4)]";

const S: Record<string, string> = {
  // ───────── surfaces
  "dt-bg":
    "inset-0 rounded-[30px] bg-[linear-gradient(to_right,#e6ecef_303px,#eef2f4_303px)] " +
    "shadow-[0_80px_160px_-60px_rgba(0,30,45,.55),0_0_0_1px_rgba(0,55,76,.08)]",
  "dt-bg2": "bg-[linear-gradient(to_right,#e6ecef_303px,#f0f3f5_303px)]!",
  "dt-c":
    "rounded-[25px] bg-white shadow-[0_4px_15px_rgba(0,55,76,.05)] [&>*]:absolute " +
    "[&.dt-hero]:shadow-[0_0_0_2px_rgba(0,184,255,.35),0_28px_70px_-24px_rgba(0,85,120,.4)] " +
    // a card that has not been switched on yet never transitions or animates
    "[&.dt-reset]:transition-none! [&.dt-reset_*]:transition-none! [&.dt-reset]:animate-none! [&.dt-reset_*]:animate-none!",
  "dt-side": "bg-transparent [&>*]:absolute",
  "dt-top": "bg-white [&>*]:absolute",
  "dt-mapc": "overflow-hidden rounded-[20px]!",
  "dt-chat": "rounded-2xl! shadow-[0_10px_30px_rgba(0,55,76,.12)]!",
  // ───────── monitor (v2): a flat line-art desktop screen on a desk line; both dashboard pages play inside its screen
  "dt-world": "absolute left-0 top-0 w-[1920px] h-[1200px] origin-[0_0]",
  "dt-mon": "absolute left-0 top-0 overflow-visible pointer-events-none",
  "dt-ml":
    "[&_path]:fill-none [&_path]:[stroke:color-mix(in_srgb,var(--accent)_calc(var(--hot,0)*100%),var(--ink))] " +
    "[&_path]:[stroke-opacity:calc(.55_+_.45_*_var(--hot,0))] [&_path]:[stroke-width:calc(var(--sw,2)*1px)] " +
    "[&_path]:[stroke-linecap:round] [&_path]:[stroke-linejoin:round] " +
    "[&_path:nth-child(5)]:[stroke-opacity:calc(.3_+_.7_*_var(--hot,0))] [&_path:nth-child(6)]:[stroke-opacity:calc(.3_+_.7_*_var(--hot,0))] " +
    "[&_path:nth-child(1)]:[stroke-opacity:.45] [&_path:nth-child(2)]:[stroke-opacity:.45]",
  "dt-bodyf": "[fill:color-mix(in_srgb,var(--ink)_7%,var(--bg))] opacity-0",
  "dt-desk": "opacity-0",
  "dt-dk0": "[stop-color:var(--ink)] [stop-opacity:.07]",
  "dt-dk1": "[stop-color:var(--ink)] [stop-opacity:0]",
  "dt-pool": "opacity-0",
  "dt-pl0": "[stop-color:var(--accent)] [stop-opacity:calc(.3_+_.2_*_var(--is-dark))]",
  "dt-pl1": "[stop-color:var(--accent)] [stop-opacity:0]",
  "dt-dot": "[fill:color-mix(in_srgb,var(--ink)_40%,var(--bg))] opacity-0",
  "dt-led": "fill-(--accent) opacity-0",
  "dt-scr":
    "absolute left-0 top-0 w-[1920px] h-[1200px] rounded-xl overflow-hidden opacity-0 " +
    "bg-[radial-gradient(ellipse_80%_70%_at_30%_20%,#0f3340,#05161c_70%)] " +
    "[&>.dt-dash]:left-0 [&>.dt-dash]:top-0 [&_.dt-bg]:rounded-none! [&_.dt-bg]:shadow-none!",
  "dt-flash":
    "absolute inset-0 pointer-events-none opacity-0 " +
    "bg-[radial-gradient(ellipse_75%_70%_at_50%_50%,rgba(255,255,255,.5),rgba(0,184,255,.3)_55%,rgba(0,184,255,.7))] " +
    "shadow-[inset_0_0_160px_40px_rgba(0,184,255,.85)]",
  "dt-ring":
    "absolute -left-[22px] -top-[22px] w-[1964px] h-[1258px] rounded-[26px] pointer-events-none opacity-0 " +
    "[border:calc(var(--rw,2)*1px)_solid_var(--accent)] " +
    "[box-shadow:0_0_calc(var(--rw,2)*16px)_color-mix(in_srgb,var(--accent)_75%,transparent),inset_0_0_calc(var(--rw,2)*10px)_color-mix(in_srgb,var(--accent)_50%,transparent)]",
  "dt-base": "left-0 top-0",

  // ───────── sidebar
  "dt-logo":
    "flex items-center [font:400_29px/33px_'Lexend',system-ui,sans-serif] text-[#2a9fd6] tracking-[.03em] " +
    "[&_i]:w-[3px] [&_i]:h-[26px] [&_i]:bg-[#fca62b] [&_i]:mr-[7px] [&_i]:rounded-[2px]",
  "dt-ava": "rounded-full bg-[linear-gradient(135deg,#00b8ff,#0a6f99)] text-white font-bold text-base grid place-items-center",
  "dt-role": "text-[11px] tracking-[.06em] text-[#7d8698]",
  "dt-name": "text-[15px] font-semibold",
  "dt-rule": "bg-[#d3dce2]",
  "dt-pill":
    "bg-[#00b8ff] rounded-[10px] shadow-[0_10px_22px_-10px_rgba(0,184,255,.9)] " +
    "transition-[top] duration-[.45s] ease-[cubic-bezier(.3,1.3,.5,1)]",
  "dt-nav":
    "flex items-center gap-[14px] pl-5 text-[15px] text-[#5b6577] transition-colors duration-300 " +
    "[&.on]:text-white [&_b]:text-[#00b8ff] [&_b]:font-semibold [&_b]:text-xs [&.on_b]:text-white " +
    "[&.tall]:items-start [&.tall]:pt-[13px] [&.tall]:leading-5 [&.tall_span]:w-[140px] [&.tall_span]:whitespace-normal",
  "dt-promo":
    "bg-white rounded-2xl text-center pt-[22px] [&_b]:text-base [&_p]:text-[13px] [&_p]:text-[#7d8698] " +
    "[&_p]:mt-1.5 [&_p]:mx-[26px] [&_p]:mb-0 [&_.dt-btn]:absolute",

  // ───────── buttons, fields
  "dt-btn":
    "flex items-center justify-center gap-2 bg-[#00b8ff] text-white rounded-[10px] text-sm font-semibold " +
    "shadow-[0_8px_16px_-10px_rgba(0,184,255,.9)] [&.press]:animate-[dtPress_.5s_ease]",
  "dt-orange": "bg-[#fca62b]! shadow-[0_8px_16px_-10px_rgba(252,166,43,.95)]!",
  "dt-dark": "bg-[#0a5f86]! shadow-[0_8px_16px_-10px_rgba(10,95,134,.9)]!",
  "dt-btn-c": "text-center leading-[18px] px-5",
  "dt-field":
    "flex items-center justify-between px-[14px] bg-[#f2f5f7] rounded-[10px] text-sm whitespace-nowrap " +
    "[&_em]:not-italic [&_em]:text-[#9aa3b2] [&_em.typed]:text-[#4c566a] " +
    // blinking caret while the top bar types (only while that card is the active one)
    "[.dt-top.on_&.dt-input_em.typed]:after:content-[''] [.dt-top.on_&.dt-input_em.typed]:after:inline-block " +
    "[.dt-top.on_&.dt-input_em.typed]:after:w-[1.5px] [.dt-top.on_&.dt-input_em.typed]:after:h-4 " +
    "[.dt-top.on_&.dt-input_em.typed]:after:bg-[#00b8ff] [.dt-top.on_&.dt-input_em.typed]:after:ml-0.5 " +
    "[.dt-top.on_&.dt-input_em.typed]:after:align-[-3px] " +
    "[.dt-top.on_&.dt-input_em.typed]:after:animate-[dtBlink_.9s_step-end_infinite]",
  "dt-srch": "justify-start! gap-[10px]",
  "dt-drbtn": "gap-2! justify-center! bg-white! border border-[#dde4ea] text-[13px]!",
  "dt-chip":
    "flex items-center gap-2 px-[14px] bg-white rounded-[18px] shadow-[0_4px_14px_rgba(0,55,76,.1)] text-[13px] whitespace-nowrap " +
    "[&_b]:font-bold [&_b]:tabular-nums [&_span]:text-[#7d8698]",
  "dt-legend":
    "gap-[18px] text-xs [&_span]:flex [&_span]:items-center [&_span]:gap-[7px] [&_span]:text-[#4c566a]! " +
    "[&_i]:w-[9px] [&_i]:h-[9px] [&_i]:rounded-full",
  "dt-mbtn": "grid place-items-center bg-white rounded-[10px] shadow-[0_4px_14px_rgba(0,55,76,.12)]",
  "dt-zoom": "grid-rows-[1fr_1fr]",
  "dt-pin":
    "w-[14px] h-[14px] rounded-full border-2 border-white shadow-[0_1px_3px_rgba(0,40,60,.35)] " +
    "[transform:translate(-50%,-50%)_scale(0)] " +
    "[&.ring]:after:content-[''] [&.ring]:after:absolute [&.ring]:after:-inset-[9px] [&.ring]:after:rounded-full " +
    "[&.ring]:after:border-2 [&.ring]:after:border-current [&.ring]:after:opacity-50 [&.ring]:after:text-[#00b8ff]",

  // ───────── chat (AI Beth)
  "dt-tile": "grid place-items-center bg-[#f2f5f5] rounded-[10px]",
  "dt-beth": "bg-[#e3f5fc]!",
  "dt-mini": "bg-[#e3f5fc]! rounded-[7px]!",
  "dt-ctitle":
    "[&_b]:block [&_b]:text-base [&_b]:leading-[22px] [&_span]:flex [&_span]:items-center [&_span]:gap-1.5 " +
    "[&_span]:text-xs [&_span]:text-[#7d8698] [&_span]:mt-0.5 [&_i]:w-[7px] [&_i]:h-[7px] [&_i]:rounded-full [&_i]:bg-[#13b8a6]",
  "dt-bub": "bg-[#f2f5f7] rounded-[14px] px-4 py-[14px] text-sm leading-[21px] text-[#4c566a] [&_p]:m-0",
  "dt-me": "bg-[#00b8ff]! text-white! font-semibold py-[10px]! whitespace-nowrap text-center",
  "dt-typing":
    "flex gap-[5px] items-center justify-center p-0! [&_i]:w-[7px] [&_i]:h-[7px] [&_i]:rounded-full [&_i]:bg-[#9aa3b2] " +
    "[&_i]:animate-[dtDot_1s_ease-in-out_infinite] [&_i:nth-child(2)]:[animation-delay:.15s] [&_i:nth-child(3)]:[animation-delay:.3s]",
  "dt-tbl": "bg-white rounded-[10px]",
  "dt-tr":
    "flex justify-between items-center text-[13px] text-[#4c566a] [&_b]:font-semibold [&_b]:tabular-nums " +
    "[&.tot_span]:font-bold [&.tot_b]:text-[#00b8ff] [&.tot_b]:font-bold [&.tot_b]:text-sm",
  "dt-dr": "flex items-center gap-1.5 text-xs text-[#7d8698] whitespace-nowrap",
  "dt-act": "bg-white border border-[#e3e9ee] rounded-xl",
  "dt-arow":
    "flex items-center gap-2 text-[13px] [&_div]:flex-1 [&_div_b]:block [&_div_b]:text-[13px] " +
    "[&_div_span]:text-[11px] [&_div_span]:text-[#7d8698] " +
    "[&_em]:not-italic [&_em]:border [&_em]:border-[#d6dee5] [&_em]:rounded-lg [&_em]:px-3 [&_em]:py-1.5 [&_em]:text-xs " +
    "[&_strong]:flex [&_strong]:items-center [&_strong]:gap-[5px] [&_strong]:bg-[#00b8ff] [&_strong]:text-white " +
    "[&_strong]:rounded-lg [&_strong]:px-[10px] [&_strong]:py-1.5 [&_strong]:text-xs [&_strong]:font-semibold",
  "dt-sug": "text-[11px] tracking-[.08em] text-[#9aa3b2] font-bold",
  "dt-chipq": "flex items-center px-[14px] border border-[#dde4ea] rounded-[18px] text-[12.5px] whitespace-nowrap bg-white",

  // ───────── accounts / products / app usage
  "dt-h": "font-extrabold text-xl leading-6 whitespace-nowrap",
  "dt-h2": "font-extrabold text-lg leading-6",
  "dt-date": "text-sm leading-6 text-[#7d8698] whitespace-nowrap",
  "dt-more": "flex gap-[3px] [&_i]:w-1 [&_i]:h-1 [&_i]:rounded-full [&_i]:bg-[#7d8698]",
  "dt-seg2":
    "flex gap-0.5 p-[3px] bg-[#f2f5f7] rounded-[10px] [&_span]:flex-1 [&_span]:grid [&_span]:place-items-center " +
    "[&_span]:rounded-lg [&_span]:text-[13px] [&_span]:text-[#7d8698] [&_span.on]:bg-white [&_span.on]:text-[#4c566a] " +
    "[&_span.on]:font-bold [&_span.on]:shadow-[0_1px_4px_rgba(0,55,76,.12)]",
  "dt-anum": "text-center font-extrabold text-[28px] leading-8 tabular-nums",
  "dt-asub": "text-center text-xs text-[#7d8698]",
  "dt-aleg":
    "pl-[19px] text-xs text-[#7d8698] [&_i]:absolute [&_i]:left-0 [&_i]:top-1.5 [&_i]:w-[9px] [&_i]:h-[9px] [&_i]:rounded-full " +
    "[&_b]:text-[17px] [&_b]:text-[#4c566a] [&_b]:font-extrabold [&_b]:tabular-nums [&_em]:not-italic [&_em]:ml-1.5 [&_span]:block",
  "dt-guest":
    "flex items-center gap-[10px] text-[13px] text-[#7d8698] [&_i]:w-[9px] [&_i]:h-[9px] [&_i]:rounded-full [&_i]:bg-[#00b8ff] " +
    "[&_span]:flex-1 [&_b]:text-[#4c566a] [&_b]:font-bold",
  "dt-ytd": "text-xs text-[#7d8698] font-semibold whitespace-nowrap text-right [transform:translateX(-100%)]",
  "dt-prow":
    "flex items-center gap-3 text-sm [&_.dt-tile]:w-8 [&_.dt-tile]:h-8 [&_.dt-tile]:rounded-[9px] [&_.dt-tile]:bg-[#e8f6fc] " +
    "[&>span:nth-child(2)]:flex-1 [&_b]:font-bold [&_b]:tabular-nums",
  "dt-plat":
    "flex items-center gap-[10px] px-[14px] bg-[#f2f5f7] rounded-xl [&_b]:block [&_b]:text-lg [&_b]:font-extrabold " +
    "[&_b]:leading-[22px] [&_span]:text-[11px] [&_span]:text-[#7d8698]",

  // ───────── Available policies / Active features
  "dt-feat":
    "h-10 flex items-center gap-5 text-sm whitespace-nowrap [&_.dt-tile]:static [&_.dt-tile]:flex-none " +
    "[&.dim]:text-[#9aa3b2] [&.dim_.dt-tile]:bg-[#f5f7f8] " +
    "[.go_&]:animate-[dtPop_.5s_calc(var(--i)_*_.07s)_both] " +
    "[.go_&:not(.dim)_.dt-tile]:animate-[dtLit_1.4s_calc(var(--i)_*_.07s_+_.25s)_both]",
  "dt-yourlogo":
    "inset-0 grid place-items-center text-center [font:700_40px/1.02_'Lexend',system-ui,sans-serif] text-[#1e74c9] tracking-[.05em]",

  // ───────── donuts + legends
  "dt-seg":
    "[stroke-dasharray:calc(var(--len)*1px)_2000px] transition-[stroke-dasharray] duration-[1s] " +
    "ease-[cubic-bezier(.3,.7,.2,1)] delay-[calc(var(--i)*.13s_+_.1s)] " +
    "[.dt-c:not(.go)_&]:[stroke-dasharray:0_2000px] [.dt-pure_&]:transition-none",
  "dt-dnum": "text-center font-extrabold text-[36px] leading-6 tabular-nums [&.money]:text-xl [&.money]:-mt-1",
  "dt-dsub": "text-center text-sm text-[#7d8698]",
  "dt-leg":
    "h-[19px] flex items-center text-sm font-medium whitespace-nowrap " +
    "[&_i]:w-[11px] [&_i]:h-[11px] [&_i]:rounded-full [&_i]:border-2 [&_i]:mr-4 [&_i]:flex-none " +
    "[&>b]:absolute [&>b]:top-0 [&>b]:text-base [&>b]:font-medium [&>b]:text-[#7d8698] [&>b]:tabular-nums " +
    "[&_.dt-strong]:font-extrabold [&_.dt-strong]:text-base [&_.dt-strong]:text-[#4c566a] " +
    "[.go_&]:animate-[dtPop_.45s_calc(var(--i,0)_*_.09s_+_.25s)_both]",
  "dt-leg-s": "gap-0 [&_i]:mr-[10px]! [&>b.s]:static [&>b.s]:ml-3 [&>b.s]:text-sm [&>b.s]:text-[#7d8698]",

  // ───────── bar charts
  "dt-gl": "h-px bg-[#e9edf1]",
  "dt-gt": "text-xs text-[#9aa3b2] leading-3",
  "dt-ax": "text-center text-xs text-[#7d8698]",
  "dt-bar":
    "rounded-[9px_9px_2px_2px] origin-[50%_100%] [.dt-c:not(.go)_&]:[transform:scaleY(0)] " +
    "[.go_&]:transition-[transform] [.go_&]:duration-[.75s] [.go_&]:ease-[cubic-bezier(.3,1.25,.5,1)] [.go_&]:delay-[calc(var(--d)*.055s)]",
  "dt-cmp": "flex items-center gap-[10px] text-sm text-[#7d8698] h-[35px] whitespace-nowrap",
  "dt-cmp-pill": "bg-[#f2f5f7] rounded-[10px] px-[14px] h-[46px]!",
  "dt-use":
    "h-[27px] flex items-center [&_em]:not-italic [&_em]:text-[11px] [&_em]:font-bold [&_em]:text-[#7d8698] [&_em]:border " +
    "[&_em]:border-[#cfd8e0] [&_em]:rounded-md [&_em]:py-0.5 [&_em]:px-0 [&_em]:w-[52px] [&_em]:text-center " +
    "[&>b]:absolute [&>b]:top-1 [&>b]:text-base [&>b]:font-medium [&>b]:tabular-nums",
  "dt-use2":
    "text-xs leading-[14px] [&_span]:block [&_span]:w-[118px] [&>b]:absolute [&>b]:left-[134px] [&>b]:top-0 " +
    "[&>b]:text-xs [&>b]:font-semibold [&>b]:tabular-nums",
};

/** Expands legacy class tokens to utilities; keeps every token as a hook class (unknown tokens pass through). */
export const K = (cls: string): string =>
  cls
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => (S[t] ? `${S[t]} ${t}` : t))
    .join(" ");
