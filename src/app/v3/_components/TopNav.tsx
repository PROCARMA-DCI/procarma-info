"use client";

import { cn } from "@/lib/utils";
import { useRef } from "react";
import type { SiteContent } from "../_data/types";
import { useSectionNav } from "../_hooks/useSectionNav";
import { BrandIcon } from "./BrandIcon";
import { BrandMark } from "./BrandMark";
import { BookingDialog } from "./BookingDialog";
import { NavLinks } from "./NavLinks";
import { PixelArrow } from "./PixelArrow";
import { ThemeToggle } from "./ThemeToggle";

const focusRing =
  "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[3px] focus-visible:outline-(--accent)";

const styles = {
  // sticky, translucent and blurred so the page shows through; fades in once the intro hands off
  nav: cn(
    "topnav group/nav fixed inset-x-0 top-0 z-[15] pt-[env(safe-area-inset-top,0px)]",
    "border-b border-[color-mix(in_srgb,var(--hair)_70%,transparent)] bg-[color-mix(in_srgb,var(--bg)_50%,transparent)]",
    "backdrop-blur-[16px] backdrop-saturate-150",
    "[transition:opacity_.7s_ease_.1s,background-color_.35s,border-color_.35s]",
    "[.intro_&]:pointer-events-none [.intro_&]:opacity-0",
  ),
  inner: cn(
    "topnav-in mx-auto grid h-(--navH) max-w-[1520px] grid-cols-[1fr_auto_1fr] items-center gap-5 px-[clamp(16px,3vw,40px)]",
    "max-[959px]:grid-cols-[auto_1fr_auto]",
  ),
  logo: cn(
    "nav-logo inline-flex h-[38px] items-center justify-self-start rounded-lg px-1 transition-opacity duration-200 hover:opacity-[.82] max-[480px]:px-0.5",
    focusRing,
  ),
  links: "max-[959px]:hidden",
  right:
    "nav-right flex items-center justify-self-end gap-3.5 max-[480px]:gap-2.5",
  cta: cn(
    "nav-cta group/btn inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[10px] bg-(--accent) px-[18px] text-[14px] leading-none font-semibold no-underline",
    "font-[family-name:var(--font-body)] text-(--on-accent)",
    "shadow-[0_0_0_1px_color-mix(in_srgb,var(--accent)_60%,transparent),0_10px_28px_-12px_var(--accent)]",
    "[transition:transform_.2s_cubic-bezier(.22,1,.36,1),box-shadow_.25s,filter_.2s]",
    "hover:brightness-[1.08] hover:shadow-[0_0_0_1px_var(--accent),0_12px_32px_-10px_var(--accent)] active:[transform:scale(.97)]",
    "max-[480px]:px-[13px] max-[480px]:text-[13px] max-[480px]:[&_svg]:hidden",
    focusRing,
  ),
  menu: cn(
    "nav-menu hidden size-10 cursor-pointer items-center justify-center rounded-[10px] border border-(--hair) bg-transparent p-0 text-(--ink)",
    "max-[959px]:inline-flex",
    focusRing,
  ),
  menuIcon:
    "size-[18px] fill-none stroke-current [stroke-width:1.5] [stroke-linecap:round]",
  drop: cn(
    "nav-drop absolute inset-x-0 top-full hidden border-b border-(--hair) bg-[color-mix(in_srgb,var(--bg)_86%,transparent)]",
    "px-[clamp(16px,3vw,40px)] pt-2 pb-4 backdrop-blur-[16px]",
    "group-[.open]/nav:max-[959px]:block",
  ),
};

export const TopNav = ({ site }: { site: SiteContent }) => {
  const navRef = useRef<HTMLElement>(null);
  const { open, toggle } = useSectionNav(navRef);

  return (
    <nav
      ref={navRef}
      className={cn(styles.nav, open && "open")}
      id="topnav"
      aria-label={site.navAriaLabel}
    >
      <div className={styles.inner}>
        <a
          className={styles.logo}
          id="navLogo"
          href="#overview"
          data-nav="overview"
          aria-label={site.brandLabel}
        >
          <BrandMark className="max-[480px]:h-[17px]" />
          <BrandIcon />
        </a>
        <NavLinks items={site.nav} className={styles.links} />
        <div className={styles.right}>
          <ThemeToggle id="themeToggle" />
          <BookingDialog
            id="navCta"
            className={styles.cta}
            href={site.demoCta.href}
          >
            <span>{site.demoCta.label}</span>
            <PixelArrow />
          </BookingDialog>
          <button
            className={styles.menu}
            id="navMenu"
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="navDrop"
            onClick={toggle}
          >
            <svg
              className={styles.menuIcon}
              viewBox="0 0 18 18"
              aria-hidden="true"
            >
              <path d="M2 5h14M2 9h14M2 13h14" />
            </svg>
          </button>
        </div>
      </div>
      <div className={styles.drop} id="navDrop">
        <NavLinks items={site.nav} variant="drop" />
        {/* phones only (CSS): the theme switch lives in the menu */}
        <div className="drop-theme">
          <span>{site.themeLabel}</span>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
};
