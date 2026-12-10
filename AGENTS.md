# TuFulbo: agent conventions

Read `docs/SPEC.md` for the product. This file says how to work in the repo.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Stack
Next.js 16 (App Router, `src/`), React 19, TypeScript strict, Tailwind CSS v4, SQLite (`better-sqlite3`) with Drizzle ORM, Leaflet (`react-leaflet`), zod, date-fns, lucide-react, nanoid, clsx. Playwright for screenshots. Use npm.
**Do not add dependencies.** If you need one, report it to the core owner.

## Scripts
| Script | What it does |
|---|---|
| `npm run dev` | Dev server on port 3100 |
| `npm run build` / `start` | Production build / run |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:push` | Push schema to the DB (`DB_PATH`) |
| `npm run db:seed` | Run all seeds |
| `npm run db:reset` | Delete DB, push schema, seed |

`DB_PATH` defaults to `./data/tufulbo.db`. `NEXT_DIST_DIR` defaults to `.next`.

## Isolated dev server (do this; several agents run at once)
```
DB_PATH=./data/<feature>.db npm run db:reset
DB_PATH=./data/<feature>.db NEXT_DIST_DIR=.next-<feature> npx next dev -p <port>
```
Pick your own port (3101+). Never use port 3100 or the default DB.

## Verify your work
1. `npm run typecheck && npm run lint`
2. Screenshot: `npx tsx scripts/shot.ts http://localhost:<port>/games .shots/games.png` (1440x900, full page). Open the PNG and look at it.
3. Compare with the design: light gray page, white rounded cards, green primary, gold for tickets.

## Folder ownership
Each feature agent edits only its own paths.

| Feature | Owns |
|---|---|
| games | `src/app/games/**`, `src/components/games/**`, `src/lib/games/**`, `src/app/api/games/**`, `src/db/schema/games.ts`, `src/db/seed/games.ts` |
| predictions | `src/app/predictions/**`, `src/components/predictions/**`, `src/lib/predictions/**`, `src/app/api/predictions/**`, `src/app/api/matches/**`, `src/db/schema/predictions.ts`, `src/db/seed/predictions.ts` |
| marketplace | `src/app/marketplace/**`, `src/components/marketplace/**`, `src/lib/marketplace/**`, `src/app/api/marketplace/**`, `src/db/schema/marketplace.ts`, `src/db/seed/marketplace.ts` |
| clips | `src/app/clips/**`, `src/components/clips/**`, `src/lib/clips/**`, `src/app/api/clips/**`, `src/db/schema/clips.ts`, `src/db/seed/clips.ts` |
| chat | `src/app/chat/**`, `src/components/chat/**`, `src/lib/chat/**`, `src/app/api/chat/**`, `src/db/schema/chat.ts`, `src/db/seed/chat.ts` |
| tickets | `src/app/tickets/**`, `src/app/invite/**`, `src/components/tickets/**`, `src/lib/tickets/**` (incl. `signup.ts`), `src/app/api/tickets/**`, `src/db/schema/tickets.ts`, `src/db/seed/tickets.ts` |
| core (not yours) | `src/components/ui/**`, `src/components/art/**` (shared SVGs; add new files only), `src/components/site-*.tsx`, `src/components/header-nav.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (home), `src/app/signin/**`, `src/lib/{session,session-actions,format,cities,nav}.ts`, `src/db/index.ts`, `src/db/schema/{index,users}.ts`, `src/db/seed/{index,users,util}.ts`, `package.json`, configs |

Feature agents must not edit core files. Report the change you need instead.
You may add columns to tables in your own schema file only. Update your seed to match.
Art for your feature goes in `src/components/art/<feature>-*.tsx` (new files only).

## Home widgets
Each feature exports a server component from `src/components/<feature>/home-widget.tsx`
(`GamesHomeWidget`, `PredictionsHomeWidget`, `MarketplaceHomeWidget`, `ClipsHomeWidget`, `TicketsHomeWidget`; `chat` has none). It must render a complete card, fetch its own data, and work with no props. The core owner assembles the home dashboard from them.

## Code rules
- Prefer Server Components and Server Actions. Use Route Handlers only for polling (chat, live scores) and uploads.
- Next 16: `params`, `searchParams` and `cookies()` are **async**. `await` them. Page props: `{ params: Promise<{ id: string }> }`.
- Auth: `getCurrentUser()` / `requireUser(next)` from `@/lib/session` (server only). Sign-in actions are in `@/lib/session-actions`. Pages that need a user call `requireUser("/games/new")`, which redirects to `/signin?next=...`.
- DB: `import { db, schema } from "@/db"`. Queries are synchronous with better-sqlite3 (`.get()`, `.all()`, `.run()`). Timestamps are `Date` objects (`timestamp_ms` mode). Ids are text (`nanoid()`).
- Never use `use server` files for non-async exports. Keep types and constants in a separate file.
- City values are slugs from `src/lib/cities.ts` (`austin`, `dallas`, `houston`, `san-antonio`, `el-paso`).
- Dates: use `src/lib/format.ts` (Texas time). Do not format dates in client code that also renders on the server.
- Leaflet must load client-only (`next/dynamic` with `ssr: false` in a client component). Import `leaflet/dist/leaflet.css` in that client component. Use CARTO light tiles: `https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png`.
- Uploads go to `public/uploads/` (gitignored). Validate type and size on the server.
- No hotlinked photos. Use SVG art.
- UI copy: short, plain English. Simple words, active voice, short sentences. Keep "Armar un Fulbo" and Spanish game names.
- Use the shared UI in `src/components/ui/` (Card, Button, Badge, Avatar, Input, EmptyState, Countdown, TeamBadge). Match the design tokens: `bg-brand`, `text-brand-dark`, `text-gold`, `bg-cream`, `shadow-card`.
- Do not git commit or push unless told.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
