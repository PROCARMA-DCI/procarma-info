import type { PhoneContent, PhoneNote } from "../_data/types";
import { cn } from "@/lib/utils";
import { cssVars } from "./cssVars";

const FONT_HEAD = "font-[family-name:var(--font-head)]";
const mono = "font-[family-name:'Procarma_Mono',ui-monospace,monospace]";

const styles = {
  // the pinned track: phone fly-through, then the lifecycle drive, in one sticky stage
  track: cn(
    "relative h-[780vh]",
    "before:absolute before:inset-x-0 before:-top-[28vh] before:h-[28vh] before:content-['']",
    "before:bg-[linear-gradient(to_bottom,transparent,var(--bg))]",
  ),
  stage: "stage sticky top-0 h-screen overflow-hidden bg-(--bg) pointer-events-auto",
  canvas: "absolute inset-0 block size-full",

  // headline that types itself in while scrolling, then a slowly flashing square full stop
  copy: cn(
    "stage-copy absolute left-[clamp(24px,11vw,230px)] top-1/2 z-[2] max-w-[460px] will-change-[transform,opacity]",
    "max-[759px]:right-5 max-[759px]:top-auto max-[759px]:bottom-[7vh]",
  ),
  copyH: cn(
    "m-0 mb-[14px]",
    FONT_HEAD,
    "text-[length:clamp(30px,3.8vw,52px)] font-semibold leading-[1.08] tracking-[-.015em]",
    "after:ml-[.09em] after:inline-block after:size-[.15em] after:align-baseline after:bg-(--accent) after:opacity-0 after:content-['']",
    "[&.typed]:after:animate-[sq-blink_1.9s_ease-in-out_infinite] motion-reduce:[&.typed]:after:animate-none motion-reduce:[&.typed]:after:opacity-100",
  ),
  copyP: "m-0 text-[17px] leading-[1.55] text-(--ink-2) max-[759px]:text-[15px]",

  glow: cn(
    "absolute inset-0 pointer-events-none opacity-0",
    "bg-[radial-gradient(ellipse_55%_60%_at_50%_55%,color-mix(in_srgb,var(--accent)_10%,transparent),transparent_70%)]",
  ),
  odo: "lc-odo absolute left-0 top-0 z-[3] h-[66px] w-[min(440px,calc(100vw_-_40px))] pointer-events-none opacity-0 will-change-[transform,opacity] max-[759px]:h-[44px]",
  title: cn(
    `absolute left-1/2 top-[calc(max(10vh,_var(--navH)_+_32px)_+_env(safe-area-inset-top,0px))] z-[2] w-[min(900px,calc(100%_-_48px))] text-center opacity-0 [transform:translateX(-50%)]`,
    `max-[759px]:top-[calc(9vh_+_env(safe-area-inset-top,0px))]`,
  ),
  titleH: cn("m-0", FONT_HEAD, "text-[length:clamp(32px,4.2vw,60px)] font-medium leading-[1.08] tracking-[-.015em]"),

  step: cn(
    "lc-step absolute top-1/2 z-[2] w-[min(440px,calc(100%_-_48px))] opacity-0 pointer-events-none [transform:translateY(-50%)]",
    "will-change-[transform,opacity] [&.live]:pointer-events-auto",
    `max-[759px]:top-auto max-[759px]:bottom-[calc(28px_+_env(safe-area-inset-bottom,0px))] max-[759px]:left-5 max-[759px]:right-5 max-[759px]:w-auto max-[759px]:[transform:none]`,
  ),
  stepLeft: "left-[clamp(24px,9vw,170px)]",
  stepRight: "right-[clamp(24px,9vw,170px)]",
  slot: "lc-odo-slot mb-5 h-[66px] max-[759px]:mb-3 max-[759px]:h-[44px]",
  stepH: cn("m-0 mb-3", FONT_HEAD, "text-[length:clamp(30px,3.6vw,52px)] font-medium leading-[1.08] tracking-[-.015em]"),
  stepP: "m-0 mb-[22px] max-w-[38ch] text-[16.5px] leading-[1.55] text-(--ink-2)",

  // the notification card that pops in per chapter
  note: cn(
    "lc-note grid grid-cols-[40px_1fr] items-start gap-3 rounded-[18px] px-[15px] pb-[14px] pt-[13px] opacity-0",
    "border bg-(--panel) backdrop-blur-[10px]",
    "border-[color:color-mix(in_srgb,var(--accent)_40%,var(--hair))]",
    "[&.on]:animate-[n3pop_.5s_cubic-bezier(.34,1.36,.64,1)_both]",
    "[&.on]:[box-shadow:0_10px_36px_-12px_color-mix(in_srgb,var(--accent)_55%,transparent)] motion-reduce:[&.on]:animate-none",
  ),
  noteIcon: cn(
    "grid size-10 place-items-center rounded-xl bg-(--accent)",
    "[&_svg]:size-[22px] [&_svg]:fill-none [&_svg]:stroke-white [&_svg]:stroke-[1.7] [&_svg]:[stroke-linecap:round] [&_svg]:[stroke-linejoin:round]",
  ),
  noteApp: "m-0 mb-[2px] flex justify-between gap-[10px] text-[12px] text-(--ink-2)",
  noteMiles: "whitespace-nowrap text-(--accent) tabular-nums",
  noteTitle: cn("m-0 mb-[3px]", FONT_HEAD, "text-[16px] font-semibold leading-[1.25]"),
  noteBody: "m-0 text-[13.5px] leading-[1.45] text-(--ink-2)",
};

