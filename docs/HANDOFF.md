# Handoff

## What exists
Full TuFulbo app: home dashboard, pickup games (map, join/leave, calendar, game chat), always-on match predictions, marketplace with photos, clips with video upload, chat (general, city, game, DM), monthly ticket giveaway with invite links, demo sign-in, 404 and error pages. Demo data comes from `npm run db:reset`.

Flow rules worth knowing:
- **Message seller** never posts for you. It creates (or reuses) the DM room, adds both people as members, stores `chat_rooms.listing_id`, and opens `/chat?room=<dm key>&draft=...&listing=<id>`. The composer prefills from `draft` once, then the params are removed with `router.replace`. The DM header shows "About: <listing>" from the stored listing id (latest listing the pair talked about; one DM room per pair). The empty room shows in both users' lists right away (the seller sees an empty DM until the buyer sends).
- **Join intent**: signed-out Join goes to `/signin?next=/games/<id>?join=1`. The game page then shows a "Join this game?" banner with a Join Game button. A GET never joins. Join and leave redirect to `?joined=1` / `?left=1`, which show a short banner. Ended games show "This game has ended." instead of the button.

## How to run
```
npm install
npm run db:reset                 # demo data in data/tufulbo.db
npm run build && npm run start -- -p 3100
```
`scripts/restart.sh` rebuilds and restarts. `scripts/restart-clean.sh` resets the demo DB and restarts the built server (log: `.shots/server.log`). Env vars are in `.env.example` (`DB_PATH`, `PUBLIC_ORIGIN`, `COOKIE_SECURE`, `NEXT_DIST_DIR`, `TRUST_PROXY`). Run the server with `TRUST_PROXY=1` when you run `smoke.mjs` or `flows.mjs`; the scripts fake a client IP with `X-Forwarded-For`.

## Test scripts (run against a live server on 3100)
- `node scripts/smoke.mjs`: every route, signed out and in, 1440 and 390 px. Fails on console errors, page errors, 4xx/5xx assets, horizontal overflow; checks `/nope-404` returns 404.
- `node scripts/flows.mjs`: link crawl, nav active states, create listing with photo, message seller (prefilled draft, send, seller sees it), game chat, signed-out join then sign in then confirm banner then joined and left banners, create game, pick winner, clip upload and playback, invite link +1 entry. Needs `.shots/tiny.mp4` and `.shots/tiny.png` (make them with ffmpeg: `ffmpeg -f lavfi -i testsrc=duration=2:size=320x240:rate=15 -pix_fmt yuv420p .shots/tiny.mp4`, `ffmpeg -f lavfi -i color=c=green:s=200x150 -frames:v 1 .shots/tiny.png`). Removes only the upload files it created. Leaves rows in the DB, so run `scripts/restart-clean.sh` afterwards.
- `node scripts/contrast.mjs '[["name","#fg","#bg"]]'`: WCAG contrast ratios.
- `node scripts/final-shots.mjs [prefix]`: screenshots into `.shots/`. It signs in once, so reset the DB afterwards.
- `npx tsx scripts/shot.ts <url> <out.png> [w] [h]`.

Always run `npm run typecheck && npm run lint` first.

## Security notes
- Demo auth: any name creates a user. Replace before real users.
- Sign-in is rate limited in memory: 5 per 10 min per client IP when `TRUST_PROXY=1`. `X-Forwarded-For` / `X-Real-IP` are read only when `TRUST_PROXY=1` (right-most XFF entry, appended by the single trusted proxy). Without it every client shares the key `direct` (sign-in 30 per 10 min, uploads 50 per hour). Set `TRUST_PROXY=1` only behind a proxy that appends the real client IP.
- Clip uploads: 5 per hour per user, 10 per hour per IP, and a 1 GB cap on unclaimed bytes in `public/uploads/clips/` (cleanup runs first, then 507).
- Sign-out also deletes the referral cookie. `X-Powered-By` is off.
- Pre-launch: add a Content-Security-Policy (not added yet) and HSTS.
- Rate limits are per process and reset on restart.
- Session cookie is Secure in production unless `COOKIE_SECURE=0`.
- Uploads are sniffed by content (not only by name), size limited, and stored in `public/uploads/` (gitignored); served through `/api/.../file/` routes.

## Contrast (WCAG, checked 2026-12-10)
White on gold button 4.96, gold title on cream 4.68, LIVE pill 5.02, white on green primary 5.02, green outline text 5.02, gray-600 on white 7.56, gray-500 on white 4.83. The HIGHLIGHTED badge was 3.30 and now uses the dark green (5.02).

## Known gaps
- Esri/OSM public map tiles are fine for local use. A keyed tile provider is needed before public launch.
- Demo auth only (any name creates a user).
- Giveaway winner draw is not built.
- View counts are not de-duplicated.
- Predictions: moving between tabs needs a reload.
- Match history is not pruned.
- No cleanup of abandoned clip uploads.
- One DM room per pair of users, so the "About:" listing is the latest one discussed.

## Share a public test link
`scripts/share.sh` starts a Cloudflare Quick Tunnel (no account), restarts the production server with `PUBLIC_ORIGIN` set to the tunnel URL, keeps the Mac awake (`caffeinate`) and prints the URL.
The link changes on each run. It works only while the Mac is awake and online. Anyone with the link can sign in and upload. Stop it with `scripts/share.sh --stop` (the server keeps running on localhost). A fresh link can take a minute to resolve on some networks.
