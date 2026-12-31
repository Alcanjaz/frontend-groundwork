import { createFileRoute } from "@tanstack/react-router";
import { buttonVariants } from "@workspace/ui/components/button";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="mx-auto flex min-h-svh max-w-xl flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Frontend groundwork</h1>
      <p className="text-pretty text-muted-foreground">
        TanStack Start, Tailwind and shadcn/ui, running on Cloudflare Workers. Edit{" "}
        <code className="font-mono text-sm text-foreground">apps/web/src/routes/index.tsx</code> to
        replace this page.
      </p>
      <a
        href="https://github.com/Alcanjaz/frontend-groundwork"
        className={buttonVariants({ size: "lg" })}
      >
        View the source
      </a>
    </main>
  );
}
