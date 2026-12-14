import type { HeroContent } from "./types";

export const hero: HeroContent = {
  heading: "The retention loop",
  subheading: "Three stages, one continuous customer relationship.",
  canvasLabel:
    "An isometric line-art infinity loop. A small line-art sports coupe drives around it, stopping at three checkpoint beacons that each mark a stage of the customer lifecycle.",
  stepsLabel: "Customer lifecycle stages",
  steps: [
    {
      name: "Customer profiling and sale",
      body: "The relationship starts at the deal. AI builds a profile from the rate, term, vehicle and protection products chosen, so every touch after is personal from day one.",
    },
    {
      name: "Post-sale engagement",
      body: "Between purchases, your dealership stays present: service and oil changes, points and rewards, and GPS protection keep the customer connected to your store.",
    },
    {
      name: "Customer for life",
      body: "When it’s time for the next vehicle, the customer is already yours. Equity and trade-in timing bring them back, and the loop begins again.",
    },
  ],
};
