import { cn } from "@/lib/utils";
import type { PartnersContent } from "../_data/types";

const styles = {
  section: "relative bg-(--bg) py-[clamp(48px,9vh,96px)] pointer-events-auto",
  band: "flex h-[clamp(112px,14vh,148px)] items-stretch border-y border-(--hair) max-[640px]:h-auto max-[640px]:flex-col",
  label: cn(
    "flex w-[clamp(190px,18vw,280px)] flex-none items-center border-r border-(--hair) px-[clamp(20px,2.2vw,32px)]",
    "max-[640px]:w-auto max-[640px]:border-r-0 max-[640px]:border-b max-[640px]:px-5 max-[640px]:py-[18px]",
  ),
  heading: "m-0 text-[clamp(26px,2.4vw,38px)] leading-[1.05] font-light tracking-[-.01em] font-[family-name:var(--font-head)] text-(--ink)",
  // logos drift left to right behind soft edge fades; hovering the strip pauses it
  marquee: cn(
    "pt-marquee group/mq flex min-w-0 flex-1 items-center overflow-hidden max-[640px]:h-[100px]",
    "[mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]",
  ),
  track: "pt-track flex w-max [animation:ptScroll_52s_linear_infinite] group-hover/mq:[animation-play-state:paused] motion-reduce:animate-none",
  set: "pt-set flex items-center gap-[clamp(48px,5vw,88px)] pr-[clamp(48px,5vw,88px)]",
  // light theme: the logos' greys are remapped onto slate (SVG filter); dark theme shows them as-is, slightly dimmed
  logo: cn(
    "block flex-none opacity-90 [filter:url(#ptSlate)] transition-opacity duration-[250ms] hover:opacity-100",
    "[[data-theme=dark]_&]:opacity-80 [[data-theme=dark]_&]:[filter:none]",
    "[@media(prefers-color-scheme:dark)]:[.rl-root:not([data-theme=light])_&]:opacity-80",
    "[@media(prefers-color-scheme:dark)]:[.rl-root:not([data-theme=light])_&]:[filter:none]",
  ),
};

const PartnerSet = ({ content, hidden }: { content: PartnersContent; hidden?: boolean }) => (
  <div className={styles.set} aria-hidden={hidden ? "true" : undefined}>
    {content.partners.map((p) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={p.file}
        src={p.file}
        alt={hidden ? "" : p.name}
        width={p.width}
        height={p.height}
        decoding="async"
        className={styles.logo}
      />
    ))}
  </div>
);

export const PartnersSection = ({ partners }: { partners: PartnersContent }) => (
  <section id="partners" className={styles.section} aria-label={partners.sectionLabel}>
    <div className={styles.band}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="ptSlate" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="-.46 0 0 0 .66  -.45 0 0 0 .70  -.43 0 0 0 .73  0 0 0 1 0"
          />
        </filter>
      </svg>
      <div className={styles.label}>
        <h2 className={styles.heading}>{partners.heading}</h2>
      </div>
      <div className={styles.marquee}>
        <div className={styles.track} id="ptTrack">
          <PartnerSet content={partners} />
          {/* a second copy of the logos makes the drift seamless */}
          <PartnerSet content={partners} hidden />
        </div>
      </div>
    </div>
  </section>
);
