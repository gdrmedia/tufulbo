// Usage: node scripts/final-shots.mjs [prefix]  -> .shots/<prefix>-*.png (signs in once with a demo user for the signed-in shots)
import { chromium } from "@playwright/test";
const base = "http://localhost:3100";
const pre = process.argv[2] || "final2";
const b = await chromium.launch();
const shot = async (ctx, path, name, w = 1440) => {
  const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: 900 });
  await p.goto(base + path, { waitUntil: "networkidle" }); await p.waitForTimeout(600);
  await p.screenshot({ path: `.shots/${pre}-${name}.png`, fullPage: true }); await p.close();
};
const out = await b.newContext();
await shot(out, "/", "home-1440"); await shot(out, "/", "home-390", 390);
await shot(out, "/games", "games"); await shot(out, "/games/g_ascarate", "game-detail");
await shot(out, "/predictions", "predictions"); await shot(out, "/marketplace", "marketplace"); await shot(out, "/clips", "clips");
const inn = await b.newContext({ extraHTTPHeaders: { "x-forwarded-for": "10.77.7.7" } });
const p = await inn.newPage(); await p.goto(base + "/signin"); await p.fill("#displayName", "Gui"); await p.click("button[type=submit]"); await p.waitForURL(base + "/"); await p.close();
await shot(inn, "/", "home-1440-signedin"); await shot(inn, "/chat", "chat"); await shot(inn, "/tickets", "tickets");
await b.close();
