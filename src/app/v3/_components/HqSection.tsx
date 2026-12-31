import type { HqContent } from "../_data/types";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

/**
 * PROCARMA HQ: the clickable office map. The engine (_engine/hq.ts) draws the canvas and fills the department chips,
 * the person card and the toast, so those are rendered empty. Styled in _styles/hq.css.
 */
export const HqSection = ({ hq }: { hq: HqContent }) => (
  <section id="hq" data-look="color" aria-labelledby="hqH">
    <div className="hq-top">
      <div className="hq-copy">
        <h2 className="ac-head" id="hqH">
          <span>{hq.heading}</span>
          <i className="sq-dot" aria-hidden="true" />
        </h2>
        <p className="ac-sub">{hq.sub}</p>
      </div>
    </div>
    <div className="hq-stage" id="hqStage">
      <canvas id="hqCv" tabIndex={0} role="application" aria-label={hq.mapLabel} />
      <div className="hq-tip" id="hqTip" aria-hidden="true">
        <b />
        <span />
      </div>
      <div className="hq-hint" id="hqHint" aria-hidden="true">
        <span>{hq.hint}</span>
      </div>
      <button type="button" className="hq-skip" id="hqSkip">
        <span>{hq.skipLabel}</span>
      </button>
      <div className="hq-toast" id="hqToast" role="status" />
      <div className="hq-dock">
        <div className="hq-bar hq-explore">
          <button type="button" className="hq-b" id="hqX" aria-pressed="false">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="8.5" />
              <path d="M15.6 8.4l-2 5.2-5.2 2 2-5.2z" />
            </svg>
            <span>{hq.exploreLabel}</span>
          </button>
          <span className="hq-count" id="hqEggs">
            <span>{hq.eggsLabel}</span> <b>0/9</b>
          </span>
          <span className="hq-count" id="hqCars">
            <span>{hq.carsLabel}</span> <b>0/6</b>
          </span>
        </div>
        <div className="hq-bar hq-chips" id="hqChips" role="group" aria-label="Departments" />
        <div className="hq-bar hq-zoom" role="group" aria-label="Zoom">
          <button type="button" className="hq-b sq" id="hqOut" aria-label="Zoom out">
            <Icon d="M6 12h12" />
          </button>
          <output className="hq-pct" id="hqPct">
            100%
          </output>
          <button type="button" className="hq-b sq" id="hqIn" aria-label="Zoom in">
            <Icon d="M6 12h12M12 6v12" />
          </button>
          <button type="button" className="hq-b sq" id="hqAll" aria-label="Show the whole office">
            <Icon d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15" />
          </button>
        </div>
      </div>
    </div>
    <aside className="hq-card" id="hqCard" role="dialog" aria-labelledby="hqCardT" hidden />
  </section>
);
