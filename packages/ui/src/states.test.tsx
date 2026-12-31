import axe from "axe-core";
import type { ReactElement } from "react";
import { afterEach, describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";

import { Badge } from "./components/badge";
import { Button } from "./components/button";
import { Toggle } from "./components/toggle";

import "./styles/globals.css";

// The examples only check components at rest. This checks them under the pointer, where most have
// another background. `pressed` toggles are checked at rest too.
const controls: Record<string, ReactElement> = {
  "default button": <Button>Save</Button>,
  "outline button": <Button variant="outline">Save</Button>,
  "secondary button": <Button variant="secondary">Save</Button>,
  "ghost button": <Button variant="ghost">Save</Button>,
  "destructive button": <Button variant="destructive">Save</Button>,
  "default toggle": <Toggle>Save</Toggle>,
  "outline toggle": <Toggle variant="outline">Save</Toggle>,
  "pressed default toggle": <Toggle defaultPressed>Save</Toggle>,
  "pressed outline toggle": (
    <Toggle variant="outline" defaultPressed>
      Save
    </Toggle>
  ),
  "default badge": <Badge render={<a href="#top">Save</a>} />,
  "secondary badge": <Badge variant="secondary" render={<a href="#top">Save</a>} />,
  "destructive badge": <Badge variant="destructive" render={<a href="#top">Save</a>} />,
  "outline badge": <Badge variant="outline" render={<a href="#top">Save</a>} />,
  "ghost badge": <Badge variant="ghost" render={<a href="#top">Save</a>} />,
};

const surfaces = ["bg-background", "bg-card", "bg-muted/50"];

const background = (element: Element) => getComputedStyle(element).backgroundColor;

const settle = (element: Element) =>
  Promise.all(element.getAnimations().map((animation) => animation.finished));

/** Fails when the contrast is below 4.5:1, and also when axe can't work it out. */
async function expectReadable(element: Element) {
  const { passes, violations } = await axe.run(element, { runOnly: ["color-contrast"] });
  expect(violations.flatMap(({ nodes }) => nodes.map((node) => node.failureSummary))).toEqual([]);
  expect(passes).toHaveLength(1);
}

afterEach(() => document.documentElement.classList.remove("dark"));

describe.each(["light", "dark"])("in %s mode", (mode) => {
  describe.each(surfaces)("on %s", (surface) => {
    test.each(Object.entries(controls))("a %s stays readable", async (_name, control) => {
      document.documentElement.classList.toggle("dark", mode === "dark");
      const { container } = await render(
        <div className="bg-card">
          <div className={`p-4 ${surface}`}>{control}</div>
        </div>,
      );
      const element = page.elementLocator(container).getByText("Save");
      await expectReadable(element.element());

      const atRest = background(element.element());
      await element.hover();
      await settle(element.element());
      expect(background(element.element())).not.toBe(atRest);
      await expectReadable(element.element());
    });
  });

  test("a pressed toggle looks like the main button, and an unpressed one doesn't", async () => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    const screen = await render(
      <>
        <Button>Save</Button>
        <Toggle defaultPressed>On</Toggle>
        <Toggle>Off</Toggle>
      </>,
    );
    const primary = background(screen.getByText("Save").element());
    expect(background(screen.getByText("On").element())).toBe(primary);
    expect(background(screen.getByText("Off").element())).not.toBe(primary);
  });

  test("a focused outline button has a border in the ring colour", async () => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    const screen = await render(
      <>
        <Button variant="outline">Save</Button>
        <div className="border-ring">Ring</div>
      </>,
    );
    await userEvent.tab();
    const button = screen.getByText("Save").element();
    await settle(button);
    expect(getComputedStyle(button).borderTopColor).toBe(
      getComputedStyle(screen.getByText("Ring").element()).borderTopColor,
    );
  });

  test("a focused link has an outline in the full ring colour", async () => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    const screen = await render(
      <>
        <a href="#top">Home</a>
        <div className="border-ring">Ring</div>
      </>,
    );
    await userEvent.tab();
    const { outlineStyle, outlineColor } = getComputedStyle(screen.getByText("Home").element());
    expect(outlineStyle).not.toBe("none");
    expect(outlineColor).toBe(getComputedStyle(screen.getByText("Ring").element()).borderTopColor);
  });
});

test("a title never asks for a weight that its font doesn't have", async () => {
  const screen = await render(<h2 className="text-2xl">Your loans</h2>);
  const { fontFamily, fontWeight, fontSynthesisWeight } = getComputedStyle(
    screen.getByRole("heading").element(),
  );
  const name = fontFamily.split(",")[0]?.replaceAll('"', "");
  // "400", or "100 900" for a font with every weight in between.
  const weights = [...document.fonts]
    .filter((font) => font.family.replaceAll('"', "") === name)
    .map((font) => font.weight.split(" ").map(Number));
  expect(weights).not.toEqual([]);
  for (const range of weights) {
    expect(Number(fontWeight)).toBeGreaterThanOrEqual(Math.min(...range));
    expect(Number(fontWeight)).toBeLessThanOrEqual(Math.max(...range));
  }
  expect(fontSynthesisWeight).toBe("none");
});
