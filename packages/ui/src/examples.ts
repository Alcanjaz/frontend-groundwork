import type { ComponentType } from "react";

import * as screenExamples from "./screen.examples";
import { Charts, ColouredText, Colours, Corners, Lines, Type } from "./theme.examples";

type Examples = Record<string, ComponentType>;

/** One examples file: its title, and each example in it with a label. */
export interface ExampleGroup {
  title: string;
  examples: { label: string; Example: ComponentType }[];
}

// "toggle-group" and "WithIcon" become "Toggle group" and "With icon".
function toLabel(name: string) {
  const words = name
    .replaceAll("-", " ")
    .replaceAll(/\B([A-Z])/g, " $1")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function toGroup(name: string, examples: Examples): ExampleGroup {
  return {
    title: toLabel(name),
    examples: Object.entries(examples).map(([key, Example]) => ({ label: toLabel(key), Example })),
  };
}

// The dev server and the browser list a module's exports in different orders. Without one fixed
// order, React would find a different page in the browser than the server sent.
function sortByName(examples: Examples): Examples {
  return Object.fromEntries(Object.entries(examples).toSorted(([a], [b]) => (a < b ? -1 : 1)));
}

// Listed here because their order matters. Add a new part of the theme to the list.
export const theme = toGroup("theme", { Colours, ColouredText, Lines, Charts, Type, Corners });

/** Every component's examples. A new examples file appears here by itself. */
export const components = Object.entries(
  import.meta.glob<Examples>("./components/*.examples.tsx", { eager: true }),
).map(([path, examples]) =>
  toGroup(path.replace("./components/", "").replace(".examples.tsx", ""), sortByName(examples)),
);

/** The components used together. */
export const screen = toGroup("together", sortByName(screenExamples));
