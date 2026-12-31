import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test(`the site opens in light when the system prefers ${colorScheme}`, async ({ browser }) => {
    // Without JavaScript, so this is what the server sent: nothing can turn light later.
    const context = await browser.newContext({ colorScheme, javaScriptEnabled: false });
    const page = await context.newPage();
    for (const address of ["/", "/design-system", "/nothing-here"]) {
      await page.goto(address);
      await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
      await expect(page.locator("body")).toHaveCSS("background-color", "oklch(1 0 0)");
    }
    await context.close();
  });
}

test("titles and text use the theme's font, served from the site", async ({ page, baseURL }) => {
  const fonts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "font") fonts.push(request.url());
  });
  await page.goto("/design-system", { waitUntil: "networkidle" });

  await expect(page.locator("body")).toHaveCSS("font-family", /^"Geist Variable"/);
  const titles = await page.locator("h1, h2, h3, [data-slot=card-title]").evaluateAll((elements) =>
    elements.map((element) => {
      const { fontFamily, fontWeight } = getComputedStyle(element);
      return `${fontFamily} ${fontWeight}`;
    }),
  );
  expect(new Set(titles)).toEqual(new Set(['"Geist Variable", sans-serif 600']));

  expect(fonts.some((url) => url.includes("geist"))).toBe(true);
  expect(fonts.filter((url) => !url.startsWith(`${baseURL}/`))).toEqual([]);
});
