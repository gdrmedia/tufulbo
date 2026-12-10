# TuFulbo

A soccer hub for Texas: pickup games on a map, always-on match predictions, a gear marketplace, game clips, chat, and a monthly match-ticket giveaway.

See `docs/SPEC.md` for the product and `AGENTS.md` for repo conventions.

## Run it
```
npm install
npx playwright install chromium   # only for screenshots
npm run db:reset                  # creates data/tufulbo.db with demo data
npm run dev                       # http://localhost:3100
```

Other scripts: `npm run build`, `npm run lint`, `npm run typecheck`, `npm run db:push`, `npm run db:seed`.

Copy `.env.example` for the variables. Env: `DB_PATH` (default `./data/tufulbo.db`), `NEXT_DIST_DIR` (default `.next`),
`PUBLIC_ORIGIN` (public site origin for invite links, e.g. `https://tufulbo.com`; when unset the `Host` header is used),
`TRUST_PROXY` (set to `1` only behind one trusted reverse proxy that appends the client IP to `X-Forwarded-For`; the right-most entry is used. When unset, all clients share the key `direct` with higher limits. The test scripts need the server started with `TRUST_PROXY=1`),
`COOKIE_SECURE` (set to `0` to turn off the Secure flag on the session cookie in production, e.g. when serving over plain http on a LAN).

Sign in with any name and city. It is a demo sign-in.

## Features
- Home dashboard: Texas map of pickup games, upcoming games, live predictions, ticket giveaway, gear and clips.
- Pickup Games: list, filters, map, detail, create (`/games/new`), join/leave, calendar (.ics), game chat.
- Predictions: always-on simulated matches, live score, Pick Winner, streaks and top predictor.
- Marketplace: listings with photos, create/edit/delete, "Message seller" opens a DM with a draft you can edit and send.
- Clips: upload, watch, share.
- Chat: general, city, game and direct-message rooms.
- Win Tickets: monthly giveaway, referral invite links (`/invite/<code>`).

## Scripts
`dev`, `build`, `start` (port 3100), `lint`, `typecheck`, `db:push`, `db:seed`, `db:reset`.
Extra: `node scripts/flows.mjs` (end-to-end flows), `node scripts/contrast.mjs` (WCAG ratios), `scripts/restart-clean.sh` (reset demo DB and restart), `node scripts/smoke.mjs [url]` (every route, signed out and in, 1440 and 390: console errors, 4xx/5xx, horizontal overflow), `scripts/restart.sh` (rebuild and restart prod on 3100, log in `.shots/server.log`), `npx tsx scripts/shot.ts <url> <out.png> [w] [h]`.

## Isolated dev server
Run a second server without touching the default DB or `.next`:
```
DB_PATH=./data/mine.db npm run db:reset
DB_PATH=./data/mine.db NEXT_DIST_DIR=.next-mine npx next dev -p 3101
```

## Known gaps
See `docs/HANDOFF.md`.
