# LockedIn

Track your habits, keep your streaks, stay locked in.

## Stack

- **Client:** React, TypeScript, Vite, Panda CSS
- **Server:** Node, Hono, TypeScript
- **Database:** Postgres with Drizzle ORM
- **Package manager:** Bun

## Checks

The streak, date range and Lock-in score math is covered by tests. GitHub Actions runs these on every push:

```sh
bun run typecheck
bun run lint
bun run test
```
