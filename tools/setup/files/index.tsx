import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="mx-auto flex min-h-svh max-w-xl flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Ready to build</h1>
      <p className="text-pretty text-muted-foreground">
        Edit{" "}
        <code className="font-mono text-sm text-foreground">apps/web/src/routes/index.tsx</code> to
        replace this page.
      </p>
    </main>
  );
}
