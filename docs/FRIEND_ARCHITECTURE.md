# friend. — Architecture & operations

## User journey

1. User creates an account or signs in; the HTTP-only JWT session authenticates API calls.
2. User creates a private group or creates a plan directly. When a group is selected, its members are enrolled in the plan, subject to capacity.
3. Organizer selects a date range, daily hours, duration and optional auto-confirm threshold; server creates bounded candidate slots.
4. Participants vote Yes/Maybe/No on slots. Each user may import their saved weekly preference into the current poll.
5. Ranking considers participation as primary signal and previously accommodated attendees as a fairness tie-break. Auto-confirm (opt-in) requires the minimum YES votes and a response from all joined members, or host manually confirms.
6. Participants can look up a venue; the organizer selects the actual location. Optional coarse opt-in participant areas produce a group centroid.
7. Weather forecast appears near the selected location; organizer can select backup time and write a rain-plan note.
8. Everyone can add equipment/tasks and record their own spending. Equal and custom splits are calculated in paise.
9. Ledger aggregates expenses, suggests transfers, and deducts only receiver-confirmed settlements.

## Trust boundaries

- Join token: cryptographically generated `randomBytes(18)` / URL-safe encoding. Treat the link as a secret; any signed-in holder can join if capacity permits.
- Permissions: plan read endpoints require joined membership, except preview via invite token. Mutations require membership; host-only operations check owner ID on the server.
- Expense input is server-validated and checked against joined participant IDs. Non-organizers may only declare themselves the payer.
- A settlement is initiated by the debtor and must be confirmed by the recipient to affect balances. Payment reference is optional; no bank access.
- UPI IDs are disclosed to joined members so they can pay each other; users can clear their handle in account settings.
- Approximate member areas round to ~0.01° before storage; the API strips each participant's coordinates from the returned plan and exposes only a centroid when at least two opt in. Users can remove their own area. A centroid is not anonymous: two participants can infer each other's approximate areas mathematically, and changes in the aggregate can reveal information. Avoid sharing sensitive home/work locations.
- User-controlled labels and descriptions are rendered as escaped React text; no HTML injection. Secrets live only in server environment variables.

## Data tables

`User` (existing) → `FriendGroup`, `FriendGroupMember`, `FriendPlan`, `FriendPlanMember`, `FriendPlanOption`, `FriendPlanVote`, `FriendWeeklyAvailability`, `FriendPlanItem`, `FriendExpense`, `FriendExpenseShare`, `FriendSettlement`.

- `FriendPlan` contains status, duration, timezone, candidate window, attendance thresholds, map pin, selected option and backup option.
- `FriendPlanVote` enforces unique `(optionId,userId)`; votes are saved as an atomic replace for the current member.
- `FriendExpenseShare` stores integer paise and unique `(expenseId,userId)`.
- `FriendSettlement` maintains the manual pending→confirmed/rejected workflow. Confirmed transfers affect the ledger; pending and rejected do not.

## API surface

- `GET/POST /api/friend/plans`
- `GET/PATCH /api/friend/plans/[id]`
- `POST/DELETE /api/friend/plans/[id]/join`
- `PUT /api/friend/plans/[id]/votes`
- `POST/DELETE /api/friend/plans/[id]/area`
- `POST /api/friend/plans/[id]/expenses`
- `POST /api/friend/plans/[id]/settlements`
- `PATCH /api/friend/plans/[id]/settlements/[settlementId]`
- `POST /api/friend/plans/[id]/items`
- `PATCH/DELETE /api/friend/plans/[id]/items/[itemId]`
- `GET/PUT /api/friend/availability`
- `GET/POST /api/friend/groups`; `POST /api/friend/groups/[id]/join`
- `GET/PATCH /api/friend/me`; `GET/PATCH /api/friend/me/upi`
- `GET /api/friend/places?q=...` (Google Places with fallback to OSM)
- `GET /api/friend/weather?lat=...&lon=...` (Open-Meteo)

## Deployment decisions

We retained **Prisma 7 with SQLite/Turso** from PlayUp rather than combining an independent Supabase backend with PlayUp's existing Prisma models. This minimizes database/auth migrations and allows a single coherent Next.js application. If migrating to PostgreSQL/Supabase later, plan a reviewed schema conversion, policy system and data migration, rather than hot-swapping adapters.

For local development, `file:./dev.db` is suitable. For deployed Vercel-style serverless instances, use a hosted database (Turso/libSQL). Configure cryptographically random JWT secret, external API keys and host-level abuse protection. The current in-memory geocoding rate limit is per Node instance, insufficient on a multi-instance deployment—use managed throttling or Google Places for production.

## Next production-hardening priorities

1. Run the verified local checks in GitHub Actions after publication.
2. Test authenticated/unauthenticated role access for each route with two real browser sessions, including concurrent RSVP/expense submissions.
3. Add stronger distributed rate limiting, audit logging and plan expiry policies.
4. Integrate a compliant Google Places key for production geocoding and verify maps API cost controls.
5. Add a push/email notification transport and an opt-in weather reminder job if needed.
6. Set real domains and legal policies for privacy, payment referrals, and location data.
7. Test account deletion/data retention policies, location removal, and large groups.
