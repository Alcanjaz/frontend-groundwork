import axe from "axe-core";
import { afterEach, describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";

import { components, Ramp, scenes, theme } from "./examples";
import { Colours } from "./theme.examples";

import "./styles/globals.css";

const files = Object.keys(import.meta.glob("./components/*.tsx"));
const examples = [
  { name: "Theme: Ramp", Example: Ramp },
  ...[theme, ...components, scenes].flatMap((group) =>
    group.examples.map(({ label, Example }) => ({ name: `${group.title}: ${label}`, Example })),
  ),
];

afterEach(() => document.documentElement.classList.remove("dark"));

test("every component has examples", () => {
  const withoutExamples = files
    .filter((file) => !/\.(examples|test)\.tsx$/.test(file))
    .filter((file) => !files.includes(file.replace(".tsx", ".examples.tsx")));

  expect(withoutExamples).toEqual([]);
  expect(components.filter((group) => group.examples.length === 0)).toEqual([]);
});

test("what a component looks like comes first, and its disabled state last", () => {
  for (const { title, examples: own } of components) {
    const labels = own.map(({ label }) => label);
    const first = ["Default", "Variants"].find((label) => labels.includes(label));
    if (first) expect(labels[0], title).toBe(first);
    if (labels.includes("Disabled")) expect(labels.at(-1), title).toBe("Disabled");
  }
});

describe.each(["light", "dark"])("in %s mode", (mode) => {
  test("a colour that is the same as another one is shown once", async () => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    const { container } = await render(<Colours />);
    const shown = [...container.querySelectorAll("*")]
      .filter((element) => element.checkVisibility())
      .map((element) => getComputedStyle(element).backgroundColor)
      .filter((colour) => colour !== "rgba(0, 0, 0, 0)");
    expect(shown.length).toBeGreaterThan(1);
    expect(shown).toEqual([...new Set(shown)]);
  });

  test.each(examples)("$name", async ({ Example }) => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    const { container } = await render(<Example />);
    expect(container).not.toBeEmptyDOMElement();

    const { violations } = await axe.run(container);
    const problems = violations.flatMap(({ id, nodes }) =>
      nodes.map((node) => `${id}: ${node.html}\n${node.failureSummary}`),
    );
    expect(problems).toEqual([]);
  });
});
