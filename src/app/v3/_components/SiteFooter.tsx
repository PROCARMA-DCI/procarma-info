import { cn } from "@/lib/utils";
import type { SiteContent } from "../_data/types";
import { BrandMark } from "./BrandMark";
import { BookingDialog } from "./BookingDialog";
import { PixelArrow } from "./PixelArrow";

const row = "relative mx-auto max-w-[1520px] px-[clamp(20px,3vw,40px)]";
const focusRing = "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[3px] focus-visible:outline-(--accent)";
const styles = {
  // a closing pitch with the two calls to action, then the brand, the infinity loop and the site map
  foot: cn(
    "relative overflow-hidden border-t border-(--hair) bg-(--bg) pointer-events-auto",
    "pt-[clamp(64px,11vh,120px)] pb-[calc(26px+env(safe-area-inset-bottom,0px))]",
    // soft spotlight bleeding in from the section above
    "before:content-[''] before:absolute before:left-1/2 before:top-0 before:h-[340px] before:w-[min(1100px,120vw)] before:-translate-x-1/2 before:-translate-y-[55%] before:pointer-events-none",
    "before:bg-[radial-gradient(ellipse_at_50%_50%,color-mix(in_srgb,var(--accent)_calc(10%_+_8%_*_var(--is-dark)),transparent),transparent_68%)]",
  ),
  ctaRow: cn(row, "flex flex-wrap items-end justify-between gap-x-12 gap-y-7 pb-[clamp(44px,7vh,72px)] max-[900px]:items-start"),
  pitch:
    "m-0 max-w-[16ch] text-[clamp(32px,4.2vw,64px)] leading-[1.04] font-medium tracking-[-.025em] font-[family-name:var(--font-head)] text-(--ink) text-balance",
  actions: "foot-actions flex flex-wrap gap-3",
  btn: cn(
    "foot-btn group/btn inline-flex h-[54px] items-center gap-3 rounded-[14px] bg-(--accent) pr-5 pl-6 text-[15px] leading-none font-semibold no-underline",
    "font-[family-name:var(--font-body)] text-(--on-accent) shadow-[0_14px_36px_-16px_color-mix(in_srgb,var(--accent)_80%,transparent)]",
    "[transition:transform_.25s_cubic-bezier(.3,1.4,.5,1),box-shadow_.25s]",
    "hover:[transform:translateY(-2px)] hover:shadow-[0_20px_44px_-16px_color-mix(in_srgb,var(--accent)_90%,transparent)]",
    "max-[560px]:flex-[1_1_100%] max-[560px]:justify-center",
  ),
  ghost: cn(
    "foot-ghost inline-flex h-[54px] items-center gap-2.5 rounded-[14px] border border-(--hair) px-5 text-[15px] leading-none font-medium no-underline",
    "font-[family-name:var(--font-body)] text-(--ink) transition-[border-color,background] duration-200",
    "hover:border-[color-mix(in_srgb,var(--accent)_60%,var(--hair))] hover:bg-[color-mix(in_srgb,var(--accent)_7%,transparent)]",
    "max-[560px]:flex-[1_1_100%] max-[560px]:justify-center [&_svg]:size-3.5 [&_svg]:fill-(--accent)",
  ),
  main: cn(
    row,
    "grid grid-cols-[minmax(260px,1.1fr)_minmax(0,1.4fr)] gap-[clamp(36px,6vw,110px)] border-t border-(--hair) pt-[clamp(40px,6vh,64px)]",
    "max-[900px]:grid-cols-1",
  ),
  logo: cn("foot-logo inline-flex py-1", focusRing),
  about: "mt-4 mb-0 max-w-[38ch] text-[15px] leading-[1.55] text-(--ink-2) text-balance",
  loop: "foot-loop -ml-2.5 mt-[22px] block h-[108px] w-[280px]",
  nav: "foot-nav grid grid-cols-3 gap-[clamp(24px,3vw,56px)] max-[560px]:grid-cols-2",
  colTitle: "mb-4 text-[11px] leading-none font-medium tracking-[.14em] uppercase font-[family-name:var(--font-body)] text-(--ink-2)",
  list: "m-0 grid list-none gap-3 p-0",
  link: "text-[15px] leading-[1.3] font-normal no-underline opacity-[.86] font-[family-name:var(--font-body)] text-(--ink) transition-[opacity,color] duration-200 hover:text-(--accent) hover:opacity-100",
  base: cn(
    row,
    "mt-[clamp(40px,7vh,72px)] flex flex-wrap items-center justify-between gap-x-7 gap-y-3 border-t border-(--hair) pt-[18px] text-[12px] text-(--ink-2)",
    "max-[560px]:flex-col max-[560px]:items-start",
  ),
  credit: "foot-credit flex flex-wrap gap-x-[18px] gap-y-1.5",
  baseLink: "text-(--ink-2) no-underline transition-colors duration-200 hover:text-(--ink)",
  top: "foot-top inline-flex items-center gap-1.5",
  topIcon: "size-[13px] fill-none stroke-current [stroke-width:1.6] [stroke-linecap:round] [stroke-linejoin:round]",
};

export const SiteFooter = ({ site }: { site: SiteContent }) => {
  const { footer } = site;
  return (
    <footer className={styles.foot} id="siteFoot" aria-label={footer.ariaLabel}>
      <div className={styles.ctaRow}>
        <h2 className={styles.pitch}>
          <span>{footer.pitch}</span>
          <i className="sq-dot" aria-hidden="true" />
        </h2>
        <div className={styles.actions}>
          <BookingDialog
            className={styles.btn}
            href={site.demoCta.href}
          >
            <span>{footer.demoLabel}</span>
            <PixelArrow />
          </BookingDialog>
          <a className={styles.ghost} href={footer.watchHref} data-nav={footer.watchNavKey}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5.5 3.8v8.4L12.5 8z" />
            </svg>
            <span>{footer.watchLabel}</span>
          </a>
        </div>
      </div>
      <div className={styles.main}>
        <div className="foot-brand">
          <a className={styles.logo} href="#overview" data-nav="overview" aria-label="Procarma, back to the top">
            <BrandMark className="h-[30px]" />
          </a>
          <p className={styles.about}>{footer.about}</p>
          <canvas className={styles.loop} id="footLoop" aria-hidden="true" />
        </div>
        <nav className={styles.nav} aria-label={footer.navAriaLabel}>
          {footer.columns.map((col) => (
            <div key={col.title}>
              <h3 className={styles.colTitle}>{col.title}</h3>
              <ul className={styles.list}>
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.opensDemo ? (
                      <BookingDialog className={styles.link} href={link.href}>
                        <span>{link.label}</span>
                      </BookingDialog>
                    ) : (
                      <a className={styles.link} href={link.href} data-nav={link.navKey}>
                        <span>{link.label}</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className={styles.base}>
        <span>{footer.copyright}</span>
        <span className={styles.credit}>
          {footer.credits.map((c) => (
            <a key={c.href} className={styles.baseLink} href={c.href} target="_blank" rel="noopener">
              {c.label}
            </a>
          ))}
        </span>
        <a className={cn(styles.baseLink, styles.top)} href={footer.backToTop.href} data-nav={footer.backToTop.navKey}>
          {footer.backToTop.label}
          <svg className={styles.topIcon} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 13V3M4 7l4-4 4 4" />
          </svg>
        </a>
      </div>
    </footer>
  );
};
