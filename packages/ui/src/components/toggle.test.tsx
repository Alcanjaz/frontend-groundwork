import { expect, test } from "vitest";
import { render } from "vitest-browser-react";

import { Toggle } from "./toggle";

test("a toggle switches on and off", async () => {
  const screen = await render(<Toggle>Favourite</Toggle>);
  const toggle = screen.getByRole("button", { name: "Favourite" });

  await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
  await toggle.click();
  await expect.element(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.click();
  await expect.element(toggle).toHaveAttribute("aria-pressed", "false");
});
