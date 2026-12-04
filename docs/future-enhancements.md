# Future Enhancements

This document records work intentionally kept outside the active MVP implementation. The
enrichment item is removed from `feature_list.json`; Songsterr remains there as a D-20-blocked
optional slice. The phase 2 assistant remains a later product phase, outside the MVP backlog.

## Enrich artist country in the background

- **Source feature:** `enrichment-background-fetch` (removed from the active feature list on
  9 October 2026 at the user's request).
- **Purpose:** cache MusicBrainz artist country so the phase 2 admin assistant can filter for
  Argentine blues using data. No screen or user-visible behavior changes are currently planned.
- **Preserved spec:** [enrichment-background-fetch.md](future-enhancements/enrichment-background-fetch.md).
- **Open decisions before restarting:** confirm country-only scope versus omitting or separately
  designing artwork; choose a public contact for MusicBrainz's User-Agent; choose startup/network
  scheduling; decide whether to add a Konsist rule restricting music API hosts to `:core:data`.
- **Research:** MusicBrainz documents free non-commercial API use, a meaningful User-Agent, and a
  maximum of one request per second ([API terms and usage](https://musicbrainz.org/doc/MusicBrainz_API),
  [rate limiting](https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting)). Deezer is not used by
  the country-only proposal; its terms need review only if artwork or previews are approved.

## Phase 2 admin assistant

- **Status:** phase 2 started 13 October 2026; excluded from the MVP. It composes upcoming setlists from the
  Sheet catalog under thematic constraints. The agent only reads; applying a proposal goes through
  narrow `:core:data` write contracts that `:app` binds to `SetlistRepository` (D-13, amended by
  `remove-action-registry`). See [phase 2 brief](phase-2-brief.md), [domain model](domain-model.md)
  and [architecture](architecture.md).
- **Prerequisite:** met on 13 October 2026 — see [phase 2 brief](phase-2-brief.md); slices are in
  `feature_list.json`.

## Songsterr browser link

- **Status:** remains in `feature_list.json` as blocked by D-20. The user set `songsterrId` aside;
  restore this optional link only if the user brings it back.
- **Scope if restored:** open the stored tab in the browser; no in-app tab rendering. See
  [song detail spec](specs/song-detail-screen.md).

## Admin-triggered push notifications

- **Status:** future-version plan requested on 4 December 2026; outside the active feature list
  and original MVP. No implementation started.
- **Scope:** the admin explicitly previews and confirms either Mañana es la jam or Lista publicada.
  No scheduled reminders or sends caused by publication, edits or the assistant.
- **Plan:** [admin-push-notifications.md](future-enhancements/admin-push-notifications.md), including
  proposed FCM integration, server authorization, repeat protection, delivery slices and verification.
- **Before activation:** resolve the proposed eligibility/repeat policy, date-change identity,
  durable send records and recovery when provider acceptance is uncertain; prove Apps Script IAM.
