import type { SiteContent } from "./types";

export const site: SiteContent = {
  brandLabel: "Procarma home",
  navAriaLabel: "Main",
  themeLabel: "Appearance",
  nav: [
    { key: "overview", href: "#overview", label: "Overview" },
    { key: "app", href: "#app", label: "Dealer app" },
    { key: "lifecycle", href: "#lifecycle", label: "Lifecycle" },
    { key: "features", href: "#features", label: "Features" },
  ],
  demoCta: { label: "Schedule demo", href: "#demo" },
  scrollHintLabel: "Scroll down",
  introAriaLabel: "Intro headline",
  footer: {
    ariaLabel: "Site footer",
    navAriaLabel: "Footer",
    pitch: "Retention that runs from sale to trade-in.",
    demoLabel: "Schedule demo",
    watchLabel: "Watch the overview",
    watchHref: "#video",
    watchNavKey: "video",
    about: "Dealer-branded apps, kiosks and dashboards that keep customers coming back.",
    columns: [
      {
        title: "Platform",
        links: [
          { label: "Overview", href: "#overview", navKey: "overview" },
          { label: "Dealer app", href: "#app", navKey: "app" },
          { label: "Lifecycle", href: "#lifecycle", navKey: "lifecycle" },
          { label: "Partners", href: "#partners", navKey: "partners" },
        ],
      },
      {
        title: "Product",
        links: [
          { label: "Features", href: "#features", navKey: "features" },
          { label: "Inside the app", href: "#inside", navKey: "inside" },
          { label: "Kiosk", href: "#kiosk", navKey: "kiosk" },
          { label: "Dashboard", href: "#dashboard", navKey: "dashboard" },
        ],
      },
      {
        title: "Get started",
        links: [
          { label: "Schedule demo", href: "#demo", opensDemo: true },
          { label: "Overview video", href: "#video", navKey: "video" },
        ],
      },
    ],
    copyright: "© 2026 Procarma",
    credits: [
      { label: "Made with ISO-GLOW", href: "https://iso-glow.vercel.app" },
      { label: "Car model by JUST GAME", href: "https://sketchfab.com/JUSTGAME" },
      { label: "CC BY 4.0, restyled", href: "https://creativecommons.org/licenses/by/4.0/" },
    ],
    backToTop: { label: "Back to top", href: "#overview", navKey: "overview" },
  },
};
