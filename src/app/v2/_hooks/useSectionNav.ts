"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import { DRIVE_START, ROOT_CLASS } from "../_engine/constants";

/**
 * Top navigation behaviour: smooth jumps to each part of the page, the current section marked with
 * aria-current on every `.nav-links a[data-nav]` (bar and mobile drawer), and the mobile menu state.
 * Clicks on any `[data-nav]` link inside the page root (nav, footer) are handled here.
 */
export function useSectionNav(navRef: RefObject<HTMLElement | null>) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const root = navRef.current?.closest<HTMLElement>(`.${ROOT_CLASS}`);
    if (!root) return;

    const el = (id: string) => root.querySelector<HTMLElement>(`#${id}`);
    const top = (id: string) => el(id)?.offsetTop ?? 0;
    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const H = () => window.innerHeight;

    const spots: Record<string, () => number> = {
      overview: () => 0,
      app: () => top("after") + 1, // "Everything they need, in one app"
      lifecycle: () => top("phoneTrack") + H() * DRIVE_START + 2, // first lifecycle chapter
      features: () => top("benefits") + 1,
      inside: () => top("after") + 1, // the app section
      dashboard: () => top("dashTour") + 2, // the dashboard sequence, at its headline
      partners: () => top("partners") - H() * 0.12,
      kiosk: () => top("lounge"),
      video: () => top("film"),
    };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-nav]");
      if (!a || !root.contains(a) || root.classList.contains("intro")) return;
      const f = spots[a.dataset.nav ?? ""];
      if (f) {
        e.preventDefault();
        window.scrollTo({ top: Math.max(0, f()), behavior: reduced() ? "auto" : "smooth" });
        setOpen(false);
      }
    };

    const mark = () => {
      const y = window.scrollY || 0;
      const at = (id: string) => top(id) - H() * 0.4;
      const cur =
        y < H() * 0.5
          ? "overview"
          : y < at("benefits")
            ? "lifecycle"
            : y < at("after")
              ? "features"
              : y < at("lounge")
                ? "app"
                : "";
      root
        .querySelectorAll<HTMLElement>(".nav-links a")
        .forEach((a) => a.setAttribute("aria-current", String(a.dataset.nav === cur)));
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    root.addEventListener("click", onClick);
    window.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("resize", mark);
    document.addEventListener("keydown", onKey);
    mark();
    return () => {
      root.removeEventListener("click", onClick);
      window.removeEventListener("scroll", mark);
      window.removeEventListener("resize", mark);
      document.removeEventListener("keydown", onKey);
    };
  }, [navRef]);

  const toggle = useCallback(() => setOpen((v) => !v), []);
  return { open, toggle };
}
