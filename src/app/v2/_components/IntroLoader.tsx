/** Container only: the engine draws the intro headline into #intro-svg. */
export const IntroLoader = ({ label }: { label: string }) => (
  <div
    id="intro"
    className="fixed inset-0 z-20 flex items-center justify-center bg-(--bg) pointer-events-none [&.gone]:hidden"
  >
    <svg id="intro-svg" className="max-h-[78vh] w-[min(90vw,1480px)] overflow-visible" role="img" aria-label={label} />
  </div>
);
