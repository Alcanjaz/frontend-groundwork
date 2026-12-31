import type { ReactElement } from "react";

const fills = ["fill-chart-1", "fill-chart-2", "fill-chart-3", "fill-chart-4", "fill-chart-5"];

// Each shape fills a tile of 2 by 2, with its centre at 0,0.
const shapes: ReactElement[] = [
  <circle key="circle" r="1" />,
  <circle key="dot" r="0.5" />,
  <path key="half" d="M-1 0a1 1 0 0 1 2 0z" />,
  <path key="quarter" d="M-1-1h2a2 2 0 0 1-2 2z" />,
  <path key="triangle" d="M-1-1h2l-2 2z" />,
  <path key="leaf" d="M-1-1a2 2 0 0 1 2 2a2 2 0 0 1-2-2z" />,
  <path key="stripes" d="M-1-1h2v.4h-2zM-1-.2h2v.4h-2zM-1 .6h2v.4h-2z" />,
];

const columns = 3;
const rows = 2;

/**
 * A cover drawn from the theme's chart colours. The same seed always gives the same cover, so the
 * server and the browser agree on it.
 */
export function Cover({ seed, className }: { seed: string; className?: string }) {
  const pick = createPicker(seed);
  const tiles = Array.from({ length: columns * rows }, (_, index) => {
    const ground = pick(fills.length);
    // At least two steps away from the ground, so that every shape stands out.
    const others = fills.filter((_fill, position) => Math.abs(position - ground) > 1);
    return {
      x: (index % columns) * 2 + 1,
      y: Math.floor(index / columns) * 2 + 1,
      ground: fills[ground],
      figure: others[pick(others.length)],
      shape: shapes[pick(shapes.length)],
      turn: pick(4) * 90,
    };
  });

  return (
    <svg viewBox={`0 0 ${columns * 2} ${rows * 2}`} aria-hidden="true" className={className}>
      {/* All the grounds first, each a little larger than its tile, so that no line shows between. */}
      {tiles.map(({ x, y, ground }) => (
        <rect
          key={`${x} ${y}`}
          x={x - 1.01}
          y={y - 1.01}
          width="2.02"
          height="2.02"
          className={ground}
        />
      ))}
      {tiles.map(({ x, y, figure, shape, turn }) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn})`} className={figure}>
          {shape}
        </g>
      ))}
    </svg>
  );
}

/** Returns a function that picks a whole number below its limit, in an order set by the seed. */
function createPicker(seed: string) {
  let state = 0;
  for (const character of seed) state = advance(state ^ (character.codePointAt(0) ?? 0));
  return (limit: number) => {
    state = advance(state);
    return Math.floor((state / 2 ** 32) * limit);
  };
}

/** One step of a linear congruential generator, on 32 bits. */
function advance(state: number) {
  return (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
}
