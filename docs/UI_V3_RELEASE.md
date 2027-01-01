# PullUp UI 3.4 — release candidate

The application is intended to be evaluated on the existing `ui-v3` preview branch. Do not promote it to production solely because the frontend builds successfully.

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

- [ ] Check the latest Vercel **preview** deployment and its commit SHA.
- [ ] Verify `/api/health` on preview with a separate preview database; test two test accounts following [FRIEND_TESTING.md](FRIEND_TESTING.md). Verify live venue/forecast providers and payment-app handoff where configured.
- [ ] Confirm the production database is backed up and preview fixtures are not in production. Confirm production environment configuration, HTTPS and monitoring. Refer to [DEPLOYMENT.md](../DEPLOYMENT.md).
- [ ] Resolve or explicitly assess the four remaining high-severity dependency findings before enabling public traffic. A local `npm audit --omit=dev` on 2027-01-01 found 0 critical and 4 high findings in `prisma`, `@prisma/config`, `effect` and `mysql2`. npm suggested Prisma 8.0.2, a major upgrade not validated in this candidate. See the source licensing and production security section of the README for context.
- [ ] Confirm third-party licensing obligations and existing privacy/account deletion/operational limitations.
- [ ] Obtain the project owner's explicit approval for the final preview and production merge. No automatic promotion is part of UI 3.4.

## Rollback

Keep the previous successful Vercel production deployment available. If a promoted UI fails, restore that deployment rather than changing data or reverting migrations. This release candidate does not change the database schema.
