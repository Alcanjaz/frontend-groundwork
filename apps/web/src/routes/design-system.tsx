import { createFileRoute, Link } from "@tanstack/react-router";
import { ToggleGroup, ToggleGroupItem } from "@workspace/ui/components/toggle-group";
import { components, type ExampleGroup, Ramp, scenes, theme } from "@workspace/ui/examples";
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

const column = "mx-auto max-w-7xl px-5 sm:px-8";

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
      <header className="sticky top-0 z-20 bg-background">
        <div className={`${column} flex items-center justify-between gap-4 py-3`}>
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
      <main>
        <div className={`${column} pt-28 pb-10 sm:pt-44 sm:pb-14`}>
          {/* On a phone it takes two lines, so that it can be large there too. */}
          <h1 className="text-[21vw] leading-[0.9] sm:text-[min(11.2vw,9.5rem)] sm:leading-none">
            Design system
          </h1>
        </div>
        <Ramp />
        <div className={`${column} space-y-32 pt-24 pb-32 sm:space-y-48 sm:pt-40`}>
          <Section title={scenes.title}>
            <div className="space-y-24 sm:space-y-40">
              {scenes.examples.map(({ label, Example }) => (
                <Example key={label} />
              ))}
            </div>
          </Section>
          <Section title={theme.title}>
            <div className="space-y-20 sm:space-y-28">
              <Examples group={theme} />
            </div>
          </Section>
          <Section title="Components">
            <div className="space-y-20 sm:space-y-28">
              {components.map((group) => (
                <section key={group.title} className="grid gap-x-6 gap-y-8 lg:grid-cols-4">
                  <h3 className="text-2xl">{group.title}</h3>
                  <div className="grid gap-x-16 gap-y-12 md:grid-cols-2 lg:col-span-3">
                    <Examples group={group} />
                  </div>
                </section>
              ))}
            </div>
          </Section>
        </div>
      </main>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-12 text-[clamp(2.25rem,7vw,5.75rem)] leading-none sm:mb-20">{title}</h2>
      {children}
    </section>
  );
}

function Examples({ group }: { group: ExampleGroup }) {
  return group.examples.map(({ label, Example }) => (
    <figure key={label} className="min-w-0 space-y-4">
      <figcaption className="text-sm text-muted-foreground">{label}</figcaption>
      <Example />
    </figure>
  ));
}
