import { expect, type Page, test } from "@playwright/test";

const background = (page: Page) =>
  page.locator("body").evaluate((body) => getComputedStyle(body).backgroundColor);

for (const colorScheme of ["light", "dark"] as const) {
  test(`the site opens in dark when the system prefers ${colorScheme}`, async ({ browser }) => {
    // Without JavaScript, so this is what the server sent: nothing can turn dark later.
    const context = await browser.newContext({ colorScheme, javaScriptEnabled: false });
    const page = await context.newPage();
    for (const address of ["/", "/design-system", "/nothing-here"]) {
      await page.goto(address);
      await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
      expect(await background(page)).toBe("oklch(0.2 0.07 5)");
    }
    await context.close();
  });
}

test("titles and text use the theme's fonts, served from the site", async ({ page, baseURL }) => {
  const fonts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "font") fonts.push(request.url());
  });
  await page.goto("/design-system", { waitUntil: "networkidle" });

  await expect(page.locator("body")).toHaveCSS("font-family", /^"Figtree Variable"/);
  const titles = await page.locator("h1, h2, h3, [data-slot=card-title]").evaluateAll((elements) =>
    elements.map((element) => {
      const { fontFamily, fontWeight, fontSynthesisWeight } = getComputedStyle(element);
      return `${fontFamily} ${fontWeight} ${fontSynthesisWeight}`;
    }),
  );
  expect(new Set(titles)).toEqual(new Set(["Chonburi, serif 400 none"]));

  expect(fonts.some((url) => url.includes("figtree"))).toBe(true);
  expect(fonts.some((url) => url.includes("chonburi"))).toBe(true);
  expect(fonts.filter((url) => !url.startsWith(`${baseURL}/`))).toEqual([]);
});

test("the grain is behind the content, and 0 turns it off", async ({ page }) => {
  await page.goto("/");
  const grain = () =>
    page.evaluate(() => {
      const { opacity, zIndex, pointerEvents } = getComputedStyle(document.body, "::before");
      return { opacity: Number(opacity), zIndex, pointerEvents };
    });
  expect(await grain()).toEqual({ opacity: 0.2, zIndex: "-1", pointerEvents: "none" });

  await page.evaluate(() => document.documentElement.style.setProperty("--grain", "0"));
  expect((await grain()).opacity).toBe(0);
});
