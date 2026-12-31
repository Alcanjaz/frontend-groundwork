import { expect, test } from "@playwright/test";

// A tablet, not a phone: it is as wide as a small computer, so only the finger tells them apart.
test.use({ viewport: { width: 1024, height: 1366 }, hasTouch: true, isMobile: true });

for (const address of ["/", "/design-system", "/nothing-here"]) {
  test(`on a touch screen, everything on ${address} is large enough to tap`, async ({ page }) => {
    await page.goto(address);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const controls = await page.locator("a, button, input").evaluateAll((elements) =>
      elements.map((element) => {
        const { width, height } = element.getBoundingClientRect();
        const name = element.getAttribute("aria-label") ?? element.textContent;
        return { name, size: Math.min(width, height) };
      }),
    );
    // The starter page of a project without the example has nothing to press.
    if (address !== "/") expect(controls).not.toEqual([]);
    expect(controls.filter(({ size }) => size < 44)).toEqual([]);
  });

  test(`on a touch screen, tapping twice quickly on ${address} doesn't zoom`, async ({ page }) => {
    await page.goto(address);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const actions = await page
      .locator("a, button, input")
      .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).touchAction));
    expect(actions.filter((action) => action !== "manipulation")).toEqual([]);
  });

  test(`on a touch screen, no field on ${address} makes iOS zoom in`, async ({ page }) => {
    await page.goto(address);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const sizes = await page
      .locator("input")
      .evaluateAll((inputs) => inputs.map((input) => parseFloat(getComputedStyle(input).fontSize)));
    expect(sizes.filter((size) => size < 16)).toEqual([]);
  });
}
