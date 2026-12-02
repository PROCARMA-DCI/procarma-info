import type { PhoneContent } from "./types";

export const phone: PhoneContent = {
  sectionLabel: "The dealer-branded app",
  canvasLabel: "A line drawing of a phone that draws itself in, stands up, and the view zooms into its screen.",
  driveCanvasLabel:
    "A wireframe sports coupe assembles from the edges of the frame, then the camera moves around it through three ownership milestones.",
  stageHeading: "Retention that lives in their pocket",
  stageBody: "Your dealership, in a branded app your customers open every week.",
  lifecycleHeading: "Every mile after the sale",
  barPoints: [
    { x: "0", label: "Sale", miles: "0 mi" },
    { x: ".2222", label: "Oil change", miles: "10,000 mi" },
    { x: ".5556", label: "GPS", miles: "25,000 mi" },
    { x: "1", label: "Trade-in", miles: "45,000 mi" },
  ],
  steps: [
    {
      id: "lcStep0",
      side: "left",
      title: "Oil change reminder",
      body: "Right on schedule, customers are nudged back to your service lane before the oil light ever comes on.",
      note: {
        icon: [{ tag: "path", attrs: { d: "M12 3c3.2 4.2 5.5 7.3 5.5 10a5.5 5.5 0 0 1-11 0C6.5 10.3 8.8 7.2 12 3z" } }],
        app: "Northline Service",
        miles: "10,000 mi",
        title: "Oil change due",
        body: "Your coupe is ready for its 10,000-mile service. Book in a tap.",
      },
    },
    {
      id: "lcStep1",
      side: "right",
      title: "GPS and recovery",
      body: "Location-aware alerts keep the car protected and your dealership top of mind.",
      note: {
        icon: [
          { tag: "path", attrs: { d: "M19 10c0 5.2-7 11-7 11s-7-5.8-7-11a7 7 0 0 1 14 0z" } },
          { tag: "circle", attrs: { cx: "12", cy: "10", r: "2.6" } },
        ],
        app: "Northline Protect",
        miles: "25,000 mi",
        title: "GPS check-in",
        body: "Your coupe is parked at home. Theft protection is active.",
      },
    },
    {
      id: "lcStep2",
      side: "left",
      title: "Trade-in voucher",
      body: "When they're ready for what's next, the right offer is already waiting.",
      note: {
        icon: [
          { tag: "path", attrs: { d: "M3.5 12.5V4.5h8l9 9-8 8z" } },
          { tag: "circle", attrs: { cx: "8", cy: "9", r: "1.6" } },
        ],
        app: "Northline Sales",
        miles: "45,000 mi",
        title: "Your trade-in voucher",
        body: "A $2,500 voucher toward your next vehicle is ready.",
      },
    },
  ],
};
