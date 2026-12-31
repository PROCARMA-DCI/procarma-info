import type { AppContent } from "../_data/types";
import { FeatureCard } from "./FeatureCard";

const styles = {
  section: "relative h-[210vh] pointer-events-auto",
  stage: "stage sticky top-0 h-screen overflow-hidden bg-(--bg) pointer-events-auto",
  canvas: "absolute inset-0 block size-full",
  intro: [
    "absolute left-1/2 top-1/2 z-[3] m-0 w-max max-w-[94vw] text-center opacity-0 pointer-events-none",
    "font-[family-name:var(--font-head)] text-[length:clamp(44px,7.4vw,128px)] font-semibold leading-[1.02] tracking-[-.025em]",
    "[transform:translate(-50%,-50%)] will-change-[transform,opacity,filter]",
  ].join(" "),
  copy: [
    "absolute z-[2] left-[clamp(24px,7vw,140px)] top-[calc(50%_+_var(--navH)/2)] [transform:translateY(-50%)]",
    "w-[min(740px,calc(62vw_-_18vh_-_48px))]",
    "max-[759px]:top-auto max-[759px]:bottom-[calc(16px_+_env(safe-area-inset-bottom,0px))] max-[759px]:[transform:none]",
    "max-[759px]:left-[14px] max-[759px]:right-[14px] max-[759px]:w-auto",
  ].join(" "),
  head: [
    "m-0 mb-4 max-w-[15ch] opacity-0 font-[family-name:var(--font-head)] font-semibold",
    "text-[length:clamp(32px,4vw,56px)] leading-[1.08] tracking-[-.015em]",
    "max-[759px]:mb-2 max-[759px]:text-[26px]",
  ].join(" "),
  sub: "m-0 mb-[34px] max-w-[42ch] text-[18px] leading-[1.55] text-(--ink-2) opacity-0 max-[759px]:hidden",
  grid: "m-0 grid list-none grid-cols-3 gap-[14px] p-0 max-[1099px]:grid-cols-2 max-[759px]:gap-2",
};

export const DealerAppSection = ({ app }: { app: AppContent }) => (
  <section id="after" aria-label={app.sectionLabel} className={styles.section}>
    <div className={styles.stage}>
      <p className={styles.intro} id="appIntro">
        <span>{app.intro}</span>
        <i className="sq-dot" aria-hidden="true" />
      </p>
      <canvas id="ac" role="img" aria-label={app.canvasLabel} className={styles.canvas} />
      <div className={styles.copy} id="appCopy">
        <h2 className={`ac-head ${styles.head}`} id="acHead">
          <span>{app.heading}</span>
          <i className="sq-dot" aria-hidden="true" />
        </h2>
        <p className={`ac-sub ${styles.sub}`} id="acSub">
          {app.sub}
        </p>
        <ul className={styles.grid} id="appCards" aria-label={app.cardsLabel}>
          {app.cards.map((card, i) => (
            <FeatureCard key={card.title} card={card} index={i} />
          ))}
        </ul>
      </div>
    </div>
  </section>
);
