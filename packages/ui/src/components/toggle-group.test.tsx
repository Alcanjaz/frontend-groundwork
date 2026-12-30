import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";

import "../styles/globals.css";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

test("choosing an option replaces the one before it", async () => {
  const onValueChange = vi.fn<(value: string[]) => void>();
  const screen = await render(
    <ToggleGroup
      defaultValue={["day"]}
      onValueChange={(value) => onValueChange(value)}
      aria-label="Length of the loan"
    >
      <ToggleGroupItem value="day">Day</ToggleGroupItem>
      <ToggleGroupItem value="week">Week</ToggleGroupItem>
    </ToggleGroup>,
  );

  await screen.getByRole("button", { name: "Week" }).click();
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["week"]);
  await expect.element(screen.getByRole("button", { name: "Week", pressed: true })).toBeVisible();
  await expect.element(screen.getByRole("button", { name: "Day", pressed: false })).toBeVisible();
});

test.each([
  { orientation: "horizontal", key: "{ArrowRight}" },
  { orientation: "vertical", key: "{ArrowDown}" },
] as const)("the arrow keys move along a $orientation group", async ({ orientation, key }) => {
  const screen = await render(
    <ToggleGroup orientation={orientation} aria-label="Sort by">
      <ToggleGroupItem value="near">Nearest</ToggleGroupItem>
      <ToggleGroupItem value="new">Newest</ToggleGroupItem>
    </ToggleGroup>,
  );

  await userEvent.tab();
  await expect.element(screen.getByRole("button", { name: "Nearest" })).toHaveFocus();
  await userEvent.keyboard(key);
  await expect.element(screen.getByRole("button", { name: "Newest" })).toHaveFocus();
});
