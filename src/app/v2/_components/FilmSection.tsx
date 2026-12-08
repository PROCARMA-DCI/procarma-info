"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { FilmContent } from "../_data/types";
import { useRevealOnView } from "../_hooks/useRevealOnView";

const styles = {
  // the overview video rises into a blue spotlight inside a glass frame whose edges catch the light (`.in` is set by useRevealOnView)
  section: "group/film relative grid min-h-screen place-items-center overflow-hidden bg-(--bg) py-[clamp(80px,12vh,140px)] pointer-events-auto",
  stage: "relative grid w-full place-items-center",
  spot: cn(
    "absolute left-1/2 top-[calc(-1*clamp(80px,12vh,140px))] h-[calc(100%+clamp(80px,12vh,140px))] w-[min(1500px,150vw)] -translate-x-1/2 pointer-events-none blur-[6px]",
    "[background-image:conic-gradient(from_180deg_at_50%_0%,transparent_154deg,color-mix(in_srgb,var(--accent)_calc(10%_+_10%_*_var(--is-dark)),transparent)_167deg,color-mix(in_srgb,var(--accent)_calc(16%_+_14%_*_var(--is-dark)),transparent)_180deg,color-mix(in_srgb,var(--accent)_calc(10%_+_10%_*_var(--is-dark)),transparent)_193deg,transparent_206deg),radial-gradient(ellipse_30%_22%_at_50%_0%,color-mix(in_srgb,var(--accent)_calc(14%_+_10%_*_var(--is-dark)),transparent),transparent)]",
    "[mask-image:linear-gradient(#000_0%,#000_55%,transparent_92%)]",
    "opacity-0 [transition:opacity_1.4s_ease_.35s] group-[.in]/film:opacity-100 motion-reduce:opacity-100 motion-reduce:transition-none",
  ),
  rig: cn(
    "relative w-[min(980px,86vw,calc((100vh_-_260px)_*_16_/_9))] opacity-0 [transform:translateY(46vh)_scale(.94)]",
    "[transition:transform_1.5s_cubic-bezier(.16,1.18,.3,1),opacity_.7s_ease]",
    "group-[.in]/film:opacity-100 group-[.in]/film:[transform:none]",
    "motion-reduce:opacity-100 motion-reduce:[transform:none] motion-reduce:transition-none",
  ),
  glass: cn(
    "relative rounded-[clamp(18px,1.8vw,24px)] p-[clamp(10px,1.2vw,16px)] backdrop-blur-[14px] backdrop-saturate-[1.2]",
    "[background-image:linear-gradient(160deg,color-mix(in_srgb,var(--ink)_7%,transparent),color-mix(in_srgb,var(--ink)_2%,transparent)_45%,color-mix(in_srgb,var(--accent)_6%,transparent))]",
    "shadow-[inset_0_1px_0_color-mix(in_srgb,#fff_calc(10%_+_12%_*_var(--is-dark)),transparent),0_0_0_1px_color-mix(in_srgb,var(--ink)_12%,transparent),0_40px_120px_-40px_color-mix(in_srgb,var(--accent)_calc(18%_+_22%_*_var(--is-dark)),transparent),0_30px_80px_-50px_rgba(0,20,30,.5)]",
    // the light the spotlight lays along the top edge, and its bounce down the sides
    "after:content-[''] after:absolute after:inset-0 after:rounded-[inherit] after:p-[1.5px] after:pointer-events-none after:opacity-0",
    "after:[transition:opacity_1.2s_ease_1s] group-[.in]/film:after:opacity-100 motion-reduce:after:opacity-100 motion-reduce:after:transition-none",
    "after:[background-image:linear-gradient(180deg,color-mix(in_srgb,var(--accent)_85%,#fff)_0%,color-mix(in_srgb,var(--accent)_40%,transparent)_22%,transparent_55%,color-mix(in_srgb,var(--accent)_25%,transparent)_100%)]",
    "after:[-webkit-mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] after:[-webkit-mask-composite:xor] after:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
    // a glint that travels round the frame
    "before:content-[''] before:absolute before:inset-0 before:rounded-[inherit] before:p-0.5 before:pointer-events-none before:opacity-0",
    "before:[transition:opacity_1s_ease_1.3s] group-[.in]/film:before:opacity-100 motion-reduce:before:opacity-100 motion-reduce:before:transition-none",
    "before:[background-image:conic-gradient(from_var(--fm-a),transparent_0_74%,color-mix(in_srgb,var(--accent)_70%,transparent)_84%,#fff_88%,color-mix(in_srgb,var(--accent)_70%,transparent)_92%,transparent_100%)]",
    "before:[filter:drop-shadow(0_0_6px_var(--accent))] before:[animation:fmGlint_7s_linear_infinite] motion-reduce:before:animate-none",
    "before:[-webkit-mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] before:[-webkit-mask-composite:xor] before:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
  ),
  player: cn(
    "fm-player relative aspect-video overflow-hidden rounded-[clamp(10px,1vw,14px)] bg-[#04161c]",
    "shadow-[0_0_0_1px_color-mix(in_srgb,#fff_8%,transparent),0_0_40px_-10px_color-mix(in_srgb,var(--accent)_35%,transparent)]",
    "[&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:size-full [&_iframe]:border-0 [&_video]:absolute [&_video]:inset-0 [&_video]:size-full",
  ),
  poster:
    "fm-poster group/poster absolute inset-0 grid place-items-center text-[#e8f6fb] no-underline [background-image:radial-gradient(ellipse_70%_60%_at_50%_38%,#0d3b4b_0%,#062530_45%,#031319_100%)]",
  grid: "absolute inset-0 opacity-70 [background-image:radial-gradient(circle,rgba(0,184,255,.22)_1px,transparent_1.4px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_45%,#000,transparent)]",
  play: cn(
    "relative grid aspect-square w-[clamp(64px,7vw,96px)] place-items-center rounded-full border border-[color-mix(in_srgb,var(--accent)_70%,transparent)]",
    "bg-[color-mix(in_srgb,var(--accent)_22%,rgba(255,255,255,.06))]",
    "shadow-[0_0_0_10px_color-mix(in_srgb,var(--accent)_8%,transparent),0_0_50px_color-mix(in_srgb,var(--accent)_45%,transparent)]",
    "[transition:transform_.35s_cubic-bezier(.3,1.4,.5,1),background_.3s]",
    "group-hover/poster:[transform:scale(1.08)] group-hover/poster:bg-[color-mix(in_srgb,var(--accent)_40%,rgba(255,255,255,.06))]",
  ),
  playIcon: "ml-[6%] h-[38%] w-[38%] fill-white",
  title: "absolute left-[clamp(18px,2.4vw,34px)] bottom-[clamp(16px,2.2vw,30px)] grid gap-1 text-left",
  titleMain: "text-[clamp(15px,1.4vw,20px)] leading-[1.2] font-medium font-[family-name:var(--font-head)]",
  titleSub: "text-[13px] leading-[1.3] font-normal not-italic font-[family-name:var(--font-body)] text-[#8fc9dd]",
  floor:
    "absolute inset-x-[8%] -bottom-[70px] h-[90px] rounded-[50%] pointer-events-none blur-[10px] [background-image:radial-gradient(ellipse_at_50%_30%,color-mix(in_srgb,var(--accent)_calc(16%_+_14%_*_var(--is-dark)),transparent),transparent_70%)]",
};

