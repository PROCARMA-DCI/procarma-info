/**
 * The site root. It renders ONE version of the site: change `./v2/page` to `./v1/page` or `./v3/page` to switch.
 *   v3 → the updated retention-loop site (src/app/v3)
 *   v2 → the retention-loop site   (src/app/v2)
 *   v1 → the previous main site    (src/app/v1)
 * All versions stay reachable on their own at /v3, /v2 and /v1.
 */
export { default } from "./v3/page";
