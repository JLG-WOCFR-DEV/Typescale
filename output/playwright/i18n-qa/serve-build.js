/* eslint-disable */
async (page) => {
  const root = "/Volumes/Dev/Code/Typescale_like/dist";
  const contentTypes = {
    ".css": "text/css",
    ".html": "text/html",
    ".js": "text/javascript",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
  };

  await page.route("http://app.local/**", async (route) => {
    const requested = route.request().url().replace("http://app.local", "");
    let pathname = decodeURIComponent(requested.split(/[?#]/)[0]);
    if (pathname === "/") pathname = "/index.html";
    if (pathname.includes("..")) {
      await route.fulfill({ status: 400, body: "Invalid path" });
      return;
    }
    const extension = pathname.includes(".")
      ? pathname.slice(pathname.lastIndexOf("."))
      : "";
    await route.fulfill({
      path: root + pathname,
      contentType: contentTypes[extension] || "application/octet-stream",
      headers: { "cache-control": "no-store" },
    });
  });

  await page.goto("http://app.local/?lang=en#/specimen/garamond");
  await page.waitForLoadState("networkidle");
  return {
    title: await page.title(),
    lang: await page.locator("html").getAttribute("lang"),
    heading: await page.locator("h1").first().textContent(),
  };
}
