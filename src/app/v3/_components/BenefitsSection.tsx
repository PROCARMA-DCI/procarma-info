import type { BenefitsContent } from "../_data/types";
import { cn } from "@/lib/utils";
import { BenefitCard } from "./BenefitCard";

const arrow = cn(
  "bn-arrow absolute z-[2] -mt-6 grid size-12 cursor-pointer place-items-center rounded-full p-0 text-(--ink)",
  "top-[calc(14vh_+_220px)] opacity-0 group-[.in]/bn:opacity-100",
  "border border-[color:color-mix(in_srgb,var(--ink)_16%,transparent)] bg-[color-mix(in_srgb,var(--panel)_70%,transparent)] backdrop-blur-[12px]",
  "[transition:opacity_.6s_ease_.3s,border-color_.25s,box-shadow_.25s,transform_.2s_cubic-bezier(.22,1,.36,1)]",
  "hover:border-[color:color-mix(in_srgb,var(--accent)_70%,transparent)]",
  "hover:[box-shadow:0_0_0_1px_color-mix(in_srgb,var(--accent)_30%,transparent),0_8px_26px_-8px_color-mix(in_srgb,var(--accent)_70%,transparent)]",
  "active:[transform:scale(.94)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[3px] focus-visible:outline-(--accent)",
  "max-[599px]:-mt-5 max-[599px]:size-10 max-[599px]:top-[calc(14vh_+_210px)]",
);
const arrowSvg = cn(
  "size-[18px] fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]",
  "[transition:transform_.25s_cubic-bezier(.22,1,.36,1)]",
);

const styles = {
  // the scroll layer ignores the pointer by default; this row has to opt back in
  section: "group/bn relative overflow-hidden pb-[10vh] pt-[14vh] pointer-events-auto",
  view: cn(
    "bn-view -my-[34px] px-(--pad) py-[34px] [--gap:18px] [--pad:clamp(20px,3vw,40px)]",
    "[mask-image:linear-gradient(90deg,transparent_0,#000_var(--pad),#000_74%,transparent_100%)]",
    "max-[599px]:[mask-image:linear-gradient(90deg,transparent_0,#000_var(--pad),#000_86%,transparent_100%)]",
  ),
  track: "bn-track m-0 flex list-none gap-(--gap) p-0 will-change-transform",
  prev: cn(arrow, "left-[clamp(10px,1.6vw,24px)]"),
  next: cn(arrow, "right-[clamp(10px,1.6vw,24px)]"),
};

export const BenefitsSection = ({ benefits }: { benefits: BenefitsContent }) => (
  <section id="benefits" aria-label={benefits.sectionLabel} className={styles.section}>
    <div className={styles.view} id="bnView">
      <ul className={styles.track} id="bnTrack">
        {benefits.cards.map((card, i) => (
          <BenefitCard key={card.title} card={card} index={i} />
        ))}
      </ul>
    </div>
    <button
      className={cn(styles.prev, "group/arrow")}
      id="bnPrev"
      type="button"
      aria-label={benefits.prevLabel}
      aria-controls="bnTrack"
    >
      <svg viewBox="0 0 20 20" aria-hidden="true" className={cn(arrowSvg, "group-hover/arrow:[transform:translateX(-2px)]")}>
        <path d="M12 4.5 6.5 10l5.5 5.5" />
      </svg>
    </button>
    <button
      className={cn(styles.next, "group/arrow")}
      id="bnNext"
      type="button"
      aria-label={benefits.nextLabel}
      aria-controls="bnTrack"
    >
      <svg viewBox="0 0 20 20" aria-hidden="true" className={cn(arrowSvg, "group-hover/arrow:[transform:translateX(2px)]")}>
        <path d="M8 4.5l5.5 5.5L8 15.5" />
      </svg>
    </button>
  </section>
);
