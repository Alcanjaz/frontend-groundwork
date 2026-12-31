import { Skeleton } from "./skeleton";

export function ListItem() {
  return (
    <div className="flex items-center gap-3">
      <output className="sr-only">Loading the artist</output>
      <Skeleton className="size-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}

export function Picture() {
  return (
    <div className="max-w-60 space-y-3">
      <output className="sr-only">Loading the record</output>
      <Skeleton className="aspect-square w-full rounded-sm" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}
