import { createServerFn } from "@tanstack/react-start";

import bands from "./bands.json";

export type Band = {
  id: string;
  name: string;
  album: string;
  genre: string;
  description: string;
};

/**
 * Runs in the Worker. The data is bundled with the server's code, because there is no disk to read
 * it from, and it never reaches the browser's code.
 */
export const getBands = createServerFn({ method: "GET" }).handler((): Band[] =>
  bands.map((band) => ({
    ...band,
    description: band.description ?? "No additional information available.",
  })),
);
