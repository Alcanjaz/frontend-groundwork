import { expect, test } from "@playwright/test";

test("the home page is rendered on the server", async ({ request }) => {
  const response = await request.get("/");
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain("Frontend groundwork</h1>");
});

test("the home page loads with its styles and without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Frontend groundwork");
  // 36px is the height of the large button, so the theme's CSS has loaded.
  await expect(page.getByRole("link", { name: "View the source" })).toHaveCSS("height", "36px");
  expect(errors).toEqual([]);
});

test("an unknown address returns 404 and leads back home", async ({ page }) => {
  const response = await page.goto("/nothing-here");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page).toHaveURL("/");
});
