"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ROOT_CLASS } from "../_engine/constants";

const IDLE_MS = 2500;

const styles = {
  // appears after 2.5 s without scrolling, bounces gently, fades the moment you scroll
  button: cn(
    "scroll-hint fixed left-1/2 bottom-[calc(22px+env(safe-area-inset-bottom,0px))] z-[14] -ml-[22px] grid size-11 cursor-pointer place-items-center rounded-full p-0",
    "border border-[color-mix(in_srgb,var(--ink)_14%,transparent)] bg-[color-mix(in_srgb,var(--panel)_62%,transparent)] text-(--ink) backdrop-blur-[12px]",
    "pointer-events-none translate-y-2.5 opacity-0",
    "[transition:opacity_.7s_ease,translate_.7s_cubic-bezier(.22,1,.36,1),border-color_.25s,box-shadow_.25s]",
    "hover:border-[color-mix(in_srgb,var(--accent)_65%,transparent)] hover:shadow-[0_8px_24px_-10px_color-mix(in_srgb,var(--accent)_70%,transparent)]",
    "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[3px] focus-visible:outline-(--accent)",
  ),
  shown: "show pointer-events-auto translate-y-0 opacity-100",
  icon: "size-[18px] fill-none stroke-current [stroke-width:1.6] [stroke-linecap:round] [stroke-linejoin:round]",
  bounce: "[animation:hint-bounce_2.2s_ease-in-out_.4s_infinite] motion-reduce:animate-none",
};

/** After 2.5 s without scrolling, a bouncing arrow suggests there's more below. */
export const ScrollHint = ({ label }: { label: string }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>(`.${ROOT_CLASS}`);
    if (!root) return;
    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const atEnd = () =>
      (window.scrollY || 0) + window.innerHeight >= document.documentElement.scrollHeight - 60;
    let idle: ReturnType<typeof setTimeout>;

    const arm = () => {
      setShow(false);
      clearTimeout(idle);
      idle = setTimeout(() => {
        if (root.classList.contains("intro") || atEnd()) arm();
        else setShow(true);
      }, IDLE_MS);
    };

    const events = ["scroll", "wheel", "touchmove", "keydown"] as const;
    events.forEach((ev) => window.addEventListener(ev, arm, { passive: true }));
    const btn = ref.current;
    const onClick = () => {
      window.scrollBy({ top: window.innerHeight * 0.9, behavior: reduced() ? "auto" : "smooth" });
      arm();
    };
    btn?.addEventListener("click", onClick);
    arm();
    return () => {
      clearTimeout(idle);
      events.forEach((ev) => window.removeEventListener(ev, arm));
      btn?.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <button
      ref={ref}
      className={cn(styles.button, show && styles.shown)}
      id="scrollHint"
      type="button"
      aria-label={label}
    >
      <svg className={cn(styles.icon, show && styles.bounce)} viewBox="0 0 20 20" aria-hidden="true">
        <path d="M5 8l5 5 5-5" />
      </svg>
    </button>
  );
};
