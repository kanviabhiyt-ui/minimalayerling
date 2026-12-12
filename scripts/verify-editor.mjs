// Exercise the exported frontend that Tauri will embed. Use a clean profile,
// actual Chromium layout and local assets only. No project or network access.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = fileURLToPath(new URL("../apps/web/.next-export/", import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".svg": "image/svg+xml", ".wasm": "application/wasm", ".json": "application/json",
  ".png": "image/png", ".woff2": "font/woff2", ".webp": "image/webp",
};
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = resolve(root, path === "/" ? "index.html" : path.slice(1));
    if (!file.startsWith(resolve(root) + sep)) throw Error("Outside export");
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;

async function checkLayout(page, width, height, sketch = false) {
  await page.setViewportSize({ width, height });
  // Give the toolbar ResizeObserver and canvas a chance to settle.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const layout = await page.evaluate(() => {
    const get = selector => document.querySelector(selector);
    const rect = selector => get(selector).getBoundingClientRect();
    const bar = rect(".toolbar-mode-content");
    const rail = rect(".camera-controls");
    const footer = rect(".editor-legal");
    const buttons = [...document.querySelectorAll(".toolbar-mode-content button, .camera-controls button")];
    const clipped = buttons.filter(button => {
      const r = button.getBoundingClientRect();
      return r.width < 1 || r.left < -1 || r.right > innerWidth + 1 || r.bottom > footer.top + 1 ||
        (button.closest(".toolbar-mode-content") && r.bottom > bar.bottom + 1);
    }).map(b => b.ariaLabel || b.title || b.textContent);
    const zoom = [...document.querySelectorAll(".camera-zoom-button")].map(b => b.getBoundingClientRect().y);
    const icons = [...document.querySelectorAll(".toolbar-mode-content button > svg, .camera-controls button > svg")];
    return {
      clipped, zoom, iconCount: icons.length,
      oversized: icons.filter(i => i.getBoundingClientRect().width > 23).map(i => i.parentElement.ariaLabel),
      groups: [...document.querySelectorAll(".toolbar-section")].map(e => e.dataset.group),
      captions: [...document.querySelectorAll(".toolbar-section-label")].some(e => e.offsetHeight > 1),
      railWidth: rail.width, railBottom: rail.bottom, footerTop: footer.top, barHeight: bar.height,
      railIcon: rect(".camera-controls > button > svg").width,
      gap: parseFloat(getComputedStyle(get(".camera-controls")).rowGap),
      rowHeight: rect(".camera-controls > button").height,
      footerSize: parseFloat(getComputedStyle(get(".editor-legal")).fontSize),
    };
  });
  const at = `${width}x${height} ${sketch ? "sketch" : "3D"}`;
  assert.deepEqual(layout.clipped, [], at + " clipped buttons");
  assert.deepEqual(layout.oversized, [], at + " oversized icons");
  assert.ok(!layout.captions && layout.footerSize <= 12, at + " compact labels and footer");
  assert.ok(layout.railBottom <= layout.footerTop && layout.railIcon >= 16, at + " rail visibility");
  assert.equal(layout.gap, 5, at + " rail spacing");
  assert.equal(layout.rowHeight, 30, at + " rail target");
  if (!sketch) {
    assert.ok(layout.iconCount >= 50, at + " missing tool icons");
    for (const group of ["home", "clipboard", "history", "shapes", "visibility", "combine", "modify", "arrange", "manage", "help"]) {
      assert.ok(layout.groups.includes(group), at + " missing " + group);
    }
    if (width >= 1440) {
      assert.equal(layout.railWidth, 46, at + " rail width");
      assert.ok(layout.barHeight <= 42, at + " toolbar wrapped");
    }
    if (width === 960) {
      assert.equal(layout.zoom.length, 2);
      assert.equal(layout.zoom[0], layout.zoom[1], at + " zoom pair");
    }
  }
  console.log(at, "passed");
}

try {
  browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
  const page = await browser.newPage({ serviceWorkers: "block", colorScheme: "dark", locale: "en-US" });
  await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await page.goto(origin + "/?editor=1", { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".camera-controls");
  for (const theme of ["system", "light", "dark", "graphite"]) {
    await page.evaluate(t => localStorage.setItem("layerling.theme", t), theme);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForSelector(".camera-controls");
    const brand = page.locator(".toolbar-brand img");
    await brand.evaluate(img => img.decode());
    assert.ok(await brand.evaluate(img => img.naturalWidth > 2 * img.naturalHeight), "Expected the wide Toolpath mark in the editor");
    assert.ok(await page.locator('link[rel~="icon"][href*="layerling-icon.svg"]').count(), "Missing tiled app favicon");
    assert.equal(await page.locator("html").getAttribute("data-theme"), theme === "light" ? "light" : "dark");
    if (theme === "graphite") await page.waitForFunction(() => document.querySelector("html[data-palette=graphite] #layerling-graphite-theme")?.sheet != null);
    console.log(theme);
    await checkLayout(page, 1440, 880);
    await checkLayout(page, 960, 640);
  }
  await page.setViewportSize({ width: 1440, height: 880 });
  const toggle = page.locator(".camera-controls-toggle");
  await toggle.click();
  await page.waitForSelector(".camera-controls.collapsed");
  await toggle.click();
  await page.waitForSelector(".camera-zoom-button");
  await page.locator(".shape-menu-trigger").click();
  await page.waitForSelector(".shape-menu-item img");
  await page.waitForFunction(() => [...document.querySelectorAll(".shape-menu-item img")].every(img => img.complete && img.naturalWidth > 0));
  await page.keyboard.press("Escape");
  await page.locator(".toolbar-workspace-tabs button").nth(1).click();
  await page.locator(".sketch-start-section .sketch-command-button").first().click();
  await page.waitForSelector(".sketch-camera-controls");
  await page.waitForSelector("svg[data-sketch-icon=line]");
  await checkLayout(page, 1440, 880, true);
  await checkLayout(page, 960, 640, true);

  // The footer is fixed to the bottom of the editor. Exercise both states of
  // its desktop-only dialog with a simulated Tauri response, without installing.
  const desktop = await browser.newPage({ serviceWorkers: "block", viewport: { width: 960, height: 640 } });
  await desktop.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  await desktop.addInitScript(() => {
    localStorage.setItem("minimalayerling.desktopUpdate.autoCheck", "false");
    window.__TAURI_INTERNALS__ = {
      async invoke(command) {
        if (command === "desktop_update_status") return { configured: true, currentVersion: "1.0.0" };
        if (command === "check_for_desktop_update") return { version: "1.0.1", body: "Release notes. ".repeat(100) };
        throw Error("Unexpected desktop command " + command);
      },
    };
  });
  await desktop.goto(origin + "/?editor=1", { waitUntil: "domcontentloaded" });
  await desktop.locator(".editor-legal .dashboard-legal-desktop-update").click();
  const check = desktop.locator(".desktop-update-actions button").first();
  const install = desktop.locator(".desktop-update-actions .primary");
  for (const action of [check, install]) {
    await action.waitFor();
    const box = await action.boundingBox();
    assert.ok(box && box.y >= 0 && box.y + box.height <= 640, "Desktop update action outside viewport");
    await action.click({ trial: true });
    if (action === check) await check.click();
  }
  console.log("Desktop update check and install actions are reachable");
} finally {
  await browser?.close();
  server.close();
  server.closeAllConnections();
}
