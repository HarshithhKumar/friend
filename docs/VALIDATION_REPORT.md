# friend. — Validation report

**Updated: 23 December 2026**

## Current results

The original archive had only partial offline validation. This revision was installed, built and tested with real project dependencies in an isolated local environment.

| Check | Result |
| --- | --- |
| Clean `npm ci` | Passed (514 packages installed; Prisma postinstall generated client) |
| Prisma schema and generated client | Passed; missing User relations and UPI field repaired |
| SQLite migration deployment | All 5 migrations applied; repeated deploy reported no pending migrations |
| SQL migration constraints | Passed; related records, duplicate votes, and foreign keys checked |
| TypeScript type checking | Passed |
| ESLint | Passed with zero reported problems |
| Unit tests | 29 passed |
| Next.js production build | Passed |
| Local demo seed | Passed; additive and reproducible |
| Setup env-only behavior | Passed; generates random secret and preserves existing file |
| Production-mode local HTTP smoke suite | 55 HTTP checks passed plus application assertions |

## Verified workflows

The smoke script uses three independently authenticated accounts on a local SQLite database:

- Register accounts, verify anonymous API denial, render landing and authenticated pages.
- Create a private group, reject bad invite token, accept valid token, persist recurring availability.
- Create a sports plan, deny outsider detail access, show invite preview, enforce capacity.
- Reject waitlisted voting, defer auto-confirm until joined attendees vote, confirm the selected slot.
- Promote a waitlisted participant after a joined member leaves.
- Enforce organizer-only venue updates; persist venue coordinates without calling an external venue provider.
- Opt in and remove an approximate location; verify individual coordinates are omitted from plan responses.
- Record equal and custom expense splits, reject a foreign participant and calculate exact paise balances.
- Ensure pending payments do not affect balances, reject sender confirmation, allow receiver confirmation, check individual spent/sent/received totals.
- Claim and complete checklist items, reject stealing someone else's claim.

## Problems fixed during the polish

- Twelve absent inverse User relations and a missing UPI field prevented Prisma generation.
- A Google Maps component import collided with JavaScript's Map constructor; this caused TypeScript and runtime errors in the poll grouping logic.
- React/ESLint issues and unused variables were corrected; new product files were formatted for maintainability.
- Added cross-platform setup, stronger example-secret handling, local-only integration smoke test, CI, GitHub contribution templates, Copilot guidance and a per-member expense summary.
- Reworked deployment documentation and the Docker/Render configurations around this project, retaining source attributions.

## Not yet verified

- No hosted GitHub workflow run, GitHub push, public deployment or live Turso migration was performed.
- No actual browser-interaction test or mobile screenshot/visual review was performed. HTTP page retrieval is not browser E2E.
- Google Maps/Places credentials were not supplied. Real Google, public Nominatim and weather integration availability, costs and quotas still require acceptance tests.
- Docker and Render configurations were updated but not built or deployed.
- UPI handoffs are external, not bank-verified. There are no scheduled weather push alerts or automatic venue reservations.
- Third-party PlayUp source is retained; its README claims MIT but the supplied archive lacks the authoritative root license file. Resolve this before public redistribution.
- Concurrent write, large group, abuse/scale and privacy policy review remain launch tasks; the group centroid is not anonymous and may reveal approximate areas.

Use [FRIEND_TESTING.md](FRIEND_TESTING.md) and [DEPLOYMENT.md](../DEPLOYMENT.md) for the remaining acceptance and release steps.
