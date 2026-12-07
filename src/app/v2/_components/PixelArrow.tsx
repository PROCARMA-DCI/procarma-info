import { cssVars } from "./cssVars";

/** The dot-matrix arrow; --c is each dot's column, used to stagger the pulse. Parent must have `group/btn`. */
const DOTS: [number, number, number][] = [
  [9.9, 1.1, 4],
  [12.1, 3.3, 5],
  [1.1, 5.5, 0],
  [3.3, 5.5, 1],
  [5.5, 5.5, 2],
  [7.7, 5.5, 3],
  [9.9, 5.5, 4],
  [12.1, 5.5, 5],
  [14.3, 5.5, 6],
  [12.1, 7.7, 5],
  [9.9, 9.9, 4],
];

/** A wave of light runs through the dots toward the point, over and over (faster on hover). */
const dot = [
  "[transform-box:fill-box] [transform-origin:center]",
  "[animation:pxa_1.4s_cubic-bezier(.3,1.6,.5,1)_infinite] [animation-delay:calc(var(--c)*.09s)]",
  "group-hover/btn:[animation-duration:.8s] motion-reduce:animate-none",
].join(" ");

export const PixelArrow = () => (
  <svg className="pxa h-[15px] w-[21px] overflow-visible fill-current stroke-none" viewBox="0 0 15.4 11" aria-hidden="true">
    {DOTS.map(([cx, cy, c]) => (
      <circle key={`${cx}-${cy}`} className={dot} cx={cx} cy={cy} r=".95" style={cssVars({ "--c": c })} />
    ))}
  </svg>
);
