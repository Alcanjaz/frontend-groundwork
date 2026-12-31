import type { ReactNode } from "react";

import { Artwork } from "./artwork";
import { curtain } from "./pictures";

// Shared by the page and its loading state, so that nothing moves when the bands arrive.

export const grid = "grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3";

export const bar = "flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center";

/**
 * Always room for three lines, which a description takes on the narrowest covers. The loading state
 * can't know how many lines there will be.
 */
export const descriptionBox = "mt-3 min-h-15 text-sm";

const folds = curtain([0.54, 0.57, 0, 0]);

/** The curtain, less bright than on a cover, so that the title stays easy to read. */
const backdrop = (x: number, y: number) => 0.37 * folds(x * 1.5, y * 0.8);

export function Page({ children }: { children: ReactNode }) {
  return (
    <main>
      <header className="relative isolate text-chart-5">
        <Artwork
          name="header"
          picture={backdrop}
          className="absolute inset-0 -z-10 from-chart-2 to-chart-1"
        />
        <div className="mx-auto max-w-7xl px-4 pt-24 pb-6 sm:px-6 sm:pt-36 sm:pb-8 lg:px-8">
          <h1 className="text-[clamp(2.25rem,11vw,5.75rem)] leading-[1.04]">Band browser</h1>
          <p className="mt-3 text-pretty">Invented bands, and the records they never made.</p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-16 sm:px-6 sm:pt-8 lg:px-8">
        {children}
      </div>
    </main>
  );
}
