import type { HeroContent } from "../_data/types";

// the scene is fixed behind the page; it drifts away as the phone section slides over it
const styles = {
  layer: "fixed inset-0 z-[1] origin-[50%_0] will-change-[transform,opacity]",
  // wordmark: thin, feathered, sitting behind the scene
  brand: "fixed inset-0 z-0 flex items-start justify-center pt-(--drop) pointer-events-none",
  brandSvg:
    "h-auto w-[96vw] max-w-[2100px] overflow-visible [mask-image:radial-gradient(ellipse_62%_150%_at_50%_62%,#000_36%,transparent_100%)]",
  gl: "fixed inset-0 z-[1] block size-full",
  labels: "[transition:opacity_.9s_ease_.1s] [.intro_&]:opacity-0!",
  // the cards: 3-up grid on desktop, a stacked list at the bottom on phones
  steps: [
    "fixed left-1/2 top-[calc(62%+var(--drop))] z-[3] m-0 grid w-[min(1440px,calc(100%-48px))] -translate-x-1/2 list-none grid-cols-3 items-stretch gap-4 p-0",
    "transition-opacity duration-[600ms] [&.pre]:opacity-0 [.intro_&]:opacity-0!",
    "max-[759px]:inset-x-2.5 max-[759px]:top-auto max-[759px]:bottom-[calc(10px+env(safe-area-inset-bottom,0px))] max-[759px]:flex max-[759px]:w-auto max-[759px]:translate-x-0 max-[759px]:flex-col max-[759px]:gap-1",
  ].join(" "),
  // hairlines streaming down from the cards: a quiet cue to keep scrolling
  streaks: [
    "fixed left-1/2 top-[calc(80%+var(--drop))] z-[2] h-[calc(18vh-var(--drop))] w-[min(1440px,calc(100%-48px))] -translate-x-1/2 pointer-events-none",
    "[transition:opacity_.9s_ease_.2s] [#steps.pre~&]:opacity-0 [.intro_&]:opacity-0 max-[759px]:hidden",
  ].join(" "),
  streaksSvg: "block size-full overflow-visible",
};

/** Everything inside is filled by the engine (#brand svg, #gl, #labels, #steps, #streaks svg); no React children there. */
export const HeroLayer = ({ hero }: { hero: HeroContent }) => (
  <div id="heroLayer" className={styles.layer}>
    <div id="brand" className={styles.brand} role="img" aria-label="Procarma">
      <svg className={styles.brandSvg} viewBox="0 0 1200 200" />
    </div>
    <canvas id="gl" className={styles.gl} role="img" aria-label={hero.canvasLabel} />
    {/* the leader line + dot are retired (hidden in the design) but the engine still updates them */}
    <svg id="overlay" className="hidden" aria-hidden="true">
      <path id="leader" pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
      <circle id="leader-dot" r="2.5" style={{ opacity: 0 }} />
    </svg>
    <div id="labels" className={styles.labels} aria-hidden="true" />

    {/* no title text over the scene */}
    <header className="hud hidden">
      <h1>{hero.heading}</h1>
      <p>{hero.subheading}</p>
    </header>

    <ol id="steps" className={`pre ${styles.steps}`} aria-label={hero.stepsLabel} />
    <div id="streaks" className={styles.streaks} aria-hidden="true">
      <svg className={styles.streaksSvg} />
    </div>
  </div>
);
