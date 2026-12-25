# friend. — Repository instructions

The primary app is a Next.js 16 / React 19 friend-group scheduler with Prisma 7, SQLite locally and Turso/libSQL in production. Preserve the dark violet theme, existing auth and additive database migrations. Do not replace the codebase or remove features to bypass failures.

## Start here

- Read `README.md`, `docs/FRIEND_ARCHITECTURE.md`, and `docs/FRIEND_TESTING.md`.
- Read `AGENTS.md` and the installed Next.js docs before changing App Router APIs.
- Use Node 22.12+ (22.x) or 24 LTS. Run `npm run setup`, then `npm run dev`.
- Run `npm run check` after changes. On a disposable local DB, start the server and run `npm run test:smoke`.

## Product scope

The active UI is `/plans`, `/plans/new`, `/plans/[id]`, `/groups`, `/availability`, `/sports`, and `/account`; the APIs are in `src/app/api/friend`. Legacy PlayUp routes remain for compatibility, not as the source of truth for the new app.

## Invariants

- Validate all request inputs; enforce membership and owner authorization on the server.
- Keep Prisma relations consistent with the migration history. Never run destructive seeds on a real DB.
- Calculate INR in integer paise. Keep pending settlements out of balances; only recipients confirm.
- Never expose precise user locations. UPI links do not verify payment; map pins do not reserve venues.
- Avoid hardcoded production keys, demo credentials, unrequested paid services, or fake functionality.
- Do not change the existing theme or rewrite features without a specific request.
- Do not publish or push code until the owner requests it. Preserve upstream attribution and check license rights before redistribution.
