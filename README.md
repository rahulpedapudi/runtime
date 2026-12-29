# Runtime

**Prove you're not just vibecoding.**

Runtime is a daily dev game: five puzzles a day — guess the command, predict the output,
spot the bug, guess the tool, speed check — resetting every midnight IST.
Prototype goal: finish Daily 5 → share/challenge → return tomorrow.

Repo: https://github.com/rahulpedapudi/runtime

## Status: playable prototype
Playable Daily 5 end to end. No accounts, payments, leagues, or live duels yet —
those only earn their place after the daily loop proves retention.

## Architecture
Monorepo (npm workspaces), one language (TypeScript):

- `apps/web` — Next.js + Tailwind, mobile-first PWA-style UI (home, play, result),
  plus server-only route handlers (`app/api/daily|check|submit`) so the whole
  game deploys as one Vercel project.
- `apps/api` — Express + Socket.io-ready backend for local dev and future live
  duels (Socket.io needs a long-lived server, so it does not run on Vercel).
- `packages/shared` — Zod schemas, question bank (7 daily sets / 35 questions),
  pure scoring/streak/daily domain logic, the daily game service
  (`src/service.ts`: daily selection, answer validation, server-side scoring)
  + Vitest tests. Express and the Next route handlers both call that one
  service — no duplicated logic. The web client imports only
  `@runtime/shared/domain`, so the answer bank never ships in the client bundle;
  answers/explanations are never sent to the client before a tap/submit.

Daily reset: midnight Asia/Kolkata for everyone — one shared daily conversation.
API is today-only (IST): daily/check/submit reject other dates, so tomorrow's set
cannot be previewed. Options are shuffled deterministically server-side per
date+question (no correct-position bias); answers/explanations are only revealed
after tapping, via `POST /api/check`, and final submit recomputes the score.
Scoring: max 1000 (140 correct + up to 60 speed, per question). There is no hint
UI yet, so scoring does not promise a no-hint bonus.
First run of the day counts (score + streak saved locally); replays are labelled
Practice and do not overwrite the first result.

## Run locally
Requires Node 20+.

```bash
npm install
npm run build:shared
npm run test

# web on :3000 — playable on its own (same-origin /api/* route handlers)
npm run dev:web

# optional: Express API on :4000 (future live duels). To make the web app use
# it instead, set NEXT_PUBLIC_API_URL=http://localhost:4000 in apps/web/.env.local
npm run dev:api
```

Open http://localhost:3000. API: `GET /api/daily`, `POST /api/check`,
`POST /api/submit` (all today-IST only; Express also serves `GET /health`).
Copy `.env.example` values if you need non-default ports/origins.
Never commit real secrets; `.env` files are gitignored.

## Deploy (Vercel preview)
One Vercel project deploys the playable game:

- **Root Directory:** `apps/web`
- **Install / build commands:** already in `apps/web/vercel.json` (install from
  repo root, build `@runtime/shared`, then build the web app) — leave the
  dashboard overrides off.
- **Environment variables:** none. The web app calls same-origin `/api/*`
  route handlers by default; do not set `NEXT_PUBLIC_API_URL`.
- The Express/Socket.io API is not part of this deployment; it gets its own
  long-lived host when live duels arrive.

## ⚠️ Public bank gate (before any public seed/launch)
This repo is public and `packages/shared/src/questions.ts` contains the full
question bank with correct answers and future daily sets. That is acceptable for
a local prototype (and a preview deploy, if that trade-off is accepted) only.
**Before seeding real players or launching publicly, move the bank out of the
public repo** (private DB/seed, private repo, or server-generated variants) —
otherwise anyone can read tomorrow's answers.

## Known limits
- 7 daily sets; sets repeat weekly until the bank expands to 14.
- Streak/history live in browser localStorage; no accounts or server persistence.
- No share card, friend challenge, analytics, or Postgres yet (structure stubbed
  in `apps/api/src/db/README.md`).
- Casual anti-cheat only: server recomputes score and hides answers, but there is
  no rank/money at stake yet.

## Next
- Next: 14 sets, result share card + OG image, analytics events.
- Then: async friend challenge (HMAC-signed links); Express API gets its own
  host when live duels need Socket.io.
- Later: polish, mobile QA, seed 30–50 players, measure next-day return.
- V1 (if retention passes): accounts (Better Auth), Postgres/Drizzle, rating,
  weekly leagues, live friend duels over Socket.io.
