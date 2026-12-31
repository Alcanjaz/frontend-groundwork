import type { ReactNode } from "react";

import { AboutTheTemplate } from "@/template";

import { Artwork } from "./artwork";
import { pleats } from "./pictures";

// Shared by the page and its loading state, so that nothing moves when the bands arrive.

export const bar = "flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center";

export const grid =
  "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 md:grid-cols-3 lg:grid-cols-4";

const column = "mx-auto max-w-7xl px-5 sm:px-8";

export function Page({ children }: { children: ReactNode }) {
  return (
    <main>
      <header className="relative isolate text-chart-5">
        <Artwork
          name="header"
          picture={pleats}
          brightest={0.32}
          className="absolute inset-0 -z-10 from-chart-2 to-chart-1"
        />
        <div className={`${column} pt-28 pb-10 sm:pt-44 sm:pb-14`}>
          <h1 className="text-[clamp(2.25rem,11vw,5.75rem)] leading-none">Band browser</h1>
          <p className="mt-4 text-pretty text-chart-5/85">
            Invented bands, and the records they never made.
          </p>
          <AboutTheTemplate />
        </div>
      </header>
      <div className={`${column} space-y-10 pt-8 pb-24`}>{children}</div>
    </main>
  );
}
