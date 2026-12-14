import type { BenefitsContent } from "./types";

export const benefits: BenefitsContent = {
  sectionLabel: "What Procarma includes",
  prevLabel: "Previous card",
  nextLabel: "Next card",
  cards: [
    {
      tag: "Service",
      title: "Tailored maintenance plans",
      body: "Plans shaped around each driver's mileage and habits, with every visit booked back to your service lane.",
      facts: ["Mileage-based", "Auto reminders", "Prepaid options"],
    },
    {
      tag: "Rewards",
      title: "Loyalty programs",
      body: "Points on every visit and purchase turn routine service into rewards customers come back for.",
      facts: ["Points per visit", "Tiered rewards", "Referral bonuses"],
    },
    {
      tag: "Protection",
      title: "Lifetime GPS + Recovery",
      body: "Location tracking and theft recovery for the life of the vehicle, with your dealership as the first call.",
      facts: ["Theft alerts", "Recovery support", "Trip history"],
    },
    {
      tag: "Brand",
      title: "Dealer Branded Everything",
      body: "Your name, logo and colors on the app, every notification, every reminder and every reward.",
      facts: ["Branded app", "Custom notifications", "Your colors"],
    },
    {
      tag: "Automation",
      title: "Retention on Autopilot",
      body: "Automated touchpoints run in the background from sale to trade-in, so no customer slips through.",
      facts: ["Lifecycle triggers", "Smart timing", "Zero manual work"],
    },
  ],
};
