<div align="center">
  <img src="public/pullup-banner.svg" alt="pullup — Make it out of the group chat." width="100%">

  <h1>pullup</h1>
  <p><strong>Your group chat isn't a planning tool. PullUp is.</strong></p>
  <p>Find a time that works. Get the crew together. Pick a spot. Settle up without the awkward reminders.</p>
  <p><a href="https://pullip.vercel.app/"><strong>Hosted test demo</strong></a> · <a href="#how-it-works">How it works</a> · <a href="#features">Features</a> · <a href="#get-started">Run locally</a> · <a href="#architecture">Architecture</a></p>
  <p><strong>Developer:</strong> <a href="https://github.com/HarshithhKumar">Sampangi Harshith Kumar</a></p>

  <p>
    <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs">
    <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white">
    <img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white">
    <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white">
    <img alt="Prisma 7" src="https://img.shields.io/badge/Prisma-7-2d3748?logo=prisma">
    <img alt="SQLite and Turso" src="https://img.shields.io/badge/SQLite%20%7C%20Turso-data-24382b">
  </p>
</div>

## PullUp 3.0 — official UI release

This release keeps the existing scheduling, group, venue, expense, settlement and authentication APIs unchanged. It introduces a photo-led landing page, horizontal navigation, responsive event-ticket cards, revised light/dark surfaces, and motion that respects reduced-motion preferences. Try the clearly labeled sample poll and bill-split controls before creating an account; they do not save a plan or initiate a payment.

The previous UI 2.0 remains available on its own branch. PullUp 3.0 includes the planning studio, groups and discovery improvements, and the final responsive and accessibility polish described below. The hosted instance remains a test-data demo pending full hosted acceptance and operational readiness.

## See PullUp in action

Screenshots captured from a local running application with fictional demo users (not production records).

| Landing and interactive voting | Plan and expense ledger |
| --- | --- |
| ![PullUp landing](docs/media/01-landing.webp) | ![PullUp plan voting](docs/media/04-plan.webp) |
| ![Interactive sample poll](docs/media/02-interactive-poll.webp) | ![Expense ledger](docs/media/05-expenses.webp) |

[Dashboard](docs/media/03-dashboard.webp) · [Weekly availability](docs/media/06-availability.webp) · [Install screen](docs/media/07-install.webp) · [Offline fallback](docs/media/08-offline.webp) · [Mobile screenshot](docs/media/09-mobile.webp)

**[Watch or download the 22-second screen walkthrough (MP4)](docs/media/pullup-demo.mp4).** It is a silent montage of actual rendered screens, not a mockup.

### Install PullUp

Use **Install PullUp** in the footer or Account preferences, or your browser’s install / Add to Home Screen menu. When offline, PullUp shows a generic reconnect screen; private routes and API data are not cached by the service worker. Plan changes and settlements require connectivity.

The [launch checklist](docs/LAUNCH_CHECKLIST.md) covers isolated preview data, real-person acceptance, Maps setup, monitoring and backups. The GitHub Actions uptime check inspects health without writing data; structured server errors are sent to the hosting runtime log. Production backup/restore and device-level app installation still require owner verification.

## PullUp UI 2.0

The redesigned landing page lets you try a group vote before you sign in. Responsive layouts carry the same design through sign-in, groups, availability, and plan creation. Light and dark themes are supported, and the landing page respects reduced-motion preferences.

Open a plan to switch between time, place, money, and checklist tabs. The Money tab shows each person's share, payments, and remaining balance. A payment changes the balance only after the recipient confirms it. The new Checklist page links directly to each plan's tasks.

## The problem

Every group chat has that one plan that never makes it out of the chat. Someone has work. Someone forgets to vote. Someone drops out. Then there is the eternal question: who owes whom?

**PullUp is a full-stack social meetup planner that brings the entire outing into one place** — availability, scheduling, venues, sports rosters, checklists and shared expenses. Less yapping. More linking.

Built for friend groups, pickup sports, college meetups and weekend plans.

### Real problems, practical solutions

| The problem | How pullup helps |
| --- | --- |
| Different work, college and personal schedules | Availability polls rank common meeting times. |
| Filling the same poll every week | Save recurring free-time windows once and reuse them. |
| Endless group-chat debates about when to meet | Fairness-aware recommendations account for past accommodation. |
| “I'll come if everyone else comes” | Optional automatic confirmation once the attendance threshold and response conditions are met. |
| Last-minute dropouts and missing players | Capacity limits, RSVPs and automatic eligible waitlist promotion. |
| Friends live far apart | Opt-in approximate group midpoint and map-based venue discovery. |
| Rain ruins outdoor plans | On-demand weather forecasts and backup time or notes. |
| Nobody knows who paid or owes whom | Individual expenses, equal or custom splits, and a shared balance ledger. |
| Awkward payment reminders | UPI payment links and receiver-confirmed settlements. |
| Someone forgets the ball or other essentials | Shared, claimable equipment and task checklists. |
| Plans and invitations get lost in chat | Private groups, shareable invitations and an organized plan dashboard. |

