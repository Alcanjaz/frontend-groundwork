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

// Listed here because their order matters. Add a new part of the theme to the list.
export const theme = toGroup("theme", { Colours, ColouredText, Lines, Charts, Type, Corners });

/** Every component's examples. A new examples file appears here by itself. */
export const components = Object.entries(
  import.meta.glob<Examples>("./components/*.examples.tsx", { eager: true }),
).map(([path, examples]) =>
  toGroup(path.replace("./components/", "").replace(".examples.tsx", ""), examples),
);

/** The components used together. */
export const screen = toGroup("together", screenExamples);
