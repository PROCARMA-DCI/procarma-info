/**
 * Values shared between the animation engine and the React layer (nav, scroll hint, hooks).
 * Keep these in one place so the nav's scroll targets always match the pinned scenes.
 */

/** Phone fly-through occupies the first PHONE_END viewport-heights of #phoneTrack; the lifecycle drive scene starts at DRIVE_START. */
export const PHONE_END = 3.4;
export const DRIVE_START = 3.45;

/** localStorage key for the visitor's explicit light/dark choice. */
export const THEME_STORAGE_KEY = "new-site-theme";

/**
 * Root-element contract (the element carrying `.rl-root`):
 *  - `data-theme="light" | "dark"` is owned by React (useThemeMode). Absent → follow prefers-color-scheme.
 *    The engine watches this attribute (MutationObserver) and re-reads the CSS custom properties.
 *  - `.intro`   is on the root while the intro loader runs; the engine removes it at hand-off.
 *  - `.at-foot` is toggled by the engine while the footer is on screen.
 *  - `document.body` gets `.rl-lock` (overflow:hidden) only while the intro runs.
 */
export const ROOT_CLASS = "rl-root";
export const BODY_LOCK_CLASS = "overflow-hidden";

/** Public URLs of the binary assets extracted from the original single-file HTML. */
export const ASSETS = {
  carMesh: "/v2/car/mesh.bin",
  carMeta: "/v2/car/meta.json",
  promos: [
    "/v2/promos/promo-1.jpg",
    "/v2/promos/promo-2.jpg",
    "/v2/promos/promo-3.jpg",
  ],
} as const;
