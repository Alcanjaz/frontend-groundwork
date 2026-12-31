import axe from "axe-core";
import { afterEach, describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";

import { components, screen, theme } from "./examples";

import "./styles/globals.css";

const files = Object.keys(import.meta.glob("./components/*.tsx"));
const examples = [theme, ...components, screen].flatMap((group) =>
  group.examples.map((example) => ({ ...example, name: `${group.title}: ${example.label}` })),
);

afterEach(() => document.documentElement.classList.remove("dark"));

test("every component has examples", () => {
  const withoutExamples = files
    .filter((file) => !/\.(examples|test)\.tsx$/.test(file))
    .filter((file) => !files.includes(file.replace(".tsx", ".examples.tsx")));

  expect(withoutExamples).toEqual([]);
  expect(components.filter((group) => group.examples.length === 0)).toEqual([]);
});

describe.each(["light", "dark"])("in %s mode", (mode) => {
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
