import { expect, type Page, test } from "@playwright/test";

const albums = (page: Page) => page.getByRole("region", { name: "Albums" });
const bandNames = (page: Page) => albums(page).getByRole("heading", { level: 2 });
const searchField = (page: Page) => page.getByRole("searchbox", { name: "Search bands" });
const genre = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

/** Opens the page and waits until it reacts to typing and clicks. */
const open = (page: Page, address = "/") => page.goto(address, { waitUntil: "networkidle" });

/** The filters in the page's address, whatever way the router writes them. */
function filtersIn(page: Page) {
  const params = new URL(page.url()).searchParams;
  return { search: params.get("search"), genres: params.get("genres") };
}

test("every album is shown, with a cover and a description", async ({ page }) => {
  await open(page);
  await expect(bandNames(page)).toHaveCount(12);
  await expect(albums(page).locator("svg")).toHaveCount(12);
  await expect(page.getByRole("status")).toHaveText("12 albums");
  await expect(
    albums(page).getByRole("listitem").filter({ hasText: "Neon Reverie" }),
  ).toContainText("Neon Reverie blends futuristic synth");
  await expect(
    albums(page).getByRole("listitem").filter({ hasText: "Silver Strings" }),
  ).toContainText("No additional information available.");
});

test("no two covers are the same, and the server and the browser draw the same ones", async ({
  page,
  request,
}) => {
  await open(page);
  const covers = await albums(page)
    .locator("svg")
    .evaluateAll((svgs) => svgs.map((svg) => svg.innerHTML));
  expect(new Set(covers).size).toBe(12);

  const html = await (await request.get("/")).text();
  const fromServer = await page.evaluate(
    (text) =>
      Array.from(
        new DOMParser().parseFromString(text, "text/html").querySelectorAll("section svg"),
        (svg) => svg.innerHTML,
      ),
    html,
  );
  expect(fromServer).toEqual(covers);
});

test("search looks at names, albums and genres, after a pause in typing", async ({ page }) => {
  await page.clock.install();
  await open(page);

  await searchField(page).pressSequentially("ECHO");
  await page.clock.runFor(250);
  await expect(bandNames(page)).toHaveCount(12);
  expect(filtersIn(page).search).toBeNull();

  await page.clock.runFor(100);
  // By name, by album, by name.
  await expect(bandNames(page)).toHaveText(["The Velvet Echo", "Neon Reverie", "Echo Drift"]);
  await expect.poll(() => filtersIn(page).search).toBe("ECHO");

  await searchField(page).fill("country");
  await page.clock.runFor(350);
  await expect(bandNames(page)).toHaveText(["Silver Strings", "Aurora Vibe", "Harmonic Pulse"]);

  await searchField(page).fill("");
  await page.clock.runFor(350);
  await expect(bandNames(page)).toHaveCount(12);
  await expect(page).toHaveURL("/");
});

test("pausing after a space doesn't remove it from the field", async ({ page }) => {
  await open(page);
  await searchField(page).pressSequentially("velvet ");
  await expect(bandNames(page)).toHaveText(["The Velvet Echo"]);
  await searchField(page).pressSequentially("echo");
  await expect.poll(() => filtersIn(page).search).toBe("velvet echo");
  await expect(searchField(page)).toHaveValue("velvet echo");
});

test("several genres at once, with a search, and All to clear them", async ({ page }) => {
  await open(page);
  await expect(genre(page, "all")).toHaveAttribute("aria-pressed", "true");

  await genre(page, "country").click();
  await expect(bandNames(page)).toHaveCount(3);
  await genre(page, "pop").click();
  await expect(bandNames(page)).toHaveCount(7);
  await expect(genre(page, "all")).toHaveAttribute("aria-pressed", "false");

  await searchField(page).fill("rhythm");
  await expect(bandNames(page)).toHaveText(["Crimson Groove", "Harmonic Pulse"]);

  await genre(page, "country").click();
  await expect(bandNames(page)).toHaveText(["Crimson Groove"]);
  await expect(page.getByRole("status")).toHaveText("1 album");

  await genre(page, "all").click();
  await expect(bandNames(page)).toHaveText(["Crimson Groove", "Harmonic Pulse"]);
  await expect.poll(() => filtersIn(page)).toEqual({ search: "rhythm", genres: null });
});

