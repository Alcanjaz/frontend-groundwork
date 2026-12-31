import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";

import "../styles/globals.css";
import { Button } from "./button";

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
