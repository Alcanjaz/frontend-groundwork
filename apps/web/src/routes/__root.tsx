import { createRootRoute, HeadContent, Link, Scripts } from "@tanstack/react-router";
import { buttonVariants } from "@workspace/ui/components/button";
import type { ReactNode } from "react";

import { defaultMode } from "@/default-mode";
import { linkPreview } from "@/template";

import styles from "@workspace/ui/globals.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "color-scheme", content: defaultMode },
      { title: "Frontend groundwork" },
      { name: "description", content: "A frontend template, ready to deploy." },
      ...linkPreview,
    ],
    links: [
      { rel: "stylesheet", href: styles },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
  }),
  notFoundComponent: NotFound,
  shellComponent: Document,
});

function Document({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={defaultMode === "dark" ? "dark" : undefined}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-xl flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-2xl">Page not found</h1>
      <p className="text-muted-foreground">There is nothing at this address.</p>
      <Link to="/" className={buttonVariants({ variant: "outline" })}>
        Go to the home page
      </Link>
    </main>
  );
}