test("when nothing matches, the page says so and can clear the filters", async ({ page }) => {
  await open(page);
  await genre(page, "rock").click();
  await searchField(page).fill("polka");
  await expect(page.getByRole("heading", { name: "No results" })).toBeVisible();
  await expect(albums(page)).toContainText("No albums match “polka”.");
  await expect(page.getByRole("status")).toHaveText("0 albums");

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(bandNames(page)).toHaveCount(12);
  await expect(searchField(page)).toHaveValue("");
  await expect(genre(page, "all")).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL("/");
});

test("reloading and going back keep the filters", async ({ page }) => {
  // Arrive through the not-found page, so that going back and forward stays inside the app.
  await open(page, "/nothing-here");
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await genre(page, "rock").click();
  await genre(page, "pop").click();
  await searchField(page).fill("echo");

  const expectFilters = async () => {
    await expect(bandNames(page)).toHaveText(["The Velvet Echo", "Neon Reverie", "Echo Drift"]);
    await expect(searchField(page)).toHaveValue("echo");
    await expect(genre(page, "rock")).toHaveAttribute("aria-pressed", "true");
    await expect(genre(page, "pop")).toHaveAttribute("aria-pressed", "true");
    await expect(genre(page, "country")).toHaveAttribute("aria-pressed", "false");
  };
  await expectFilters();

  await page.reload();
  await expectFilters();

  // Filtering replaces the address, so one step back leaves the page.
  await page.goBack();
  await expect(page).toHaveURL("/nothing-here");
  await page.goForward();
  await expectFilters();

  await page.goto("/nothing-here");
  await page.goBack();
  await expectFilters();
});

test("filters in a link are applied on the server, and nonsense is ignored", async ({ page }) => {
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/?genres=Rock&genres=pop&genres=rock&search=echo");
  await expect(bandNames(page)).toHaveText(["The Velvet Echo", "Neon Reverie", "Echo Drift"]);
  await page.goto("/?genres=Country, pop&search=rhythm");
  await expect(bandNames(page)).toHaveText(["Crimson Groove", "Harmonic Pulse"]);
  await page.goto('/?genres={"a":1}&search=[1,2]&page=9');
  await expect(bandNames(page)).toHaveCount(12);
  // The router reads this one as a number.
  await page.goto("/?search=1999");
  await expect(albums(page)).toContainText("No albums match “1999”.");
});

test("the filters work with the keyboard alone", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Tab");
  await expect(searchField(page)).toBeFocused();
  await page.keyboard.type("echo");
  await expect(bandNames(page)).toHaveCount(3);

  await page.keyboard.press("Tab");
  await expect(genre(page, "all")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(genre(page, "pop")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(bandNames(page)).toHaveText(["Neon Reverie"]);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "No results" })).toBeVisible();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Clear filters" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(bandNames(page)).toHaveCount(12);
  // The button is gone, so the keyboard's place moves to the albums.
  await expect(albums(page)).toBeFocused();
});

test("a placeholder is shown while the bands take long to arrive", async ({ page }) => {
  await open(page, "/nothing-here");
  const { promise: released, resolve: release } = Promise.withResolvers<void>();
  await page.route("**/_serverFn/**", async (route) => {
    await released;
    await route.continue();
  });

  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page.getByRole("status")).toHaveText("Loading albums");
  release();
  await expect(bandNames(page)).toHaveCount(12);
});

test("filtering doesn't ask the server again", async ({ page }) => {
  await open(page);
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await genre(page, "rock").click();
  await searchField(page).fill("echo");
  await expect(bandNames(page)).toHaveCount(2);
  await page.waitForLoadState("networkidle");
  expect(requests).toEqual([]);
});

test("the page fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  expect(await overflow()).toBe(0);
  await searchField(page).fill("x".repeat(80));
  await expect(page.getByRole("heading", { name: "No results" })).toBeVisible();
  expect(await overflow()).toBe(0);
});
