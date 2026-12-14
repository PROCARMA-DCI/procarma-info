"use client";

import { useEffect, type RefObject } from "react";
import type { EngineContent, EngineHandle } from "../_engine/types";

/**
 * Starts the imperative canvas / Three.js engine against the page root once it is mounted.
 * The engine is code-split (dynamic import) and torn down on unmount. The `cancelled` flag makes
 * React StrictMode's mount → unmount → mount cycle safe: whatever a cancelled run started is destroyed.
 */
export function useRetentionEngine(
  rootRef: RefObject<HTMLElement | null>,
  content: EngineContent,
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;
    let handle: EngineHandle | null = null;

    (async () => {
      const mod = await import("../_engine");
      if (cancelled) return;
      const started = await mod.startRetentionEngine({ root, content });
      if (cancelled) {
        started.destroy();
        return;
      }
      handle = started;
    })();

    return () => {
      cancelled = true;
      handle?.destroy();
      handle = null;
    };
    // content is a module-level constant; the engine is started once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
