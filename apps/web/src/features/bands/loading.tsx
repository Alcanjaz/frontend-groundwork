import { Skeleton } from "@workspace/ui/components/skeleton";

import { bar, grid, Page } from "./layout";

/**
 * The page's outline, shown when the bands take a while to arrive. It has one row of albums: how high
 * a row is depends on the texts, so a second one would move when they arrive.
 */
export function BandBrowserLoading() {
  return (
    <Page>
      <output className="sr-only">Loading albums</output>
      <div className={bar}>
        <Skeleton className="h-11 rounded-full sm:w-72" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-11 w-14.5 rounded-full" />
          <Skeleton className="h-11 w-24 rounded-full" />
          <Skeleton className="h-11 w-17 rounded-full" />
          <Skeleton className="h-11 w-18 rounded-full" />
        </div>
        <Skeleton className="h-5 w-16 sm:ml-auto" />
      </div>
      <div className={grid}>
        {["", "", "max-md:hidden", "max-lg:hidden"].map((shown, index) => (
          <div key={index} className={shown}>
            <Skeleton className="aspect-square rounded-[3px]" />
            <Skeleton className="mt-4 h-6 w-2/3" />
            <Skeleton className="mt-1 h-5 w-1/2" />
          </div>
        ))}
      </div>
    </Page>
  );
}
