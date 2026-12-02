import type { DashTourContent } from "../_data/types";
import { DASH } from "../_engine/dashTourStyles";

/** #dtDash / #dtMap are built by the engine (dashboard + Retention Map line art); React renders them empty. */
export const DashTourSection = ({ dashTour }: { dashTour: DashTourContent }) => (
  <section id="dashTour" aria-label={dashTour.sectionLabel} className="relative h-[800vh]">
    <div
      id="dtStage"
      className="stage dt-stage sticky top-0 h-screen overflow-hidden bg-(--bg) pointer-events-auto"
    >
      {/* spotlight that rises behind the dashboard (opacity is driven by the engine) */}
      <div
        id="dtSpot"
        className={
          "dt-spot absolute inset-0 pointer-events-none opacity-0 " +
          "bg-[radial-gradient(ellipse_34%_62%_at_50%_-6%,color-mix(in_srgb,var(--accent)_calc(14%+10%*var(--is-dark)),transparent),transparent_72%)," +
          "conic-gradient(from_180deg_at_50%_-8%,transparent_160deg,color-mix(in_srgb,var(--accent)_calc(5%+6%*var(--is-dark)),transparent)_172deg,color-mix(in_srgb,var(--accent)_calc(5%+6%*var(--is-dark)),transparent)_188deg,transparent_200deg)," +
          "radial-gradient(ellipse_40%_16%_at_50%_88%,color-mix(in_srgb,var(--accent)_calc(10%+8%*var(--is-dark)),transparent),transparent_70%)]"
        }
      />
      <div className="dt-cam absolute inset-0 [perspective:2000px] overflow-hidden">
        <div className={`dt-dash ${DASH}`} id="dtDash" aria-hidden="true" />
        <div className={`dt-dash dt-rm ${DASH}`} id="dtMap" aria-hidden="true" />
      </div>
      <div
        id="dtHead"
        className="dt-head absolute inset-0 grid place-items-center z-[3] pointer-events-none px-6 text-center"
      >
        <h2 className="m-0 max-w-[14ch] font-(family-name:--font-head) text-[length:clamp(36px,5.6vw,84px)] font-medium leading-[1.04] tracking-[-.02em] text-(--ink)">
          {dashTour.heading}
        </h2>
      </div>
      <p className="sr sr-only">{dashTour.description}</p>
    </div>
  </section>
);
