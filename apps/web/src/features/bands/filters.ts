import type { Band } from "./bands";

/** What the URL holds. An unused filter is left out, so that the plain address stays plain. */
export type Filters = {
  search?: string;
  genres?: string[];
};

/**
 * Makes filters out of whatever is in the URL, dropping what it can't use.
 * The router reads `?search=1999` as a number and a single `?genres=rock` as a string.
 */
export function parseFilters(params: Record<string, unknown>): Filters {
  const search = toText(params.search);
  // `?genres=rock,pop` works too.
  const genres = [params.genres].flat().flatMap((genre) => toText(genre).split(","));
  const chosen = unique(genres.map((genre) => genre.trim())).filter((genre) => genre !== "");
  // Unused ones are undefined, not missing: the router fills in what is missing from the raw URL.
  return {
    search: search === "" ? undefined : search,
    genres: chosen.length === 0 ? undefined : chosen,
  };
}

function toText(value: unknown) {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean"
    ? String(value).trim()
    : "";
}

/** Bands in any of the genres whose name, album or genre contains the search. */
export function filterBands(bands: Band[], { search = "", genres = [] }: Filters) {
  const text = search.toLowerCase();
  return bands.filter(
    (band) =>
      (genres.length === 0 || genres.includes(band.genre.toLowerCase())) &&
      [band.name, band.album, band.genre].some((field) => field.toLowerCase().includes(text)),
  );
}

/** Every genre once, in lower case, as in the URL. */
export function listGenres(bands: Band[]) {
  return unique(bands.map((band) => band.genre)).toSorted((a, b) => a.localeCompare(b));
}

function unique(genres: string[]) {
  return [...new Set(genres.map((genre) => genre.toLowerCase()))];
}
