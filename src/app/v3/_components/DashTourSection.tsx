import type { DashTourContent } from "../_data/types";
import { DASH } from "../_engine/dashTourStyles";

/** #dtDash / #dtMap are built by the engine (dashboard + Retention Map line art); React renders them empty. */
export const DashTourSection = ({ dashTour }: { dashTour: DashTourContent }) => (
  <section id="dashTour" aria-label={dashTour.sectionLabel} className="relative h-[118vh]">
    <div
      id="dtStage"
      className="stage dt-stage sticky top-0 h-screen overflow-hidden bg-(--bg) pointer-events-auto"
    >
      {/* shown if the visitor keeps scrolling while the sequence plays */}
      <button type="button" className="dt-skip" id="dtSkip">
        <span>{dashTour.skipLabel}</span>
      </button>
      {/* phones: caption + progress dots for the stop-by-stop tour (styled in _styles/legacy/dash-tour.css; hidden >=760px) */}
      <div className="dt-cap" id="dtCap">
        <div className="dtc-stack" aria-live="polite">
          {dashTour.stops.map((stop, i) => (
            <div key={stop.title} className={i === 0 ? "dtc on" : "dtc"}>
              <h3>{stop.title}</h3>
              <p>{stop.body}</p>
            </div>
          ))}
        </div>
        <div className="dtc-dots">
          {dashTour.stops.map((stop, i) => (
            <button key={stop.title} type="button" aria-label={`Stop ${i + 1}: ${stop.title}`} />
          ))}
        </div>
      </div>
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
      <div className="dt-cam absolute inset-0 overflow-hidden">
        <div className={`dt-dash ${DASH}`} id="dtDash" aria-hidden="true" />
        <div className={`dt-dash dt-rm ${DASH}`} id="dtMap" aria-hidden="true" />
      </div>
      <div
        id="dtHead"
        className="dt-head absolute inset-0 grid place-items-center z-[3] pointer-events-none px-6 text-center"
      >
        <h2 className="m-0 max-w-[14ch] font-[family-name:var(--font-head)] text-[length:clamp(36px,5.6vw,84px)] font-medium leading-[1.04] tracking-[-.02em] text-(--ink)">
          <span>{dashTour.heading}</span>
          <i className="sq-dot" aria-hidden="true" />
        </h2>
      </div>
      <p className="sr sr-only">{dashTour.description}</p>
    </div>
  </section>
);
