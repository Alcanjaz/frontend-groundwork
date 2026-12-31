import { createFileRoute, Link } from "@tanstack/react-router";
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group";
import { components, screen, theme, type ExampleGroup } from "@workspace/ui/examples";
import { type ReactNode, useLayoutEffect, useState } from "react";

import { defaultMode } from "@/default-mode";

// Shows every examples file in packages/ui, so a new component needs no change here.
// To remove the page, delete this file and e2e/design-system.spec.ts.
export const Route = createFileRoute("/design-system")({
  head: () => ({
    meta: [{ title: "Design system" }, { name: "robots", content: "noindex" }],
  }),
  component: DesignSystem,
});

function DesignSystem() {
  const [mode, setMode] = useState<string>(defaultMode);

  // On <html>, so that anything rendered outside this page's element follows it too. A layout effect, so
  // that the next page is never shown in this page's mode.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", mode === "dark");
    return () => void root.classList.toggle("dark", defaultMode === "dark");
  }, [mode]);

  return (
    <>
      <header className="sticky top-0 z-20 border-b bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="inline-flex min-h-11 min-w-11 items-center text-sm font-semibold underline-offset-4 hover:underline"
          >
            Home
          </Link>
          <ToggleGroup
            variant="outline"
            spacing={0}
            value={[mode]}
            // Pressing the chosen mode again would leave none, so keep it.
            onValueChange={([next]) => setMode(next ?? mode)}
            aria-label="Colour mode"
          >
            <ToggleGroupItem value="light">Light</ToggleGroupItem>
            <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6">
        <h1 className="text-3xl">Design system</h1>
        <Section title={theme.title}>
          <Examples group={theme} />
        </Section>
        <Section title="Components">
          {components.map((group) => (
            <section key={group.title} className="space-y-4">
              <h3 className="text-lg">{group.title}</h3>
              <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
                <Examples group={group} />
              </div>
            </section>
          ))}
        </Section>
        <Section title={screen.title}>
          <Examples group={screen} />
        </Section>
      </main>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-10 border-t pt-8">
      <h2 className="text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function Examples({ group }: { group: ExampleGroup }) {
  return group.examples.map(({ label, Example }) => (
    <figure key={label} className="min-w-0 space-y-3">
      <figcaption className="text-sm text-muted-foreground">{label}</figcaption>
      <Example />
    </figure>
  ));
}
