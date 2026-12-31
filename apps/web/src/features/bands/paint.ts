/**
 * A picture as brightness: 0 is the darkest of the theme's chart colours and 1 the lightest.
 * x and y go from 0 to 1, from the top left.
 */
export type Picture = (x: number, y: number) => number;

/** Dimmed, no dot is brighter than this, however strong the grain, so that text on it stays readable. */
const dimmedBrightness = 0.42;
const dimmedGrain = 0.6;

/** How long to paint before the browser gets a turn, in milliseconds. */
const slice = 8;

/** The colours between the darkest and the lightest one. */
const steps = 1024;

type Look = { colors: string[]; grain: number };

const waiting = new Map<HTMLCanvasElement, Iterator<void>>();
const painted = new Map<string, { version: string; image: ImageData }>();

/**
 * Keeps a canvas painted at the size it is shown, with the theme's chart colours and grain.
 * A picture is painted once: showing it again under the same name, after filtering, is immediate.
 */
export function keepPainted(
  canvas: HTMLCanvasElement,
  { name, picture, dimmed }: { name: string; picture: Picture; dimmed: boolean },
) {
  // It also reports the first size, before the browser draws the page.
  const observer = new ResizeObserver(() => {
    const scale = Math.min(Math.max(devicePixelRatio, 1), 2);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (width === 0 || height === 0) return;
    const look = readLook(canvas);
    const version = JSON.stringify([width, height, scale, look]);
    const ready = painted.get(name);
    if (ready?.version === version) {
      waiting.delete(canvas);
      show(canvas, ready.image);
      return;
    }
    if (waiting.size === 0) setTimeout(work);
    waiting.set(
      canvas,
      paint(canvas, { name, version, width, height, scale, look, picture, dimmed }),
    );
  });
  observer.observe(canvas);
  return () => {
    observer.disconnect();
    waiting.delete(canvas);
  };
}

/** Paints for a moment, in the order the canvases came, and leaves the rest for later. */
function work() {
  const end = performance.now() + slice;
  for (const [canvas, rows] of waiting) {
    while (!rows.next().done) {
      if (performance.now() > end) {
        setTimeout(work);
        return;
      }
    }
    waiting.delete(canvas);
  }
}

/** Paints a picture row by row, and shows it when it is complete. */
function* paint(
  canvas: HTMLCanvasElement,
  job: {
    name: string;
    version: string;
    width: number;
    height: number;
    scale: number;
    look: Look;
    picture: Picture;
    dimmed: boolean;
  },
) {
  const { name, version, width, height, scale, look, picture, dimmed } = job;
  const brightest = dimmed ? dimmedBrightness : 1;
  const grain = look.grain * 0.0042 * (dimmed ? dimmedGrain : 1);
  const palette = mixPalette(look.colors);
  const image = new ImageData(width, height);
  const pixels = new Uint32Array(image.data.buffer);
  // One speck is one CSS pixel, so that the grain is as coarse on every screen.
  const specks = new Float32Array(Math.ceil(width / scale));
  let noise = 7;
  let speckRow = -1;
  for (let row = 0; row < height; row++) {
    if (speckRow !== Math.floor(row / scale)) {
      speckRow = Math.floor(row / scale);
      for (let index = 0; index < specks.length; index++) {
        // The sum of two random numbers, so that strong specks are rarer than faint ones.
        const first = advance(noise);
        noise = advance(first);
        specks[index] = ((first + noise) / 2 ** 32 - 1) * grain;
      }
    }
    for (let column = 0; column < width; column++) {
      const light = brightest * picture((column + 0.5) / width, (row + 0.5) / height);
      const speck = specks[Math.floor(column / scale)] ?? 0;
      pixels[row * width + column] =
        palette[Math.round(clamp(light + speck, brightest) * (steps - 1))] ?? 0;
    }
    yield;
  }
  const first = !painted.has(name);
  painted.set(name, { version, image });
  show(canvas, image);
  if (first) canvas.animate({ opacity: [0, 1] }, { duration: 300, easing: "ease-out" });
}

function show(canvas: HTMLCanvasElement, image: ImageData) {
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext("2d")?.putImageData(image, 0, 0);
}

function readLook(element: Element): Look {
  const style = getComputedStyle(element);
  return {
    colors: [1, 2, 3, 4, 5].map((number) => style.getPropertyValue(`--chart-${number}`)),
    // A theme without grain doesn't set it.
    grain: Number(style.getPropertyValue("--grain")),
  };
}

/** Mixes the colours into one smooth run, ready to copy into an image. */
function mixPalette(colors: string[]) {
  const canvas = document.createElement("canvas");
  canvas.width = steps;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return new Uint32Array(steps);
  for (let step = 0; step < steps; step++) {
    const place = (step / (steps - 1)) * (colors.length - 1);
    const from = Math.min(Math.floor(place), colors.length - 2);
    const share = (place - from) * 100;
    context.fillStyle = `color-mix(in oklab, ${colors[from]}, ${colors[from + 1]} ${share}%)`;
    context.fillRect(step, 0, 1, 1);
  }
  return new Uint32Array(context.getImageData(0, 0, steps, 1).data.buffer);
}

export function clamp(value: number, highest = 1) {
  return Math.min(Math.max(value, 0), highest);
}

/** One step of a linear congruential generator, on 32 bits. */
export function advance(state: number) {
  return (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
}