**Less yapping. More linking.**

## What makes pullup different

pullup is designed around the whole group outing—not just finding an empty calendar slot. It combines recurring availability, group voting, fairness-aware time recommendations, attendance and waitlist handling, venue context, checklists, and a transparent expense ledger in one application.

Recommendations are based on participation and past accommodation—not machine learning. Payments remain external: UPI links can hand off to a payment app, but pullup never initiates or verifies a bank transfer. A map pin is not a venue booking.

## How it works

1. **Assemble the crew.** Create a group and invite friends using a shareable link.
2. **Cook up a plan.** Set candidate times, an activity and an attendance goal.
3. **Find the overlap.** Vote on availability and compare participation-ranked, fairness-aware time slots.
4. **Lock it in.** Confirm a time, pick a venue, manage RSVPs and coordinate essentials.
5. **Settle up.** Add individual expenses, split costs and confirm settlements.

## Features

### Plan together

- **Smart availability polling:** Vote Yes, Maybe, or No on candidate meetup times.
- **Recurring weekly availability:** Save private weekly free-time windows and apply them to a poll when useful.
- **Fairness-based time recommendations:** Rank slots by participation, with a tie-break that favors people accommodated less often in past confirmed plans.
- **Automatic meetup confirmation:** Optional confirmation when the attendance threshold is met and joined members have responded.
- **Private groups and invitations:** Create friend circles, invite people with links, and plan with group members.
- **Sports and social gatherings:** Coordinate sports sessions, hangouts, and trips through the same planner.
- **Automatic waitlist promotion:** Promote the next eligible person when a joined attendee leaves, subject to existing expense obligations.

### Choose the details

- **Interactive map and venue discovery:** Search with Google Places when configured, or use the low-volume OpenStreetMap/Nominatim fallback.
- **Group midpoint recommendations:** Opt-in approximate areas can produce an aggregate midpoint; individual coordinates are not shown to other plan members.
- **Weather forecasts and backup plans:** Check an on-demand forecast and save a backup time or note.
- **Shared checklists:** Add, claim, and complete tasks or equipment for the outing.

### Keep costs clear

- **Individual expense tracking:** Record who paid and see each member's shares and balances.
- **Equal and custom expense splitting:** Split evenly or enter participant-specific amounts; calculations use integer paise.
- **UPI settlement links:** Hand off to an external payment app where supported.
- **Receiver-confirmed payments:** A transfer only affects the ledger after the recipient confirms it. Pending payments are not counted as paid.

### Designed for everyday use

- **Persistent light and dark modes:** Follow the system preference on first visit and remember a manually selected theme.
- **Responsive, Gen Z-inspired interface:** A mobile-friendly layout with contextual, playful microcopy and clear financial and accessibility language.
- **Authentication and access control:** Existing account flows, private plan access, and server-side membership and owner checks are retained.

## Architecture

```mermaid
flowchart LR
  person["Members and organizers"] --> browser["Responsive web app"]
  browser --> next["Next.js App Router<br/>React UI"]
  next --> api["Friend and legacy API routes"]
  api --> auth["Session, validation,<br/>membership and owner checks"]
  api --> domain["Scheduling, groups,<br/>expenses and settlements"]
  domain --> prisma["Prisma 7"]
  prisma --> sqlite["SQLite<br/>local development"]
  prisma --> turso["Turso / libSQL<br/>hosted deployment"]
  api --> maps["Google Places / Maps<br/>optional"]
  api --> osm["OpenStreetMap / Nominatim<br/>low-volume fallback"]
  api --> weather["Open-Meteo<br/>on-demand forecast"]
  api -. optional integrations .-> email["Resend notifications"]
  api -. legacy features .-> billing["Stripe billing"]
```

### Technology stack

| Area | Technology |
| --- | --- |
| Web application | Next.js 16 App Router, React 19, TypeScript |
| UI | Tailwind CSS 4, Lucide icons, shared light/dark CSS variables |
| Data access | Prisma 7 |
| Local database | SQLite |
| Hosted database option | Turso / libSQL |
| Authentication | HTTP-only JWT session cookies, bcrypt |
| Input validation | Zod |
| Optional location services | Google Maps/Places or OpenStreetMap/Nominatim |
| Weather | Open-Meteo |
| Optional email | Resend |
| Existing legacy billing | Stripe routes and configuration |

### Project structure

