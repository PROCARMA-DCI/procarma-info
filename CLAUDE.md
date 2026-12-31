# CLAUDE.md — procarma.info (v2)

Marketing site for PROCARMA (dealer-branded app / customer-retention platform). Next.js App Router, React 19,
TypeScript (strict), Tailwind CSS v4, shadcn/ui. Deployed with PM2 on port 4001 (`ecosystem.config.js`) via GitHub Actions.

## Commands

```bash
npm run dev      # next dev --turbopack
npm run build    # next build (type-checks; must pass before pushing)
npm run start    # next start -p 4001
npm run lint
```

Installing packages: `npm install <pkg> --legacy-peer-deps` (`react-loader-spinner` declares a React ≤18 peer; the project is on React 19).

## Site versions (v1 / v2 / v3) — read this first

`src/app/page.tsx` is the site root and renders ONE version: `export { default } from "./v2/page";`.
Change `./v2/page` to `./v1/page` to switch what `/` serves. Both stay reachable on their own at `/v1` and `/v2`.

- `src/app/v3/` — the updated retention-loop site (design file "PROCARMA.INFO.123026.html"). Same layout and conventions as v2 (a copy of it, then updated); assets in `public/v3/`. Extras: `_styles/mobile.css` (phone layout, scoped under `.rl-root`; state classes `mhero`, `dt-playing`, `flowview` live on the root element, not `body`), `_hooks/useMobileLayout.ts` (phone helpers: flow view, app/kiosk dashes, product-card centring, draggable partners), `MV` phone-framing constants in `_engine/constants.ts`, "Schedule demo" opens the booking page in a pop-up window (`BookingDialog`), PROCARMA HQ office map after the video (`HqSection`, `_engine/hq.ts`, `_styles/hq.css`, staff in `_data/hq.ts`). Everything for v3 goes here.
- `src/app/v2/` — the previous retention-loop site (formerly `/new`): `page.tsx`, `_components/`, `_data/` (all copy), `_engine/` (canvas/Three.js animation,
  `// @ts-nocheck`), `_hooks/`, `_styles/`, `_fonts.ts`. Static assets live in `public/v2/`. Everything for v2 goes here.
- `src/app/v1/` — the previous main site: `page.tsx`, `_page_component/home/` (sections), `_components/` (header, form, carousel, typography, Animation, loader,
  backtoTop, motionAnimation …), `_hooks/`, `_utils/`. Everything that only v1 uses goes here. (The "Home page flow" below describes v1.)
- Shared by both: `src/components/Layout`, `src/components/ui` (shadcn), `src/common/BookingModal.tsx`, `src/lib/utils.ts`, `src/utils/types.ts`, root `layout.tsx`, `globals.css`.
- Import across the alias (`@/app/v1/_components/…`); inside one version use relative paths.

## Layout of the repo (pre-split; v1 paths below now live under `src/app/v1/`)

```
src/
  app/
    layout.tsx                 root layout: Poppins + local "indivisible" font, ThemeProvider (forced light), Toaster, GA scripts
    globals.css                Tailwind v4 (@config ../../tailwind.config.js), shadcn tokens, small custom utilities
    page.tsx                   HOME page (client component) — see "Home page flow"
    privacy/page.tsx           static legal page
    procarma-faq/              static FAQ HTML (not a React page)
    retention-loop/page.tsx    NEW scroll-story page (converted from new.html) — see "retention-loop page"
    api/send-email/route.ts    POST contact form → nodemailer (SendGrid SMTP, env vars in .env)
    _page_component/<page>/    components used by exactly one page (underscore = private folder, not routable)
  components/                  shared components, one folder per component (index.tsx) or a named file
    ui/                        shadcn/ui primitives (new-york style) — add via the shadcn CLI, don't hand-edit much
    Layout/index.tsx           <Layout> (page shell) and <Wrapper> (max-w-[1900px] + responsive horizontal padding)
    typography/Typography.tsx  <Heading>, <Paragraph>, <Title> — the site's text styles
    motionAnimation/FadeIn.tsx framer-motion whileInView fade (from "left" | "right")
    Animation/lottie-web.tsx   <LottieWeb src="/json/x.json" /> — loads Lottie JSON from /public/json
    header, backtoTop, carousel, form, loader, toggleTheme, scrollBottomIndicator
  common/BookingModal.tsx      "Schedule Demo" dialog (Outlook Bookings iframe) used by header + sections
  customHooks/                 hooks, default-exported, named useXxx (useGetWindow, useScrollToHash, useDebounce)
  lib/utils.ts                 cn() = twMerge(clsx())
  utils/types.ts               shared types (ChildrenType, ClassNameType)
public/                        json/ (Lottie), video/ (webm), images/, partners/, carousel/, frames/, retention-loop/ (new page assets)
```

