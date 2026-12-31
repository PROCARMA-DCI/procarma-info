import type { LoungeContent } from "../_data/types";
import { SCENE } from "../_engine/loungeStyles";
import { FeatureCard } from "./FeatureCard";

/* colours the drawing reads (people, plants, vessels); declared on the section so the SVG classes can use them as utilities */
const VARS = [
  "[--k-skin:color-mix(in_srgb,#e9c9b2_60%,var(--surface))]",
  "[--k-pants:color-mix(in_srgb,var(--ink)_45%,var(--bg))]",
  "[--k-hair:color-mix(in_srgb,var(--ink)_74%,var(--bg))]",
  "[--k-out:color-mix(in_srgb,var(--ink)_72%,transparent)]",
  "[--k-fill:color-mix(in_srgb,var(--surface)_88%,var(--bg))]",
  "[--k-hairf:color-mix(in_srgb,var(--ink)_16%,var(--surface))]",
  "[--k-leafc:color-mix(in_srgb,#7fae8f_52%,var(--surface))]",
  "[--k-leafd:color-mix(in_srgb,#5f9373_58%,var(--surface))]",
  "[--k-leafo:color-mix(in_srgb,#a2b7a2_55%,var(--surface))]",
].join(" ");

const styles = {
  section: [
    "relative pointer-events-auto bg-(--bg) min-h-screen grid items-center overflow-hidden",
    "py-[clamp(80px,12vh,140px)] px-[clamp(20px,4vw,72px)] max-[759px]:py-[72px] max-[759px]:px-[14px]",
    VARS,
  ].join(" "),
  wrap: [
    "relative grid grid-cols-[1fr_minmax(0,46%)] w-full max-w-[1640px] mx-auto min-h-[min(78vh,760px)] items-center",
    "max-[1099px]:grid-cols-1 max-[1099px]:min-h-0",
  ].join(" "),
  // the drawing feathers out toward the cards (desktop) / top and bottom (stacked)
  art: [
    "absolute left-[clamp(-40px,-2vw,0px)] top-1/2 [transform:translateY(-50%)] w-[76%] z-0 pointer-events-none",
    "[-webkit-mask-image:linear-gradient(90deg,#000_0,#000_58%,transparent_86%),linear-gradient(180deg,transparent_0,#000_9%,#000_88%,transparent_100%)]",
    "[mask-image:linear-gradient(90deg,#000_0,#000_58%,transparent_86%),linear-gradient(180deg,transparent_0,#000_9%,#000_88%,transparent_100%)]",
    "[-webkit-mask-composite:source-in] [mask-composite:intersect]",
    "max-[1099px]:relative max-[1099px]:top-auto max-[1099px]:left-auto max-[1099px]:[transform:none] max-[1099px]:w-full max-[1099px]:-mt-[4vh]",
    "max-[1099px]:[-webkit-mask-image:linear-gradient(180deg,transparent_0,#000_8%,#000_82%,transparent_100%)]",
    "max-[1099px]:[mask-image:linear-gradient(180deg,transparent_0,#000_8%,#000_82%,transparent_100%)]",
    "max-[1099px]:[-webkit-mask-composite:source-over] max-[1099px]:[mask-composite:add]",
  ].join(" "),
  copy: "relative z-[1] col-start-2 max-[1099px]:col-start-1",
  head: [
    "m-0 mb-3 max-w-[20ch] font-[family-name:var(--font-head)] font-semibold tracking-[-.015em]",
    "text-[length:clamp(28px,2.9vw,44px)] leading-[1.1] max-[759px]:text-[26px]",
    "opacity-0 translate-y-[14px] transition-[opacity,translate] duration-700 ease-[ease]",
    "[#lounge.in_&]:opacity-100 [#lounge.in_&]:translate-y-0",
  ].join(" "),
  sub: [
    "m-0 mb-[clamp(20px,3.4vh,34px)] max-w-[46ch] text-(--ink-2) text-[length:clamp(15px,1.15vw,17px)] leading-[1.55]",
    "max-[759px]:block max-[759px]:text-[14.5px]",
    "opacity-0 translate-y-[14px] transition-[opacity,translate] duration-700 ease-[ease]",
    "[#lounge.in_&]:opacity-100 [#lounge.in_&]:translate-y-0 [#lounge.in_&]:delay-[.12s]",
  ].join(" "),
  grid: "m-0 grid list-none grid-cols-2 gap-[14px] p-0 max-[759px]:gap-2",
  // kiosk cards fade/slide in one after another (--i is set by the engine) and keep the shared card hover/live states
  card: [
    "min-h-[min(23vh,230px)] translate-y-[18px]",
    "[transition:opacity_.6s_ease_calc(.3s_+_var(--i)_*_.08s),translate_.7s_ease_calc(.3s_+_var(--i)_*_.08s),border-color_.3s,scale_.6s_cubic-bezier(.3,1.35,.5,1),box-shadow_.5s_ease]",
    "[#lounge.in_&]:opacity-100 [#lounge.in_&]:translate-y-0",
    "max-[759px]:min-h-0! max-[759px]:rounded-[20px]! max-[759px]:px-[14px]! max-[759px]:pt-[14px]! max-[759px]:pb-4!",
    // kiosk cards carry no card numbers
    "[&_.dnum]:hidden! max-[759px]:[&_p]:block! max-[759px]:[&_p]:text-xs",
    "max-[759px]:[&_.ac-art]:block! max-[759px]:[&_.ac-art]:h-12 max-[759px]:[&_.ac-art]:mt-2 max-[759px]:[&_.ac-art]:mb-[10px]",
    "max-[759px]:[&_h3]:mt-auto max-[759px]:[&_h3]:mb-1 max-[759px]:[&_h3]:text-sm",
  ].join(" "),
};

export const LoungeSection = ({ lounge }: { lounge: LoungeContent }) => (
  <section id="lounge" aria-label={lounge.sectionLabel} className={styles.section}>
    <div className={`lg-wrap ${styles.wrap}`}>
      <div className={`lg-art ${styles.art}`}>
        {/* the engine builds the isometric room into this svg (and sets its viewBox) */}
        <svg className={`lg-scene ${SCENE}`} id="lgScene" role="img" aria-label={lounge.sceneLabel} />
      </div>
      <div className={`lg-copy ${styles.copy}`}>
        <h2 className={styles.head}>
          <span>{lounge.heading}</span>
          <i className="sq-dot" aria-hidden="true" />
        </h2>
        <p className={styles.sub}>{lounge.sub}</p>
        <ul className={styles.grid} id="lgCards" aria-label={lounge.cardsLabel}>
          {lounge.cards.map((card, i) => (
            <FeatureCard key={card.title} card={card} index={i} className={styles.card} />
          ))}
        </ul>
      </div>
    </div>
  </section>
);
