import type { ReactNode } from "react";

// Shared by the page and its loading state, so that nothing moves when the bands arrive.

export const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">Band browser</h1>
      {children}
    </main>
  );
}
