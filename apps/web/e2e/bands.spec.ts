import { expect, type Page, test } from "@playwright/test";

const albums = (page: Page) => page.getByRole("region", { name: "Albums" });
const bandNames = (page: Page) => albums(page).getByRole("heading", { level: 2 });
const searchField = (page: Page) => page.getByRole("searchbox", { name: "Search bands" });
const genre = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

/** Opens the page and waits until it reacts to typing and clicks. */
const open = (page: Page, address = "/") => page.goto(address, { waitUntil: "networkidle" });

/**
 * What is painted on the canvases, each scaled down to 8 by 8 dots, which leaves the picture and no
 * grain. Waits until all of them are painted.
 */
async function painted(page: Page, canvases = "main canvas") {
  const read = () =>
    page.locator(canvases).evaluateAll((elements) =>
      elements.map((element) => {
        const small = document.createElement("canvas");
        small.width = 8;
        small.height = 8;
        const context = small.getContext("2d", { willReadFrequently: true });
        if (!context || !(element instanceof HTMLCanvasElement)) return [];
        context.drawImage(element, 0, 0, 8, 8);
        return [...context.getImageData(0, 0, 8, 8).data];
      }),
    );
  let pictures: number[][] = [];
  await expect
    .poll(async () => {
      pictures = await read();
      // The fourth number of a dot is 0 while nothing is painted.
      return pictures.length > 0 && pictures.every((picture) => picture[3] === 255);
    })
    .toBe(true);
  return pictures;
}

/** How far apart two painted pictures are on average, from 0 to 255. */
const difference = (one: number[], other: number[]) =>
  one.reduce((sum, value, index) => sum + Math.abs(value - (other[index] ?? 0)), 0) / one.length;

/** A colour's brightness, as WCAG defines it for contrast. */
function luminance(color: number[]) {
  const [red = 0, green = 0, blue = 0] = color.map((value) =>
    value > 10 ? ((value / 255 + 0.055) / 1.055) ** 2.4 : value / 255 / 12.92,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** The filters in the page's address, whatever way the router writes them. */
function filtersIn(page: Page) {
  const params = new URL(page.url()).searchParams;
  return { search: params.get("search"), genres: params.get("genres") };
}

test("every album is shown, with a cover, a genre and its description", async ({ page }) => {
  await open(page);
  await expect(bandNames(page)).toHaveCount(12);
  await expect(albums(page).locator("canvas")).toHaveCount(12);
  await expect(page.getByRole("status")).toHaveText("12 albums");
  await expect(
    albums(page).getByRole("listitem").filter({ hasText: "Neon Reverie" }),
  ).toContainText("Neon Reverie blends futuristic synth");
  // An album without a description has nothing in its place.
  await expect(albums(page).getByRole("listitem").filter({ hasText: "Silver Strings" })).toHaveText(
    "Silver StringsResonance · country",
  );
});

test("no two covers are the same, and they are the same on every visit", async ({ page }) => {
  await open(page);
  const covers = await painted(page, "section canvas");
  expect(covers).toHaveLength(12);
  covers.forEach((cover, index) => {
    for (const other of covers.slice(index + 1))
      expect(difference(cover, other)).toBeGreaterThan(8);
  });

  await page.reload();
  expect(await painted(page, "section canvas")).toEqual(covers);

  // A cover that was filtered out is back at once, and is still the same.
  await genre(page, "pop").click();
  await expect(bandNames(page)).toHaveCount(4);
  await genre(page, "pop").click();
  await expect(bandNames(page)).toHaveCount(12);
  expect(await painted(page, "section canvas")).toEqual(covers);
});

test("without JavaScript every album has a gradient for a cover", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(bandNames(page)).toHaveCount(12);
  const covers = albums(page).locator("div:has(> canvas)");
  await expect(covers).toHaveCount(12);
  for (const cover of await covers.all()) {
    await expect(cover).toHaveCSS("background-image", /^linear-gradient/);
    const box = await cover.boundingBox();
    expect(box?.width).toBeGreaterThan(200);
    expect(box?.height).toBeCloseTo(box?.width ?? 0, 0);
  }
  await context.close();
});

test("the covers and the curtain use the theme's chart colours and grain", async ({ page }) => {
  await open(page);
  await painted(page);
  await page.evaluate(() => {
    const { style } = document.documentElement;
    [10, 30, 50, 70, 90].forEach((lightness, index) =>
      style.setProperty(`--chart-${index + 1}`, `oklch(${lightness}% 0 0)`),
    );
    style.setProperty("--grain", "0");
  });
  // Another size, so that everything is painted again.
  await page.setViewportSize({ width: 900, height: 700 });

  const colorful = () =>
    page.locator("main canvas").evaluateAll(
      (canvases) =>
        canvases.filter((canvas) => {
          if (!(canvas instanceof HTMLCanvasElement)) return true;
          const { data = new Uint8ClampedArray() } =
            canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height) ?? {};
          for (let dot = 0; dot < data.length; dot += 4) {
            const [red = 0, green = 0, blue = 0] = data.subarray(dot, dot + 3);
            // Mixing colours rounds them, so a grey can be one step off.
            if (Math.abs(red - green) > 2 || Math.abs(red - blue) > 2) return true;
          }
          return data.length === 0;
        }).length,
    );
  await expect.poll(colorful).toBe(0);

  // The pleats hang straight down, so without grain a dot is hardly different from the one below it.
  const largestStep = await page.locator("header canvas").evaluate((canvas) => {
    if (!(canvas instanceof HTMLCanvasElement)) return Infinity;
    const { data = [] } = canvas.getContext("2d")?.getImageData(0, 0, 1, canvas.height) ?? {};
    let largest = 0;
    for (let dot = 4; dot < data.length; dot += 4) {
      largest = Math.max(largest, Math.abs((data[dot] ?? 0) - (data[dot - 4] ?? 0)));
    }
    return largest;
  });
  expect(largestStep).toBeLessThan(6);
});