Path alias: `@/*` → `src/*`. Always import via the alias, never `../../`, except for siblings inside one `_page_component/<page>` folder.

## Home page flow (`src/app/page.tsx`)

1. `"use client"` page. `loading` state starts `true` and flips `false` after 3 s; `<SpinnerCenterScreen loading />` covers the page meanwhile.
2. `<ScrollWrapper loading>` (`_page_component/home/ScrollWrapper.tsx`) observes the section ids
   (`first-screen`, `training-ecosystem`, `lifecycle-management`, `customer-engagement`, `one-platform`, `carousel-section`, `evolve-retention`)
   and shows a Lottie mouse "scroll" indicator after 5 s of inactivity on a section.
3. Order of sections (each wrapped in `<Wrapper>` + `<section id="…" className="scroll-snap-section …">`):
   `Header` → `FeatureShowcase` → `CustomerRetained` (first screen) → `TrainingEcosystem` → `Partnered` (marquee) →
   `LifeCycleManagement` (desktop only) → `ScrollVideos` (desktop, 400vh sticky scroll-driven webm) / `CustomerEngagement` (mobile) →
   `OnePlatform` → `Carousel` (stacked Vimeo carousel + `BookingModal`) → `EvolveRetention` (contact form footer) → copyright.
4. Everything below the first screen only mounts once `!loading`.
5. `BackToTop`, `useScrollToHash(-80)` (deep links like `/#contact-form`) are mounted at the page level.

## Conventions (how code is written here)

**Files & naming**
- Section components live in `_page_component/<page>/` and are PascalCase files; most use a named export
  (`export const TrainingEcosystem`), some `export default`. Shared components: folder + `index.tsx`, or a named file.
- Hooks live in `customHooks/`, `useXxx.tsx`, default export.
- Static assets are referenced by absolute public path (`/images/...`, `/json/...`, `/partners/...`).

**Components**
- `"use client"` as the first line whenever a file uses hooks, framer-motion, browser APIs, or embla. Pure presentational sections may omit it.
- Props: inline-typed object (`{ children, className }: { children: React.ReactNode; className?: ClassNameType }`) or a small `interface Props`.
  `ClassNameType` / `ChildrenType` come from `@/utils/types`. `any` is allowed (eslint rule is off) but prefer real types in new code.
- Merge classes with `cn()` from `@/lib/utils`; accept an optional `className` on layout components.
- Page copy is defined as a plain array/object **inside or next to the component** (`const contents = [...]`, `carouselSlides`, `features`)
  and `.map()`-ed. Export the array when another component needs it (e.g. `customerEngagementContents`).
- Animation: `framer-motion` (`whileInView`, `viewport={{ once: true }}`, `transition={{ duration: 0.6 }}`) or `<FadeIn from="left|right">`;
  Lottie via `<LottieWeb>`; carousels via shadcn `Carousel` + `embla-carousel-autoplay`; marquees via `react-fast-marquee`.
- Images via `next/image` with explicit `width`/`height` (often 1000/2000) and Tailwind sizing classes.

**Styling**
- Tailwind utility classes inline; no CSS modules. Breakpoint `lg:` (1024px) is the desktop/mobile switch — pairs like `hidden lg:block` / `lg:hidden`
  render separate desktop and mobile layouts. Extra screens in `tailwind.config.js`: `xxs 400`, `xs 480`, `md 800`, `xlg 1152`, `3xl 1900`.
- Palette: background `#f5f5f5`, text `text-[#012733] lg:text-[#294559]`, muted `lg:text-[#607A94]`, brand blue `primary` (`#0097cc`-ish / oklch in globals.css).
- Theme is forced light (`ThemeProvider forcedTheme="light"`). Don't add `dark:` styles to the main site.
- Section vertical rhythm: `lg:gap-y-16 gap-y-12`; headings use `<Title>` in UPPERCASE.

**TypeScript / lint**
- `strict: true`. ESLint (`next/core-web-vitals` + `next/typescript`) with `no-explicit-any`, `no-unused-vars`, `no-console` turned **off**.
- `npm run build` runs the type-check — keep it green.

**Git**
- Branch `v2` is the working branch; `main` is the PR base. Commit messages are short imperative lowercase (`ci: restore`).

## retention-loop page (converted from `new.html`)

Route: `src/app/retention-loop/page.tsx` (server component: metadata + renders the client root).
Components, data and the animation engine: `src/app/_page_component/retention-loop/`.