/* lifecycle checkpoint bar: a window onto a sliding tape of miles, hexagon markers, a hexagon cursor and a ticker chip */
const bar = {
  root: cn(
    "lc-bar absolute left-1/2 z-[3] w-[min(460px,calc(100%_-_64px))] opacity-0 pointer-events-none [transform:translateX(-50%)]",
    `top-[calc(max(10vh,_var(--navH)_+_32px)_+_env(safe-area-inset-top,0px)_+_clamp(58px,6.4vw,96px))]`,
    "[--hex:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)] max-[759px]:w-[calc(100%_-_40px)]",
  ),
  chip: cn(
    "lcb-chip absolute -top-[6px] left-1/2 h-5 min-w-24 overflow-hidden rounded-[10px] px-[10px] [transform:translateX(-50%)]",
    "border bg-[color-mix(in_srgb,var(--accent)_14%,var(--bg))] border-[color:color-mix(in_srgb,var(--accent)_45%,transparent)]",
  ),
  win: "lcb-win relative h-[84px] overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_22%,#000_78%,transparent)]",
  tape: "lcb-tape absolute left-0 top-[30px] h-[54px] w-[1500px] will-change-transform",
  rail: "absolute inset-x-0 top-0 h-[3px] rounded-[3px] bg-[color-mix(in_srgb,var(--ink)_13%,transparent)]",
  rail2:
    "absolute inset-x-0 top-[7px] h-px bg-[repeating-linear-gradient(90deg,color-mix(in_srgb,var(--ink)_22%,transparent)_0_6px,transparent_6px_10px)]",
  fill: cn(
    "lcb-fill absolute left-0 top-0 h-[3px] w-full origin-left rounded-[3px] [transform:scaleX(0)]",
    "bg-[linear-gradient(90deg,color-mix(in_srgb,var(--accent)_40%,transparent),var(--accent)_80%)]",
    "[box-shadow:0_0_12px_color-mix(in_srgb,var(--accent)_55%,transparent)]",
  ),
  ticks: "lcb-ticks absolute -top-3 left-0 h-[11px] w-full",
  pts: "lcb-pts absolute left-0 top-0 m-0 w-full list-none p-0",
  pt: "group/pt absolute top-0 left-[calc(var(--x)*100%)] flex flex-col items-center [transform:translateX(-50%)]",
  hexOuter: cn(
    "relative -mt-2 block h-[18px] w-4 [clip-path:var(--hex)] bg-[color-mix(in_srgb,var(--ink)_30%,transparent)] [transition:background_.3s]",
    "before:absolute before:inset-x-[2px] before:inset-y-[2.2px] before:bg-(--bg) before:content-[''] before:[clip-path:var(--hex)]",
    "before:[transition:background_.3s,inset_.3s]",
    "group-[.on]/pt:bg-(--accent) group-[.on]/pt:animate-[lcbPop_.65s_cubic-bezier(.3,1.9,.45,1)]",
    "group-[.on]/pt:before:inset-x-[3.6px] group-[.on]/pt:before:inset-y-[4px] group-[.on]/pt:before:bg-(--accent)",
    "group-[.now]/pt:before:bg-white!",
  ),
  label: cn(
    "mt-[9px] whitespace-nowrap font-[family-name:var(--font-body)] text-[12px] font-medium leading-none tracking-[.02em] text-(--ink-2) [transition:color_.3s]",
    "group-[.on]/pt:text-(--ink) group-[.now]/pt:font-semibold group-[.now]/pt:text-(--accent)!",
  ),
  miles: cn(
    "mt-[5px] whitespace-nowrap text-[9.5px] font-medium not-italic leading-none tracking-[.04em]",
    "text-[color-mix(in_srgb,var(--ink-2)_75%,transparent)]",
    mono,
  ),
  cursor: cn(
    "lcb-cursor absolute left-1/2 top-[22px] h-[42px] w-px [transform:translateX(-50%)]",
    "bg-[linear-gradient(180deg,transparent,var(--accent)_30%,var(--accent)_70%,transparent)]",
  ),
  cursorHex: cn(
    "absolute left-1/2 top-[5px] -ml-[7px] h-4 w-[14px] bg-(--accent) [clip-path:var(--hex)] [filter:drop-shadow(0_0_6px_var(--accent))]",
    "before:absolute before:inset-x-[2.6px] before:inset-y-[3px] before:bg-white before:content-[''] before:[clip-path:var(--hex)]",
  ),
};

