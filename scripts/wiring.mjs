import { chromium } from "@playwright/test";
const base = "http://localhost:3100";
const b = await chromium.launch();
async function user(name) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(base + "/signin"); await p.fill("#displayName", name); await p.click("button[type=submit]"); await p.waitForURL(base + "/");
  return p;
}
const log = (...a) => console.log(...a);
// crawl links from several pages signed out and in
const a = await user("Alice" + Date.now() % 10000);
const seen = new Set(); const bad = [];
for (const start of ["/", "/games", "/predictions", "/marketplace", "/clips", "/chat", "/tickets"]) {
  await a.goto(base + start, { waitUntil: "networkidle" });
  const hrefs = await a.$$eval("a[href^='/']", (as) => as.map((x) => x.getAttribute("href")));
  for (const h of hrefs) {
    if (seen.has(h) || h.includes("/api/") ) continue; seen.add(h);
    const r = await a.request.get(base + h); if (r.status() >= 400) bad.push(h + " " + r.status());
  }
}
log("links checked", seen.size, "bad:", bad);
// marketplace message seller
await a.goto(base + "/marketplace/l_1", { waitUntil: "networkidle" });
const msg = a.getByRole("link", { name: /message seller/i }).or(a.getByRole("button", { name: /message seller/i }));
log("msg button count", await msg.count());
await msg.first().click(); await a.waitForLoadState("networkidle");
log("after click url", a.url());
log("chat page text sample:", (await a.locator("main").innerText()).slice(0, 400).replace(/\n+/g, " | "));
// game chat
await a.goto(base + "/games/g_ascarate", { waitUntil: "networkidle" });
const join = a.getByRole("button", { name: /join game/i });
if (await join.count()) { await join.first().click(); await a.waitForLoadState("networkidle"); }
const gc = a.getByRole("link", { name: /game chat/i });
log("game chat link", await gc.count());
if (await gc.count()) {
  await gc.first().click(); await a.waitForLoadState("networkidle"); log("url", a.url());
  const ta = a.locator("textarea, input[type=text]").last();
  await ta.fill("hello from smoke"); await ta.press("Enter"); await a.waitForTimeout(1200);
  log("posted visible:", (await a.locator("main").innerText()).includes("hello from smoke"));
}
// active nav
for (const [h, l] of [["/games","Pickup Games"],["/predictions","Predictions"],["/marketplace","Marketplace"],["/clips","Clips"],["/chat","Chat"],["/tickets","Win Tickets"]]) {
  await a.goto(base + h);
  const cur = await a.locator("header nav[aria-label=Main] a[aria-current=page]").allInnerTexts();
  log("nav", h, cur.join(",") === l ? "ok" : "BAD " + cur);
}
await a.goto(base + "/");
await a.click("header >> text=Armar un Fulbo"); await a.waitForLoadState("networkidle"); log("armar ->", a.url());
// seller sees DM
await b.close();