test("the title is easy to read on every part of the curtain", async ({ page }) => {
  await open(page);
  // The strongest grain there is, because it makes the lightest specks.
  await page.evaluate(() => document.documentElement.style.setProperty("--grain", "100"));
  for (const width of [320, 390, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    // The canvas gets its new size once it is painted again.
    await expect(page.locator("header canvas")).toHaveJSProperty("width", width);
    const [text = [], ...curtain] = await page.locator("header").evaluate((header) => {
      const dot = document.createElement("canvas").getContext("2d");
      const canvas = header.querySelector("canvas");
      const context = canvas?.getContext("2d");
      if (!dot || !canvas || !context) return [];
      // The line under the title is the fainter of the two.
      dot.fillStyle = getComputedStyle(header.querySelector("p") ?? header).color;
      dot.fillRect(0, 0, 1, 1);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      // Every colour once: there are far fewer of them than dots.
      const colors = new Set(new Uint32Array(data.buffer));
      return [
        [...dot.getImageData(0, 0, 1, 1).data],
        ...Array.from(colors, (color) => [...new Uint8Array(Uint32Array.of(color).buffer)]),
      ];
    });
    expect(curtain).not.toEqual([]);
    const brightest = curtain.reduce((one, other) =>
      luminance(one) > luminance(other) ? one : other,
    );
    // What shows of the text's colour is its fourth number, and the rest is the curtain.
    const share = (text[3] ?? 0) / 255;
    const shown = brightest.map((value, index) => (text[index] ?? 0) * share + value * (1 - share));
    const contrast = (luminance(shown) + 0.05) / (luminance(brightest) + 0.05);
    expect(contrast, `at ${width}px`).toBeGreaterThanOrEqual(4.5);
  }
});

test("search looks at names, albums and genres, after a pause in typing", async ({ page }) => {
  await page.clock.install();
  await open(page);
  // From here on time passes only when the test says so. Otherwise a slow machine adds its own.
  await page.clock.pauseAt(Date.now() + 60_000);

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
  // The search field comes right after the header, with or without links in it.
  const links = page.locator("header a");
  if ((await links.count()) > 0) await links.last().focus();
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

for (const width of [320, 768, 1024, 1440]) {
  test(`at ${width}px, nothing moves when the bands arrive late`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, "/nothing-here");
    const { promise: released, resolve: release } = Promise.withResolvers<void>();
    await page.route("**/_serverFn/**", async (route) => {
      await released;
      await route.continue();
    });
    // The covers, or what is in their place.
    const covers = () =>
      page.locator("main .aspect-square").evaluateAll((elements) =>
        elements
          .filter((element) => element.checkVisibility())
          .map((element) => {
            const { x, y, width: size } = element.getBoundingClientRect();
            return [x, y + window.scrollY, size].map(Math.round);
          }),
      );

    await page.getByRole("link", { name: "Go to the home page" }).click();
    await expect(page.getByRole("status")).toHaveText("Loading albums");
    const before = await covers();
    expect(before.length).toBeGreaterThan(1);
    release();
    await expect(bandNames(page)).toHaveCount(12);
    expect((await covers()).slice(0, before.length)).toEqual(before);
  });
}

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

test("when the bands can't be loaded, the page says so and can try again", async ({ page }) => {
  await open(page, "/nothing-here");
  await page.route("**/_serverFn/**", (route) => route.abort());
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page didn’t load");
  await expect(page).toHaveTitle(/./);

  await page.unroute("**/_serverFn/**");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(bandNames(page)).toHaveCount(12);
});