```text
src/
  app/                    App Router pages and API handlers
    api/friend/           Meetup, group, availability and expense APIs
    plans/                Plan dashboard, creation and details
    groups/               Friend groups and invitations
    availability/         Recurring weekly availability
    sports/               Sports-focused planning
  components/             Navigation, shared UI and plan interactions
  lib/                    Authentication, validation and domain helpers
prisma/
  migrations/             Additive database migration history
  schema.prisma            Existing and meetup data models
public/                    Logo, banner, manifest and app icons
scripts/                   Local setup, migrations, demo and smoke scripts
tests/                     Automated unit tests
docs/                      Architecture, testing and validation notes
.github/workflows/         Continuous integration configuration
```

## Get started

### Requirements

- Node.js **22.12+ (22.x) or 24 LTS**
- npm
- Windows, macOS, or Linux

### Local development

```bash
git clone https://github.com/HarshithhKumar/friend.git
cd friend
npm run setup
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Setup installs the locked dependencies, creates a local `.env` with a random session secret if one does not already exist, and applies local SQLite migrations. Existing `.env` files and database records are preserved.

To install dependencies without running the setup helper, copy `.env.example` to `.env`, set a unique `JWT_SECRET`, then run:

```bash
npm ci
npm run db:deploy
npm run dev
```

Optional local sample data can be added with `npm run friend:demo`. Do not run demo or destructive legacy seeds against a hosted or real database.

### Environment variables

Use `.env.example` as the safe local template. Keep real credentials in an untracked `.env` or your hosting provider's secret manager.

| Variable | Required when | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Always | Local `file:./dev.db`, or a hosted `libsql://...` URL. |
| `JWT_SECRET` | Production | Long, unique random signing secret; local setup generates one. |
| `TURSO_AUTH_TOKEN` | Hosted Turso/libSQL | Database authentication token. |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Optional | Browser Maps and Places features; restrict by allowed website origins. |
| `GOOGLE_MAPS_API_KEY` | Optional | Server-side Places access; restrict independently. |
| `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | Optional | Google map styling and capabilities. |
| `APP_URL` or `NEXT_PUBLIC_APP_URL` | Optional | Public application origin for email links. |
| `RESEND_API_KEY` | Optional | Email notifications when configured. |
| `NOTIFICATION_EMAIL_FROM` | Optional | Verified sender identity for email notifications. |

Legacy sports billing has additional Stripe settings; they are not required for the meetup planner. Consult [DEPLOYMENT.md](DEPLOYMENT.md) before configuring any hosted integration. Never place server secrets in `NEXT_PUBLIC_*` variables.

## Testing

Run the project validation suite:

```bash
npm run check
```

This runs TypeScript checking, ESLint, unit tests and a production build. The latest reported local release check passed after compatible dependency security updates (commit `d3e90e8`).

For HTTP integration checks, start a production build against a **disposable local SQLite database** and use a second terminal:

```bash
npm run start
# In a second terminal:
npm run test:smoke
```

The smoke script creates disposable account and plan fixtures in that database. Do not point it at production or data you need to keep. The last documented local smoke run covered **55 HTTP checks**; browser-based desktop/mobile acceptance remains outstanding.

| Validation | Result |
| --- | --- |
| TypeScript | Passed |
| ESLint | Passed — one warning, no errors |
| Unit tests | 29/29 passed |
| Production build | Passed |
| `npm run check` | Passed on the dependency-updated local checkout |
| Local HTTP smoke suite | 55 checks passed in the documented local run; not part of `npm run check` |
| Turso test database migrations | 5/5 applied successfully in the reported hosted setup |
| Vercel test deployment | Deployed; live plan creation screen observed |
| Browser/mobile acceptance, live Maps and two-account hosted flows | Pending |

See [docs/FRIEND_TESTING.md](docs/FRIEND_TESTING.md) and [docs/VALIDATION_REPORT.md](docs/VALIDATION_REPORT.md) for earlier documented test scope and limitations. The final publication changed documentation only; the application checks were not rerun for that commit.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for provider-specific instructions. A production setup needs:

1. A persistent hosted database such as Turso/libSQL; a serverless local SQLite file is not persistent.
2. Production `DATABASE_URL`, `TURSO_AUTH_TOKEN` when using Turso, and a unique `JWT_SECRET`.
3. Additive migrations applied with `npm run db:deploy` before serving traffic.
4. Optional, correctly restricted Maps/Places keys, with provider quotas and budget alerts.
5. A preview deployment, two-account flow testing, monitoring, database backup/restore checks, and an HTTPS domain.

**Hosted test demo:** [pullip.vercel.app](https://pullip.vercel.app/). The initial Vercel deployment uses a disposable Turso database; all five migrations were reported successful. It is not a production-verified release. Use test data only: full hosted end-to-end acceptance and security review remain outstanding.

Venue pins do not reserve facilities, UPI transfers are external and unverified by the application, and weather data is fetched on demand.

## Roadmap

- Complete real-browser and mobile acceptance testing and capture actual product screenshots.
- Validate the hosted demo with two-account flows before public launch.
- Configure and validate production database, maps provider, quotas, monitoring, and backups.
- Monitor dependency advisories and periodically validate the Prisma toolchain overrides.
- Add distributed rate limiting suitable for multiple server instances.
- Decide on notification/reminder behavior and implement only with appropriate opt-in.
- Define privacy, retention, export, and account-deletion policies before broad public launch.

## Source licensing and production security

The upstream PlayUp README declares **MIT** in its `License` section. GitHub's [licensing guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) acknowledges README-based license information and recommends including a license file. The source URL, attribution, available MIT terms, and the absence of an upstream copyright holder/year are documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). This third-party declaration does not license original pullup contributions or the repository as a whole.

The 2027-01-02 production dependency audit reported **0 vulnerabilities** after targeted npm overrides updated `effect` to 3.22.1 and `mysql2` to 3.26.1, resolving the previously reported [GHSA-7589-6fvf-x4pw](https://github.com/advisories/GHSA-7589-6fvf-x4pw) and [GHSA-f763-mv98-7rv9](https://github.com/advisories/GHSA-f763-mv98-7rv9) findings. Prisma and its SQLite/Turso adapters remain on 7.10.1. The overrides are explicit in the lockfile and should be reviewed when upgrading Prisma. An audit snapshot is not a security certification.

The hosted instance uses shared production/preview environment variable scopes. Do not run fixture-writing smoke tests against it. Google Maps/Places credentials are not configured; the limited map/search fallback remains available. Separate preview data, hosted acceptance, backup/restore verification, and monitoring remain prerequisites for a broader public launch.

## Developer and acknowledgments

**Sampangi Harshith Kumar** · [GitHub profile](https://github.com/HarshithhKumar) · [pullup repository](https://github.com/HarshithhKumar/friend)

The project combines meetup scheduling, sports coordination, venue discovery, and shared finances. PlayUp source attribution and the upstream MIT declaration are retained in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Availability and sports workflows also drew on Overlap and Offside as design references; their source trees were not copied wholesale. Maps, place search, and weather are subject to their providers' terms and attribution requirements.

### UI 3.1 — planning studio (phase 1A preview)

- Four-step meetup creation wizard with a live event preview and validation of date ranges, candidate slots and attendance before creating a poll.
- Weekly availability calendar with mouse-drag painting, keyboard/touch selection, precise windows and a live free-time summary.
- Dashboard plan search and status filters using the existing plan data.
- Existing API routes, authentication, database and dependencies remain unchanged.

### UI 3.2 — groups, sports, venues and expenses (phase 1B preview)

- Search private groups and expand the real member roster; create groups, copy invitations and plan with a group.
- Filter sports plans, view actual joined/capacity/minimum/waitlist counts, and start a sports-specific plan.
- Explore real venue search results via the existing Places/OpenStreetMap API, preview a selected pin and attach it to an organizer-owned plan. Public games remain available separately.
- Open plan expense ledgers from a dedicated Expenses page; view spending by payer and exact split previews, including integer-paise rounding. Membership remains accessible.
- No new runtime dependencies, API changes or schema changes.

### UI 3.3 — motion and interaction (phase 2 preview)

- Sticky landing chapter navigation with live reading progress, staggered hero entrance and scroll reveals.
- Lightweight route arrival transitions without remounting page content or intercepting navigation.
- Accessible loading skeletons for plans, availability, groups, sports, venue discovery, expenses, checklists and plan detail.
- Poll and split-demo feedback, plus mobile navigation that keeps the active destination in view.
- Respects both system reduced-motion preferences and the in-app motion setting. Uses native CSS and browser animation APIs; no new runtime dependencies or backend changes.

### UI 3.4 — final UX and release candidate (phase 3 preview)

- Mobile-first sign-in and registration, one main landmark per page, a keyboard skip link, accessible form names, and a branded 404/recovery screen.
- Profile loading, authentication and temporary failure states are distinct; an unsuccessful load can be retried without leaving the page.
- Existing landing and authentication photography optimized to WebP: 5,856,617 bytes to 593,660 bytes for the three source files (89.9% reduction). Next.js continues responsive image optimization.
- Narrow-screen venue actions wrap correctly. GitHub CI runs on the preview branch, and the smoke suite covers the landing, missing-page and unauthenticated-profile paths.
- No new runtime dependencies, schema changes, API changes or production data changes. See [release gates](docs/UI_V3_RELEASE.md) before promoting this candidate.