const NoteIcon = ({ icon }: { icon: PhoneNote["icon"] }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {icon.map((el, i) =>
      el.tag === "path" ? <path key={i} {...el.attrs} /> : <circle key={i} {...el.attrs} />,
    )}
  </svg>
);

export const PhoneStage = ({ phone }: { phone: PhoneContent }) => (
  <section id="phoneTrack" aria-label={phone.sectionLabel} className={styles.track}>
    <div className={styles.stage}>
      <canvas id="pc" role="img" aria-label={phone.canvasLabel} className={styles.canvas} />
      <div className={styles.copy}>
        <h2 className={styles.copyH}>{phone.stageHeading}</h2>
        <p className={styles.copyP}>{phone.stageBody}</p>
      </div>
      <div className={styles.glow} id="lcGlow" />
      <canvas className={styles.odo} id="lcOdo" aria-hidden="true" />
      <span className="sr-only" id="lcOdoTxt" aria-live="off" />
      <canvas id="dc" role="img" aria-label={phone.driveCanvasLabel} className={styles.canvas} />
      <div className={styles.title} id="lcTitle">
        <h2 className={styles.titleH}>{phone.lifecycleHeading}</h2>
      </div>
      <div className={bar.root} id="lcBar" aria-hidden="true">
        <div className={bar.chip}>
          <span className="lcb-tk" />
        </div>
        <div className={bar.win}>
          <div className={bar.tape}>
            <i className={bar.rail} />
            <i className={bar.rail2} />
            <i className={bar.fill} />
            <div className={bar.ticks} />
            <ol className={bar.pts}>
              {phone.barPoints.map((p) => (
                <li key={p.label} className={bar.pt} style={cssVars({ "--x": p.x })}>
                  <b className={bar.hexOuter} />
                  <span className={bar.label}>{p.label}</span>
                  <em className={bar.miles}>{p.miles}</em>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <i className={bar.cursor}>
          <i className={bar.cursorHex} />
        </i>
      </div>
      {phone.steps.map((step) => (
        <div
          key={step.id}
          className={cn(styles.step, step.side === "left" ? styles.stepLeft : styles.stepRight)}
          id={step.id}
        >
          <div className={styles.slot} />
          <h2 className={styles.stepH}>{step.title}</h2>
          <p className={styles.stepP}>{step.body}</p>
          <article className={styles.note}>
            <span className={styles.noteIcon}>
              <NoteIcon icon={step.note.icon} />
            </span>
            <div>
              <p className={styles.noteApp}>
                <span>{step.note.app}</span>
                <span className={styles.noteMiles}>{step.note.miles}</span>
              </p>
              <h3 className={styles.noteTitle}>{step.note.title}</h3>
              <p className={styles.noteBody}>{step.note.body}</p>
            </div>
          </article>
        </div>
      ))}
    </div>
  </section>
);
