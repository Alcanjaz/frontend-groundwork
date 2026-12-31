import { expect, test } from "@playwright/test";

test("a link to the site has a preview with an image", async ({ page, request }) => {
  await page.goto("/");
  const property = (name: string) =>
    page.locator(`meta[property="${name}"]`).getAttribute("content");
  expect(await property("og:title")).toBe(await page.title());
  expect(await property("og:description")).toBe(
    await page.locator('meta[name="description"]').getAttribute("content"),
  );

  // The address is the live site's, so ask this one for the same file.
  const image = await request.get(new URL((await property("og:image")) ?? "").pathname);
  expect(image.headers()["content-type"]).toBe("image/png");
  // A PNG says its size in its first bytes.
  const bytes = await image.body();
  expect(String(bytes.readUInt32BE(16))).toBe(await property("og:image:width"));
  expect(String(bytes.readUInt32BE(20))).toBe(await property("og:image:height"));
});

test("the home page leads to the template's code and its design system", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Code on GitHub" })).toHaveAttribute(
    "href",
    "https://github.com/Alcanjaz/frontend-groundwork",
  );
  await page.getByRole("link", { name: "Design system" }).click();
  await expect(page).toHaveURL("/design-system");
});
