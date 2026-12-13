// Render the product page's gallery cards (D091): cards.html?card=<id> → assets/img/gallery/<id>-1200.webp and -640.webp.
// Local asset step, like tools/build-assets.sh: the outputs are committed. Run from redesign/: node tools/gallery-cards/render.mjs [id…]
// The size card is rendered for review even with blank facts: until every fact is filled it is written as
// tools/gallery-cards/<id>-draft-*.webp (never deployed), not into assets/.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdirSync } from "node:fs";

const require = createRequire(join(dirname(fileURLToPath(import.meta.url)), "../../../package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../../assets/img/gallery");
mkdirSync(out, { recursive: true });
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ["size", "buttons", "offline", "asks", "app"];

const browser = await chromium.launch({ channel: "chrome" }); // the installed Chrome: no browser download
const page = await browser.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 });
for (const id of ids) {
  await page.goto(`file://${join(here, "cards.html")}?card=${id}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const png = await page.screenshot({ type: "png" });
  const filled = id !== "size" || (await page.evaluate(() => document.body.dataset.filled === "true"));
  const name = filled ? id : `${id}-draft`;
  const dir = filled ? out : here;
  await sharp(png).webp({ quality: 82 }).toFile(join(dir, `${name}-1200.webp`));
  await sharp(png).resize(640).webp({ quality: 80 }).toFile(join(dir, `${name}-640.webp`));
  console.log(`gallery card: ${name}`);
}
await browser.close();
