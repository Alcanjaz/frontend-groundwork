import { readdirSync } from "node:fs";

import { expect, type Page, test } from "@playwright/test";

import { defaultMode } from "../src/default-mode";

const componentFiles = readdirSync(
  new URL("../../../packages/ui/src/components", import.meta.url),
).filter((file) => file.endsWith(".examples.tsx"));

/** Opens an address and returns the code of every script the page asked for. */
async function loadScripts(page: Page, address: string) {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") scripts.push(response.text());
  });
  await page.goto(address, { waitUntil: "networkidle" });
  return (await Promise.all(scripts)).join("\n");
}

test("the page shows scenes, the theme and every component", async ({ page }) => {
  await page.goto("/design-system");
  for (const name of ["Scenes", "Theme", "Components"]) {
    await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
  }

  const names = componentFiles.map((file) =>
    file.replace(".examples.tsx", "").replaceAll("-", " "),
  );
  const components = page
    .getByRole("main")
    .locator("section", { has: page.getByRole("heading", { level: 2, name: "Components" }) });
  const headings = await components.getByRole("heading", { level: 3 }).allTextContents();
  expect(headings.map((heading) => heading.toLowerCase())).toEqual(names);
});

test("the page opens with the title and the chart colours, across the full width", async ({
  page,
}) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/design-system");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    const ramp = page.getByRole("list").filter({ hasText: "chart-1" });
    await expect(ramp).toBeInViewport();
    expect(await ramp.boundingBox()).toMatchObject({ x: 0, width });
  }
});

test("the browser finds the page as the server sent it", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/design-system", { waitUntil: "networkidle" });
  expect(errors).toEqual([]);
});

test("search engines are told to skip the page", async ({ request }) => {
  const html = await (await request.get("/design-system")).text();
  expect(html).toMatch(/<meta name="robots" content="noindex"/);
  expect(await (await request.get("/")).text()).not.toContain("noindex");
});

test("the page's code loads only when it is opened", async ({ page, context }) => {
  // Text from an example, so it is only in the design system's code.
  const text = "Side Street Saints";
  const home = await loadScripts(page, "/");
  expect(home).not.toBe("");
  expect(home).not.toContain(text);
  expect(await loadScripts(await context.newPage(), "/design-system")).toContain(text);
});

test("the switch changes the mode, and leaving the page resets it", async ({ page }) => {
  await page.goto("/design-system", { waitUntil: "networkidle" });
  const html = page.locator("html");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const background = () =>
    page.locator("body").evaluate((body) => getComputedStyle(body).backgroundColor);
  const [first, other] = defaultMode === "dark" ? ["Dark", "Light"] : ["Light", "Dark"];
  await expect(button(first)).toHaveAttribute("aria-pressed", "true");
  const atFirst = await background();

  await button(other).click();
  await expect(html).toHaveCSS("color-scheme", other.toLowerCase());
  expect(await background()).not.toBe(atFirst);

  // Pressing the chosen mode again keeps it.
  await button(other).click();
  await expect(button(other)).toHaveAttribute("aria-pressed", "true");
  await expect(html).toHaveCSS("color-scheme", other.toLowerCase());

  await page.getByRole("link", { name: "Home" }).click();
  await expect(page).toHaveURL("/");
  await expect(html).toHaveCSS("color-scheme", defaultMode);
  expect(await background()).toBe(atFirst);

  await page.goBack();
  await expect(button(first)).toHaveAttribute("aria-pressed", "true");
  await expect(html).toHaveCSS("color-scheme", defaultMode);
});

test("the page fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/design-system");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
