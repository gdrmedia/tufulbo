// Usage: node scripts/flows.mjs [baseUrl]
// End-to-end flow tests against a running server. Needs .shots/tiny.mp4 and .shots/tiny.png
// (made with ffmpeg: see docs/HANDOFF.md). Deletes only the files it uploaded.
import { chromium } from "@playwright/test";
import { readdirSync, rmSync } from "node:fs";
import path from "node:path";
const base = process.argv[2] || "http://localhost:3100";
const UP = path.resolve("public/uploads");
const list = () => ["clips", "listings"].flatMap((d) => { try { return readdirSync(path.join(UP, d)).map((f) => path.join(UP, d, f)); } catch { return []; } });
const before = new Set(list());
const b = await chromium.launch();
let fails = 0;
const check = (name, ok, extra = "") => { if (!ok) fails++; console.log(`${ok ? "ok  " : "FAIL"} ${name} ${extra}`); };
// Sign-in is rate limited per IP (5 per 10 min). Give every browser context its own fake client IP.
const ip = () => ({ "x-forwarded-for": `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` });
const uniq = () => String(Date.now() % 100000);
async function newUser(name, ctxOpts = {}) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: ip(), ...ctxOpts });
  const p = await ctx.newPage();
  await p.goto(base + "/signin"); await p.fill("#displayName", name); await p.click("button[type=submit]"); await p.waitForURL(base + "/");
  return p;
}
const text = (p) => p.locator("main").innerText();
try {
  // link crawl
  const a = await newUser("Alice" + uniq());
  const seen = new Set(); const bad = [];
  for (const start of ["/", "/games", "/predictions", "/marketplace", "/clips", "/chat", "/tickets"]) {
    await a.goto(base + start, { waitUntil: "networkidle" });
    for (const h of await a.$$eval("a[href^='/']", (as) => as.map((x) => x.getAttribute("href")))) {
      if (seen.has(h) || h.includes("/api/")) continue; seen.add(h);
      const r = await a.request.get(base + h); if (r.status() >= 400) bad.push(h + " " + r.status());
    }
  }
  check("link crawl", bad.length === 0, `${seen.size} links, bad: ${bad}`);

  // nav active states
  for (const [h, l] of [["/games", "Pickup Games"], ["/predictions", "Predictions"], ["/marketplace", "Marketplace"], ["/clips", "Clips"], ["/chat", "Chat"], ["/tickets", "Win Tickets"]]) {
    await a.goto(base + h);
    const cur = await a.locator("header nav[aria-label=Main] a[aria-current=page]").allInnerTexts();
    check("nav active " + h, cur.join(",") === l, cur.join(","));
  }

  // message seller: prefilled draft, nothing auto-posted, send, seller sees it
  const seller = await newUser("Seller" + uniq());
  await seller.goto(base + "/marketplace/new");
  await seller.fill("#title", "Flow Test Cleats"); await seller.fill("#price", "42"); await seller.fill("#description", "Test");
  await seller.setInputFiles("input[name=photo]", ".shots/tiny.png");
  await seller.click("button[type=submit]"); await seller.waitForURL(/\/marketplace\/(?!new)[^/]+$/);
  const listingUrl = seller.url();
  check("create listing with photo", (await text(seller)).includes("Flow Test Cleats") && (await seller.locator("img[src*='listings']").count()) > 0);
  const imgSrc = await seller.locator("img[src*='listings']").first().getAttribute("src");
  check("listing photo served", (await seller.request.get(new URL(imgSrc, base).href)).status() === 200, imgSrc);
  await a.goto(listingUrl, { waitUntil: "networkidle" });
  await a.getByRole("button", { name: /message seller/i }).click();
  await a.waitForURL(/chat\?room=dm/); await a.waitForLoadState("networkidle");
  const draft = await a.locator("#chat-input").inputValue();
  check("DM draft prefilled", draft === "Hi, is 'Flow Test Cleats' still available?", draft);
  await a.waitForFunction(() => !location.search.includes("draft"));
  check("draft params stripped, room kept", a.url().includes("room=dm") && !a.url().includes("draft") && !a.url().includes("listing="), a.url());
  check("header About: listing link", (await a.locator("section[aria-label=Conversation] a[href^='/marketplace/']").count()) === 1);
  check("no auto message before send", (await a.locator("[role=log] p").filter({ hasText: "still available" }).count()) === 0);
  await seller.goto(base + "/chat", { waitUntil: "networkidle" });
  check("empty DM listed for seller", (await seller.locator("aside a[href*='room=dm']").count()) === 1);
  await a.click("button:has-text('Send')"); await a.waitForTimeout(800);
  check("buyer sees sent message", (await text(a)).includes("still available"));
  await seller.locator("aside a[href*='room=dm']").click(); await seller.waitForLoadState("networkidle"); await seller.waitForTimeout(500);
  check("seller sees message + About", (await text(seller)).includes("still available") && (await seller.getByText("About:").count()) === 1);

  // game chat
  await a.goto(base + "/games/g_ascarate", { waitUntil: "networkidle" });
  const j = a.getByRole("button", { name: "Join Game" });
  if (await j.count()) { await j.first().click(); await a.waitForLoadState("networkidle"); }
  await a.getByRole("link", { name: /open game chat/i }).click();
  await a.waitForURL(/chat\?room=game/); await a.waitForLoadState("networkidle");
  await a.fill("#chat-input", "hello from flows"); await a.press("#chat-input", "Enter"); await a.waitForTimeout(1000);
  check("game chat post", (await text(a)).includes("hello from flows"));

  // signed-out join -> sign in -> confirm banner -> join -> toast -> leave
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: ip() });
  const o = await ctx.newPage();
  await o.goto(base + "/games/g_ascarate", { waitUntil: "networkidle" });
  const title = await o.locator("h1").innerText();
  await o.getByRole("button", { name: "Join Game" }).click();
  await o.waitForURL(/signin/);
  check("join -> signin next=?join=1", decodeURIComponent(o.url()).includes("next=/games/g_ascarate?join=1"), o.url());
  await o.fill("#displayName", "Joiner" + uniq()); await o.click("button[type=submit]");
  await o.waitForURL(/\/games\/g_ascarate\?join=1/);
  await o.getByText("Join this game?").waitFor({ timeout: 8000 }).catch(() => {});
  const bn = [await o.getByText("Join this game?").count(), await o.getByText("You're in").count()];
  check("confirm banner shown, not joined yet", bn[0] === 1 && bn[1] === 0, bn.join("/"));
  await o.locator("[aria-label='Confirm join']").getByRole("button", { name: "Join Game" }).click();
  await o.waitForURL(/joined=1/);
  check("You joined banner", (await o.getByText(`You joined ${title}.`).count()) === 1);
  await o.getByRole("button", { name: "Leave game" }).click(); await o.waitForURL(/left=1/);
  check("You left banner", (await o.getByText("You left the game.").count()) === 1);
  await ctx.close();

  // create game
  const g = await newUser("Host" + uniq());
  await g.goto(base + "/games/new", { waitUntil: "networkidle" });
  await g.fill("#title", "Flow Test Game"); await g.fill("#venue", "Test Park");
  await g.click("button:has-text('Armar un Fulbo')"); await g.waitForURL(/\/games\/(?!new)[^/?]+$/, { timeout: 10000 });
  check("create game", (await g.locator("h1").innerText()) === "Flow Test Game");

  // pick a winner
  await a.goto(base + "/predictions/m_america_chivas", { waitUntil: "networkidle" });
  const pick = a.getByRole("button", { name: /wins$/ }).first();
  if (await pick.count()) { await pick.click(); await a.waitForTimeout(1000); await a.reload({ waitUntil: "networkidle" }); }
  check("pick winner saved", /Your pick|Change pick/.test(await text(a)), (await a.getByRole("button", { pressed: true }).count()) + " pressed");

  // clip upload + play
  await a.goto(base + "/clips/new", { waitUntil: "networkidle" });
  await a.setInputFiles("#video", ".shots/tiny.mp4");
  await a.waitForTimeout(800);
  await a.fill("#title", "Flow Test Clip");
  await a.click("button:has-text('Upload clip')"); await a.waitForURL(/\/clips\/(?!new)[^/]+$/, { timeout: 20000 });
  await a.waitForSelector("video", { timeout: 8000 }).catch(() => {});
  const played = await a.evaluate(async () => { const v = document.querySelector("video"); if (!v) return "no video " + location.href; v.muted = true; try { await v.play(); await new Promise((r) => setTimeout(r, 700)); return v.currentTime > 0 ? "playing" : "stuck " + v.readyState; } catch (e) { return String(e); } });
  check("clip plays", played === "playing", played);

  // invite link +1 entry
  await a.goto(base + "/tickets", { waitUntil: "networkidle" });
  const link = await a.locator("input[readonly]").first().inputValue();
  const entriesOf = async () => { const t = await text(a); const m = t.match(/My entries\s*\n?\s*(\d+)/i) || t.match(/(\d+)\s*\n?\s*My entries/i); return m ? Number(m[1]) : NaN; };
  const e0 = await entriesOf();
  const c2 = await b.newContext({ viewport: { width: 1440, height: 900 }, extraHTTPHeaders: ip() });
  const f = await c2.newPage();
  await f.goto(link, { waitUntil: "networkidle" });
  await f.goto(base + "/signin"); await f.fill("#displayName", "Friend" + uniq()); await f.click("button[type=submit]"); await f.waitForURL(base + "/");
  await a.reload({ waitUntil: "networkidle" });
  const e1 = await entriesOf();
  check("invite link +1 entry", e1 === e0 + 1, `${e0} -> ${e1} (${link})`);
  await c2.close();
} catch (e) {
  fails++; console.log("FAIL exception", e.message.split("\n")[0]);
} finally {
  await b.close();
  for (const f of list()) if (!before.has(f)) { rmSync(f, { force: true }); console.log("removed upload", path.basename(f)); }
}
console.log(fails ? `${fails} FAILED` : "ALL OK");
process.exit(fails ? 1 : 0);
