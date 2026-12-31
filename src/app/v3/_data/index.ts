import type { EngineContent } from "../_engine/types";
import { app } from "./app";
import { benefits } from "./benefits";
import { canvasText } from "./canvasText";
import { dashTour } from "./dashTour";
import { film } from "./film";
import { hero } from "./hero";
import { hq } from "./hq";
import { lounge } from "./lounge";
import { partners } from "./partners";
import { phone } from "./phone";
import { site } from "./site";
import type { RetentionLoopContent } from "./types";

export const retentionLoopContent: RetentionLoopContent = {
  site,
  hero,
  canvasText,
  phone,
  partners,
  benefits,
  app,
  lounge,
  dashTour,
  film,
  hq,
};

/** The slice of content the animation engine needs. */
export const engineContent: EngineContent = {
  steps: hero.steps,
  canvasText,
  team: hq.team,
};
