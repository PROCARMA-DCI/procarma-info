"use client";

import { useEffect, type RefObject } from "react";

/**
 * Adds `className` to the element while it is in view and removes it once it leaves BELOW the viewport,
 * so the entrance animation replays every time the section is scrolled into view again.
 * The class is toggled directly on the DOM node (the element's React className is static).
 */
export function useRevealOnView(
  ref: RefObject<HTMLElement | null>,
  { threshold = 0.28, className = "in" }: { threshold?: number; className?: string } = {},
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.classList.add(className);
        else if (e.boundingClientRect.top > 0) el.classList.remove(className);
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold, className]);
}
