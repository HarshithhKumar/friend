# friend. — End-to-end acceptance checklist

Use two browser profiles (A and B) and a third profile (C) to validate real flows. **Do not mark the browser cases complete until performed against the deployment.** The local HTTP integration script has already verified many server-side equivalents; see the validation report.

- [ ] Registration, sign in and sign out redirect to planner (no legacy sports onboarding required).
- [ ] A creates group; B opens group invite link while signed out, signs in and joins; group membership persists.
- [ ] A creates meetup with 2-hour duration and preferred evening hours; candidates are within requested hours and respect each attendee's timezone.
- [ ] B receives private invite URL, signs in, joins, votes; other unauthenticated users cannot read names/expenses without token.
- [ ] A applies weekly availability, saves poll votes, reloads and sees persistence.
- [ ] Auto-confirm does not trigger with unvoted members; correctly confirms when all respond and minimum YES threshold is met.
- [ ] When max capacity is reached, C is waitlisted. When B leaves and owes no money, C is automatically promoted.
- [ ] A finds a place via Google Places (if keys present) or OSM fallback, selects a venue and checks on the map. B cannot change it.
- [ ] Location permission is not requested until pressed. Two opt-in approximate locations yield a midpoint; individual coordinates are not returned by the plan endpoint; removal works.
- [ ] Weather forecast renders when service available and backup time/note persist.
- [ ] A pays ₹900, B pays ₹300, C pays ₹0 and expenses are equally shared: A receives ₹500; B pays ₹100; C pays ₹400.
- [ ] Custom expense shares must add to the exact amount and reject foreign users.
- [ ] Pending settlement does not reduce balance; receiver confirms and then balances update.
- [ ] UPI `upi://` deep link opens an external payment app where supported, never claims payment completed.
- [ ] Members claim and complete shared checklist items; someone else's claim can't be stolen.
- [ ] Plan privacy is enforced for full-detail read, expense creation, member vote and host-only update.
- [ ] Mobile layout (320px+) doesn't overflow; keyboard operation and contrast are acceptable.
- [ ] `npm run setup`, `npm run check` and `npm run test:smoke` pass with real dependencies installed.
- [ ] Hosted database migrations, environment variables, Google Maps quotas and server logs verified.
