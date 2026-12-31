import { Skeleton } from "@workspace/ui/components/skeleton";

import { bar, descriptionBox, grid, Page } from "./layout";

/** The page's outline, as large as the page itself, shown when the bands take a while to arrive. */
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
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index}>
            <Skeleton className="aspect-square rounded-lg" />
            <Skeleton className="mt-4 h-6.5 w-1/2" />
            <Skeleton className="mt-1 h-5 w-1/3" />
            {/* Of the first six albums, the first and the fifth have a description. */}
            {index % 4 === 0 && <Skeleton className={descriptionBox} />}
          </div>
        ))}
      </div>
    </Page>
  );
}
