import { useRouter } from "@tanstack/react-router";
import { Button } from "@workspace/ui/components/button";

/** Shown in place of a page that fails to load or to render. */
export function LoadError() {
  const router = useRouter();

  return (
    <main className="mx-auto flex min-h-svh max-w-xl flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-2xl">This page didn’t load</h1>
      <p className="text-pretty text-muted-foreground">
        Check your connection and try again. If it still doesn’t load, the problem is on our side.
      </p>
      <Button variant="outline" onClick={() => void router.invalidate()}>
        Try again
      </Button>
    </main>
  );
}
