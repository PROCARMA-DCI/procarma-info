/**
 * The site root. It renders ONE version of the site: change `./v2/page` to `./v1/page` to switch.
 *   v2 → the retention-loop site   (src/app/v2)
 *   v1 → the previous main site    (src/app/v1)
 * Both versions stay reachable on their own at /v2 and /v1.
 */
export { default, metadata } from "./v2/page";
