import { cn } from "@/lib/utils";
import type { NavItem } from "../_data/types";

const link = [
  "relative block whitespace-nowrap rounded-lg px-3.5 py-[9px] text-[14px] leading-none font-medium no-underline",
  "font-[family-name:var(--font-body)] text-(--ink-2) transition-colors duration-200",
  "hover:bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] hover:text-(--ink)",
  "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[3px] focus-visible:outline-(--accent)",
  // the current section gets a small square marker
  "aria-[current=true]:text-(--ink) aria-[current=true]:after:content-[''] aria-[current=true]:after:absolute",
  "aria-[current=true]:after:size-1 aria-[current=true]:after:bg-(--accent)",
];
const bar = "aria-[current=true]:after:left-1/2 aria-[current=true]:after:-bottom-0.5 aria-[current=true]:after:-ml-0.5";
const drop = [
  "px-1 py-[13px] text-[16px]",
  "aria-[current=true]:after:right-1.5 aria-[current=true]:after:bottom-1/2 aria-[current=true]:after:-mb-0.5",
];

/** `bar` = the desktop links in the nav; `drop` = the stacked copy inside the mobile drawer. */
export const NavLinks = ({ items, variant = "bar", className }: { items: NavItem[]; variant?: "bar" | "drop"; className?: string }) => (
  <ul className={cn("nav-links m-0 flex list-none gap-0.5 p-0", variant === "drop" && "flex-col", className)}>
    {items.map((item) => (
      <li key={item.key}>
        <a className={cn(link, variant === "bar" ? bar : drop)} href={item.href} data-nav={item.key}>
          <span>{item.label}</span>
        </a>
      </li>
    ))}
  </ul>
);
