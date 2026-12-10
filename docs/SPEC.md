# TuFulbo product spec

TuFulbo is a soccer hub for Texas: Austin, Dallas, Houston, San Antonio and El Paso.
Brand phrase: **Armar un Fulbo** (make a game). Spanish game names, like "Juego en Parque Martin", are part of the flavor.

## Look
Light gray page (`#f3f4f6`), white cards (12px radius, 1px light border, soft shadow), green primary (`#16a34a` / `#15803d`), gold accent for tickets (`#c8961a` on cream `#fdf8ec`), Inter font. Header: logo (ball icon, "Tu" dark, "Fulbo" green), nav links, green "+ Armar un Fulbo" button on the right.

## Copy rule
All UI text is short, plain English (Simplified Technical English): simple words, active voice, short sentences.

## Images
No hotlinked photos. Use generated SVG art (pitch with goals for games, cleat/jersey/ball for gear, pitch-scene posters for clips). Shared SVG components live in `src/components/art/`. Team badges are initials on team colors. No real crests or logos.

## Navigation
Header order: Pickup Games `/games`, Predictions `/predictions`, Marketplace `/marketplace`, Clips `/clips`, Chat `/chat`, Win Tickets `/tickets`. Home `/` is a dashboard of widgets. "+ Armar un Fulbo" goes to `/games/new`.

## Home `/`
A dashboard like the design: Texas map with city pins, Upcoming Pickup Games (one highlighted), Live Predictions 24/7 (with streak and Top Predictor), Win Match Tickets (gold card, invite link, Share Link), Gear and Clips. Each feature supplies a widget in `src/components/<feature>/home-widget.tsx`.

## Accounts (v1)
Demo sign-in at `/signin`: display name + city creates a user and sets an httpOnly cookie session (`tf_session`, 30 days). `getCurrentUser()` returns the user or null. The header shows avatar and name, or "Sign in". Pages that need a user redirect to `/signin?next=...`.
**Later:** replace with real auth (Auth.js). Keep the `getCurrentUser()` / `requireUser()` interface.

## 1. Pickup Games
- `/games`: Leaflet map of Texas (CARTO light tiles) with game pins. List of upcoming games: title, field/venue, city, start time, format (e.g. 7v7), spots filled/capacity, avatars of joined players, skill level, price or Free. One game is highlighted.
- `/games/[id]`: detail with join/leave, roster, map, and a game chat (room `game:<id>`).
- `/games/new`: create form. Venue by clicking the map, or by typing address plus lat/lng. Also city, date/time, format, capacity, skill, price, notes. Needs sign-in. The host auto-joins.
- Tables: `games`, `game_participants`.

## 2. Predictions (24/7)
- Always-on simulated matches. Real club names are fine (Boca Juniors, River Plate, Racing Club, Independiente, San Lorenzo, Velez, Liga MX and MLS clubs such as Austin FC, FC Dallas, Houston Dynamo). No real crests; use `TeamBadge`.
- A deterministic simulator derives each match's minute and score from its `seed` and `kickoffAt`. No background worker. Matches recycle so some are always live and some upcoming.
- Users "Pick Winner" (home / draw / away) on upcoming or live matches. Live picks lock at minute 75.
- Predictions settle when a match finishes, lazily on read. Win = points (seed uses 10).
- Streaks, points, leaderboard, "Top Predictor" badge.
- Tables: `matches`, `predictions`. `matches.finalHome/finalAway/settledAt` are filled at settlement.

## 3. Marketplace
- Gear listings: cleats, jerseys, balls, gloves, other. Title, price, condition, city, seller, image (upload or generated SVG).
- Browse with filters, listing detail, create listing, "Message seller" (opens a DM room `dm:<idA>:<idB>`), mark sold. No payments in v1.
- Table: `listings`.

## 4. Clips
- Upload mp4/webm to `public/uploads/` (max 100 MB) with title and optional linked game.
- Gallery with duration badges and play overlay. Clip page with player and view count.
- Seeded clips have no video: show a generated poster and a "Demo clip" state.
- Table: `clips`.

## 5. Chat
- Rooms: one per game, one per city, one "General", and DMs. Polling every 3 seconds. No websockets.
- Messages show avatar (initials) and time.
- Tables: `chat_rooms` (`type` game|city|general|dm, unique `key`), `chat_members`, `messages`.

## 6. Win Tickets
- Monthly giveaway for match tickets. Each user has a referral link `/invite/[code]`. Visiting it sets cookie `tf_ref`. When the visitor signs in, the referrer earns 1 entry.
- Free entry: 1 entry per user on join (done in `src/lib/tickets/signup.ts`, called from `signIn`).
- Page shows my link with Copy/Share (Web Share API, copy fallback), my entries, total entries, ends-at countdown, rules.
- No real draw logic. Placeholder: "Winner picked on the end date."
- Tables: `giveaways`, `giveaway_entries`, `referrals`.

## Data model summary
`users`, `sessions`, `games`, `game_participants`, `matches`, `predictions`, `listings`, `clips`, `chat_rooms`, `chat_members`, `messages`, `giveaways`, `giveaway_entries`, `referrals`. Ids are text. Timestamps are ms. Cities are slugs.
