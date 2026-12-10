// Usage: npx tsx scripts/shot.ts <url> <out.png> [width] [height]
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

async function main() {
  const [url, out, w, h] = process.argv.slice(2);
  if (!url || !out) {
    console.error("Usage: tsx scripts/shot.ts <url> <out.png> [width] [height]");
    process.exit(1);
  }
  mkdirSync(dirname(out), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: Number(w) || 1440, height: Number(h) || 900 } });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.screenshot({ path: out, fullPage: true });
  await browser.close();
  if (errors.length) console.warn(errors.join("\n"));
  console.log(`Saved ${out}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