```
_page_component/retention-loop/
  RetentionLoop.tsx      "use client" root: <div className="rl-root">, composes every section, starts the engine
  components/            ONE React component per section/area (TopNav, ThemeToggle, ScrollHint, IntroLoader, HeroLayer,
                         PhoneStage, PartnersSection, BenefitsSection, DealerAppSection, LoungeSection, DashTourSection,
                         FilmSection, SiteFooter) + small shared pieces (FeatureCard, PixelArrow …)
  data/                  ALL copy and configuration (nav, steps, cards, partners, film source, footer, canvas text). Edit text here, not in JSX.
  engine/                imperative canvas / Three.js animation code ported from the original <script> blocks; no React inside
  hooks/                 useRetentionEngine (mount/cleanup), useThemeMode, useSectionNav, useRevealOnView
  styles/                CSS split per section (index.css imports them in cascade order), every selector scoped under `.rl-root`
public/retention-loop/   fonts/, partners/, promos/, car/ (mesh.bin + meta.json), logo-light.svg, logo-dark.svg
```

**Engine map** (`engine/`). `index.ts` → `startRetentionEngine({ root, content })` (async: fetches the car mesh/meta, dynamic-imports the modules,
returns `{ destroy }`). The original single global scope is split by feature into `setupX(ctx)` files that run in the ORIGINAL order:
`core` (renderer, camera, materials, theme colours) → `text` (canvas copy from `data/canvasText.ts`) → `loopScene` (infinity band, beacons, car, dealership/service
scenes) → `hero` (step cards, overlay, streaks, brand) → `phone` (phone fly-through + typed copy) → `lifecycle` (drive scene + odometer/timeline) →
`runtime` (theme re-read, resize, clock) → `intro` (loader) → `benefits` → `dealerApp` (app screens) → `frame` (the single rAF loop).
Names one file needs from another are published on `ctx` (stable ones are destructured at the top of the consumer, mutable/late ones are `ctx.name`).
Self-contained scenes are `initX(root) => cleanup`: `dashTour`, `footerLoop`, `ride` (scroll glide hero→lifecycle), `lounge`.
`ctx.listen / raf / timeout / interval / track` are the ONLY way to add listeners, loops, timers and observers — they are what `destroy()` undoes.

**Changing content:** edit `data/*.ts` (nav, hero steps, phone/lifecycle copy, benefits, app + kiosk cards, partners, film, footer, `canvasText` for text drawn inside canvases).
Video: `data/film.ts` (`provider: "vimeo" | "youtube" | "file"` + `id`/`url`). Text baked into the canvas UI mock-ups (phone/app/dashboard screens) lives in the engine files.

Rules for this page:
- Content is data-driven: change copy in `data/*.ts`; components only render it. The film section takes its source (`provider`, `id`/`url`) from `data/film.ts`.
- The page's CSS is plain CSS (not Tailwind) because the animation engine addresses DOM by id/class; everything is scoped under `.rl-root`
  so it cannot leak into the rest of the site. Use `overflow-x: clip` (never `hidden`) on `.rl-root` — `hidden` would break the sticky pinned stages.
- Engine modules attach to DOM by the original ids/classes (`#gl`, `#phoneTrack`, `.bn-card`, …). Don't rename them in JSX without updating the engine.
  Containers the engine fills (`#steps`, `#labels`, `#intro-svg`, `#navDrop`, …) must be rendered empty and never re-rendered by React.
- Engine files are verbatim ports of the animation code and are marked `// @ts-nocheck` (ESLint override for `engine/**` in `eslint.config.mjs`); React components, hooks and data are fully typed.
- `.rl-root` sets `margin: -1rem 0 0` in `styles/base.css` to cancel the site `<Layout>`'s `mt-4`. It must live in the scoped CSS: unlayered CSS beats Tailwind's layered utilities, so a `-mt-4` class would be ignored.
- React keeps DOM nodes across StrictMode re-mounts, so `destroy()` restores what the engine changed inside React-owned markup (filled containers, the rotated benefits `<li>`s, typed headline text). Add new engine-owned DOM to `FILLED`/`snapshotDom` in `engine/index.ts`.
- Verify visually against `new.html`: load both with `prefers-reduced-motion: reduce` at 1440×900 and compare screenshots at the same scroll offsets (section tops must match exactly).
- Everything the engine starts (rAF loops, listeners, observers, WebGL renderers) must be torn down in the cleanup returned by `startRetentionEngine`.
- Dev-only authoring tools from the original file (layout/text editor, control bar, `localStorage` layout) are intentionally NOT ported.
