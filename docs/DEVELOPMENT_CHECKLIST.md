# friend. development checklist

The active product is the private meetup planner, not the inherited public sports directory.

## Working build
- [x] Prisma generation and SQLite migrations
- [x] Unit tests and TypeScript/ESLint checks
- [x] Next.js production build
- [x] Multi-account HTTP smoke workflow
- [ ] Browser acceptance checklist (mobile and desktop)

## Release readiness
- [ ] Verify upstream redistribution permission and preserve notices.
- [ ] Choose project domain, production database and deployment host.
- [ ] Configure random JWT secret and applicable API keys.
- [ ] Run hosted DB migrations and verify backups.
- [ ] Test Google Maps Places and OSM fallback against real providers.
- [ ] Test mobile flows, UPI external handoff, weather, invite links and accessibility.
- [ ] Review privacy/terms, location inference risks, account deletion/export, abuse protections and monitoring.
- [ ] Publish only after owner approval.

## Future enhancements
- Travel-time-aware venue recommendations (opt-in location, managed routing API).
- Scheduled event and weather reminders; reliable delivery and opt-outs.
- Calendar sync for recurring availability.
- Venue booking integrations, subject to provider agreements.
- Receipt attachments, expense corrections and richer settlement history.

See the [acceptance checklist](FRIEND_TESTING.md) and [validation report](VALIDATION_REPORT.md).
The original upstream project audit is preserved in [UPSTREAM_PLAYUP_NOTES.md](UPSTREAM_PLAYUP_NOTES.md) for reference, not as a current verification report.
