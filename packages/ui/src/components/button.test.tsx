import axe from "axe-core";
import { afterEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";

import "../styles/globals.css";
import { Button } from "./button";

afterEach(() => document.documentElement.classList.remove("dark"));

test("a button responds to a click and uses the theme", async () => {
  const onClick = vi.fn<() => void>();
  const screen = await render(<Button onClick={onClick}>Save</Button>);
  const button = screen.getByRole("button", { name: "Save" });

  await button.click();
  expect(onClick).toHaveBeenCalledOnce();
  await expect.element(button).toHaveStyle({ height: "32px" });
});

test("a disabled button can't be used", async () => {
  const screen = await render(<Button disabled>Save</Button>);
  await expect.element(screen.getByRole("button", { name: "Save" })).toBeDisabled();
});

// The examples only check the button at rest, and its background is stronger under the pointer.
describe.each(["light", "dark"])("in %s mode", (mode) => {
  test.each(["bg-background", "bg-card", "bg-muted/50"])(
    "a destructive button stays readable under the pointer on %s",
    async (surface) => {
      document.documentElement.classList.toggle("dark", mode === "dark");
      const screen = await render(
        <div className="bg-card">
          <div className={`p-4 ${surface}`}>
            <Button variant="destructive">Delete</Button>
          </div>
        </div>,
      );
      const button = screen.getByRole("button", { name: "Delete" });
      const atRest = getComputedStyle(button.element()).backgroundColor;

      await button.hover();
      await Promise.all(
        button
          .element()
          .getAnimations()
          .map((animation) => animation.finished),
      );
      expect(getComputedStyle(button.element()).backgroundColor).not.toBe(atRest);

      const { passes, violations } = await axe.run(button.element(), {
        runOnly: ["color-contrast"],
      });
      expect(violations.flatMap(({ nodes }) => nodes.map((node) => node.failureSummary))).toEqual(
        [],
      );
      expect(passes).toHaveLength(1);
    },
  );
});