const IFRAME_ALLOW = "autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share";

const embedSrc = (film: FilmContent): string | null => {
  if (film.provider === "vimeo" && film.id)
    return `https://player.vimeo.com/video/${film.id}?autoplay=1&autopause=0&app_id=58479`;
  if (film.provider === "youtube" && film.id)
    return `https://www.youtube-nocookie.com/embed/${film.id}?autoplay=1&rel=0`;
  if (film.provider === "file" && film.url) return film.url;
  return null;
};

const Player = ({ film, src }: { film: FilmContent; src: string }) =>
  film.provider === "file" ? (
    <video src={src} title={film.title} controls autoPlay playsInline />
  ) : (
    <iframe
      src={src}
      title={film.title}
      allow={IFRAME_ALLOW}
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );

export const FilmSection = ({ film }: { film: FilmContent }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(false);
  useRevealOnView(sectionRef, { threshold: 0.28 });
  const src = embedSrc(film);

  return (
    <section ref={sectionRef} id="film" className={styles.section} aria-label={film.sectionLabel}>
      <div className={styles.stage}>
        <div className={styles.spot} aria-hidden="true" />
        <div className={styles.rig}>
          <div className={styles.glass}>
            <div className={styles.player} id="fmPlayer">
              {playing && src ? (
                <Player film={film} src={src} />
              ) : (
                <a
                  className={styles.poster}
                  id="fmPoster"
                  href={film.externalUrl}
                  target="_blank"
                  rel="noopener"
                  aria-label={film.posterAriaLabel}
                  onClick={(e) => {
                    // let modified / middle clicks open the external page normally
                    if (!src || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    setPlaying(true);
                  }}
                >
                  <span className={styles.grid} aria-hidden="true" />
                  <span className={styles.play} aria-hidden="true">
                    <svg className={styles.playIcon} viewBox="0 0 24 24">
                      <path d="M8.5 6.2v11.6L18 12z" />
                    </svg>
                  </span>
                  <span className={styles.title}>
                    <b className={styles.titleMain}>{film.title}</b>
                    <em className={styles.titleSub}>{film.subtitle}</em>
                  </span>
                </a>
              )}
            </div>
          </div>
          <div className={styles.floor} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};
