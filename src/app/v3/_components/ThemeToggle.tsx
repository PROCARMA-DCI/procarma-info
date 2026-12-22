"use client";

import { useThemeMode } from "../_hooks/useThemeMode";

const root = [
  "group/tt relative z-[1] h-10 w-[78px] flex-none cursor-pointer rounded-[10px] border border-(--hair) bg-(--panel) p-0 backdrop-blur-[8px]",
  "[transition:opacity_.9s_ease_.1s,border-color_.3s]",
  "hover:border-[color-mix(in_srgb,var(--accent)_60%,var(--hair))]",
  "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[3px] focus-visible:outline-(--accent)",
  "[.intro_&]:pointer-events-none [.intro_&]:opacity-0",
].join(" ");
const icon =
  "ti absolute top-3 z-[1] size-3.5 fill-none stroke-(color:--ink-2) [stroke-width:1.2] [stroke-linecap:round] [stroke-linejoin:round] transition-[stroke] duration-300";
// the icon of the ACTIVE side is drawn in the knob's contrast colour (literal tokens so Tailwind can see them)
const sun = `${icon} sun left-3 group-aria-[checked=false]/tt:stroke-(color:--on-accent) group-aria-[checked=false]/tt:[stroke-width:1.5]`;
const moon = `${icon} moon right-3 group-aria-[checked=true]/tt:stroke-(color:--on-accent) group-aria-[checked=true]/tt:[stroke-width:1.5]`;

export const ThemeToggle = ({ id, className }: { id?: string; className?: string }) => {
  const { ref, isDark, toggle } = useThemeMode<HTMLButtonElement>();
  return (
    <button
      ref={ref}
      id={id}
      className={className ? `${root} ${className}` : root}
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Dark mode on" : "Light mode on"}
      onClick={toggle}
    >
      <svg className={sun} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="3" />
        <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3" />
      </svg>
      <svg className={moon} viewBox="0 0 16 16" aria-hidden="true">
        <path d="M13 10.2A5.6 5.6 0 0 1 5.8 3a5.6 5.6 0 1 0 7.2 7.2z" />
      </svg>
      <span className="knob absolute left-[3px] top-[3px] size-8 rounded-[7px] bg-(--accent) shadow-[0_0_10px_color-mix(in_srgb,var(--accent)_60%,transparent)] transition-transform duration-[450ms] ease-[cubic-bezier(.3,1.4,.5,1)] group-aria-[checked=true]/tt:translate-x-[38px]" />
    </button>
  );
};
