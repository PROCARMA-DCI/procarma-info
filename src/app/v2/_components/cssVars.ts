import type { CSSProperties } from "react";

/** Typed inline CSS custom properties, e.g. cssVars({ "--x": ".2222" }). */
export const cssVars = (vars: Record<`--${string}`, string | number>) => vars as CSSProperties;
