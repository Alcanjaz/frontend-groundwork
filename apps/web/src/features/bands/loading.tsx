import { Card, CardContent, CardHeader } from "@workspace/ui/components/card";
import { Skeleton } from "@workspace/ui/components/skeleton";

import { grid, Page } from "./layout";

/** The page's outline, shown when the bands take a while to arrive. */
export function BandBrowserLoading() {
  return (
    <Page>
      <output className="sr-only">Loading albums</output>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Skeleton className="h-11 rounded-full sm:w-72" />
        <Skeleton className="h-11 w-72 rounded-full" />
      </div>
      <div className={grid}>
        {Array.from({ length: 6 }, (_, index) => (
          <Card key={index} className="pt-0">
            <Skeleton className="aspect-3/2 rounded-none" />
            <CardHeader>
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4" />
            </CardContent>
          </Card>
        ))}
      </div>
    </Page>
  );
}
