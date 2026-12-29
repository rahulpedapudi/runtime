# Runtime

**Prove you're not just vibecoding.**

Runtime is a daily dev game: five puzzles a day — guess the command, predict the output,
spot the bug, guess the tool, speed round — resetting every midnight IST.
Prototype goal: finish Daily 5 → share/challenge → return tomorrow.

Repo: https://github.com/rahulpedapudi/runtime

## Status: Day 1 prototype
Playable Daily 5 end to end. No accounts, payments, leagues, or live duels yet —
those only earn their place after the daily loop proves retention.

## Architecture
Monorepo (npm workspaces), one language (TypeScript), two deployables:

- `apps/web` — Next.js + Tailwind, mobile-first PWA-style UI (home, play, result)
- `apps/api` — Express + Socket.io-ready backend. Owns daily selection, answer
  validation and server-side scoring. Answers/explanations are never sent to the
  client before submit.
- `packages/shared` — Zod schemas, question bank (7 daily sets / 35 questions),
  pure scoring/streak/daily domain logic + Vitest tests. The web app imports only
  `@runtime/shared/domain`, so the answer bank never ships in the client bundle.

Daily reset: midnight Asia/Kolkata for everyone — one shared daily conversation.
Scoring: max 1000 (120 correct + up to 60 speed + 20 no-hint, per question).

## Run locally
Requires Node 20+.

```bash
npm install
npm run build:shared
npm run test

# terminal 1 — API on :4000
npm run dev:api
# terminal 2 — web on :3000
npm run dev:web
```

Open http://localhost:3000. API: `GET /health`, `GET /api/daily`,
`POST /api/submit`. Copy `.env.example` values if you need non-default ports/origins.
Never commit real secrets; `.env` files are gitignored.

## Known limits (Day 1)
- 7 daily sets; sets repeat weekly until Day 2 expands to 14.
- Streak/history live in browser localStorage; no accounts or server persistence.
- No share card, friend challenge, analytics, or Postgres yet (structure stubbed
  in `apps/api/src/db/README.md`).
- Casual anti-cheat only: server recomputes score and hides answers, but there is
  no rank/money at stake yet.

## Next
- Day 2: 14 sets, result share card + OG image, analytics events.
- Day 3: async friend challenge (HMAC-signed links), deploy web + API.
- Day 4: polish, mobile QA, seed 30–50 players, measure day-2 return.
- V1 (if retention passes): accounts (Better Auth), Postgres/Drizzle, rating,
  weekly leagues, live friend duels over Socket.io.
