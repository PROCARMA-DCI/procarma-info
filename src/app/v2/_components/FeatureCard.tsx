import type { FeatureCardContent } from "../_data/types";
import { cn } from "@/lib/utils";
import { CardAura } from "./CardAura";

/* per-card glow position (card index → where the accent blob sits) */
const AURA_I = [
  "",
  "left-[20%]",
  "left-auto -right-[35%]",
  "-left-[30%] -bottom-[62%]",
  "left-[10%] -bottom-[86%]",
  "left-auto -right-[20%] -bottom-[66%]",
];
const AURA_I_BASE = cn(
  "w-[120%] h-[120%] -bottom-[78%] [transform:scale(1)] will-change-[translate,scale]",
  "opacity-[calc(.36_+_.3_*_var(--is-dark))]",
  "[@media(hover:hover)]:group-hover/ac:opacity-[calc(.6_+_.35_*_var(--is-dark))]",
  "group-[.live]/ac:opacity-[calc(.72_+_.28_*_var(--is-dark))]",
);

const styles = {
  card: cn(
    "ac-card group/ac relative flex cursor-pointer flex-col",
    "min-h-[min(27vh,260px)] rounded-[20px] px-[18px] pb-5 pt-[18px]",
    "border border-[color:color-mix(in_srgb,var(--ink)_9%,transparent)]",
    "bg-[color-mix(in_srgb,var(--panel)_78%,transparent)] backdrop-blur-[10px]",
    "opacity-0 will-change-[translate,opacity]",
    "[transition:border-color_.3s,scale_.6s_cubic-bezier(.3,1.35,.5,1),box-shadow_.5s_ease] motion-reduce:transition-none",
    // hover (pointer devices only): grows with a gentle overshoot
    `[@media(hover:hover)]:hover:z-[2] [@media(hover:hover)]:hover:scale-105 [@media(hover:hover)]:hover:border-[color:color-mix(in_srgb,var(--accent)_40%,transparent)]`,
    `[@media(hover:hover)]:hover:[box-shadow:0_30px_60px_-30px_color-mix(in_srgb,var(--accent)_55%,transparent),0_0_0_1px_color-mix(in_srgb,var(--accent)_14%,transparent)]`,
    `[@media(hover:hover)]:hover:[transition:border-color_.3s,scale_.7s_cubic-bezier(.34,1.56,.64,1),box-shadow_.5s_ease]`,
    // progress line, filled by the engine through --sp while the card is the one being shown
    "after:absolute after:inset-x-[18px] after:bottom-[9px] after:h-0.5 after:rounded-[1px] after:bg-(--accent) after:content-['']",
    "after:origin-left after:[transform:scaleX(var(--sp,0))] after:opacity-0 after:[transition:opacity_.35s_ease] [&.live]:after:opacity-100",
    // live: the card the sequence is currently showing
    "[&.live]:z-[3]! [&.live]:scale-[1.07]! [&.live]:border-[color:color-mix(in_srgb,var(--accent)_80%,transparent)]!",
    "[&.live]:animate-[acPulse_1.6s_ease-in-out_infinite] motion-reduce:[&.live]:animate-none motion-reduce:[&.live]:[box-shadow:0_0_0_1px_var(--accent)]",
    // narrower screens (children are styled from here so a section can override them through className)
    "max-[1099px]:min-h-0 max-[1099px]:[&_.ac-art]:mb-3 max-[1099px]:[&_.ac-art]:mt-[10px] max-[1099px]:[&_.ac-art]:h-[54px]",
    "max-[759px]:rounded-[14px] max-[759px]:px-3 max-[759px]:py-[10px]",
    "max-[759px]:[&_.ac-art]:hidden max-[759px]:[&_.dnum]:hidden max-[759px]:[&_p]:hidden max-[759px]:[&_h3]:m-0 max-[759px]:[&_h3]:text-[13px]",
  ),
  dnum: "dnum block h-[22px] w-10 flex-none",
  art: cn(
    "ac-art mb-4 mt-[14px] block h-[72px] w-full",
    "[@media(hover:hover)]:[transition:filter_.4s_ease] [@media(hover:hover)]:group-hover/ac:brightness-[1.18]",
  ),
  title: "mb-[6px] mt-auto font-[family-name:var(--font-head)] text-[length:clamp(15px,1.15vw,18px)] font-medium leading-[1.2]",
  body: "m-0 text-[13px] leading-[1.45] text-(--ink-2)",
};

/** `.ac-card` shared by the dealer-app and kiosk sections; the engine draws into the two canvases. */
export const FeatureCard = ({
  card,
  index,
  className,
}: {
  card: FeatureCardContent;
  index: number;
  className?: string;
}) => (
  <li className={cn(styles.card, className)}>
    <CardAura iClass={cn(AURA_I_BASE, AURA_I[index])} bClass="opacity-[calc(.08_+_.08_*_var(--is-dark))]" />
    <canvas className={styles.dnum} aria-hidden="true" />
    <span className="sr-only">{String(index + 1).padStart(2, "0")}</span>
    <canvas className={styles.art} aria-hidden="true" />
    <h3 className={styles.title}>{card.title}</h3>
    <p className={styles.body}>{card.body}</p>
  </li>
);
