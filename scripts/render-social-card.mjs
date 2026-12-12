import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/*
 * Zeichnet die Karte fuer Linkvorschauen (og:image) aus scripts/social-card.html.
 *
 * Die uebrigen Symbole entstehen ohne Browser, siehe
 * tests/tools/renderBrandIcons.tool.ts. Auf dieser Karte steht aber Schrift,
 * und die zu rastern hiesse, eine Schriftdatei zu lesen - dafuer gibt es den
 * Browser, der ohnehin auf jedem Rechner steht. Das Ergebnis liegt im Baum,
 * also braucht das hier nur, wer die Karte aendert.
 */

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const OUT = resolve(repositoryRoot, "apps/web/public/assets/layerling/layerling-social.png");
const WIDTH = 1280;
const HEIGHT = 640;

const candidates = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

const browser = candidates.find((path) => existsSync(path));
if (!browser) {
  console.error(
    "[social-card] Kein Chromium gefunden. Pfad ueber CHROME_PATH setzen, oder\n" +
      "              die Karte so lassen, wie sie im Baum liegt - sie aendert sich selten.",
  );
  process.exit(1);
}

const svg = readFileSync(resolve(repositoryRoot, "apps/web/public/assets/layerling/layerling-logo.svg"), "utf8");
const template = readFileSync(resolve(repositoryRoot, "scripts/social-card.html"), "utf8");
if (!template.includes("<!--MARKE-->")) {
  console.error("[social-card] Die Vorlage hat keinen Platzhalter <!--MARKE--> mehr.");
  process.exit(1);
}
const work = mkdtempSync(join(tmpdir(), "layerling-card-"));
const page = join(work, "card.html");
writeFileSync(page, template.replace("<!--MARKE-->", svg));

const result = spawnSync(
  browser,
  [
    "--headless=new",
    "--disable-gpu",
    "--disable-extensions",
    "--no-first-run",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    `--user-data-dir=${join(work, "profile")}`,
    `--window-size=${WIDTH},${HEIGHT}`,
    `--screenshot=${OUT}`,
    pathToFileURL(page).href,
  ],
  { stdio: "inherit" },
);

rmSync(work, { recursive: true, force: true });
if (result.status !== 0) process.exit(result.status ?? 1);

// Nachsehen, ob wirklich ein Bild der richtigen Groesse herauskam - ein
// kopfloser Browser meldet Erfolg auch dann, wenn er nichts gezeichnet hat.
const png = readFileSync(OUT);
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== WIDTH || height !== HEIGHT) {
  console.error(`[social-card] ${width} x ${height} statt ${WIDTH} x ${HEIGHT}.`);
  process.exit(1);
}
console.log(`[social-card] ${OUT} - ${width} x ${height}, ${png.length} Bytes`);
