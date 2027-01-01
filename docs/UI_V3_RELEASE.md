# PullUp 3.0 — release validation

The 3.0 release consolidates the UI 3.x work on `ui-v3`. The existing hosted instance is a test-data demo, not a production-verified public service.

## Local verification

Run the following in a clean checkout with a disposable SQLite database (not a hosted database):

```sh
npm ci
npm run setup
npm run check
npm run start -- --port=3000 --hostname=127.0.0.1
# In a second terminal:
npm run test:smoke
```

The automated smoke test is restricted to localhost. It creates fixture accounts, plans, availability, votes, expenses, settlements and checklist items. Never point it at production or at a local server connected to production. The `ui-v3` branch uses the existing CI workflow.

The browser release check covers public pages, account error/retry and sign-out, plan creation, the availability grid, groups, sports, discovery, expenses, checklist and plan detail tabs; test responsive widths 320, 390, 768 and 1440 CSS pixels. Test keyboard skip navigation, both themes and the motion preference. Automated accessibility checks are not a substitute for a complete accessibility evaluation.

## Observed local release results (2027-01-01)

- TypeScript, ESLint (zero errors/warnings), 29 unit tests and production build passed.
- 57 HTTP integration checks plus application assertions passed; the migration regression script passed.
- 18 public/signed-in screen states measured at 320, 390, 768 and 1440 CSS pixels (72 checks): no horizontal document overflow or unnamed visible form inputs in this matrix.
- Chromium checks passed for keyboard skip navigation, simulated profile failure/retry, save, logout, signed-out account state, theme and reduced motion. No browser page errors were captured.
- Axe-core WCAG 2.0/2.1 A/AA scans: two findings on the first expanded matrix (selected vote contrast and checklist button name) were corrected. Targeted reruns returned no violations for all three vote choices and checklist in light and dark themes. Other scanned states had no reported violations. This is scoped automated testing, not a claim of WCAG conformance.
- No hosted two-account smoke test or live payment-provider test was performed.

## Required before production promotion

- [x] UI 3.4 preview was Ready and `/api/health` reported Turso and configured JWT before the release packaging changes. Recheck the final release deployment.
- [ ] Verify `/api/health` on preview with a separate preview database; test two test accounts following [FRIEND_TESTING.md](FRIEND_TESTING.md). Verify live venue/forecast providers and payment-app handoff where configured.
- [ ] Confirm the production database is backed up and preview fixtures are not in production. Confirm production environment configuration, HTTPS and monitoring. Refer to [DEPLOYMENT.md](../DEPLOYMENT.md).
- [x] The 2027-01-02 production dependency audit reported zero vulnerabilities after targeted Effect and mysql2 overrides; Prisma remains 7.10.1.
- [ ] Confirm third-party licensing obligations and existing privacy/account deletion/operational limitations.
- [x] The project owner explicitly requested the official PullUp 3.0 release on 2027-01-02. Public-service readiness remains separate from publishing this version.

## Rollback

Keep the previous successful Vercel production deployment available. If a promoted UI fails, restore that deployment rather than changing data or reverting migrations. This release candidate does not change the database schema.
