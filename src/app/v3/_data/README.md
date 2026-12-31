# Where is this text? (v3 site)

All copy lives in this folder. Components only render it. Page order, top to bottom:

| Section on the page                         | Data file       | Component                          |
| ------------------------------------------- | --------------- | ---------------------------------- |
| Nav, scroll hint, loader label, footer      | `site.ts`       | `TopNav`, `ScrollHint`, `SiteFooter` |
| Hero: "The retention loop" + 3 step cards   | `hero.ts`       | `HeroLayer`                        |
| "Retention that lives in their pocket"      | `phone.ts` (`stageHeading`) | `PhoneStage`   |
| **"Every mile after the sale"** + timeline  | `phone.ts` (`lifecycleHeading`, `steps`) | `PhoneStage` |
| Partner logos                               | `partners.ts`   | `PartnersSection`                  |
| "What Procarma includes" cards              | `benefits.ts`   | `BenefitsSection`                  |
| "Inside the dealer-branded app"             | `app.ts`        | `DealerAppSection`                 |
| Dealership kiosk / lounge                   | `lounge.ts`     | `LoungeSection`                    |
| "One Platform for Everything" dashboard     | `dashTour.ts`   | `DashTourSection`                  |
| Video                                       | `film.ts`       | `FilmSection`                      |
| PROCARMA HQ office map + staff cards       | `hq.ts` (room names and easter eggs are in `_engine/hq.ts`) | `HqSection` |
| Text drawn INSIDE canvases (phone screens, notifications, intro headline "Evolving Retention") | `canvasText.ts` | engine (`_engine/`) |

## Finding any text fast

1. Search the exact text in `src/app/v3/_data` (VS Code: Ctrl+Shift+F, with "files to include" = `src/app/v3/_data`).
2. No hit? It is baked into a canvas mock-up: search `src/app/v3/_engine`.
3. To see which component shows a data file, check `_components/NewSite.tsx`, where each section is labelled with its data file.
