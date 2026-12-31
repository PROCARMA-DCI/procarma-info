import type { CanvasText, LifecycleStep } from "../_engine/types";

export interface NavItem {
  /** Matches the `spots` keys in hooks/useSectionNav.ts and the `data-nav` attribute. */
  key: string;
  href: string;
  label: string;
}

export interface FooterLink {
  label: string;
  href: string;
  /** Scroll target key (`data-nav`). Omitted for links that open the demo dialog. */
  navKey?: string;
  /** Opens the booking dialog instead of navigating. */
  opensDemo?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterCredit {
  label: string;
  href: string;
}

export interface SiteContent {
  brandLabel: string;
  navAriaLabel: string;
  /** Label of the theme switch row inside the phone menu. */
  themeLabel: string;
  nav: NavItem[];
  demoCta: { label: string; href: string };
  scrollHintLabel: string;
  introAriaLabel: string;
  footer: {
    ariaLabel: string;
    navAriaLabel: string;
    pitch: string;
    demoLabel: string;
    watchLabel: string;
    watchHref: string;
    watchNavKey: string;
    about: string;
    columns: FooterColumn[];
    copyright: string;
    credits: FooterCredit[];
    backToTop: { label: string; href: string; navKey: string };
  };
}

export interface HeroContent {
  heading: string;
  subheading: string;
  canvasLabel: string;
  stepsLabel: string;
  steps: LifecycleStep[];
}

export interface PhoneNote {
  /** SVG child elements of the 24×24 icon, as a list of path/circle definitions. */
  icon: { tag: "path" | "circle"; attrs: Record<string, string> }[];
  app: string;
  miles: string;
  title: string;
  body: string;
}

export interface PhoneStep {
  id: string;
  side: "left" | "right";
  title: string;
  body: string;
  note: PhoneNote;
}

export interface PhoneContent {
  sectionLabel: string;
  canvasLabel: string;
  driveCanvasLabel: string;
  stageHeading: string;
  stageBody: string;
  lifecycleHeading: string;
  steps: PhoneStep[];
}

export interface Partner {
  name: string;
  file: string;
  width: number;
  height: number;
}

export interface PartnersContent {
  sectionLabel: string;
  heading: string;
  partners: Partner[];
}

export interface BenefitCardContent {
  tag: string;
  title: string;
  body: string;
  facts: string[];
}

export interface BenefitsContent {
  sectionLabel: string;
  prevLabel: string;
  nextLabel: string;
  cards: BenefitCardContent[];
}

export interface FeatureCardContent {
  title: string;
  body: string;
}

export interface AppContent {
  sectionLabel: string;
  canvasLabel: string;
  intro: string;
  heading: string;
  sub: string;
  cardsLabel: string;
  cards: FeatureCardContent[];
}

export interface LoungeContent {
  sectionLabel: string;
  sceneLabel: string;
  heading: string;
  sub: string;
  cardsLabel: string;
  cards: FeatureCardContent[];
}

export interface DashTourContent {
  sectionLabel: string;
  heading: string;
  /** The pill that appears if the visitor keeps scrolling while the sequence plays. */
  skipLabel: string;
  description: string;
  stops: { title: string; body: string }[];
}

export interface HqPerson {
  dept: "Leadership" | "Development" | "Creative" | "Admin" | "BDC / CES" | "Accounting";
  name: string;
  role: string;
  bio: string;
  email?: string;
  phone?: string;
}

export interface HqContent {
  heading: string;
  sub: string;
  mapLabel: string;
  hint: string;
  skipLabel: string;
  exploreLabel: string;
  eggsLabel: string;
  carsLabel: string;
  team: HqPerson[];
}

export type FilmProvider = "vimeo" | "youtube" | "file";

export interface FilmContent {
  provider: FilmProvider;
  /** Vimeo / YouTube video id. */
  id?: string;
  /** Direct file URL when provider is "file". */
  url?: string;
  title: string;
  subtitle: string;
  sectionLabel: string;
  posterAriaLabel: string;
  /** Page opened when the poster is middle/ctrl-clicked (or JS is unavailable). */
  externalUrl: string;
}

export interface RetentionLoopContent {
  site: SiteContent;
  hero: HeroContent;
  canvasText: CanvasText;
  phone: PhoneContent;
  partners: PartnersContent;
  benefits: BenefitsContent;
  app: AppContent;
  lounge: LoungeContent;
  dashTour: DashTourContent;
  film: FilmContent;
  hq: HqContent;
}
