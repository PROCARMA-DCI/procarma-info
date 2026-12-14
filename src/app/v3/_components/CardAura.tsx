import { cn } from "@/lib/utils";

/** Soft accent glow behind a glass card. The engine animates `translate`/`scale` on the <i>/<b> inline. */
export const CardAura = ({ iClass, bClass }: { iClass?: string; bClass?: string }) => (
  <span className="aura pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
    <i
      className={cn(
        "absolute -bottom-[78%] -left-[20%] h-[140%] w-[90%] rounded-full opacity-[.14] blur-[34px]",
        "bg-[radial-gradient(closest-side,var(--accent),color-mix(in_srgb,var(--accent)_35%,transparent)_55%,transparent)]",
        "[transform:scale(.82)] [transition:opacity_.9s_ease,transform_1.4s_cubic-bezier(.22,1,.36,1)]",
        iClass,
      )}
    />
    <b
      className={cn(
        "absolute -right-[14%] -top-[40%] h-[70%] w-[55%] rounded-full opacity-0 blur-[40px]",
        "bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_70%,#ffffff),transparent)]",
        "[transition:opacity_1s_ease]",
        bClass,
      )}
    />
  </span>
);
