import type { ComponentType } from "react";

import * as screenExamples from "./screen.examples";
import { Colours, Corners, Ramp, Type } from "./theme.examples";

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

// What a component looks like comes before its other examples, and its disabled state after them.
const order = ["Default", "Variants", "", "Disabled"];

const placeOf = (name: string) => order.indexOf(order.includes(name) ? name : "");

// The rest is in order of name. The dev server and the browser list a module's exports in different
// orders, so without a fixed one, React would find a different page in the browser than the server sent.
function sortExamples(examples: Examples): Examples {
  return Object.fromEntries(
    Object.entries(examples).toSorted(([a], [b]) => placeOf(a) - placeOf(b) || (a < b ? -1 : 1)),
  );
}

export { Ramp };

// Listed here because their order matters. Add a new part of the theme to the list.
export const theme = toGroup("theme", { Colours, Type, Corners });

/** Every component's examples. A new examples file appears here by itself. */
export const components = Object.entries(
  import.meta.glob<Examples>("./components/*.examples.tsx", { eager: true }),
).map(([path, examples]) =>
  toGroup(path.replace("./components/", "").replace(".examples.tsx", ""), sortExamples(examples)),
);

/** The components used together, in scenes. */
export const scenes = toGroup("scenes", sortExamples(screenExamples));
