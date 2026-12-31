import type { HqPerson } from "../_data/types";
/** Types shared by the React layer and the animation engine. */

export interface LifecycleStep {
  name: string;
  body: string;
}

/**
 * Text that is drawn INSIDE canvases (phone screens, the deal panel, notifications, the dealership sign, the intro headline).
 * Keys are the original TEXT_DEFAULT keys. Source of truth: data/canvasText.ts
 */
export type CanvasText = Record<string, string>;

/** Everything the engine needs from the data layer. */
export interface EngineContent {
  /** The three stages shown as cards around the infinity loop (hero). */
  steps: LifecycleStep[];
  canvasText: CanvasText;
  /** Staff shown on the PROCARMA HQ map. */
  team: HqPerson[];
}

export interface EngineOptions {
  /** The element carrying `.rl-root`; all DOM lookups happen inside it. */
  root: HTMLElement;
  content: EngineContent;
}

/** Returned (via a Promise) by startRetentionEngine. */
export interface EngineHandle {
  /** Stops every rAF loop, listener, observer and WebGL renderer the engine created. Safe to call twice. */
  destroy(): void;
}
