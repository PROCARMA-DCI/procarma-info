"use client";

import { cn } from "@/lib/utils";
import { useRef } from "react";
import { retentionLoopContent as content, engineContent } from "../_data";
import { barlow, lexend, nunitoSans } from "../_fonts";
import { useMobileLayout } from "../_hooks/useMobileLayout";
import { useRetentionEngine } from "../_hooks/useRetentionEngine";
import "../_styles/theme.css";
import "../_styles/mobile.css";
import "../_styles/hq.css";
import { BenefitsSection } from "./BenefitsSection";
import { DashTourSection } from "./DashTourSection";
import { DealerAppSection } from "./DealerAppSection";
import { FilmSection } from "./FilmSection";
import { HeroLayer } from "./HeroLayer";
import { HqSection } from "./HqSection";
import { IntroLoader } from "./IntroLoader";
import { LoungeSection } from "./LoungeSection";
import { PartnersSection } from "./PartnersSection";
import { PhoneStage } from "./PhoneStage";
import { ScrollHint } from "./ScrollHint";
import { SiteFooter } from "./SiteFooter";
import { TopNav } from "./TopNav";

const styles = {
  // `rl-root` carries the theme tokens (theme.css); `intro` is the engine's loader state. -mt-4 cancels the site <Layout>'s mt-4;
  // overflow-x-clip (never hidden) keeps the sticky pinned stages working.
  root: cn(
    "rl-root intro -mt-4 min-h-full overflow-x-clip bg-(--bg) text-(--ink) antialiased",
    "pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]",
    "text-[13px] leading-normal font-normal font-[family-name:var(--font-body)]",
  ),
};

/**
 * Page root. Holds no state and never re-renders: the animation engine fills several of the
 * containers below, so React must leave their DOM alone. Stateful bits live in their own components.
 */
export const NewSite = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  useRetentionEngine(rootRef, engineContent);
  useMobileLayout(rootRef);

  return (
    <div
      ref={rootRef}
      className={cn(
        styles.root,
        lexend.variable,
        barlow.variable,
        nunitoSans.variable,
      )}
    >
      {/* Copy for every section below: _data/<file>.ts (see _data/README.md) */}
      {/* NAV            -> _data/site.ts */}
      <TopNav site={content.site} />
      <ScrollHint label={content.site.scrollHintLabel} />
      <IntroLoader label={content.site.introAriaLabel} />
      {/* HERO           -> _data/hero.ts */}
      <HeroLayer hero={content.hero} />

      <main id="scroller" className="pointer-events-none relative z-[5]">
        <div id="heroSpace" className="h-screen" aria-hidden="true" />
        {/* PHONE + "Every mile after the sale" -> _data/phone.ts */}
        <PhoneStage phone={content.phone} />
        {/* PARTNERS       -> _data/partners.ts */}
        <PartnersSection partners={content.partners} />
        {/* BENEFITS       -> _data/benefits.ts */}
        <BenefitsSection benefits={content.benefits} />
        {/* DEALER APP     -> _data/app.ts */}
        <DealerAppSection app={content.app} />
        {/* KIOSK/LOUNGE   -> _data/lounge.ts */}
        <LoungeSection lounge={content.lounge} />
        {/* DASHBOARD TOUR -> _data/dashTour.ts */}
        <DashTourSection dashTour={content.dashTour} />
        {/* VIDEO          -> _data/film.ts */}
        <FilmSection film={content.film} />
        {/* OFFICE MAP     -> _data/hq.ts */}
        <HqSection hq={content.hq} />
        {/* FOOTER         -> _data/site.ts */}
        <SiteFooter site={content.site} />
      </main>
    </div>
  );
};
