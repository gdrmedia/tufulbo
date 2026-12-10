// Usage: node scripts/smoke.mjs [baseUrl]
import { chromium } from "@playwright/test";
const base = process.argv[2] || "http://localhost:3100";
const routes = ["/", "/games", "/games/g_ascarate", "/games/new", "/predictions", "/predictions/m_america_chivas",
  "/marketplace", "/marketplace/l_1", "/marketplace/new", "/clips", "/clips/c_1", "/clips/new", "/chat", "/tickets", "/signin", "/nope-404"];
const browser = await chromium.launch();
let fails = 0;
async function run(label, signedIn, width) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, extraHTTPHeaders: { "x-forwarded-for": `10.1.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` } });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror " + e.message));
  page.on("console", (m) => m.type() === "error" && !(page.url().includes("nope-404") && m.text().includes("404")) && errs.push("console " + m.text().slice(0, 200)));
  page.on("response", (r) => r.status() >= 400 && !r.url().includes("nope-404") && errs.push(`${r.status()} ${r.url()}`));
  if (signedIn) {
    await page.goto(base + "/signin");
    await page.fill("#displayName", "Smoke" + Math.floor(Math.random() * 1e5));
    await page.click("button[type=submit]");
    await page.waitForURL(base + "/");
  }
  for (const r of routes) {
    errs.length = 0;
    const resp = await page.goto(base + r, { waitUntil: "networkidle" });
    const status = resp.status();
    const ow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const expect404 = r === "/nope-404";
    const bad = errs.length || ow > 0 || (expect404 ? status !== 404 : status >= 400);
    if (bad) fails++;
    console.log(`${bad ? "FAIL" : "ok  "} ${label} ${width} ${r} ${status} overflow=${ow} ${errs.join(" | ")}`);
  }
  await ctx.close();
}
for (const w of [1440, 390]) { await run("out", false, w); await run("in ", true, w); }
await browser.close();
console.log(fails ? `${fails} FAILED` : "ALL OK");
process.exit(fails ? 1 : 0);
