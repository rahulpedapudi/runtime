# DB (planned)
Postgres + Drizzle planned. The prototype is stateless: question bank in `@runtime/shared`, streak in browser localStorage.
First tables when accounts/leaderboard land: users, daily_attempts, challenges, duels, duel_answers, leagues.
Do not put DATABASE_URL or secrets in the repo; use host env vars.
