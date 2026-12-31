import { createFileRoute } from "@tanstack/react-router";

import { BandBrowser } from "@/features/bands/band-browser";
import { getBands } from "@/features/bands/bands";
import { type Filters, parseFilters } from "@/features/bands/filters";
import { BandBrowserLoading } from "@/features/bands/loading";

export const Route = createFileRoute("/")({
  validateSearch: parseFilters,
  loader: () => getBands(),
  // The bands change only with a deploy, so filtering never asks the server for them again.
  staleTime: Infinity,
  pendingComponent: BandBrowserLoading,
  component: Home,
});

function Home() {
  const bands = Route.useLoaderData();
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <BandBrowser
      bands={bands}
      filters={filters}
      onFilter={(change: Filters) =>
        void navigate({
          search: (current) => parseFilters({ ...current, ...change }),
          replace: true,
          resetScroll: false,
        })
      }
    />
  );
}
