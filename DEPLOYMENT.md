# friend. — Deployment guide

This is a deployment checklist for the new friend-planning product; it replaces PlayUp's original Pensacola-only deployment instructions. Do **not** represent the app as production-verified until the end-to-end checklist and CI checks pass.

## Prerequisites

- Node.js 22.12+ (22.x) or 24 LTS and npm.
- A hosting account: Vercel for a Next.js deployment, or Railway/a Docker host.
- A persisted, hosted database. For serverless, use Turso/libSQL with the imported Prisma/libSQL adapter. A local SQLite file on Vercel is **not persistent**.
- A secure random `JWT_SECRET` of at least 32 characters.
- Optional Google Cloud Maps JavaScript API, Places API (New), and Map ID. Google APIs require billing; set key restrictions, quotas and budget alerts. Without keys, small-scale OSM and Nominatim fallback is available.
- Optional custom domain and HTTPS.

## Local validation before deployment

```bash
npm run setup
npm run check
npm run start
```

The setup command works across operating systems. Run `npm run test:smoke` in a second terminal against a disposable local database. The default local URL is `DATABASE_URL=file:./dev.db`.

## Example production environment

```dotenv
DATABASE_URL="libsql://YOUR_DATABASE.turso.io"
TURSO_AUTH_TOKEN="YOUR_DATABASE_TOKEN"
JWT_SECRET="CHANGE_TO_RANDOM_SECRET_AT_LEAST_32_CHARACTERS"
# Optional; browser key must have strict website domain restrictions
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="YOUR_BROWSER_KEY"
NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID="YOUR_MAP_ID"
# Optional separate server key restricted appropriately
GOOGLE_MAPS_API_KEY="YOUR_SERVER_KEY"
```

Run `npm run db:deploy` against your hosted database **before** sending traffic. It uses `scripts/apply-migrations.mjs`, which supports both local SQLite and Turso migration execution. Do not use `npm run db:seed` on a live database: the upstream PlayUp seed deletes application data.

## Vercel

1. Import the repository (once code has been committed).
2. Use the Next.js framework preset, set build command `npm run build` and install command `npm ci`.
3. Set production environment variables and provision Turso before enabling traffic.
4. Run migrations from a trusted release pipeline or deployment shell.
5. Deploy a preview, test two-account flows, review logs, and verify `GET /api/health`.
6. Configure a valid origin/referrer list for Google Maps and set Google Cloud alerts. Restrict JWT signing secret access.

## Railway/Docker

The Dockerfile and Render configuration have been updated for friend., but have not been executed against a remote host. Prefer a hosted Turso/libSQL DB. Apply migrations from a trusted local release shell or build the dedicated Docker migration target before starting the web container:

```bash
docker build --target migrate -t friend-migrate .
docker run --rm --env-file .env.production friend-migrate
docker build -t friend-web .
docker run --rm --env-file .env.production -p 3000:3000 friend-web
```

If Google Maps is enabled, pass the restricted public browser key and map ID as Docker build arguments. Never pass server credentials as build arguments. Use HTTPS and health checks. SQLite in Docker requires a persistent, correctly permissioned volume and the explicit local-SQLite override; do not rely on a writable container layer.

## Limitations to resolve before a public launch

- Google Places access requires a live API key and verified billing setup. Public Nominatim use should not be treated as an unlimited hosted geocoding tier.
- A venue pin or Google listing does not book a sports turf or prove availability.
- UPI links leave the app; settlements are based on recipient acknowledgment, not bank verification.
- Open-Meteo forecasts are requested when the venue tab opens, not scheduled notifications.
- Geo sharing is opt-in, rounded before storage; implement account export/deletion and legal privacy policies before public launch.
- Add distributed API rate limiting, monitoring, production logging and backup/restore checks for scale.
- Confirm upstream PlayUp licensing, see `THIRD_PARTY_NOTICES.md`.

See `docs/FRIEND_TESTING.md` for the required real-browser acceptance suite.
