# Third-party source attribution and review notes

This project uses code from **PlayUp**: https://github.com/JMCruzpersonal850/PlayUp-app. Its README states "MIT", but the upstream repository's current default-branch tree has no root `LICENSE`, `COPYING`, or `NOTICE` file, and GitHub reports no recognized license metadata (checked 2026-12-25). The provided source ZIP also did not contain a root license text. A README statement alone does not provide the authoritative license terms; redistribution rights remain unverified. Do not publish or redistribute this derived source until the rights holder or authoritative license text confirms permission. Preserve the original author attributions and any required notices once verified.

The following repos were reviewed as inspiration and feature references but not incorporated as wholesale source-code trees:

- **Overlap**: https://github.com/RedLegDev/overlap — MIT License © 2026 Red Leg Dev, LLC. We designed independent availability ranking and voting modules inspired by its scheduling ideas.
- **Offside**: https://github.com/RishabhKumar124/offside — its package.json declares MIT; no root LICENSE was present in the uploaded ZIP. We reviewed sports participation and team coordination, but did not merge its client or Supabase backend.

For any future verbatim source extraction, retain the originating project's notices and relevant license text. Do not include PlayUp/Overlap/Offside trademarks or branding in the public "pullup" identity.

External maps are subject to Google Maps Platform Terms and/or © OpenStreetMap contributors attribution requirements; weather data is provided by Open-Meteo under its license and attribution terms. Review provider terms before production launch.
