import type { DashTourContent } from "./types";

export const dashTour: DashTourContent = {
  sectionLabel: "One platform for everything: the Retention Map and the dealer dashboard on a desktop monitor",
  heading: "One Platform for Everything",
  description:
    "A desktop monitor draws itself in line art on a desk line. The Retention Map builds on its screen one panel at a time and the screen pulses blue; the view zooms into the map of customer accounts around Mobile, Alabama, the AI Beth assistant listing contracts expiring in the next six months, and the account summary of 1,064 accounts. The screen then swipes to the dealer dashboard, which builds card by card, and the view visits Total Contracts Sold, the contract distribution timeline, service charts and reserves.",
  /** Phone captions: one per stop of the tour, in order (the engine's STOPS in dashTour.ts). */
  stops: [
    { title: "Retention Map", body: "Every customer account, plotted live across your market." },
    { title: "Your market, mapped", body: "See where owners cluster and who to reach next." },
    { title: "AI retention assistant", body: "Ask about expiring contracts, reserves or upsell opportunities." },
    { title: "Total accounts", body: "Contracts, services used and guest sign-ups at a glance." },
    { title: "Dealer dashboard", body: "Policies, features and contracts on one screen." },
    { title: "Contracts sold", body: "Every product sold, broken out by type." },
    { title: "Contract distribution", body: "Contracts by type, month by month." },
    { title: "Service redemption", body: "What has been redeemed and what is still pending." },
    { title: "Reserves + claims", body: "The total reserve and how it breaks down." },
    { title: "One platform for everything", body: "The Retention Map and the dealer dashboard, working together." },
  ],
};
