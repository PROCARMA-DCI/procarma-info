import type { BenefitCardContent } from "../_data/types";
import { cn } from "@/lib/utils";
import { CardAura } from "./CardAura";

/* per-card glow position; the engine keeps the card's index class (bn-cN) wherever the row rotates it */
const AURA_I = ["", "left-[15%] -bottom-[80%]", "left-auto -right-[30%] -bottom-[66%]", "-left-[35%] -bottom-[60%]", "left-[5%] -bottom-[74%]"];
const AURA_B = ["", "right-auto -left-[14%]", "", "right-[34%]", ""];

// entrance: transitions opacity/translate with a stagger on cards 2–4 (never on hover)
const enter = "group-[.in]/bn:opacity-100 group-[.in]/bn:translate-y-0";
const stagger = [
  "",
  "group-[.in]/bn:[transition-delay:.08s,.08s,0s,0s,0s]",
  "group-[.in]/bn:[transition-delay:.16s,.16s,0s,0s,0s]",
  "group-[.in]/bn:[transition-delay:.24s,.24s,0s,0s,0s]",
];

const styles = {
  card: cn(
    "bn-card group/bc relative flex flex-none flex-col min-h-[440px] rounded-[22px] px-[26px] pb-[26px] pt-6",
    "w-[calc((100vw_-_2*var(--pad)_-_3*var(--gap))/3.5)]",
    "border border-[color:color-mix(in_srgb,var(--ink)_9%,transparent)]",
    "bg-[color-mix(in_srgb,var(--panel)_78%,transparent)] backdrop-blur-[10px]",
    "opacity-0 translate-y-6",
    "[transition:opacity_.8s_ease,translate_.9s_cubic-bezier(.22,1,.36,1),border-color_.4s,scale_.6s_cubic-bezier(.3,1.35,.5,1),box-shadow_.5s_ease]",
    enter,
    "hover:border-[color:color-mix(in_srgb,var(--ink)_18%,transparent)]",
    `[@media(hover:hover)]:hover:z-[2] [@media(hover:hover)]:hover:scale-105 [@media(hover:hover)]:hover:border-[color:color-mix(in_srgb,var(--accent)_40%,transparent)]`,
    `[@media(hover:hover)]:hover:[box-shadow:0_34px_70px_-34px_color-mix(in_srgb,var(--accent)_55%,transparent),0_0_0_1px_color-mix(in_srgb,var(--accent)_14%,transparent)]`,
    `[@media(hover:hover)]:hover:[transition:opacity_.8s_ease,translate_.9s_cubic-bezier(.22,1,.36,1),border-color_.3s,scale_.7s_cubic-bezier(.34,1.56,.64,1),box-shadow_.5s_ease]`,
    "motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0",
    "max-[959px]:w-[calc((100vw_-_2*var(--pad)_-_var(--gap))/1.6)]",
    "max-[599px]:w-[82vw] max-[599px]:min-h-[420px]",
  ),
  top: "flex items-center justify-between",
  dnum: "dnum block h-[34px] w-[60px] flex-none",
  tag: [
    "rounded-xl border border-[color:color-mix(in_srgb,var(--ink)_14%,transparent)] px-3",
    "font-[family-name:var(--font-body)] text-[12px] font-medium leading-[23px] text-(--ink-2)",
  ].join(" "),
  art: "bn-art mb-[26px] mt-[22px] block h-[150px] w-full [@media(hover:hover)]:[transition:filter_.4s_ease] [@media(hover:hover)]:group-hover/bc:brightness-[1.18]",
  title:
    "mb-[10px] mt-auto font-[family-name:var(--font-head)] text-[length:clamp(22px,1.9vw,28px)] font-medium leading-[1.15] tracking-[-.01em]",
  body: "m-0 mb-4 text-[15px] leading-[1.55] text-(--ink-2)",
  facts: "m-0 flex list-none flex-wrap gap-[7px] p-0",
  fact: "rounded-xl border border-(--hair) px-[11px] py-px text-[12.5px] leading-[21px]",
};

export const BenefitCard = ({ card, index }: { card: BenefitCardContent; index: number }) => (
  <li className={cn(styles.card, stagger[index])}>
    <CardAura
      iClass={cn(
        "w-[110%] h-[120%] -bottom-[70%] [transform:scale(1)] will-change-[translate,scale]",
        "opacity-[calc(.42_+_.3_*_var(--is-dark))] [@media(hover:hover)]:group-hover/bc:opacity-[calc(.6_+_.35_*_var(--is-dark))]",
        AURA_I[index],
      )}
      bClass={cn("will-change-translate opacity-[calc(.1_+_.1_*_var(--is-dark))]", AURA_B[index])}
    />
    <div className={styles.top}>
      <canvas className={styles.dnum} aria-hidden="true" />
      <span className="sr-only">{String(index + 1).padStart(2, "0")}</span>
      <span className={styles.tag}>{card.tag}</span>
    </div>
    <canvas className={styles.art} aria-hidden="true" />
    <h3 className={styles.title}>{card.title}</h3>
    <p className={styles.body}>{card.body}</p>
    <ul className={styles.facts}>
      {card.facts.map((f) => (
        <li key={f} className={styles.fact}>
          {f}
        </li>
      ))}
    </ul>
  </li>
);
