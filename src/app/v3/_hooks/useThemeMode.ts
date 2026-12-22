"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ROOT_CLASS, THEME_STORAGE_KEY } from "../_engine/constants";

type Theme = "light" | "dark";

const readStored = (): Theme | null => {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
};

/**
 * Owns `data-theme` on the page root (the `.rl-root` ancestor of the attached element).
 * With no stored choice the attribute stays absent and the CSS follows prefers-color-scheme.
 * The animation engine watches the attribute, so changing it here is all that is needed.
 */
export function useThemeMode<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  // The original markup starts as dark (aria-checked="true"); corrected on mount.
  const [isDark, setIsDark] = useState(true);

  const getRoot = () => ref.current?.closest<HTMLElement>(`.${ROOT_CLASS}`) ?? null;

  useEffect(() => {
    const root = getRoot();
    if (!root) return;
    const stored = readStored();
    if (stored) root.dataset.theme = stored;

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const attr = root.dataset.theme;
      setIsDark(attr ? attr === "dark" : mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    // a second switch (the phone menu) changes the attribute too: follow it
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      mq.removeEventListener("change", sync);
      mo.disconnect();
    };
  }, []);

  const toggle = useCallback(() => {
    const root = getRoot();
    if (!root) return;
    const next: Theme = isDark ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}
    setIsDark(next === "dark");
  }, [isDark]);

  return { ref, isDark, toggle };
}
