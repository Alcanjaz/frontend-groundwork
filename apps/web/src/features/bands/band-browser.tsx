import { Button } from "@workspace/ui/components/button";
import { useRef } from "react";

import type { Band } from "./bands";
import { Cover } from "./cover";
import { filterBands, type Filters, listGenres } from "./filters";
import { GenreFilter } from "./genre-filter";
import { bar, grid, Page } from "./layout";
import { SearchField } from "./search-field";

/** The page. The route owns the filters, because they live in the URL. */
export function BandBrowser({
  bands,
  filters,
  onFilter,
}: {
  bands: Band[];
  filters: Filters;
  onFilter: (change: Filters) => void;
}) {
  const results = useRef<HTMLElement>(null);
  const { search = "", genres = [] } = filters;
  const found = filterBands(bands, filters);

  const clear = () => {
    onFilter({ search: "", genres: [] });
    // The button is about to go, and the keyboard's place on the page with it.
    results.current?.focus({ preventScroll: true });
  };

  return (
    <Page>
      <search className={bar}>
        <SearchField search={search} onSearch={(next) => onFilter({ search: next })} />
        <GenreFilter
          genres={listGenres(bands)}
          chosen={genres}
          onChoose={(next) => onFilter({ genres: next })}
        />
        <output className="text-sm text-muted-foreground tabular-nums sm:ml-auto">
          {found.length === 1 ? "1 album" : `${found.length} albums`}
        </output>
      </search>
      <section ref={results} tabIndex={-1} aria-label="Albums" className="outline-none">
        {found.length > 0 ? (
          <ul className={grid}>
            {found.map((band) => (
              <li key={band.id}>
                <Album band={band} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-16 text-center">
            <h2 className="text-lg">No results</h2>
            <p className="max-w-sm text-sm text-pretty break-words text-muted-foreground">
              {search === ""
                ? "No albums match the chosen genres."
                : `No albums match “${search}”. Try a different term or clear the filters.`}
            </p>
            <Button variant="outline" onClick={clear}>
              Clear filters
            </Button>
          </div>
        )}
      </section>
    </Page>
  );
}

function Album({ band }: { band: Band }) {
  return (
    <>
      <Cover band={band} />
      <h2 className="mt-4 text-lg leading-6 break-words sm:text-[1.3125rem]">{band.name}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {/* On a phone the genre has a line of its own, because the two rarely fit on one. */}
        {band.album}{" "}
        <span aria-hidden="true" className="max-sm:hidden">
          ·
        </span>{" "}
        <span className="capitalize max-sm:block">{band.genre}</span>
      </p>
      {band.description && (
        <p className="mt-2 text-sm text-pretty text-muted-foreground">{band.description}</p>
      )}
    </>
  );
}
