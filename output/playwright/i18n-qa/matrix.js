/* eslint-disable */
async (page) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(`page: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });

  const rooms = [
    "specimen",
    "ductus",
    "histoire",
    "anatomie",
    "classification",
    "machine",
    "fichier",
    "raster",
    "espace",
    "echelle",
    "appariement",
    "figma",
    "fonte",
    "variable",
    "italique",
    "epreuve",
    "composition",
    "approche",
    "optique",
    "neural",
  ];
  const mobile = [];
  await page.setViewportSize({ width: 320, height: 800 });
  for (const room of rooms) {
    await page.goto(`http://app.local/?lang=en#/${room}/garamond`);
    await page.locator("h1").first().waitFor({ state: "visible" });
    await page.waitForTimeout(80);
    mobile.push(
      await page.evaluate((roomId) => ({
        room: roomId,
        lang: document.documentElement.lang,
        heading: document.querySelector("h1")?.textContent?.trim() || "",
        horizontalOverflow:
          document.documentElement.scrollWidth > window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
      }), room),
    );
  }

  const pseudoMobile = [];
  await page.setViewportSize({ width: 390, height: 844 });
  for (const room of rooms) {
    await page.goto(`http://app.local/?lang=en&pseudo=1#/${room}/garamond`);
    await page.locator("h1").first().waitFor({ state: "visible" });
    await page.waitForTimeout(80);
    pseudoMobile.push(
      await page.evaluate((roomId) => ({
        room: roomId,
        lang: document.documentElement.lang,
        horizontalOverflow:
          document.documentElement.scrollWidth > window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
      }), room),
    );
  }

  const captures = [
    {
      name: "en-desktop-specimen",
      url: "http://app.local/?lang=en#/specimen/garamond",
      width: 1440,
      height: 1000,
    },
    {
      name: "en-desktop-figma",
      url: "http://app.local/?lang=en#/figma/garamond",
      width: 1440,
      height: 1000,
    },
    {
      name: "en-mobile-figma",
      url: "http://app.local/?lang=en#/figma/garamond",
      width: 390,
      height: 844,
      openMenu: true,
    },
    {
      name: "pseudo-mobile-composition",
      url: "http://app.local/?lang=en&pseudo=1#/composition/garamond",
      width: 390,
      height: 844,
    },
    {
      name: "fr-zoom200-proof",
      url: "http://app.local/?lang=fr#/epreuve/garamond",
      width: 640,
      height: 900,
      zoom: "2",
    },
  ];
  const captureResults = [];
  for (const capture of captures) {
    await page.setViewportSize({ width: capture.width, height: capture.height });
    await page.goto(capture.url);
    await page.locator("h1").first().waitFor({ state: "visible" });
    if (capture.zoom) {
      await page.evaluate((value) => {
        document.documentElement.style.zoom = value;
      }, capture.zoom);
    }
    if (capture.openMenu) {
      await page.getByRole("button", { name: "Rooms" }).click();
      await page.getByRole("dialog").waitFor({ state: "visible" });
    }
    await page.waitForTimeout(150);
    const layout = await page.evaluate(() => {
      const clipped = [...document.querySelectorAll("button, a, label, h1, h2, h3")]
        .filter((element) => {
          const style = getComputedStyle(element);
          return (
            element.scrollWidth > element.clientWidth + 1 &&
            (style.overflowX === "hidden" || style.overflowX === "clip")
          );
        })
        .slice(0, 10)
        .map((element) => element.textContent?.trim().slice(0, 100) || element.tagName);
      return {
        lang: document.documentElement.lang,
        heading: document.querySelector("h1")?.textContent?.trim() || "",
        horizontalOverflow:
          document.documentElement.scrollWidth > window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        clipped,
      };
    });
    await page.screenshot({
      path: `output/playwright/i18n-qa/${capture.name}.png`,
      fullPage: true,
    });
    captureResults.push({ name: capture.name, ...layout });
  }

  return {
    mobile,
    pseudoMobile,
    captures: captureResults,
    errors: [...new Set(errors)],
  };
}
