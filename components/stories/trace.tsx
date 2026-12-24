/** One heartbeat: a small wave, the sharp peak, a softer wave after it. */
const BEAT = "h70 q14 -14 28 0 h22 l8 8 l14 -78 l14 92 l10 -22 h26 q20 -26 40 0 h68";

/** A heart curve across the page. It is drawn once, and it is a drawing: nobody's heart was measured for it. */
export function Trace() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1500 110"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className="block h-24 w-full text-indigo-500 md:h-32 dark:text-indigo-400"
    >
      <path
        className="trace"
        pathLength={1}
        d={`M0 82 ${BEAT.repeat(5)}`}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
