# PullUp launch operations

The official UI release is [v3.0.0](https://github.com/HarshithhKumar/friend/releases/tag/v3.0.0). The hosted instance is a test-data demo until all service-level checks are complete. Do not run the fixture seed or localhost smoke script against hosted data.

## Install and offline behavior
- Install from the footer or Account > Take PullUp with you; alternatively use the browser's install / Add to Home Screen menu.
- The service worker caches only a static offline message; authenticated HTML, API responses, mutations, and payment data are never cached by it. No offline voting or payments are supported. Verify on Android Chrome and iOS Safari real devices before broader release.

## Hosted acceptance (three consenting testers)
Create a fresh, isolated Turso preview database and initialize it with `npm run db:deploy`, using preview credentials supplied locally by the owner. Do not seed the production database. In Vercel set `DATABASE_URL`, `TURSO_AUTH_TOKEN` and distinct `JWT_SECRET` to Preview only for that database; preserve the current production values as Production only. Redeploy Preview and verify `/api/health` returns `ok`, `turso`, and `jwtConfigured: true`. Prefer a preview branch restricted to testers. Never copy production users, expenses, or payment handles into preview.

Use three consenting people with their own test accounts; the organizer, member, and waitlisted member should each exercise the following on desktop and phone. Record observed outcomes, device/browser, and issues without personal details.

| Scenario | Expected |
| --- | --- |
| Registration, login, logout, private profile | Separate sessions; no access to other people's private plans |
| Group and invitation | Only legitimate invited members can join |
| Weekly availability, plan poll, vote | Common times rank correctly; invalid dates are rejected |
| Confirm, RSVP, capacity and waitlist | Correct attendee limits and eligible promotion |
| Venue picker and weather | Correct listing attribution, pin, forecast and fallback; no implied booking |
| Expense, custom split and settlement | Ledger totals agree; settlement changes only after recipient confirmation |
| Checklist | Claim, complete and update the shared items |
| Mobile install, offline, reconnect | Offline message only; no confidential cache; app reconnects |

## Google Maps and Places
Use a Google Cloud project owned by the user. Enable Maps JavaScript API and Places API (New), create separate restricted keys, and configure quotas and budget alerts before enabling traffic. Set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to the referrer-restricted browser key and `GOOGLE_MAPS_API_KEY` to the server-only Places key; optionally set `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID`. Restrict production referrers to the actual domain and use a separate preview key. Do not commit any secret or paste a server key in public chat. Redeploy after changing public build variables. Test real searches and map pins. Billing/usage charges may apply; owner approval required for paid services. The configured fallback is limited; listings are not venue reservations.

## Monitoring and incident handling
The GitHub Actions uptime workflow checks the public homepage and `/api/health` up to four times daily, and can be manually run. It fails on unhealthy database/auth or HTTP errors. GitHub's scheduled runs can be delayed and are not a realtime SLA; configure Actions failure notifications to the maintainer. Uncaught Next.js server errors emit a structured `pullup.request_error` event to Vercel runtime logs using a route template rather than a raw URL; no cookies, payloads, exception messages or stack traces are emitted by this hook. Review them after each deployment and during test sessions. Do not transmit account data, session tokens, payment handles or database URLs to public issues or monitoring services. An external error aggregation service and alert routing require a separate account/configuration; they are not configured by this workflow.

## Backups and recovery
Before changing production environment variables, use the Turso dashboard's backup/recovery features available on the account and export a current SQLite copy to encrypted private storage. Confirm restore capability and retention. Do not commit exports or upload them as public Actions artifacts. Test restore into a separate disposable local SQLite connection or preview database: run integrity checks (`PRAGMA integrity_check;`, `PRAGMA foreign_key_check;`), verify row counts and schema, then test using synthetic data. Do not restore onto live production until a documented incident and owner authorization. The original production deployment remains available for UI rollback; rolling back code does not roll back database state.

The owner must verify backup schedule/retention and separate preview credentials in Turso/Vercel. No production backup or restore is claimed here.
