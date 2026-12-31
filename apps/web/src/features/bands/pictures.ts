import { clamp, type Picture } from "./paint";

const { abs, atan2, cos, exp, floor, hypot, max, PI, sin } = Math;

/** Numbers from 0 to 1 that make one picture differ from another of the same kind. */
export type Variation = readonly [number, number, number, number];

export function silk([a, b, c, d]: Variation): Picture {
  const folds = 6 + 5 * a;
  const wave = 0.1 + 0.12 * b;
  const slant = (c < 0.5 ? -1 : 1) * (0.2 + 0.7 * abs(2 * c - 1));
  return (x, y) => {
    const across = x + slant * y + wave * sin(5 * y + 6 * d) + 0.05 * sin(11 * y);
    const light = 0.5 + 0.5 * sin(folds * across + 2.4 * sin(2.6 * y + 3 * x + 6 * b));
    return 0.06 + 0.86 * light ** 1.7;
  };
}

export function vinyl([a, b, c, d]: Variation): Picture {
  // A large record is moved to a corner and runs off the cover.
  const size = 0.43 + 0.3 * a;
  const centerX = 0.5 + (b < 0.5 ? -1 : 1) * (size - 0.43);
  const centerY = 0.5 + (size - 0.43);
  const label = size * (0.33 + 0.05 * b);
  const shine = PI * c;
  const ground = 0.3 + 0.35 * d;
  return (x, y) => {
    const right = (x - centerX) / size;
    const down = (y - centerY) / size;
    const distance = hypot(right, down) * size;
    if (distance < 0.033 * size) return 0.02;
    if (distance < label) return 0.72 + 0.2 * right;
    if (distance < size) {
      const angle = atan2(down, right);
      const sheen = abs(cos(angle - shine)) ** 14 + 0.55 * abs(cos(angle - shine + 1.7)) ** 26;
      const grooves = 0.035 * sin(distance * 230);
      return clamp(0.07 + 0.8 * sheen * (0.7 + 0.3 * sin(distance * 150)) + grooves);
    }
    return ground + 0.3 * y - 0.12 * x;
  };
}

export function sphere([a, b, c, d]: Variation): Picture {
  const size = 0.24 + 0.12 * a;
  const centerX = 0.36 + 0.28 * b;
  const centerY = 0.42 + 0.06 * c;
  const side = d < 0.5 ? -0.55 : 0.55;
  return (x, y) => {
    const right = (x - centerX) / size;
    const down = (y - centerY) / size;
    const distance = right * right + down * down;
    if (distance < 1) {
      const light = side * right - 0.6 * down + 0.58 * Math.sqrt(1 - distance);
      return clamp(0.1 + 0.95 * max(0, light) ** 1.2);
    }
    const glow = 0.34 * exp(-(Math.sqrt(distance) - 1) * 2.2);
    const floorLight = y > 0.78 ? 0.3 * exp(-abs(x - centerX) * 5) * (1.4 - y) : 0;
    return clamp(0.06 + glow + floorLight);
  };
}

export function curtain([a, b, c]: Variation): Picture {
  const folds = 26 + 26 * a;
  const gathers = 7 + 7 * b;
  const start = 6 * c;
  return (x, y) => {
    const across = x + 0.018 * sin(y * 5 + x * 6);
    const light = 0.5 + 0.5 * sin(across * folds + start + 1.8 * sin(across * gathers + start));
    return clamp(light ** 2 * (0.86 - 0.5 * y) + 0.05 + 0.12 * (1 - y));
  };
}

/** A closed curtain in narrow pleats, for the header. It sinks into the page at the bottom. */
export const pleats: Picture = (x, y) => {
  const across = x + 0.004 * sin(y * 4 + x * 9);
  const pleat = 0.5 + 0.5 * sin(across * 150 + 2.2 * sin(across * 23));
  const breadth = 0.6 + 0.4 * sin(across * 9 + 1);
  return (0.12 + 0.88 * pleat ** 2.2 * breadth) * (1 - y) ** 0.8;
};

export function scallops([a, b]: Variation): Picture {
  const across = 2 + floor(a * 3);
  const rings = 2 + floor(b * 3);
  const width = 1 / across;
  const radius = width / 2;
  const drop = width / 4;
  return (x, y) => {
    // From the bottom row up, because each row lies over the one below it.
    for (let row = Math.ceil((y + radius) / drop); row >= -1; row--) {
      const shift = row % 2 === 0 ? 0 : radius;
      const right = ((x + shift) % width) - radius;
      const distance = hypot(right, y - row * drop) / radius;
      if (distance < 1) {
        const ring = distance * rings;
        return clamp(0.08 + 0.8 * (ring - floor(ring)) ** 1.5 + 0.14 * (1 - y));
      }
    }
    return 0.1;
  };
}

export function spotlights([a, b, c, d]: Variation): Picture {
  const count = 2 + floor(a * 3);
  const source = 0.15 + 0.7 * b;
  // Aimed at the middle of the stage, wherever the lamps hang.
  const spread = 0.7 + 0.3 * c;
  const beams = Array.from(
    { length: count },
    (_, index) => 0.5 + spread * (index / (count - 1) - 0.5),
  );
  const width = 0.06 + 0.04 * d;
  return (x, y) => {
    let light = 0.05 + 0.1 * y;
    for (const end of beams) {
      const center = source + (end - source) * (y + 0.1) * 1.15;
      const half = 0.015 + width * (y + 0.1);
      light += 0.5 * exp(-(((x - center) / half) ** 2)) * (1 - 0.35 * y);
    }
    light += 0.75 * exp(-hypot(x - source, y + 0.02) * 9);
    return clamp(light);
  };
}
