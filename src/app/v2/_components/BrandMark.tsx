import { cn } from "@/lib/utils";
import type { ClassNameType } from "@/utils/types";

/** The PROCARMA logo, drawn from the theme's `--logo` token (light/dark SVG). */
export const BrandMark = ({ className }: { className?: ClassNameType }) => (
  <span
    className={cn(
      "brand-mark block h-[21px] aspect-[2000/416.52] bg-(image:--logo) bg-left bg-contain bg-no-repeat",
      className,
    )}
  />
);
