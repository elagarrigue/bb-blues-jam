## 4 December 2026 - app display name

Changed the Android app_name resource from BB Blues Jam to Jam de Blues as requested. The
application manifest already uses this resource for the launcher/system label. The splash title
already reads JAM DE BLUES. Baseline and final CI=true ./init.sh both exited 0 with build/check
successful, konsist/detekt/ktlint wired and Baseline OK. No device install or visual smoke.
This label-only follow-up changes no feature status in feature_list.json. Existing work retained.

## 4 December 2026 - future-version manual push notification plan

Organizer requested a future-version plan for Mañana es la jam and Lista publicada, always sent
explicitly by the admin. Saved docs/future-enhancements/admin-push-notifications.md and linked it
from docs/future-enhancements.md. No automatic reminders, send-on-publication or assistant sends.
The plan covers proposed opt-in/FCM integration, server authorization, preview/confirmation,
durable duplicate protection, uncertain-send recovery, implementation slices and release checks.
Unresolved planning defaults include repeat policy, date-change identity, durable store and the
Apps Script sender authorization proof. No active feature entry/status changed: future work stays
outside feature_list.json until activated. Documentation-only; no init/build/tests, deployment,
Firebase resource creation or real sends. Original MVP scope and existing work retained.

## 3 December 2026 - finish jam button filled and full width

User requested a visible background and full-width Finalizar jam action. FinishJamControl now uses
Material Button with fillMaxWidth within the existing screen margins, surfaceRaised/text colors,
shapes.md and the existing minimum interactive height. Disabled state uses surface/textMuted.
Confirmation, pending state and repository behavior are unchanged. DESIGN.md and the screen design
prompt updated. No new tests for this visual-only change. Baseline and final CI=true ./init.sh
both exit 0, build/check successful, konsist/detekt/ktlint wired, Baseline OK. ktlintFormat passed.
No device visual smoke, install or commit. Prior completion/reactivation and launcher work retained.

## 3 December 2026 - admin-finish-jam follow-up: reactivate a past jam (passing)

User requested a simple way to mark a past jam current only when there is no current jam. The
admin's archive rows now offer Marcar como actual, separately from opening the song list. It is
absent for musicians or when the raw snapshot has any current/held-back jam, including a hidden
draft. Confirmation keeps date/list/publication/assignments unchanged; all reactivation actions
are disabled while one sends, failures stay retryable, and a new current jam/logout invalidates
stale callbacks. The restored jam returns to the principal tab and normal editing becomes available.

SetlistJamStatusRepository.restoreJam uses the existing queue and matching completion echo;
SetlistDao.updateCompletion mirrors only server confirmation. The guarded/locked Apps Script
action refuses another unfinished known-status jam before writing, clears finalizada to NO with
read-back, and is idempotent for its already-current target. It shares the completion writer with
finishJam. No new module, dependency, cache schema or binding; no date editing or automatic rollover.
D-33, API/domain/Sheet/access/design/architecture and deployment docs updated.

Baseline CI=true ./init.sh passed before work. Final CI=true ./init.sh exit 0 with build/check,
konsist/detekt/ktlint wired, Baseline OK. Backend Node suite 275/275 passed, including existing
current/hidden draft rejection, success/editability, preserved setlist/publication, idempotency,
auth/date/duplicate rejection and failed read-back. Debug core:data 356 and past-jams 108 tests,
zero failures/errors; new Molecule reactivation tests 3/3, confirmed cache restore test and
restored open-slot round-trip passed. No verification rules changed. Same feature remains passing,
not independently accepted. No production deploy, device smoke, commit or live Sheet write.
Redeploy Post.js with restoreJam in addition to the earlier Jams.js changes before production use.
Earlier launcher and manual-completion work retained.

## 3 December 2026 - admin-finish-jam implemented (passing, awaiting independent validation)

The organizer confirmed the migration: every jam strictly before 2026-12-03 is finished; the
2026-12-06 jam remains current until an admin explicitly finishes it. Jam.finished is separate
from publication (BORRADOR/CREADA/PUBLICADA). The repository partitions by completion, never the
clock. Room v4 migrates v3 in place with that fixed boundary, preserving the offline cache. Older
remote responses without the marker use the same fixed boundary; later installs cannot advance it.

The principal tab adds an admin-only Finalizar jam action below its status, with confirmation,
single-send pending state, retryable error, and stale-callback guards on logout/current-date change.
After its date the header says Jam actual. SetlistJamStatusRepository.finishJam is queued alongside
other writes and mirrors only a matching confirmed server echo; failure never archives locally.
Apps Script authenticates/locks finishJam, validates the current unfinished jam, adds finalizada
when needed, writes SI and verifies read-back. It is idempotent after completion. Publication,
songs, keys and assignments stay intact; admin draft reads, editable-jam guards and catalog
protection also use completion so the admin can continue editing after midnight. Scheduling a
new jam in the past remains forbidden. Reactivation was added in the follow-up recorded above. Recorded as D-33; relevant domain,
API, Sheet, access, build brief, design, glossary, architecture and deployment docs updated.

Verification: node --test backend/apps-script/test/*.test.js passed 273/273. Final
CI=true ./init.sh exit 0, build/check successful, konsist/detekt/ktlint wired, Baseline OK.
Debug JVM results: core:model 63, core:data 355 and next-jam 263 tests, zero failures/errors.
New evidence includes real SQLite v3 completion migration, fixed legacy cutoff/explicit overrides,
current jam across midnight and later days, confirmed Room mirror, offline/auth/old-script and
malformed echo failures, admin confirmation/cancel/single-send/retry/stale callback tests,
authenticated server completion, next-jam promotion, idempotency and failed cell read-back.
No verification rules changed. No device UI, two-device smoke, production Sheet mutation, Apps
Script deploy, independent validation or commit performed. Deployment requires updating Jams.js
and Post.js and redeploying the existing web app; backend/apps-script/README.md has the steps.
Existing launcher/artwork work and untracked build/presentation files were left intact.

Baseline supporting fix retained: InfoPresenterTest expected section order now matches the
existing Join-before-Hideaway presenter order. The initial gate had five failing assertions;
the narrow fixture correction restored all 22 Info tests without changing UI or verification rules.

## 3 December 2026 - vintage musician launcher icon recreated

User requested replacing the launcher using Vintage Blues Musician Icon.png, then explicitly
requested the musician-mode palette. Built-in image generation recreated the fedora, sunglasses,
beard, guitar and microphone in indigo/off-white/sand. Transparent source: docs/design/launcher/artwork.png;
exact prompt: docs/design/launcher/musician-icon.md. Updated DESIGN.md and regenerated the adaptive
foreground and ten legacy PNGs with the unchanged update-launcher-icons.ps1 script.

Verified: adaptive 1024px foreground opaque radius 307.35px, zero pixels outside 66/108 safe circle;
all ten legacy dimensions correct (48/72/96/144/192px); round 192px rendition visually inspected.
:app:assembleDebug passed. Initial CI=true ./init.sh failed on existing manual-completion work:
core:data Detekt (5 issues), DefaultJamsRepositoryTest (1 failure), Konsist FinishJamControl dp literal
(1 failure). These unrelated changes were preserved; full gate is not passing. No device install,
independent validation or commit. Manual jam completion work remains in the working tree.

## 14 November 2026 - exclusive-filter-modes implemented (passing, awaiting validation)

Próxima jam now has one two-segment Material 3 control, Instrumento / Músico, followed by only the active
filter. NextJamFilters uses neutral tokens, native single-selection semantics, equal widths and 48dp targets.
The old duplicate headings are hidden via optional showHeading on the shared core filter bars. No roster shows
an empty-roster line in musician mode. Empty/withheld/unavailable lists still have no filters.

rememberNextJamFilters (NextJamFilterState.kt) keeps instrument selections and a saveable mode override; the musician
continues using its existing local preference. The initial mode follows a remembered musician, otherwise Instrumento.
The mapper masks the inactive selection before RowState, so the filters never intersect or narrow each other's counts.
Switches preserve both selections; clearing a musician does not clear hidden instruments. Instrument mode updates
batch mode and selection to avoid an intermediate frame. No dependency, repository or backend change.

Tests updated for the requested replacement of combined filtering. NextJamMusicianFilterTest 8 passed, including
disjoint results, restoring selections, clear isolation, empty roster and mapper masking with both inputs present.
NextJamFilterTest 9 passed; played-song and row-roster tests updated for exclusive mode. Full next-jam suite: 260 tests, zero failures/errors. Final ktlintFormat and CI=true ./init.sh exit 0 with konsist,
detekt and ktlint wired, Baseline OK. Filter state split meets Detekt length/complexity limits; no rules changed.
Not run: device visual, large-font/landscape, TalkBack and rotation/process-death smoke. No commit made.
Earlier changes retained. DESIGN.md and architecture skill updated.

## 14 November 2026 - concurrent-song-live-refresh implemented (passing, awaiting validation)

SongDetailPresenter now calls rememberSongDetailLiveRefresh while its admin model is visible and another admin is
known on that same upcoming-jam song. It refreshes immediately, then waits one second after each response. Polls do
not overlap; the existing repository coalesces other callers, preserves cache on failures and feeds the existing
projection and write overlays. The effect is keyed by repository, active state, jam date and song id, and cancels on
hide, logout, missing song, cleared presence or disposal. An already-started shared request may finish in DataScope.
Presence discovery remains 30 s with 120 s TTL; Unknown keeps the last known presence. No backend change.
DESIGN.md, architecture skill and risks document the cadence and the whole-jams refresh/latency tradeoff.

SongDetailLiveRefreshTest: 5 Molecule virtual-time tests passed (immediate/1 s cadence and updated key projection,
removed song, hide/resume/logout/disposal, Unknown then Alone, slow failed refresh with no overlap, and inactive
roles/targets). SongPresenceTest: 6 passed. ktlintFormat then CI=true ./init.sh exit 0: konsist/detekt/ktlint wired, Baseline OK.
No verification rules changed. No two-device/live latency or offline device smoke. Next step: independent validation.
Earlier changes retained; no commit made.

## 14 November 2026 - presence-warning-bottom-bar implemented (passing, awaiting validation)

The concurrent-admin notice now sits in a fixed full-width SongPresenceBar under the song detail list, above system
navigation insets. The list reserves its height, so controls remain reachable and the notice stays visible on scroll.
Removed the duplicate title notice. Same Spanish text, one polite live region, wrapping body text. The fill pulses
between red shades (70%-100% error token over background, 1400 ms each way), with dark background-colour text.
Colour updates run in drawBehind. The shared core:ui rememberReducedMotion is public; animator scale 0 draws static
full error with no transition. Presence heartbeat, TTL, admin gating and advisory semantics remain unchanged (D-32).
DESIGN.md records the requested motion exception and new placement; architecture skill updated.

Verification: PresenceWarningDefaultsTest 2 passed, including AA contrast at 101 pulse samples; SongPresenceTest 6 passed.
ktlintFormat then CI=true ./init.sh exit 0, konsist/detekt/ktlint wired, Baseline OK. No verification rules changed.
Not run: two-device visual smoke, large fonts/landscape, TalkBack and reduced-motion device smoke.
Next step: independent validation. Earlier uncommitted changes retained; no commit made.

## 14 November 2026 - reorder-initial-tap-guard fixed (passing, awaiting validation)

User report: detail, arrows and played toggles ignored taps until a drag; returning from detail broke them again.
Root cause: ReorderState initialized lastDragEndNanos to Long.MIN_VALUE. Subtracting that sentinel from a positive
System.nanoTime overflowed negative, so recentlyDragged() stayed true before the first drag. Navigation recreated
that state and restored the bug. Replaced the sentinel with a nullable timestamp; elapsed-time checks run only
once a release exists. Active-drag and 300 ms release guards remain. No repository, backend or gesture changes.
Architecture skill documents the absent-release invariant.

Fail-first: ReorderStateTest 3 tests against the original code, 2 failures (fresh list, recreated list).
After the fix: 3 passed, including the release guard expiry. Baseline CI=true ./init.sh passed before the fix.
Final ktlintFormat and CI=true ./init.sh passed: konsist, detekt and ktlint wired, Baseline OK. No rules changed.
Device touch/navigation smoke not run. Next step: independent validation. No commit made. Earlier jam picker changes retained.

## 14 November 2026 - jam-form-date-time-pickers implemented (passing, awaiting validation)

The shared jam form now opens a Material 3 calendar for Fecha and a 24-hour clock for Hora. Applies to Nueva jam,
editing a jam and the assistant create form. Picker buttons replace date/time text editors; Lugar stays a text field.
Both pickers seed the existing value and emit the existing Edit event only on Aceptar; Cancelar/Back/outside tap leaves
it unchanged. Spanish configuration, neutral theme tokens, no amber; form and clock content scroll on short screens.
JamPickerValues converts calendar UTC midnight without shifting dates in Argentina and formats numeric field strings.
Repository writes and form validation stay with the existing hosts. DESIGN.md and architecture skill updated.

Verification: JamPickerValuesTest 3 JVM tests, zero failures/errors (UTC leap-day round trip, empty/impossible dates,
24-hour boundaries). ktlintFormat, then CI=true ./init.sh exit 0: konsist, detekt and ktlint all wired, Baseline OK.
The first post-change gate caught a MagicNumber in the fallback hour, fixed with a named constant; no rule changes.
Not run: device visual/touch, TalkBack, rotation and small-screen smoke. Next step: independent validation.
Pre-existing untracked app/debug/ and presentations/ were left untouched. No commit made.

## 10 November 2026 - drag-gap-under-finger implemented (passing, awaiting validation)

`ReorderMath.dropSlot` now takes `liftedSize`, `gapTop` and `marginFraction`: the gap moves past a neighbour only when the drawn row is more than half
that neighbour's step from it, plus a dead band of 0.05 of the step (back-swap boundary differs from the forward one by 10% of the step, so jitter cannot flap).
It can cross several rows per call; with `gapTop == null` it is the old centre rule. `ReorderState.dropSlotState` passes `itemSize` and the lifted row's offset from
`visibleItemsInfo`; when the lifted row is not visible it falls back to the centre rule (spec said placedTop first; a stale placedTop for a non-visible row would be
wrong, so the centre rule is used directly; unconfirmed on device). Margin as a fraction avoids needing density in the state. Architecture skill sentence updated.

Verification: new mixed-height tests in `ReorderMathTest` run against the old rule first: 6 of 18 FAILED; restored: pass, including a sweep simulation (down and back
up, bounded gap distance, monotone slots, distinct swap points). `DragPreviewTest`, `ReorderPreviewTest` untouched. `./gradlew ktlintFormat`, `CI=true ./init.sh`
exit 0 with `konsist: wired`, `detekt: wired`, `ktlint: wired`, `Baseline OK.` Not run: device check (left to the validator, demo jam only, confirm
"Demo (solo debug)" before dragging).

## 10 November 2026 - played-toggle-polish implemented (passing, awaiting validation)

The ya tocado toggle now draws `Icons.Filled.CheckCircle` when on and `Icons.Outlined.CheckCircle` when off (`IconRowActionIcon.uncheckedImageVector`,
`IconRowToggleDefaults.glyph` in `:core:ui`); tints, descriptions and semantics unchanged. `LineupPanelUiModel.muted` KDoc now matches `detailColor`;
`DESIGN.md` Admin bar bullet updated. Architecture skill does not describe the glyph, so unchanged.

Verification: new `IconRowToggleDefaultsTest` (2 tests); fail-first shown (glyph forced to the on icon, Played test FAILED, restored). `./gradlew ktlintFormat`,
then `CI=true ./init.sh` exit 0, tail: `konsist: wired`, `detekt: wired`, `ktlint: wired`, `Baseline OK.` No baseline or rule change.
Not run: optional device check.

## 9 November 2026 - admin-presence-notice script live

The user redeployed Post.gs. Orchestrator probe without passphrase: deployProbe answers unknown_action ending in
"setSongPlayed, announcePresence"; announcePresence without passphrase is refused with invalid_passphrase (guard
active). Two-phone check of the notice still optional for the user.

## 9 November 2026 - admin-presence-notice implemented (passing, awaiting validation)

Advisory presence (D-32): while an admin has the song detail of an upcoming-jam song open and visible, the app announces itself every 30 s;
another admin on the same song sees `Otro admin está editando este tema` under the title. No lock, no refusal, no `WriteRejection`.
Orchestrator defaults applied (30 s heartbeat / 120 s TTL, release on leave, failed announce keeps the last notice, played songs announce, count only).

Built: `backend/apps-script/src/Post.js` `announcePresence` (`write: false`, no lock, CacheService key `presence_<date>_<songId>`, `invalid_date` /
`invalid_song` / `invalid_holder`, `others` count, 10-holder ceiling, `leaving`). `:core:data` `presence/`: `SongPresence`, `PresenceAnswer`,
`DefaultSongPresence` (over `AdminWriter.send`, `leave` in `DataScope`), `PresenceHolderStore` (DataStore `presence_holder`), two `single`s in `dataModule`.
`:feature:next-jam`: `SongDetailPresenter(..., presence)` with `Params.isResumed`, `PresenceHeartbeat.kt` (`runPresenceHeartbeat`, `PresenceHeartbeat.INTERVAL`,
`rememberOthersHere`), `SongDetailAdminUiModel.presenceNotice`, screen line (caption, `text`, polite live region), string. Backup and data-extraction rules exclude
`presence_holder`. Docs: `docs/apps-script-api.md`, `docs/migrations/admin-presence-notice-script-update.md`, bitácora D-32, `DESIGN.md`, architecture skill,
`docs/user-and-access-model.md`. Deviation from the spec: the effect file is `PresenceHeartbeat.kt` (not `SongPresenceEffect.kt`) because detekt `MatchingDeclarationName`
requires the file of a single top-level `PresenceHeartbeat` object to carry its name.

Verification run: `node --test` in `backend/apps-script`: 274 tests, 0 failures (7 new in `presence.test.js`: guard without lock, validation order, own-id exclusion,
expiry, leaving + key removal, garbage cache and 10-holder ceiling, cache failure as `internal_error`; `post.test.js`/`catalog-write.test.js` action lists updated).
JVM: `:core:data` 351 tests 0 failures (new `DefaultSongPresenceTest` 5, `PresenceHolderStoreTest` 3), `:feature:next-jam` 252 tests 0 failures (new `SongPresenceTest` 6:
virtual-time heartbeat, notice follows answers, Unknown keeps/never shows with no failure card, musician / hidden / past-jam zero calls, leave once and stop, logout).
`./gradlew ktlintFormat`, then `CI=true ./init.sh` exit 0, tail: `konsist: wired`, `detekt: wired`, `ktlint: wired`, `Baseline OK.` No baseline, rule disable or ignoreFailures.
Not run: device check with two admin phones (needs the user's redeploy first); no live script call was made.

User redeploy: paste `Post.js` into `Post.gs`, Manage deployments -> New version (guide `docs/migrations/admin-presence-notice-script-update.md`); the probe
`{"action":"deployProbe"}` must end `..., setSongPlayed, announcePresence`.

## 9 November 2026 - admin-drag-live-preview accepted; song-played-state script live

admin-drag-live-preview: independent validator accept after two revise rounds (see the entries below and
feature_list.json). Device-confirmed on the demo live jam: gap under the lifted row, live numbers, edge auto-scroll,
drag held across a refresh with no jump and no save. Owed to the user: a 10 s origin-release check on the demo jam.

song-played-state: the user redeployed Jams.gs and Post.gs. Orchestrator probe without passphrase: GET jams rows all
carry "played": null; POST deployProbe answers unknown_action ending in "checkCatalogWrite, setSongPlayed".
A real mark/unmark on the upcoming jam is still owed to the user.

## 9 November 2026 - admin-drag-live-preview implemented (passing, awaiting validation)

While an admin drags a row the others animate apart so the dragged row's slot is a plain-background gap where it would land;
the dragged row and every shifted row show their would-be full-setlist numbers; release commits one `moveSong(toPosition)` and
the list holds the previewed order so the row no longer flashes back. Orchestrator defaults applied (plain gap, 2000 ms hold).

Built: `:core:ui` `DropSlot` (Before/After, `key`), `ReorderMath.dropSlot` (first centre below the finger, else After last; replaces
`hoveredKey`), `withDragged`, `ReorderState.dropSlot` (derived from finger, scroll and layout) and `onDrop(fromKey, DropSlot?)` fed
the slot the user last saw. `:feature:next-jam`: `SetlistUiModel.Songs.orderKeys`, `Event.Drop(toPosition: Int)`, `admin/DragPreview.kt`
(`previewKeys`, `Songs.previewed`), `DragPreviewHost.kt` (`rememberDragPreview`: preview while dragging, `HeldOrder` after a drop,
cleared when `orderKeys` changes or after 2000 ms, or on a new drag), `MoveControlsState.onDrop(date, songId, toPosition)` (row-key
resolution deleted). No backend, `:core:data`, Koin, Gradle or Konsist change; `moveSong` still only called from `MoveControlsState.kt`.

Verification run (JVM, 0 failures): ReorderMathTest 8 (dropSlot above/below/between/empty/stable-after-swap, edge scroll),
ReorderPreviewTest 4, DragPreviewTest 5 (renumbering, filtered subset keeps full numbers, played rows, mismatched key set, and the
equivalence invariant: previewed order == `displayEntries` after applying `toPosition`, for every from/slot pair, with and without a
Sending overlay), NextJamMoveTest 15 (drop tests moved to `Drop(toPosition)`, plus orderKeys with a Sending overlay),
NextJamPresenterTest expectations carry `orderKeys`. `./gradlew ktlintFormat`, then `CI=true ./init.sh` exit 0, tail:
`konsist: wired`, `detekt: wired`, `ktlint: wired`, `Baseline OK.` (detekt forced splitting `JamContent` into `rememberDragPreview`
and `DropSlot` into its own file; no baseline, rule disable or ignoreFailures.)

Revision after validator (finding 1, high): auto-scroll zone was `itemSize` measured from the lifted row's centre, so on ~570 px rows the
list ran away on lift. Now `ReorderState.autoScrollStep(minZone, touchSlop)` measures from the finger (`ReorderMath.fingerY`, grab offset passed
from `onDragStart`), zone `ReorderMath.autoScrollThreshold` = min(itemSize, max(48dp, 12% viewport)), and holds off 300 ms or until the finger
moved a touch slop. ReorderMathTest now 11 (tall-row case: centre in the old zone, finger outside the new one gives 0). ktlintFormat, then
CI=true ./init.sh exit 0, konsist/detekt/ktlint wired. Spec amended (Decisions). Device re-check still owed by the user.

Revision 2 after validator (finding: a jams refresh mid-drag fired an unintended setSongPlayed): (1) `rememberRevealingLazyListState` takes
`isRevealSuspended`; the reveal scroll waits (`awaitNotSuspended`, re-checks every 50 ms) while `ReorderState.recentlyDragged()` (a drag or the
300 ms after it), wired in `JamContent` through a small `DragHold`. (2) `AdminRowBar(isBlocked)` gates the arrows, the played toggle
(`PlayedToggle(isBlocked)`) and the trash button with `reorder.recentlyDragged()`, like OpenDetail, so a pointer stream that outlived a drag
cannot fire a control. New JVM tests in NoticeVisibilityTest: the reveal waits while suspended and proceeds after, and does not wait otherwise.
ktlintFormat, CI=true ./init.sh exit 0, konsist/detekt/ktlint wired. The click-through itself (a drag ended by a list change) is not JVM-testable; device
re-check owed.

Not run: the five device checks (gap follows finger, auto-scroll, no flash on release, filter numbers, origin drop sends nothing)
and the spec's assumption that `visibleItemsInfo.offset` is the settled offset under `animateItem` (watch for gap flapping).
The Compose hold/preview wiring has no JVM test; it is covered only by the pure parts and the device check.

## 9 November 2026 - song-played-state implemented (passing, awaiting validation)

The admin marks a song of the upcoming jam as "ya tocado" (reversible); a played song is muted for everyone and read-only
except for its position (D-31). Orchestrator defaults for the spec's four open questions applied: a played song's open
slots do not count for "cupo libre" and lose amber; the toggle is in the row bar and in the detail; the server adds the
`tocado` header on an older tab on the first mark; only `si`/`sí` counts as played.

Part A (backend, :core:model, :core:data, :app binding). Apps Script: `PLAYED_FIELD`/`isPlayedText_` (Jams.js), `played` after
`extraParticipants` in every row (`schemaVersion` stays 1), `setSongPlayed` (last in `ACTIONS`, router-guarded), `writePlayedCell_`,
`requireNotPlayed_` wired after `findSongRow_` in setKey, setSlotCount, assignSlot, clearSlot, both extras actions and
`removeSetlistRow_` (not moveSong), `checkSetlistWrite` step, `tocado` appended to `setlistSpecs_` (new tabs have 21 columns).
`JamSong.played`, `SetlistRowDto.played`, `isPlayedCell` + `SetlistRowIssue.InvalidPlayed`, `jam_song.played` (Room version 3,
view and `copySongs` updated), `SetlistPlayedDao.updatePlayed`, `WriteRejection.SONG_PLAYED`, package `core.data.setlist.played`
(13th contract), `:app` binding with `assertSame`. `CI=true ./init.sh` was green after Part A before Part B started.

Part B (UI, assistant, docs). :core:ui muted strip/panel (`mutedStyle`, `LineupPanelUiModel.muted`), `IconRowToggle`,
`IconRowActionIcon.Played`. :feature:next-jam `PlayedChange` overlay (`SongOverlays.playedChanges`, `SongOverlaySources` has a sixth
contract), `PlayedControls` (handler: one write per tap pair), row and detail models (removal, setKey, lineup and Otros are null
while played), `PlayedRowDefaults`, instrument filter over `JamSong.filterLineup()`, SetKey/assign screens `Gone` for a played
song, strings in vos. :feature:assistant `ReplacePlan.Blocked.Reason.PLAYED_SONGS`. Debug demo jam: first song played.

**Deviation from the spec (recorded):** the muted chip/line fill is `surfaceRaised`, not `slotFilled`. `archive` text on `slotFilled`
is 3.85:1 (below AA 4.5); on `surfaceRaised` it is 5.16:1 (4.80:1 on the admin's raised surface). ContrastTest records archive on
background 5.84, on the muted chip fill 5.16, on the admin background 5.50, on the admin raised surface 4.80.

Verification run: `cd backend/apps-script && node --test` 267 pass, 0 fail (was 247 before; new played tests in setlist.test.js,
jams.test.js, post.test.js). JVM, 0 failures: core:model 63, core:data 343 (new SetlistPlayedChangesTest 6, SetlistPlayedDaoTest 5,
PlayedCellTest 3, one mapper test, WriteRejectionTest updated), core:ui 176 (muted style, panel and contrast tests), feature:next-jam 240
(new NextJamPlayedTest 10, SongDetailPlayedTest 6, PlayedRowDefaultsTest 3), feature:assistant 161 (ReplacePlanTest 11), app 43
(AppModuleBindingsTest 13 contracts, demo test), konsist-test 22. `./gradlew ktlintFormat` first. `CI=true ./init.sh` exit 0 with
konsist, detekt and ktlint all wired (first Part B run failed on detekt MaxLineLength/TooManyFunctions and a Konsist amber-role check on
a new test file; all fixed in code, no baseline, no rule touched). Proof `copySongs` keeps `played`:
`SetlistPlayedDaoTest.a date edit copies the played mark with the songs (copySongs keeps played)`; remove and move keep it in
`removing or moving a song keeps the played mark of every song`.

NOT RUN: no device or emulator step (no Compose UI harness): the muted look, the 48dp toggle target, TalkBack reading "Ya tocado" and
the detail switch row are unverified on a device (manual plan in the spec: debug demo jam with `bluesjam.demoUpcomingJam=true`, then
`uiautomator dump`). The live script was not touched: the user must redeploy before the toggle works against the real Sheet.
No `JamSong` unit test was added for the `played = false` default. Untracked app/debug and presentations untouched;
local.properties and the connected device not touched.

User step: redeploy Apps Script as in docs/migrations/song-played-state-script-update.md (paste **Jams.gs and Post.gs**, Manage
deployments, New version; then the no-passphrase deploy probe).

Next best step: independent validator; then the device pass and the user's redeploy.

## 9 November 2026 - musician-filter accepted

Independent validator accept. It reran CI=true ./init.sh (Baseline OK, three tools wired) and ran the device steps
the implementer entry below lists as NOT RUN, on the Pixel 5 with the debug demo jam (filter taps only): pick, count
line, combine with an instrument chip, relaunch restores the name, combined empty state, clear all. Rotation
inconclusive. admin-drag-reorder (accepted earlier today) still owes the user's device drag check.

## 9 November 2026 - musician-filter implemented (passing, awaiting validation)

Filter of Proxima jam by signed-up musician, local and read-only (no mutation, no Apps Script, Room or Gradle change). `:core:model` roster rule
(`musicianMatchKey`, `involves`, `musicianRoster`); `:core:data` `MusicianFilterPreference` over its own DataStore file `musician_filter`; `:core:ui`
`MusicianFilterBar` (chip, `Quitar filtro`, picker dialog), mapper, defaults and `musician_filter_*` strings (vos); `:feature:next-jam` presenter applies the
musician predicate, then the instrument one (chip counts over the name's songs), and the musician block owns the count and empty lines while a name is chosen.
The presenter combines `observeJams()` with the preference in one flow so it is `Loading` until both are read (a separate collector added a duplicate
Loading frame and broke 21 existing tests). DESIGN.md "Filter chip" and the architecture skill updated.

Verification run: `CI=true ./init.sh` exit 0 with konsist, detekt and ktlint wired (ktlintFormat first; two detekt failures fixed in code, no rule touched).
New JVM tests: MusicianRosterTest 5, DefaultMusicianFilterPreferenceTest 4, MusicianFilterMapperTest 9, MusicianFilterDefaultsTest 2, NextJamMusicianFilterTest 7;
0 failures in core:model (63), core:data (328), core:ui (170), feature:next-jam (220). Existing filter tests unchanged except the presenter constructor argument; one
`NextJamPresenterTest` assertion now states the musician block. Notes in docs/evidence/musician-filter/verification.md.

NOT RUN: the device steps (pick a name, kill and relaunch, rotate, open a song and back, combine with a chip, clear): no emulator or device was used and there is no
Compose UI harness. Unverified on device: the dialog look, 48dp targets and the DataStore restore on relaunch (JVM-tested through the production factory only).
Untracked app/debug and presentations untouched; local.properties not touched.

Next best step: independent validator; then the device pass with the debug demo jam.

## 9 November 2026 - admin-drag-reorder implemented (passing, awaiting validation)

Long-press drag in admin mode on Proxima jam, next to the arrows; the drop is one `moveSong(date, songId, toFullPosition)` through the existing mutation
(D-13), no backend, `:core:data` or Gradle change. In-repo helper `core/ui/.../reorder` (no library, orchestrator decision), `ReorderActionUiModel` in
`MoveUiModel`, `moveTo` extracted in `MoveControlsState` (arrows unchanged). DESIGN.md, architecture skill and the spec's decisions updated.

Verification run: ReorderMathTest 5 tests, NextJamMoveTest 14 tests (5 existing untouched + 9 new), both 0 failures; CI=true ./init.sh exit 0 with
konsist, detekt and ktlint wired (ktlintFormat run first).
NOT RUN: the on-device gesture steps (a to f of the spec): no emulator was used and there is no Compose UI harness. Untested on device: the lift look,
auto-scroll feel, and that a long press never opens the detail (guarded by `recentlyDragged()`, a 300 ms tap guard). Untracked app/debug and presentations untouched.

Revision after validator finding 1 (9 November 2026): the lifted row is now pinned (`LocalPinnableContainer`) for the whole drag, so auto-scroll no longer
disposes it and cancels the gesture; `ReorderState` tracks the finger's viewport Y (start item centre + drag deltas) for edge scrolling and the drop hover instead of
looking the dragged item up in `visibleItemsInfo`; the gesture moved into a private `DragSession`. Re-ran `CI=true ./init.sh`: exit 0, konsist, detekt and ktlint wired.
Not done: the flash-back on drop (optional) and the device pass. The device pass was skipped: the demo jam wraps only `JamsRepository`, and I did not prove a `moveSong` on it
cannot reach the real Apps Script/Sheet, so I did not touch `local.properties` or the Pixel 5. Auto-scroll across an off-screen slot is therefore UNVERIFIED on device
(no JVM test: the pin and scroll live in the Compose runtime; no new pure math was added).

Revision 2 after validator finding 2 (found by code reading, not on device): a pinned lazy item far from the visible window is placed adjacent to it, so accumulating
consumed scroll into the translation made the lifted row drift one row height per row passed. `dragOffsetY` is gone. The translation is now computed from the finger:
`ReorderMath.liftTranslation(pointerY, itemSize, placedTop)`, with `placedTop` the row's real placement (an `onPlaced` before `graphicsLayer`, relative to the list via
`Modifier.reorderHost`, converted to layoutInfo coordinates with `viewportStartOffset`), both snapshot state so it updates each frame. Drop math and the pin are unchanged.
New JVM test for `liftTranslation` in ReorderMathTest (6 tests). `CI=true ./init.sh`: exit 0, konsist, detekt and ktlint wired. The flash-back on drop was left as is
(not cheap: the order change arrives asynchronously from the Sending overlay). STILL FOR THE USER ON DEVICE: drag row 1 of a 10-song list to the bottom and confirm the row
stays under the finger; no device was touched.

Next best step: independent validator; then a manual device pass with the debug demo jam as admin.

## 20 October 2026 - admin-catalog-tab implemented (passing, awaiting validation and the Apps Script redeploy)

Part A and Part B in one pass (D-30, amends D-04). The admin gets a fifth tab, Temas, between Jams and Info: list, search,
add, edit (title, artist, default key) and delete with confirmation. Apps Script got createSong, updateSong, deleteSong and
checkCatalogWrite (server-generated slug id, never reused from Catalogo or any jam tab, delete refused while the song is in the
upcoming or a held-back jam). :core:data has CatalogEditRepository (Room follows only a valid echo, then a catalog refresh).
New module :feature:catalog; :app and :core:ui wired; Konsist rules 18 and 19 extended (shown failing first); docs and the
migration guide written (docs/migrations/admin-catalog-tab-script-update.md).

Verification run: node --test backend/apps-script/test/*.test.js 229 -> 247 passing (18 new tests, shown failing against the
old Post.js first); CI=true ./init.sh exit 0 with konsist, detekt and ktlint wired; JVM XML totals 1209 testcases, 1 skipped,
0 failures (1156 at HEAD + 53 new: core:data 25, core:ui 1, feature:catalog 27). Evidence in docs/evidence/admin-catalog-tab/ and feature_list.json.

NOT RUN: live checks L1-L5 and any device check (no emulator used). They wait for the user to paste Post.js into Post.gs and
redeploy as a new version of the existing deployment (migration guide). Until then the Temas tab shows the outdated-script card
on every write. Admin mode on the device needs the passphrase login (no forced debug admin). Existing uncommitted work from
other tasks (launcher icons, presentations) was left untouched.

Next best step: the user redeploys the script, then L1-L4 (and L5 if wanted), then the independent validator.

## 20 October 2026 - launcher icon refinement

User-requested refinement: removed the yellow enclosing ring and redrew the guitar, setlist and
cream JAM de BLUES lettering. Updated the adaptive foreground and all ten legacy launcher PNGs.
Transparent source and exact built-in image-generation prompt: docs/design/launcher/.
Regenerate resources with scripts/update-launcher-icons.ps1. DESIGN.md updated.

Baseline failed Konsist no-dp-literal-outside-core-ui on the existing AppSplash divider. Narrow
supporting fix: moved unchanged 48dp/1dp dimensions into core:ui brand/SplashDefaults; rules unchanged.
Final CI=true ./init.sh exit 0; konsist, detekt and ktlint wired. Foreground and 192px round icon
visually inspected. Adaptive opaque radius 308.35px at 1024px: zero pixels outside 66/108 safe circle.
All ten legacy dimensions verified (48/72/96/144/192px). git diff --check clean.
Tracked as launcher-icon-refinement, passing (self-verified). No device installation or independent
acceptance. Existing unrelated catalog planning and presentation work preserved.

## 18 October 2026 - UI copy moved to strings.xml

User decision, reversing `info-screen` Decision 6 (copy in Kotlin `*Copy` objects). Every `*Copy` object is deleted; each of `:core:ui`, `:feature:next-jam`, `:feature:past-jams`, `:feature:assistant` and `:feature:info` owns `src/main/res/values/strings.xml` (module-prefixed names, no duplicates across modules). UiModels carry `com.bbbjam.core.ui.text.UiText` (`res`/`plural`/`raw`), resolved by screens; presenters stay Android-free and tests assert `UiText` equality. Shared copy (write failures, jam form, list states, instruments, dates, statuses) lives in `:core:ui`. Not migrated on purpose: logs, Sheet/wire names, the agent prompt and tool output in `:core:assistant`, preview fixtures. Architecture skill updated. Accepted cost: the phase 2 assistant no longer reads plain copy from a UiModel.

Verification: CI=true ./init.sh exit 0; konsist, detekt, ktlint wired. Not yet checked on a device.

## 18 October 2026 - presentation rebuilt after final code review

Published successfully (owner-private) at https://bb-blues-jam-harness.ivorycow5.chatgpt.site; source 363c93f4b5eaf2f2ed63b394bbe3c3b9e101a42d, deployment appgdep_6ad530ff01e881918e899ba05e116775.

Re-evaluated the source deliverable, feature graph, current nine-module architecture and final review evidence. Rebuilt the eight-slide presentation around the current cut: 75 slices (74 accepted, one scope-blocked), 74 specs, 1156 JVM testcases, 22 Konsist rules and over 240 commits. Added the final global review (nine findings, seven fix slices, feature API reduced from 122 declarations to 14), the new core:assistant module, updated ten-minute presenter notes, current feature-status chart and snapshot.json. Recreated the architecture SVG/PNG by responsibilities and principal flows; removed write-binding and DI implementation detail as requested. Slide 7 links to a bundled architecture SVG.

Verification: CI=true ./init.sh exit 0, konsist/detekt/ktlint wired; JVM XML totals 1156 with one skipped live testcase. Feature counts/spec count and the exact nine-module dependency assertions passed. SVG XML parsed and headless Edge render reviewed with no text outside canvas. Presentation: node --check and diff check passed; 80 browser assertions passed across desktop/mobile, no runtime exceptions, eight printed pages. PDF and verification report regenerated. Product code and feature statuses unchanged.

## 18 October 2026 - architecture artifacts regenerated

Refreshed docs/architecture.md and SVG/PNG overview after remove-action-registry (44657af). Diagram now shows Koin write bindings in app, narrow core:data contracts delegating directly to SetlistRepository and no intermediate registry. Updated presentation slide 7, presenter notes and local PDF; documented all three read tools including jamSchedule. Original presentation metrics remain its historical snapshot. No product code or backlog statuses changed.

Verification: Gradle dependency assertions passed for unchanged eight-module graph; removed app/actions directory absent and four current write bindings verified; SVG XML valid, rendered in headless Edge and visually reviewed with no text outside canvas. Presentation: 77 browser checks passed, no desktop/mobile horizontal overflow, no runtime exceptions, eight PDF pages. Local PDF and verification report regenerated. Publication remains on the previous version: Sites returned already-expired credentials on repeated requests, so no source push or deployment was possible; generated local artifacts are ready.

## 17 October 2026 - application architecture diagrams

Added docs/architecture.md with exact production-module dependency and runtime Mermaid diagrams, plus docs/diagrams/app-architecture.svg and .png for presentation. Overview reuses the app palette; documents eight product modules, isolated features, Compose presenters, Koin composition root, Room/DataStore, Apps Script/Sheets, read-only on-device Koog agent and confirmed proposal application through shared action contracts. Shows all three currently registered read tools, including jamSchedule. No app code or feature statuses changed.

Verification: parsed Gradle dependencies for eight modules and asserted all four feature dependencies and core edges; SVG XML parsed; headless Edge render checked for text outside the canvas, none found, and visually reviewed. No product tests run for this documentation-only change.

## 17 October 2026 - presenter notes for harness presentation

Published successfully at https://bb-blues-jam-harness.ivorycow5.chatgpt.site (source 394218d10a978b860678b7568882db27265d28bc).

Expanded all eight slides with a Spanish first-person presenter script, ten-minute timing plan, visual cues, transitions and source references. Full companion script: presentations/harness-ia/notas-presentador.md. Embedded notes open with N and start at the beginning; they share the audience screen, so the companion document can be used privately on a second device. Slide metrics retain the original presentation snapshot despite subsequent updates to the source deliverable. No Android code or feature statuses changed.

Verification: node --check and git diff --check passed. Headless Edge passed 77 checks, including navigation and notes; desktop/mobile geometry unchanged, no runtime exceptions, eight printed pages.

## 17 October 2026 - harness presentation ready

Published owner-private with Sites: https://bb-blues-jam-harness.ivorycow5.chatgpt.site (deployment succeeded, version 1; source commit 2e279d5be40c3a6edb384194729bb2e26f4b7afa).

Created presentations/harness-ia/: eight Spanish slides based on docs/entregable-harness-ia.md, with app tokens, bundled fonts/branding, real screenshots, diagrams, feature-status chart, keyboard/touch navigation, index, fullscreen and speaker notes. Works offline via dist/index.html; presentation.pdf has eight pages. Metrics retain the source deliverable snapshot. No Android code or backlog statuses changed.

Verification: baseline CI=true ./init.sh exit 0; konsist/detekt/ktlint wired. node --check passed. Headless Edge: 77 assertions passed, eight slides, local assets/fonts, desktop at 1366x768/1440x900/1920x1080 without overflow, mobile at 390x844 without horizontal overflow, navigation/index/notes/restart, no runtime exceptions and eight-page PDF. Report: presentations/harness-ia/verification.json; checker: verify.mjs.



## 18 October 2026 - core-assistant-module accepted

Code review finding 9. The Koog agent (18 files) and its 14 test files moved with `git mv` from `:core:data` (`com.bbbjam.core.data.assistant`) to the new `:core:assistant` module (`com.bbbjam.core.assistant`), which depends on `:core:model` and `:core:data` (only package lines and imports changed). New `assistantCoreModule` (`SetlistAssistant` single) listed in `startKoin`; `dataModule` lost the binding; `AssistantCredentials` stays bound in `:app`. `:core:data` has no Koog, Ktor or agent code (`rg "ai\.koog|io\.ktor" core/data` empty); `feature/assistant` and `app` depend on `:core:assistant`. `:core:assistant` uses the `bluesjam.android.data` convention, so its KSP plugin is applied with no processor (harmless; orchestrator decision, `build-logic` untouched). `AssistantLiveCallTest` now seeds a twelve-song catalog in code (it cannot read `Fixtures` or the mappers, which stay internal to `:core:data`), still opt-in and skipped by default; it was compiled, not run live, and a future live run is not byte-comparable with `docs/evidence/assistant-streaming/live-call.md`.

Konsist (22 rules before and after, four amended). Saved first, before any amendment: `konsist-before.txt`, 4 red (`core-import-allowlist`, both data-library rules, `build-file-project-deps`) with `assistant-reads-only` falsely green because its package filter matched no file. Then amended one at a time, each with a planted violation that failed and was removed: `core-import-allowlist` and `build-file-project-deps` allow exactly `core/assistant -> :core:data`; the library rules use a per-module `DATA_LIBRARY_ALLOWLIST` (`core/data`: okhttp3, room, serialization, datastore; `core/assistant`: koog, ktor, okhttp3, serialization); `assistant-reads-only` scans the module and fails if it has no main or no test file (proven by pointing the module constant at a missing path). Rules 19 to 22 untouched. Plants and failing runs: `docs/evidence/core-assistant-module/plant-*.txt`, `step*.txt`, `konsist-after.txt`.

Verification: baseline `CI=true ./init.sh` exit 0, 1155 testcases (core/data 392, core/assistant 0); final `CI=true ./init.sh` exit 0 with konsist, detekt and ktlint wired, 1156 testcases (core/assistant 94 + core/data 299 = 393, the 392 moved plus the new `AssistantCoreModuleTest`; `DataModuleTest` keeps its one test method minus the assistant assertions). `:app:assembleRelease` ok. `:app` `debugRuntimeClasspath` identical before and after (`classpath-diff.txt`). No device run; the agent has no UI. Docs: architecture skill, `docs/architecture.md` (module-specific Mermaid lines only; PNG not regenerated), README module list. The other session's sentence "eight-module dependency graph is unchanged" in `docs/architecture.md` is now stale (nine modules) and was left as found.

Independent validation: Accepted on 18 October 2026 by the independent validator: gate rerun exit 0 (konsist 22 rules, detekt, ktlint wired, 1156 testcases), no koog or ktor in :core:data, own plants (okhttp3 in a feature, SetlistRepository in core/assistant) red then removed, Konsist amendments minimal, rule 18 cannot pass vacuously; one revise (stale module-count sentence in docs/architecture.md) repaired.

## 17 October 2026 - wiring-and-preview-hygiene accepted

Code review findings 7 and 8. Part A: `RunLock` (in `ProposalApplier` and `JamCreationRunner`), `SongAdminState.reservations` and `DefaultSetlistAssistant.statusProbe` are now required constructor parameters; `dataModule` passes `AssistantStatusProbe()` explicitly, `AssistantModule` still shares the one `RunLock` single, the AdminSongPreview passes `LineupReservations()`. Tests that relied on the defaults pass them (ApplyFixtures, AssistantFixtures, JamPresenterTest, JamCreationRunnerTest, DefaultSetlistAssistantTest, StreamingAssistantTest, AssistantLiveCallTest), each applier and runner still gets its own fresh `RunLock()` as before. Part B: the 7 previews (plus fixtures and `previewRow`) moved out of `InfoScreen`, `AdminLoginScreen`, `NextJamScreen`, `AddSongScreen`, `AssignMusicianScreen`, `SetKeyScreen` and `SongDetailScreen` into sibling `*Preview.kt` files, all private except `previewRow` (internal). `AddSongContent`, `AssignMusicianContent` and `SetKeyContent` were widened from private to internal because their screens take a presenter and the preview calls the content directly; nothing became public. New Konsist rule 22 `feature-previews-in-preview-files`. `:core:ui` component previews left in place by design.

Verification: baseline `CI=true ./init.sh` exit 0, 1154 testcases, 21 rules; rule 22 written first and shown red on the 7 files; final exit 0, konsist (22 rules)/detekt/ktlint wired, 1155 testcases (+1 rule 22, none other). Green and negative (a `@Preview` in `PastJamsScreen.kt`, removed afterwards) Konsist runs saved. `:app:assembleDebug` compiles, `git diff -- app` empty. No device run: previews are IDE-only and the screens are unchanged; no preview was rendered in Android Studio. Evidence in `docs/evidence/wiring-and-preview-hygiene/`.

Next: independent validation, then `assistant-sdk-isolation`.

Independent validation: Accepted on 18 October 2026 by the independent validator: gate rerun exit 0 (konsist, detekt, ktlint wired, 1155 testcases), moved previews diffed against the removed lines (only the three content functions widened to internal and the explicit LineupReservations), tests plumbing-only, :app unchanged. The orchestrator re-proved rule 22 red with a planted @Preview in PastJamsScreen.kt and green after restoring it, after deleting a stray file the validator had left.

## 17 October 2026 - feature-api-surface accepted

Code review finding 6. Each `:feature:*` module now exposes only what `:app` imports: public top-level declarations went from 43/27/10/42 (122) to 6/3/3/2 (14) in next-jam/past-jams/info/assistant. Nine public screens call `koinInject()` and delegate to an `internal` overload of the same name that takes the presenter (previews use it); `SongDetailScreen` resolves the presenter inline because a second overload pushed the file to 12 functions (detekt TooManyFunctions) and nothing would call it. Everything else is `internal`; Koin module vals stay public.

Verification: baseline `CI=true ./init.sh` exit 0, 1153 testcases; final exit 0, konsist (21 rules)/detekt/ktlint wired, 1154 testcases (+1 rule 21, none other). Red first: Konsist rule 21 `feature-public-api-allowlisted` failed on the unchanged tree (37 files), green after, and a planted public class in `:feature:info` turned it red again. `git diff -- app` empty; the only test-source edit is two next-jam test helpers (`FakeSetlistRepository.writes()`/`sources()`) made `internal` because they exposed now-internal types. Not run on a device (no behavior change). Evidence: `docs/evidence/feature-api-surface/`. Docs: architecture skill (21 rules, feature public API paragraph).

Next: independent validation, then `wiring-and-preview-hygiene`.

Independent validation: Accepted on 17 October 2026 by the independent validator: gate rerun exit 0 (konsist, detekt, ktlint wired), public top-level declarations recounted at 14 (from 122), own planted public class turned rule 21 red then restored, diff filter shows only visibility and screen-split lines, :app unchanged.

## 17 October 2026 - shared-test-fixtures accepted

`FakeJamsRepository` and `FakeAdminSession` now live once in the `testFixtures` source set of `:core:data` (`core/data/src/testFixtures/kotlin/com/bbbjam/core/data/testing/`, package `com.bbbjam.core.data.testing`); `:feature:next-jam`, `:feature:past-jams`, `:feature:info` and `:app` take `testImplementation(testFixtures(project(":core:data")))`. The two next-jam/past-jams copies of the jams fake, the three `FakeAdminSession` copies (next-jam and past-jams `AdminFakes.kt`, info) and app's private one are deleted; the shared `FakeAdminSession` is info's shape (`logIns`, `logOuts`, `answer` deferred; param `isAdmin`), so `DebugAdminSessionTest` uses those names and completes `answer` with `WrongPassphrase` before `logIn`. `FakePost` and `FakeTransport` were three/two copies in `:core:data` tests: one file each under `core/data/src/test/.../remote/`. Name clashes ended by renames: assistant `SettableJamsRepository`, `ScriptedJamCreator`; app `BindingsSetlistRepository`, `FakeSnapshotJams`, `FakeEmptyJams`; core/data `FakePastJams`. next-jam `AdminFakes.kt` renamed `FakeSetlistRepository.kt` (ktlint filename rule, now one class).

Spike: testFixtures works on AGP 9.4.1 with built-in Kotlin with just `android { testFixtures { enable = true } }`. Konsist and ktlint cover `src/testFixtures` (a temporary violation failed each); detekt did not (its default source skips it, a temporary violation stayed green), so the root `build.gradle.kts` detekt block gained `source.from("src/testFixtures/kotlin")` and the same violation then failed. Also added catalog alias `kotlinx-coroutines-core` for `testFixturesApi`. No Konsist rule or `konsist-test` change needed.

Verification: baseline `CI=true ./init.sh` exit 0, 1153 testcases; final exit 0, konsist (20 rules)/detekt/ktlint wired, 1153 testcases (none added or removed). Duplicate-name grep clean; no fixtures class in the release APK. Evidence: `docs/evidence/shared-test-fixtures/`. Deviations: detekt source line and catalog alias above (not in the spec); Android lint on testFixtures not separately proven. Docs: architecture SKILL.md (Shared test fixtures). No device needed. Status `passing`, not `accepted`.

Independent validation: Accepted on 17 October 2026 by the independent validator: gate rerun exit 0 (konsist, detekt, ktlint wired, 1153 testcases), duplicate fake-name grep empty, planted detekt violation in src/testFixtures red then removed, assertions unchanged, feature/assistant diff only the planned renames.

## 17 October 2026 - setlist-mutation-engine accepted

The eleven setlist mutation managers in `:core:data` no longer copy the ordered write or the entry list. New internal package `core.data.setlist.engine`: `SetlistMutationQueue` plus the one `queue.enqueue(scope) { id -> ...; QueuedWrite.Send/Immediate }` helper (the only `UNDISPATCHED` pair left in `setlist`; `Immediate` answers without taking `writes`, used by the add's unknown-song path), `PendingEntries<E>(idOf, canDismiss)` (`observe/add/remove/fail/dismiss`, never mirrors), and the shared `SetlistRequestFields`, `displayedTitle`, `ConfirmedSlots`, `WriteFailureLog`. Every manager takes `SetlistMutationQueue` whole; `SetlistRemovals`, `SetlistKeyChanges` and `SetlistAssignments` now implement their contracts. `DefaultSetlistRepository(writer, setlistDao, catalogDao, scope, queue, failureLog)` is pure delegation (no body, no `override`, twelve contracts by `by`), queue and log required; `dataModule` builds the queue once. `core.data.setlist` is split with `git mv` into `add remove key lineup assign clear move extras publish jamstatus jamcreate jamedit` (3 to 6 files each; root keeps `SetlistRepository`, `DefaultSetlistRepository`; engine has 6). Public type names unchanged; `:app` and `:feature:*` changed only imports, plus fully qualified names in 6 test files. Konsist rule 19 regex now `setlist\.(\w+\.)*(Setlist\w*Repository|\*)`.

Verification: baseline `CI=true ./init.sh` exit 0, 1150 testcases; checkpoint after the engine (before the move) exit 0, 1153; final exit 0, konsist (20 rules)/detekt/ktlint wired, 1153 testcases (+3 `EngineTest`, none removed). Mutants on the shared helpers against the unchanged setlist tests: drop `order` lock, no inner async, `writes` outside inner async, dismiss ignoring `canDismiss`, `fail` on the wrong id, `remove`/`fail` swapped, key `remove` before mirror all red. Two survived the old suite: `enqueue` with the outer `async` dispatched, and `Immediate` taking `writes`; `EngineTest` (3 tests) kills both (shown). Rule 19: the old regex did not catch a temporary `setlist.add.SetlistSongAddRepository` import in `:feature:assistant` main (BUILD SUCCESSFUL), the new one does, then removed. Evidence: `docs/evidence/setlist-mutation-engine/`. Deviations: `core/data` tests kept in the root test package with added imports (not mirrored); `DefaultSetlistRepositoryTest` builds the repository through a file-level `repositoryOver` helper because the added argument pushed the class over detekt `LargeClass` (no suppression); `JamCreations` now consumes an id like the others (ids are only unique, never asserted). Docs: architecture SKILL.md. No device needed. Status `passing`, not `accepted`.

Independent validation: Accepted on 17 October 2026 by the independent validator: gate rerun twice exit 0 (konsist, detekt, ktlint wired, 1153 testcases), all 11 managers compared with HEAD, own mutants (no order lock, Immediate taking writes, dismiss ignoring canDismiss) red then restored, rule 19 amendment evidence checked, no line-ending churn.

## 17 October 2026 - setlist-mutation-contracts accepted

`SetlistRepository` is now only the union of twelve narrow contracts, one per mutation, each with its write, observe and dismiss. Five new interfaces in `:core:data` (`SetlistSongAddRepository`, `SetlistSongRemoveRepository`, `SetlistKeyChangeRepository`, `SetlistLineupRepository`, `SetlistAssignmentRepository`); `SetlistSlotClearRepository`, `SetlistMoveRepository` and `SetlistExtraParticipantRepository` gained `dismissSlotClear`, `dismissMove`, `dismissExtraParticipantChange`; the shared `dismiss(id)` 11-way fan-out is deleted (a dismiss now removes a failed entry of its own kind only; ids stay one global counter). `DefaultSetlistRepository` delegates the add and lineup contracts to `SetlistSongAdds` and `SetlistLineupChanges` (`by`), which also moved the lineup write into its manager, to stay under detekt `TooManyFunctions` with no suppression. `:feature:next-jam` takes only the contracts each class calls: new public holders `NextJamSetlistWrites` (add, remove, move) and `SongOverlaySources` (key, lineup, assignment, clear, extras); failure cards carry their own dismiss (`OverlayFailure.dismiss`, `AdminState.onDismissAdd/Remove/Move`). `:app` binds all twelve with `single<X> { get<SetlistRepository>() }`.

Verification: baseline `CI=true ./init.sh` exit 0, 1146 testcases; final exit 0, konsist/detekt/ktlint wired, 1150 testcases (+4, none removed). Red first: Konsist rule 20 `next-jam-injects-narrow-setlist-contracts` failed against the unchanged tree (12 main files), then green (20 of 20 rules); `SetlistDismissTest` failed with `dismissKeyChange` mutated to the removals manager. Evidence under `docs/evidence/setlist-mutation-contracts/`. Docs: architecture SKILL.md and `docs/entregable-harness-ia.md` (rule count 20). No device needed. Status `passing`, not `accepted`: the independent validator is next.

Independent validation: Accepted on 17 October 2026 by the independent validator: gate rerun exit 0 (konsist 20 rules, detekt, ktlint wired), rule 20 shown failing on a re-added import, own mutant on the assignment card's dismiss red then restored, moved add and lineup code identical to HEAD, no whitespace-hidden changes.

## 17 October 2026 - typed-write-rejections accepted

Server error codes are no longer string literals in feature modules. `:core:data` adds the public enum `admin/WriteRejection` (25 codes plus `Unknown`, one `fromCode`), and `WriteOutcome.Rejected(code: String)` keeps its constructor, equality and raw code and gains the derived `rejection` and `isInvalidInput` (any `invalid_*`). next-jam `FailureMessages`, past-jams `JamsFailureMessages`/`NewJamMapping`/`JamEditMapping` and assistant `ApplyOutcomeCopy`/`ReplaceOutcomeCopy`/`JamCopy`/`ApplySteps`/`CreateSummary` switch on `reason.rejection`. New `:core:ui` `text/WriteFailureCopy` holds ACCESS_REFUSED, OFFLINE, UNAVAILABLE, JAM_CHANGED, SHEET_REFUSED, NOT_IN_CATALOG once; the duplicates were deleted from `NextJamCopy`, `PastJamsCopy` and `ApplyOutcomeCopy` (WRITE_UNAVAILABLE became UNAVAILABLE). Feature-specific offline lines stay. No wording, backend, AdminWriter or ServiceCodes change. Docs: one paragraph in the architecture skill, one sentence in docs/apps-script-api.md.

Verification: baseline `CI=true ./init.sh` exit 0, 1124 testcases; final exit 0, konsist/detekt/ktlint wired, 1146 testcases (+22 new, none removed). Red first: WriteRejectionTest with one entry's code mutated failed 3 of 6, reverted, green. Both grep gates print nothing. Per-code mapping tests (27 codes) added in three features. Evidence: docs/evidence/typed-write-rejections/. No device step. Next: independent validation, then setlist-mutation-contracts.

Independent validation: Accepted on 17 October 2026 by the independent validator: gate rerun exit 0 (konsist, detekt, ktlint wired, 1146 testcases), grep gates empty, every converted mapping compared branch by branch with HEAD, own mutant in editFailureMessage red then restored.

## 17 October 2026 - remove-action-registry accepted

Organizer decision of 17 October 2026 (option A, amends D-13's second sentence). Deleted `app/.../actions/` (`SetlistActionRegistry`, `SetlistAction`, `SetlistMutation`, `SetlistActionResult`, four `Registry*` adapters) and the five registry tests (13 testcases). `appModule` now binds `SetlistSongAdder`, `SetlistSongRemover`, `SetlistSongMover` and `JamCreator` with SAM lambdas that delegate to `get<SetlistRepository>()` (repository untouched). New `app/src/test/.../di/AppModuleBindingsTest.kt` (fake repository, surviving same-instance test, new delegation test with `assertSame` on non-default outcomes incl. failures). Comments in `AppRoutes`, `AssistantModule`, `NewJamUiModel`, `PastJamsModule` and four `:core:data` KDocs now say "setlist repository". Docs: bitacora dated note under D-13, architecture skill (current text fixed, supersede pointer before the "As built" history), `docs/architecture.md`, phase-2 brief, domain-model, risks, entregable line, SVG relabelled (the PNG was not regenerated and still shows `SetlistActionRegistry`).

Verification: baseline `CI=true ./init.sh` exit 0, 1135 testcases; final exit 0, konsist/detekt/ktlint wired, 1124 testcases (1135 - 13 + 2), 19 Konsist rules unchanged. Red first: a wrong-argument mutant on the Mover binding fails the new test (`docs/evidence/remove-action-registry/red-mutant-wrong-argument.txt`), restored. Grep for the deleted names: 0 hits. Not run: device (not required).

Independent validation: accepted on 17 October 2026 (gate rerun, 1124 testcases, own mutant on the mover binding red, docs and D-13 note reviewed).

## 17 October 2026 - admin-set-key song detail amendment accepted

Implemented the 16 October amendment of `docs/specs/admin-set-key.md` (the UI was already committed). `ExtraParticipantEditorUiModel` now carries the `+ Otro` row copy (`rowLabel` `Otro`, `actionLabel` `Agregar`, `actionDescription` `Agregar a Otros`), filled from `NextJamCopy` in `ExtraParticipantUiMapping` and read by `ExtraParticipantEditor`. Stale KDoc of `ExtraParticipantEditorUiModel` and `SongDetailAdminUiModel` reworded; two stale lines of the architecture skill updated (DESIGN.md and the design prompt already described the refined UI). `SongDetailAdminTest` +2 tests (row strings and Open changes no slot or editor line; all-filled song keeps the `CUPOS LIBRES` note and the row).

Verification: red first `docs/evidence/admin-set-key/refinement-red-compile.txt`; mutant `Open` as no-op fails 2 tests (`refinement-red-mutant-open-noop.txt`), restored; green `refinement-green-next-jam-test.txt`. `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 1135 testcases (1133 before), 1 skipped, 0 failures; `:feature:next-jam` 195 (`refinement-init.txt`). **Device check** (Pixel 5, organizer's approval of 17 October, installDebug, debug admin, demo jam, no write, `local.properties` md5 unchanged): key block opens the picker (dismissed with Back), the `+ Otro`/`Agregar` row sits after the last open slot and opens the dialog (dismissed with Cancelar), the formation editor is visible with no tap, no `Cambiar formacion`/`Listo` nodes. Not checked on device: an all-filled song (none in the demo jam) and the musician view (needs leaving admin). Evidence `docs/evidence/admin-set-key/refinement-device-check.md`. Status `passing`, awaiting validation.

Independent validation: accepted on 17 October 2026. Validator reran `CI=true ./init.sh` (konsist/detekt/ktlint wired, 1135 testcases), mutated `actionDescription` (red, restored), checked A1-A5 and the guards, and reviewed the Pixel 5 evidence; the merged key-block node in the dump is accepted as Compose semantics merging. All-filled song and musician view remain unseen on device (JVM-covered).

## 17 October 2026 - feature-subpackages passing (awaiting validation)

The files of `:feature:next-jam` (60), `:feature:past-jams` (37) and `:feature:assistant` (43), main and test, moved with `git mv` into per-flow subpackages (`nextjam.{admin,addsong,assign,overlay,refresh,setkey,songdetail}`, `pastjams.{admin,create,detail,edit,status}`, `assistant.{apply,chat,create,jam,run}`); the primary presenter/UiModel/screen/copy, `di/` and shared test fakes stay at each module root and `:feature:info` is flat. Only `package` and `import` lines changed; `AppNavHost.kt` imports follow. Architecture skill and `presenter-pattern.md` updated; intra-module package cycles accepted and not checked by any rule.

Verification: baseline and final `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 1133 testcases both times, 19 Konsist tests both times; 162 renames, package==directory check 0 mismatches, non package/import changed lines: 0. Evidence in `docs/evidence/feature-subpackages/`. Not run: device. Stale `RowTextAction` KDoc in `IconRowAction.kt` left as is (class never existed).

## 17 October 2026 - admin-entry-logo-taps accepted

Info no longer draws `Entrar como admin`, `Modo admin activo` or `Salir del modo admin`. Five taps on Info's band logo, each within 1.5 s of the previous one, open the admin login (musician) or call `AdminSession.logOut()` (admin, no confirmation). `InfoUiModel.adminEntry`/`AdminEntryUiModel` and the events `AdminEntryTapped`/`LogOut` are replaced by `LogoTapped`; the count lives in a non-snapshot `LogoTapCounter` in `InfoPresenter` (taps emit no model), the gesture is `pointerInput { detectTapGestures }` on the logo with no semantics change. Docs updated: DESIGN.md, design prompt, user-and-access-model, risks (TalkBack tradeoff), apps-script-api, architecture skill, bitacora note, `WriteOutcome` KDoc.

Verification: red first `docs/evidence/admin-entry-logo-taps/red-presenter.txt` (compile failure on `LogoTapped`/`adminEntry`); `:feature:info:test` green (11 InfoPresenterTest testcases, 0 failures); `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 1133 testcases (1128 before), 0 failures. `local.properties` md5 569913ae unchanged. **Device check:** the emulator does not start on this machine (no hypervisor driver, `device-not-run.txt`), so with the organizer's explicit approval it ran on the Pixel 5 (install -r, no data clear, no write): 4 quick and 5 slow taps do nothing, 5 quick taps leave admin, Info has no admin line, the Próxima jam logo is inert, 5 taps as a musician open the login and back returns, force-stop restores the debug admin session. Leaving admin cleared the stored passphrase on the Pixel; the organizer re-enters it (5 taps on the Info logo, then the passphrase). Evidence `docs/evidence/admin-entry-logo-taps/device-check.md`. Independent validator accepted on 17 October 2026 (gate rerun, 1133 tests, four mutants red).

## 16 October 2026 - song detail admin actions (in progress)

In the admin song detail, tapping the key block opens the existing key picker; the separate `Cambiar tonalidad` text button is removed. The key block is exposed as a button with the accessible action label `Cambiar tonalidad`; musician detail remains read-only. The separate `Agregar a Otros` button is also removed: an `+ Otro` / `Agregar` action row now appears at the end of `CUPOS LIBRES` and opens the existing extra participant dialog. It follows the extra-instrument visual convention but does not create a lineup slot or affect slot counts and filters. The formation editor is always visible after the panel; the `Cambiar formación` opener and `Listo` closer are removed. Existing mutations, pending overlays and failure behavior are unchanged. Updated `DESIGN.md`, the design prompt and the related feature specs. Baseline `CI=true ./init.sh` passed before these edits (Konsist, detekt and ktlint wired). No post-change tests or device check run yet.

## 16 October 2026 - publish-confirm-dialog accepted

On the upcoming jam, `Publicada` opens a modal `AlertDialog` titled `¿Publicar la lista?` with the existing song-count details, reversible note, `Cancelar` and amber `Publicar`. Cancel, Android back and an outside tap dismiss without a publish; the dialog remains open through rotation. The failure card stays inline. `PublishUiModel.Confirming` remains unchanged. `JamStatusDefaults.publishDialog()` uses `surfaceRaised`, `text`, `textMuted`, `primaryAction`, `text`; inline button code/style removed. Snapshot cleanup clears a confirmation when the upcoming jam is absent, published, unreadable/empty or a write starts; an unknown initial snapshot preserves saveable state through Activity recreation. `onRequest` is idempotent. `DESIGN.md` updated.

Verification: `./gradlew ktlintFormat` exit 0; `./gradlew :feature:past-jams:test` exit 0, 101 tests. `CI=true ./init.sh` exit 0; konsist, detekt and ktlint wired; 1128 total tests, 1 skipped, 0 failures. Device (Pixel 5, debug admin, real Sheet, no writes): `:app:installDebug` exit 0; tapped `Publicada` on the 31/10 upcoming jam (12 temas), dialog showed the exact copy and amber `Publicar`; `Cancelar`, Back and outside tap each dismissed it. Dialog remained open after portrait-to-landscape rotation and returned to portrait. `Publicar` was never tapped. Screenshot: `docs/evidence/publish-confirm-dialog/dialog-open.png`. The pre-fix device rotation check exposed cleanup running on the temporary null snapshot; fixed by clearing only on a known snapshot, then repeated successfully.

Independent validation: accepted on 16 October 2026. Validator reran `CI=true ./init.sh` (exit 0, konsist/detekt/ktlint wired) and `./gradlew :feature:past-jams:test` (exit 0, task up to date), checked the diff, tests, screenshot and evidence; no findings.

## 15 October 2026 - jam-status-chip-loading passing (awaiting validation)

While a status change or a publish sends, the `Cambiando el estado…` / `Publicando…` lines are gone: all chips are disabled and the requested chip (`Publicada` for a publish) is the pending chip, drawn with a 2dp `textMuted` outline pulsing 0.3 to 1 over 1200 ms (shared `rememberDotsClock`, draw phase only), constant 0.6 at animator scale 0, no transition created unless pending and not reduced, and announced politely as `Cambiando el estado a Creada…` / `Publicando la lista…`. `PublishUiModel.Publishing` and `JamStatusUiModel.sending` removed; edit/delete lines, failure cards and mutations untouched. DESIGN.md (M1 second exception, status chips, publishing, status) and the architecture skill updated.

Verification: red first `docs/evidence/jam-status-chip-loading/red-core-ui.txt`, `red-presenter.txt`; `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 1127 testcases, 0 failures. Device (Pixel, idle only, no write, no chip tapped): chips unchanged, no sending text; `local.properties` md5 569913ae unchanged. **Not seen on device:** the pending outline (needs a write); covered by JVM tests and two previews. Deviation: `pending` is the last parameter of `jamStatusChips`.

## 15 October 2026 - jam-status-chips passing (awaiting validation)

On every future card of the admin Jams tab the status is a row of three single-select chips (`Borrador`, `Creada`, `Publicada`, `Role.RadioButton`, 48dp, `selectableGroup`) replacing the badge, the `Pasar a...` actions and `Publicar lista`; the selected `Publicada` chip is the only new amber (inside `:core:ui`, allowlist unchanged). Edit and delete are 48dp icons at the end of the date line, described with the date. The rules are unchanged: DRAFT<->CREATED at once, leaving PUBLICADA asks, `Publicada` opens the inline confirmation and is disabled (with a reason line) on held-back, empty and unreadable cards; while a change, publication or edit sends, chips and icons are drawn disabled. No backend, registry or repository change. Docs: DESIGN.md (`chip-status`, Jams tab, Publishing, Status, Editing), design prompt, user-and-access-model, architecture skill, Konsist comment.

Verification: `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 1121 testcases (1108 before), 0 failures. `:core:ui` tests failed first (`docs/evidence/jam-status-chips/red-core-ui.txt`); the presenter tests were amended after the code, so a mutation run shows them catching a regression (`red-presenter-mutation.txt`). Device (Pixel, debug admin, real Sheet, no write): chips, icons and the disabled held-back `Publicada` seen in dumps and a screenshot; tapped only `Publicada` on 31/10 (confirmation, `Cancelar`), the edit icon and the delete icon (each dialog cancelled); startup jams lines before and after identical, `local.properties` md5 569913ae unchanged. Selected state in the dump: `checkable`/`checked` on the chip node plus a `RadioButton` child; TalkBack not run, musician view not checked on device. Evidence in `docs/evidence/jam-status-chips/`. Deviations in `feature_list.json`.

## 15 October 2026 - assistant-streaming passing (awaiting validation)

**Part C:** `ChatTurn.draft` (written only while Pending), pending cards list the streamed songs under `PROPUESTA · n temas` with the dots below, an answer that broke, failed or was cancelled after songs arrived becomes `PROPUESTA INCOMPLETA · n temas` with its line and `Reintentar` (never a target or jam card; `Incomplete` is not an outage), the final reply replaces the draft, the list follows new songs only if already at the end. Docs: DESIGN.md, architecture skill, risks, technical discovery. Red first `docs/evidence/assistant-streaming/c-red.txt`.

Verification: `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 1108 testcases (1 skipped, 0 failures). Live opt-in call recorded (12 drafts, 2 requests). Device (Pixel, one read-only request): dots, streaming songs without targets, final with targets untouched. **Not captured:** the static dots with animations off (second request: screenshot preceded the tap). `local.properties` md5 569913ae unchanged; animator scale restored. Nothing written to the Sheet.

## 15 October 2026 - assistant-streaming Parts A and B

**Part A (loading dots):** `LoadingDots` in `:core:ui` (`state`): three `textMuted` dots fading in turn (`loadingDotAlpha`, 1200 ms period, 200 ms stagger), static at alpha 0.6 when the animator scale is 0 (`isReducedMotion`, `rememberReducedMotion`), one polite node with the vos description. `ReplyUiModel.Pending` now carries `loadingLabel` (`PENDING_LABEL`) instead of status/hint. DESIGN.md M1 and the Pending bullet amended (WCAG 2.2.2 reasoning). Red first: `docs/evidence/assistant-streaming/a1-red.txt`; gate `part-a-gate.txt` (1061 testcases, 0 failures).

**Part B (streaming core, `:core:data`):** `send(request, onDraft)` + `AssistantDraft`, `AssistantFailure.Incomplete`; `streamingProposalStrategy` (a `functionalStrategy` that streams every round with the tools, discards the text of tool rounds, parses the final text whole) replaces `structuredOutputWithToolsStrategy`; `ProposalStreamParser` (pure state machine) + `ProposalValidator.Accumulator` (shared per-song step) + `DraftTracker`. Spike passed: Koog decodes the gateway's chunk shape (reasoning fields, empty content, split tool arguments); tool round executed, second request carries the tool results, schema once per request. Findings recorded as deviations: (1) the empty `content` makes Koog emit a second text part, so the message is shaped to one text part before `parseResponseToStructuredResponse`; (2) reasoning parts are dropped from the history (they would otherwise be echoed back as `reasoning_content`); (3) Koog does not throw `IncompleteStreamException` for a stream that just stops (it closes it with an End frame with no finish reason), so the strategy throws it when no End frame carries a finish reason; (4) `AssistantFailure.Incomplete` forced a one-line copy (`INCOMPLETE_RETRY`) in the `:feature:assistant` mapping and its test (the rest of the incomplete state is Part C). Red first: `b2-red.txt` (parser), `b4-red.txt` (mutated strategy, 11 of 15 failing). Existing `DefaultSetlistAssistantTest` scripts now speak SSE. Gate `part-b-gate.txt`: exit 0, konsist/detekt/ktlint wired, 1095 testcases, 0 failures; `local.properties` md5 569913ae unchanged. No live request made. Next: Part C (feature/assistant UI, device check).

## 15 October 2026 - jam-date-copy-polish passing (awaiting validation)

The assistant now sees display dates: `jamSchedule` renders `2026-10-31 (sábado 31 de octubre)` and `today ... (jueves 15 de octubre, Buenos Aires)` (local day/month names in `:core:data`), and `AssistantPrompt.SYSTEM` asks for Spanish long dates in message, questions and reasons, ISO only in `jam`. The earlier-date copies (`JamFormText.earlierError`, `JamCopy.blockedEarlier`) no longer send the admin to the planilla: they say to change the upcoming jam's date in Jams. Plans untouched.

Verification: amended tests failed first (`docs/evidence/jam-date-copy-polish/red-run.txt`); `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 1055 testcases, 0 failures. **Device: the live Asistente request was not sent** (the Enviar tap was denied by the auto-mode classifier); the long-date wording in a real model reply is unverified. Nothing was written to the Sheet.

## 15 October 2026 - assistant-proposal-targets passing (awaiting validation)

Under a song-list proposal the admin chooses `Agregar a la próxima jam`, `Reemplazar la lista de la próxima jam` or `Crear una jam nueva con esta lista`. **Part A/B:** narrow contracts `SetlistSongRemover`/`SetlistSongMover` bound to the registry (14 mutations), pure `replacePlan`/`reorderMoves`, `ProposalApplier` with `apply`/`replace` (adds, removes, moves; kept songs untouched)/`create`, destructive confirmation naming date, removed titles and lost musicians, summaries that never say `Listo` unless the snapshot matches, Konsist rule 19 widened (shown failing first). **Part C (D-29, amends U1):** `Post.js` `addSong_` accepts any future jam (other mutations and PUBLICADA stay upcoming-only), `checkFutureSetlistWrite`, migration guide; the jam form is shared (`:core:data` `jams/JamForm.kt`, `:core:ui` `jamform`) and used by the Jams tab and the assistant; `Crear` opens it seeded from the proposal or the latest jam, blocks PAST/EXISTS/EARLIER, allows a held-back date (with its note), then creates and loads the songs into the echoed date; old-script abort keeps the jam and says so; retry loads into the created jam; `RunLock` makes list loads and jam creations mutually exclusive; the jam card of a songs+jam proposal draws no button.

Verification: node 235 pass (8 failing first); `CI=true ./init.sh` exit 0 after each Part (`docs/evidence/assistant-proposal-targets/part-a/b/c-gate.txt`), konsist/detekt/ktlint wired, 1028 / 1038 / 1052 JVM tests, 0 failures. Device (Pixel, read-only, `local.properties` md5 569913ae unchanged): shared `Nueva jam` dialog opens, shows the EARLIER error, closed with back, nothing created; startup jams lines before and after identical. **Not run on device:** the Asistente blocks, because `inference.devexpert.io` answered 502 for ~25 minutes (the app disables Enviar); Molecule tests cover those flows.

**Owed by the user:** paste `Post.gs` and deploy a new version (`docs/migrations/assistant-proposal-targets-script-update.md`); until then Crear with a held-back date creates the jam and stops with the outdated-script line. Then the orchestrator runs the passphrase-free `deployProbe` and re-runs the Asistente device steps when the gateway is up.

## 14 October 2026 - admin-edit-delete-jam passing (awaiting validation)

The admin edits the date, time and venue of a future jam (the upcoming one and the held-back ones) or deletes it, from the Jams tab (D-28, amends D-25 and D-04). **Server:** `Post.js` `updateJam`, `deleteJam`, `checkJamEdit` last in `ACTIONS`, `requireFutureJam_`; a date change renames the jam tab with the row, a delete removes tab then row; every refusal happens before any write; read-back; `setJamStatus` BORRADOR/CREADA now also accept held-back jams (U1), PUBLICADA and every setlist mutation stay upcoming-only. **Client:** `SetlistJamEditRepository` (in `SetlistRepository`, `SetlistJamEdits` on the shared queue, Room via `SetlistJamEditDao.moveJam`/`deleteJamRow` only after the echo), `jamEditPlan` (an edit never changes which jam is the upcoming one), registry 14 mutations. **UI:** every future card has `Editar la jam` / `Borrar la jam` and the status actions; edit and delete dialogs, sending line, failure card; the held-back line now names the upcoming jam plus the C3 line; `JamsAdminWrites` groups the four write contracts.

Verification: node 222 pass (18 failing first), registry test failing first, presenter/form tests failing first (evidence files in `docs/evidence/admin-edit-delete-jam/`); `CI=true ./init.sh` exit 0 after each Part, konsist/detekt/ktlint wired, 991 JVM tests (testcase elements across build/test-results), 0 failures. Deviation: a `newDate` equal to a past row is `past_date` (checked before `jam_exists`). Device (Pixel 5, no write, `local.properties` md5 569913ae unchanged): dialogs opened, validated and cancelled; startup lines and final dump show the same two jams; no write line in logcat.

**Owed by the user:** paste `Post.gs` and deploy a new version (`docs/migrations/admin-edit-delete-jam-script-update.md`); until then Guardar and Borrar la jam show the outdated-script card and a status change on a held-back card fails with the jam-changed card. The orchestrator then runs the passphrase-free `deployProbe` check.

## 14 October 2026 - admin-jams-tab passing (awaiting validation)

The middle tab is `Jams` (D-27). Musicians see the past jams as before (title `Jams anteriores`). The admin also sees `PRÓXIMAS` (a `Nueva jam` button, then the upcoming and held-back jams as cards with the shared status badge and note) above `ANTERIORES`. The upcoming card carries the status actions and `Publicar lista` moved from Próxima jam; a held-back card has `En espera...` and no action (U1, orchestrator: held-back status actions come with `admin-edit-delete-jam`). `Nueva jam` is a dialog (fecha, hora, lugar; hora and lugar seeded from the latest jam) that creates a BORRADOR through `JamCreator` -> registry -> `createJam`; blocked dates (past, existing incl. held-back, earlier than the upcoming jam) are field errors, later dates show the held-back note. Próxima jam shows the status read-only (badge, note, hint). No backend change, no redeploy owed.

Structure: `:feature:past-jams` takes `SetlistJamStatusRepository`, `SetlistPublishRepository` and `JamCreator` (bound in `:app` to the same instances), the status/publish code moved out of `:feature:next-jam`; badge in `:core:ui`; `jamCreationPlan` and the venue/time rules live once in `:core:data` (held-back `EXISTS` fixed, shown failing first); module and route names kept. Amber allowlist: past-jams gains `primaryAction`/`onPrimaryAction`; next-jam keeps `key` and `primaryAction` (one test reads it). Docs: D-27, DESIGN.md, architecture skill, access model, risks.

Verification: `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 943 JVM tests (910 before), 0 failures. Device (Pixel, no write, `local.properties` md5 unchanged): tab, cards, publish confirmation cancelled, form seeded and validated, nothing created, Successful writes are not logged, so an empty logcat grep proves nothing alone. Evidence of no write: the first `jams refresh`/`jams cache` lines at 21:24:14, before any tap, already show 2026-10-31 draft and 2026-11-13 held back (logcat-reads.txt), and the d9 dump shows the same state after the session. At check time the real 2026-10-31 jam was BORRADOR and a held-back 2026-11-13 BORRADOR existed. Musician view not checked on device. Evidence: `docs/evidence/admin-jams-tab/`. Deviations and amended tests: `feature_list.json`.

## 14 October 2026 - admin-set-jam-status passing (awaiting validation)

The admin moves the upcoming jam between BORRADOR, CREADA and PUBLICADA from Próxima jam (D-26). **Server:** `setJamStatus({date, status})` last in `ACTIONS` (refusals before any write, idempotent `changed:false`, plain-text write with read-back), `publishSetlist` kept as a thin alias (its node tests pass unmodified), `checkPublish` also writes CREADA. **`:core:data`:** `SetlistJamStatusRepository`, `SetJamStatusOutcome` (incl. `ScriptOutdated`), `JamStatusChange`, Room mirror only after a confirmed echo. **`:app`:** registry `SET_JAM_STATUS` (12, test shown failing first). **UI:** neutral `Pasar a creada`/`Pasar a borrador` actions, immediate for BORRADOR<->CREADA (U1: no dialog, orchestrator decision), modal dialog only when leaving PUBLICADA, sending line, failure card, outdated-script card; no new amber. Assistant `DRAFT_LINE` updated. Docs and the architecture skill updated.

Verification: node 207 pass (12 failing first); `CI=true ./init.sh` exit 0, three tools wired, 910 tests (validator REVISE repaired: queue-order and caller-cancellation tests, style from JamStatusDefaults, guide wording), 0 failures. Device (Pixel, read-only, md5 of `local.properties` unchanged): real PUBLICADA jam shows both actions, the dialog opens, Cancelar and back write nothing (no `setJamStatus` in logcat; note a success logs nothing, so the proof is also that the badge stayed PUBLICADA and no sending line appeared); BORRADOR and CREADA controls by screenshot only. Evidence: `docs/evidence/admin-set-jam-status/`.

**Owed by the user:** the combined script redeploy (Code, Jams, Post) per `docs/migrations/jam-status-script-update.md`; the orchestrator then runs the no-write proofs. Until then `Pasar a …` answers "todavía no sabe cambiar el estado" and publishing works.

## 14 October 2026 - jam-status-created passing (awaiting validation)

Three jam states (D-26): `JamStatus.CREATED` (CREADA, date only), BORRADOR now hidden from musicians, PUBLICADA unchanged. Server: the anonymous GET serves only CREADA/PUBLICADA rows (`musicianJams_`, GET route only; `buildJams`/`readAllJams_` unfiltered), `jamStatuses=3` (without it CREADA is presented as BORRADOR; another value is `invalid_jam_statuses`), `readJams` reads future BORRADOR and CREADA tabs, writes and `publishSetlist` accept CREADA. Client: `JamsMapper` drops a valid BORRADOR on anonymous reads (`hiddenDrafts`, logged as dates), `JamsSnapshot.heldBack` + `forMusicians()` used by Próxima jam (no admin), Anteriores and the past detail; the transport takes query parameters; admin badge `CREADA` with new notes, `Publicar lista` for BORRADOR and CREADA; `markPublished` from CREATED; debug flag `bluesjam.demoUpcomingJamCreated` and live-mode `heldBack`; assistant `jamSchedule` says CREADA. No Room change, Konsist unchanged (19 rules). Docs updated; migration guide `docs/migrations/jam-status-script-update.md`.

**Validator REVISE repaired:** the song detail's musician lookup now reads `forMusicians()` (a PUBLISHED jam behind a BORRADOR upcoming jam opens; BORRADOR songs, past or future, are not found; admin branch unchanged), and `liveJams(admin)` polls the jams a musician can see. 3 new tests; `CI=true ./init.sh` exit 0, three tools wired, 892 tests, 0 failures.

Verification: node tests written first (7 failing, saved), then 199 pass; `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 889 tests, 0 failures (first gate failed on two MaxLineLength lines, fixed). Amended existing tests are listed in `feature_list.json`.

**Device:** Pixel, read-only, nothing tapped: admin badges BORRADOR/CREADA/PUBLICADA verified (`docs/evidence/jam-status-created/device-d4-*`). Musician views D1-D3 NOT run: the Pixel holds the stored passphrase (always admin) and the emulator cannot start (no hypervisor). The Pixel now has the debug build with the original `local.properties` flags (data kept); `local.properties` md5 unchanged.

**Owed by the user, later:** the script redeploy (Code, Jams, Post), combined with `admin-set-jam-status`. Nobody may type `CREADA` in the Sheet before it.

## 14 October 2026 - assistant-create-jam passing (awaiting validation)

The assistant can propose creating the next jam (D-25). **Server:** `Post.js` `createJam` (refusals `invalid_date`, `past_date`, `invalid_time`, `invalid_venue`, `missing_tab`, `missing_header`/`duplicate_header`, `jam_exists`, `tab_exists`, all before any write; four plain-text cells as `BORRADOR`; no tab; read-back) and `checkCreateJam`; node tests written first (12 failing, saved), now 192 pass. **`:core:data`:** `SetlistJamCreationRepository`/`CreateJamOutcome` (incl. `ScriptOutdated`), Room mirror only on an echoed `Created`. **`:app`:** registry `CREATE_JAM` (11, test shown failing first), `JamCreator` bound to `RegistryJamCreator`. **Agent:** `jamSchedule` read-only tool, optional `ProposalDto.jam`, prompt rules, `JamProposalValidator`. **`:feature:assistant`:** `jamPlan`, `JamCreationRunner`, `JamHandlers`, card and dialog (no amber), copy; `Usar esta lista` on a jam turn waits until the jam is the upcoming one.

**Orchestrator amendment recorded (also in the spec's Implementation Notes):** a date EARLIER than the upcoming jam is `Blocked(EARLIER)` in the app with a vos note (it would put the existing jam on hold; it can be added in the Sheet); the prompt also forbids proposing it. Later dates stay allowed with the "queda en espera" note; the server accepts either.

Verification: baseline `CI=true ./init.sh` exit 0; final exit 0, konsist/detekt/ktlint wired, 866 tests (821 before), 0 failures; node 192 pass. Narrow supporting fix: `FakeSetlistRepository` in `:feature:next-jam` tests gained a `createJam` stub (interface grew). No rule loosened.

**Device (Pixel 5):** preconditions failed (stored passphrase, real 2026-10-31 jam), so it stopped at the dialog. One real request returned a VALID jam proposal (2026-11-28, 21:00, La Macanuda from the last jam, held-back note) plus an unrequested 18-song list; dialog verified (screenshot, dump), `Cancelar`, no write, no `createJam` in logcat. The creation itself is covered by JVM tests only. `local.properties` md5 unchanged. Evidence in `docs/evidence/assistant-create-jam/`.

**Owed by the user:** paste `Post.gs` and deploy a new version (`docs/migrations/assistant-create-jam-script-update.md`); until then the app shows the `ScriptOutdated` copy. Then the orchestrator runs the passphrase-free `deployProbe` check.

## 12 October 2026 - strip-extra-chip-filled accepted

The Proxima jam strip's extra chip now uses the `slotFilled` fill (textMuted, no glyph, never amber); the panel line is unchanged and differs from the strip chip only by the check. Changed: `InstrumentStripDefaults`, KDoc in `LineupPanelDefaults` and `InstrumentChipUiModel`, three test files, DESIGN.md, architecture SKILL. `CI=true ./init.sh` exit 0 with konsist, detekt and ktlint wired. Device (Pixel 5, demo jam, no writes): before.png and after.png in `docs/evidence/strip-extra-chip-filled/`; the before shot shows row 06's extra, the after shot row 04 `+ saxo: Valeria` (scroll positions differ). Independent validator accepted on 12 October 2026 after rerunning the gate.

# Progress Log

## 14 October 2026 - fix: NetworkOnMainThreadException on admin writes

The user tapped "Pasar a creada" (then confirmed the unpublish dialog) on the Pixel and the app crashed with `NetworkOnMainThreadException` (`docs/evidence/fix-network-on-main-thread/device-crash.txt`). Cause: every `DataScope` write path starts with `CoroutineStart.UNDISPATCHED` in a scope whose dispatcher is `Dispatchers.IO`, so it runs on the caller's (main) thread while its context already says IO; `OkHttpAppsScriptTransport.execute`'s `withContext(Dispatchers.IO)` then does not switch. Writes only worked when something suspended first (usually the DataStore passphrase read). Fix: `yield()` inside the transport's `withContext`, which always dispatches to the IO pool. Regression test `OkHttpAppsScriptTransportTest` reproduces the DataScope pattern; shown failing without the fix (`regression-test-failing-run.txt`) and passing with it. `CI=true ./init.sh` exit 0, three tools wired (`gate.txt`). The read-only GET after the crash shows 2026-10-31 still PUBLICADA (the request never completed). Fixed build installed on the Pixel; the user retries the status change.

## 14 October 2026 - D-26 script redeployed and verified

The user published the combined Code/Jams/Post redeploy. No-write checks passed (docs/evidence/admin-set-jam-status/deploy-check.md): invalid_jam_statuses for jamStatuses=9, deployProbe lists setJamStatus, and 2026-10-31 is still PUBLICADA with 12 songs. CREADA may now be used in the Sheet and from the app.

## 14 October 2026 - admin-set-jam-status accepted (combined redeploy owed)

Independent validator accepted on revalidation (910 JVM, 207 node). The user owes the single redeploy of Code/Jams/Post for jam-status-created and admin-set-jam-status; then the orchestrator runs the no-write deploy checks. Nobody types CREADA in the Sheet before it.

## 14 October 2026 - jam-status-created accepted (redeploy deferred)

Independent validator accepted on revalidation (892 JVM, 199 node). Redeploy of Code/Jams/Post owed, combined with admin-set-jam-status. Next: admin-set-jam-status.

## 14 October 2026 - assistant-create-jam accepted, script redeployed

Independent validator accepted (866 JVM tests, 192 node tests). The user redeployed Post.gs; the no-write deployProbe lists createJam and checkCreateJam. Creating a jam from the app now writes a real BORRADOR row. Open from phase 2: the on-device apply and create runs were stopped at their dialogs on the Pixel (stored passphrase, real jam); they are covered by JVM and node tests.

## 14 October 2026 - assistant-apply-proposal accepted (device run pending)

Independent validator accepted (821 tests). The on-device apply run is still open: on the Pixel a confirm would write to the real published 2026-10-31 jam, so it was not tapped; closing it needs a device with no stored passphrase and the demo draft jam, or the user running it on the real jam. Next: assistant-create-jam (D-25).

## 14 October 2026 - assistant-apply-proposal passing (awaiting validation)

Implemented the load of the assistant's proposal into the upcoming setlist. `:core:data` `SetlistSongAdder` (fun interface, no binding there); `:app` `RegistrySongAdder` over `SetlistActionRegistry`, bound in `appModule`. `:feature:assistant`: pure `applyPlan` (append only, duplicates skipped, blocked states), `ProposalApplier` (Koin single, sequential, per-song refusals continue, other outcomes abort, `Detener`, Interrupted on cancellation), `ApplyHandlers` (the only caller of `apply`, from the dialog's Confirm), confirmation `AlertDialog` (no amber), per-song captions, summary live region, `Reintentar los que faltan`. Konsist rule 19 `assistant-feature-applies-through-contract` shown failing first. Docs: DESIGN.md, architecture skill.

Verification: baseline `CI=true ./init.sh` exit 0 (789 tests); final exit 0, konsist/detekt/ktlint wired, 821 tests, 0 failures. First gate runs failed detekt (ReturnCount, TooManyFunctions, LongMethod, MaxLineLength, loop jumps) and were fixed by splitting files, no rule changed.

**Device: the final confirm was NOT tapped.** The safety preconditions failed: `admin_session.preferences_pb` exists (a stored passphrase) and the startup log showed the REAL upcoming jam 2026-10-31 (no `(demo)`), so a confirm would have written to the real Sheet. Verified on the device: one real request (proposal in under 12 s), `Usar esta lista`, the dialog (10 to add, list has 12, 2 skipped, published warning) and `Cancelar` with no write. The run itself (progress, abort, Detener, retry) is covered only by JVM tests. `local.properties` md5 restored (569913ae...). Evidence in `docs/evidence/assistant-apply-proposal/`.

## 14 October 2026 - assistant-admin-tab accepted

Independent validator accepted (gate rerun, 789 tests). D3 passed on the Pixel 5 after the DevExpert outage of 13 October: one real request returned a validated 12-song proposal, so the Jackson-excluded Koog path works on Android. Non-blocking notes fixed by the orchestrator (unused imports, stale evidence references). Next: assistant-apply-proposal.

## 14 October 2026 - assistant-admin-tab passing (awaiting validation)

D3 passed on the device with the gateway back: one real request (the brief's example) returned `PROPUESTA · 12 TEMAS` (Ruta 66 ... Tren de las 16, keys in amber, reasons in Spanish), a message and two questions, within 37 s (polled upper bound); the keyboard hid on `Enviar`; each song row is one non-clickable grouped node with `Tonalidad X` on the key (D4). This verifies the Jackson-excluded Koog path at runtime on Android (no crash, no missing class). Evidence in `docs/evidence/assistant-admin-tab/device-check.md` and screenshots 08 to 11. No code changed since the 789-test gate (`CI=true ./init.sh` exit 0, three tools wired). `local.properties` md5 unchanged, key in no evidence file. Status `passing`; next: independent validation, then `assistant-apply-proposal`.

## 13 October 2026 - assistant-admin-tab BLOCKED (implemented, D3 pending a gateway retry)

Implemented: `:feature:assistant` (`AssistantChat` Koin `single`, no ViewModel, no Android type; `AssistantPresenter` factory with Molecule tests; chat screen with intro, pending, proposal, failure, cancelled and not-configured states; copy, `AssistantDefaults`), `TabIcon.ASSISTANT` (`Icons.Filled.Star`), `AppTab.ASSISTANT` last and shown only for `admin == true` (`MainActivity` flag is now `Boolean?` with `initial = null`; `visibleTabs`, `tabBarModel(selected, admin, ...)`, `shouldLeaveAssistant` tested), Konsist allowlist `feature/assistant = {key, primaryAction, onPrimaryAction}` shown failing first (`konsist-failing-run.txt`), DESIGN.md section "Asistente" and amendments, architecture skill paragraph. Deviation: `android:windowSoftInputMode="adjustResize"` on `MainActivity` (the device showed the window panned under the status bar with the keyboard up); the tab bar is hidden while the keyboard is visible.

Verification: baseline `CI=true ./init.sh` exit 0 (736 tests); final exit 0, konsist/detekt/ktlint wired, 770 tests, 0 failures. First gate run failed detekt (MatchingDeclarationName, TooManyFunctions) and was fixed by splitting files; no rule changed.

Device (Pixel 5, API 34, debug admin and demo jam, no writes): D1, D2, D5 pass. **D3 failed**: the one real request (and the single allowed retry) ended after 120 s with the failure card `No hay conexión...`; a temporary class-name-only log showed `LLMClientException <- HttpRequestTimeoutException` (the 120 s request timeout, an `IOException` mapped to Offline), then was reverted. No missing class or crash, so the Jackson-excluded path is neither proven nor disproven. The same code answered in 7 s from the JVM (13-song seed catalog); the device catalog has 100 songs. Evidence in `docs/evidence/assistant-admin-tab/` (`device-check.md`, `logcat-device-check.txt`). `local.properties` md5 unchanged (569913ae...), key in no evidence file, `assistant-agent-core/live-call.md` restored after a JVM live run.

**Amendment (13 October 2026, user-approved: service status).** `SetlistAssistant.checkStatus(): AssistantStatus` (`Available`, `NotConfigured`, `Offline`, `ServiceDown`, `Unauthorized`) is one plain `GET /v1/models` with the Bearer key over the assistant's OkHttp client with a 10 s call timeout (no tokens; zero requests without a key; cancellation rethrown; the key is never logged). `AssistantHttp` call/read timeouts lowered 120 s / 90 s to 60 s / 60 s so a hung gateway fails in about a minute (a normal request took about 7 s). In `:feature:assistant`, `AssistantChat.service` (`Checking` or `Known(status)`) is refreshed when the tab is shown, on the banner's `Reintentar` and after a send fails as Offline or Unavailable; the UiModel has a `status` (None, Checking line, or a banner with `Reintentar`), `Enviar` is disabled unless Available and a turn's `Reintentar` is withheld meanwhile. The banner is a `surfaceRaised` card, never amber. Verified: `CI=true ./init.sh` exit 0, three tools wired, 789 tests, 0 failures (770 before; 8 MockWebServer status tests, chat, mapping, presenter and defaults tests added). Device (gateway still 502): `06-service-down.png` shows the ServiceDown banner with `Enviar` disabled, `07-service-down-retry.png` after one `Reintentar` tap still down; no chat request sent. Spec section "Amendment (13 Oct 2026): service status" added.

Status `blocked`, not `passing`. **Update from the orchestrator:** the DevExpert gateway was down (502 with an empty body on every endpoint, `/v1/models` included, about 20:14 to 20:20 local, verified by curl; a JVM live run with the real 100-song catalog also got 502), so D3 is pending a retry once it is back, not an app bug. `Enviar` now clears focus (hides the keyboard) so the pending card is visible; screen-only, no JVM test. Superseded: decide how to diagnose the on-device stall (tool and HTTP diagnostics on one more request) and whether the `:core:data` timeout or engine needs a fix.

## 13 October 2026 - assistant-agent-core accepted

Independent validator accepted on revalidation after a revise (cancellation test rewritten to observe send's own outcome and shown failing; spec, technical-discovery, risks and feature evidence corrected to match the recorded classpath and live call). Next: assistant-admin-tab; its device check must send one real request to exercise the Jackson-excluded Koog path on Android.

## 13 October 2026 - assistant-agent-core passing (awaiting validation)

A Koog 1.3.0 agent in `:core:data` (package `com.bbbjam.core.data.assistant`, no new module, no UI), pointed at DevExpert Inference chat completions (alias `chat`). Public API: `SetlistAssistant`, `AssistantConversation.send`, `AssistantReply` (`NotConfigured`, `Proposal`, `Failed`), `AssistantFailure`; read-only tools `searchCatalog` and `pastJams` over `CatalogRepository`/`JamsRepository`; `ProposalValidator` keeps only catalog songs with catalog title/artist/key and lists rejected ids; history in memory; `DEVEXPERT_KEY` BuildConfig field from `local.properties` `devexpert.key` in every build type (D-22), `AssistantCredentials` hides it in `toString`.

**Java amendment (orchestrator, supersedes spec Decision 3):** the inline Koog call was reproduced failing at Java 11 first (`java11-inline-error.txt`: "Cannot inline bytecode built with JVM target 17 into bytecode that is being built with JVM target 11"); then every module (Android and JVM conventions) was raised to Java 17 uniformly, and the architecture skill's "Java 11 everywhere" became "Java 17 everywhere" with a dated note. No mixed levels.

Dependencies added (catalog `koog` 1.3.0, `ktor` 3.3.3; `implementation` in `core/data` only): `ai.koog:agents-core`, `ai.koog:http-client-ktor`, `io.ktor:ktor-client-okhttp`. Jackson (`serialization-jackson`) is excluded on the two Koog dependencies because `jackson-module-kotlin` cannot be dexed at minSdk 24 (`assemble-failure-jackson.txt`); the agent uses the kotlinx serializer. Classpath diff (`classpath-diff.txt`): Koog/Ktor modules added, kotlinx-coroutines moved up 1.9.0 to 1.10.2 (DataStore held it lower); Compose, lifecycle, Koin, Room, OkHttp unchanged. APK debug 16230478 to 21037328 bytes, release 10817528 to 14428292.

**Live call** (`live-call.md`, `live-call-1-native.md`): endpoint `/v1/chat/completions`, alias `chat`. With `response_format: json_schema` (Native) the gateway accepted `tools` but the model skipped them and answered with an empty proposal. Fallback taken per spec Decision 6: `StructuredRequest.Manual` (schema in the prompt). Then tool calling was honored (both tools called, tool results sent back, `reasoning_content` accepted) and the final answer parsed and validated. Decision 5 fallback (own LLMClient) was not needed. The model is not deterministic: an earlier Manual run returned 12 validated songs, the recorded final run 5 plus questions (only the final run is saved). The key appears in no output or evidence file (the test asserts it); `local.properties` md5 unchanged (569913ae...).

Konsist: 18 rules. `ai.koog.`/`io.ktor.` added to the data-library lists and new `assistant-reads-only` (no import or qualified reference to `core.data.setlist/.admin/.remote/.cache` from the assistant package, main and test); both shown failing (`konsist-failing-run.txt`) then green.

Verification: baseline `CI=true ./init.sh` exit 0, 699 tests. Final `CI=true ./init.sh` exit 0 with konsist, detekt, ktlint wired, 736 tests (37 new: credentials 3, validator 5, catalog tool 5, past jams tool 7, MockWebServer assistant 15, live 1 skipped by default, Konsist 1), 0 failures. `:app:assembleDebug` and `:app:assembleRelease` succeed. The first gate run failed detekt MaxLineLength in the live test (fixed by shortening lines; no rule changed). No device step (no UI). Docs updated: architecture skill, CONTEXT, technical-discovery, risks, spec notes. Not committed.

Next: independent validation, then `assistant-admin-tab`.

## 13 October 2026 - kotlin-2-3-toolchain-upgrade accepted

Independent validator accepted after rerunning the gate (699 tests, three tools wired), buildEnvironment and dependencyInsight. Correction to the implementer note below: kotlin-stdlib shows "By constraint" in dependencyInsight; that is KGP's stdlib alignment selecting the higher version, not a force. Next: assistant-agent-core.

## 13 October 2026 - kotlin-2-3-toolchain-upgrade passing (awaiting validation)

Catalog-only change in `gradle/libs.versions.toml`: `kotlin` 2.2.10 to 2.3.21, `kotlinxSerialization` 1.9.0 to 1.11.0, `okhttp` (and mockwebserver3) 5.1.0 to 5.5.0; pin comments rewritten (Kotlin, Data stack, Koin, Navigation, DataStore). KSP 2.3.12, Room 2.8.4, BOM, Koin, Navigation, DataStore, AGP, Gradle, detekt, ktlint, Konsist unchanged. No source edit was needed, no fallback from the Risks list was taken, no Koog added. Docs updated: architecture skill (Data stack, Navigation, DataStore, Koin bullets) and `docs/technical-discovery.md`.

Verification (evidence in `docs/evidence/kotlin-2-3-toolchain-upgrade/`): baseline `CI=true ./init.sh` exit 0 with 699 JVM tests (sum of `tests=` over `TEST-*.xml`; the spec's 698 was the earlier recorded run); `./gradlew build` green; `CI=true ./init.sh` twice after the change, both exit 0, konsist/detekt/ktlint wired, 699 tests; a second Gradle run printed "Configuration cache entry reused". `buildEnvironment`: one KGP, `kotlin-gradle-plugin:2.2.10 -> 2.3.21`, AGP 9.4.1. `dependencyInsight` on `:app` debug and release runtime: kotlin-stdlib 2.3.21, kotlinx-serialization-json 1.11.0, okhttp 5.5.0, compose runtime 1.9.1 (unchanged), lifecycle-runtime 2.9.3 (unchanged); no "forced"/"constraint" in the output. Debug classpath diff: Kotlin, serialization, OkHttp/okio (3.18.1) move up, nothing Compose/lifecycle/Koin. `:konsist-test` still resolves Konsist 0.17.3 (stdlib per `after-konsist-testRuntimeClasspath.txt`). No change to init.sh, config/, .editorconfig, konsist-test/src; no baseline, suppression or flag added.

Device (physical 1080x2340, debug demo jam already set in `local.properties`; the app was already in persisted admin mode, no admin control tapped, no Sheet write): Proxima jam, a song detail (Sweet Little Angel, opened by tapping the card title), Anteriores and Info all rendered; `device-1..4` PNGs. `local.properties` md5 unchanged (569913ae...), not modified.

Next: independent validation. Not committed.

## 12 October 2026 - lineup-max-per-instrument accepted (user's Part C redeploy owed)

Per-instrument ceilings (user: "batería y teclados, solo 1"): Guitarra, Bajo, Voz and Armónica grow to 3, Batería and Teclados stay at 1. `Lineup.maxCount` is now a ceiling (private map) while `MAX_INSTRUMENTS` stays the 18 wire columns and the `init` guard counts columns, so per the orchestrator amendment a tab with a filled `Batería 2` is still read (a name is never hidden); `SetlistMapper.lineupSlots` ignores only open cells beyond a ceiling. `SlotKeys`/`SlotsDto` untouched. `Post.js`: `SLOT_CEILINGS_` (`invalid_count` before any Sheet read), and `createSetlistTab_` writes 14 slot headers (20 columns) via `NOT_CREATED_SLOT_FIELDS_`. Docs: migration guide Part A (14 columns) and new Part C, sheet-schema, apps-script-api, README paste check, DESIGN.md, bitácora D-18, architecture skill.

Verification: `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 698 JVM tests, 0 failures (693 before). `node --test backend/apps-script/test/*.test.js` 183 pass; the 3 new tests were shown failing against the old `Post.js` first. Pixel 5 (demo jam, debug admin, temporary 3-bass fixture reverted): Cambiar formación shows Bajo 3 cupos and Batería/Teclados 1 cupo, all three `+` disabled; screenshot `docs/evidence/lineup-max-per-instrument/01-editor-ceilings.png`. No `+`/`-`/`Listo` was tapped; `local.properties` restored byte-for-byte; no live script call.

Owed by the user: Part C of the migration guide (paste only `Post.gs`, new version of the same deployment; check string `var SLOT_CEILINGS_`). The app works against the old script meanwhile. Not committed.

## 12 October 2026 - extras-dialog-and-lines accepted

"Agregar a Otros" now opens `AddExtraDialog` (Material 3 AlertDialog, drawn by `SongDetailContent` beside the LazyColumn, not as a list item) over the unchanged `ExtraParticipantFormState`; back, outside tap and Cancelar all send `Cancel`. Colours come from the new `ExtraDialogDefaults` (own object: `AdminControlsDefaults` was at the detekt TooManyFunctions limit), so the dialog follows the admin palette. `LineupPanelDefaults.style/detailColor(EXTRA)` now equal FILLED_SLOT; the strip chip and `InstrumentChipKind.EXTRA` are unchanged. DESIGN.md, the bitácora and the architecture skill carry dated notes.

Verification: `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 693 tests (111 classes), 0 failures. The first gate run failed detekt (TooManyFunctions, LongMethod) and was fixed by moving the style to its own object; no rule changed. Pixel 5 check and screenshots in `docs/evidence/extras-dialog-and-lines/`; Agregar never tapped; local.properties restored byte-for-byte.

Next: independent validation.

## 12 October 2026 - lineup-grow-any-instrument accepted (human migration and redeploy owed)

Amends D-18: any instrument can grow to 3 slots per song through 18 fixed Sheet columns; a new song still starts with the 7 defaults and 11 `-` cells. `Lineup.maxCount`/`MAX_INSTRUMENTS` (18) are separate from `defaultCount`/`DEFAULT_INSTRUMENTS` (7), plus `DEFAULT_COLUMNS` (0,1,3,6,9,12,15). Apps Script (`Normalize.js`, `Jams.js`, `Post.js`): 18 `SLOT_FIELDS`, the un-numbered first headers are aliases of `... 1` (old tabs read unchanged), a column the tab lacks reads `-` (never open), `setSlotCount` accepts 0..3 and answers `instrument_not_expandable` before any write when the tab has no column for the growth, `appendSetlistRow_` writes `-` to the 11 extra cells. Client: `SlotsDto` 18 keys, shared `SLOT_FIELDS` list with exact key-set checks in both mirrors, editor `+` up to 3, Spanish copy for the new code. Docs: sheet-schema, apps-script-api, domain-model, CONTEXT, bitacora D-18 amendment, risks, DESIGN, README, architecture skill, and the user guide `docs/migrations/lineup-grow-any-instrument-sheet-migration.md`.

Repair after validation (REVISE): the client now accepts exactly the 18 `slots` keys, the 18 plus five legacy mirrors, or the legacy seven (default seven slots, others `-`), never a subset (`SlotKeys`, `SlotsDtoSerializer`, both `confirmedSlots` mirrors), so the new app refreshes against the still-deployed old script; the new script sends the five legacy keys next to the 18 in GET and in `setSlotCount`/`clearSlot` answers. Old app against the new script: reads work; `setSlotCount`/`clearSlot` are written but reported as failures (its exact seven-key check rejects the longer object); `assignSlot` works for the guitars only (its column index is the 7-layout). Update script and app together.

Verification after the repair: `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 690 JVM tests (110 classes), 0 failures; `node --test backend/apps-script/test/*.test.js` 179 pass. On the Pixel 5 the new app refreshed against the currently deployed old script (`jams refresh: updated 2 jams`), read-only; `local.properties` unchanged (md5 verified). New rules shown failing with the fix removed, then restored. Pixel 5 screenshots with a temporary, reverted demo patch (3 guitars and 3 vocals on one song) are in `docs/evidence/lineup-grow-any-instrument/`; the editor `+`/`-`/`Listo` taps were not pressed because they post to the real Apps Script. `local.properties` restored byte-for-byte.

Owed: the user widens the real tab and redeploys the three script files as a New version (guide above); then the read-only live check. Deploy the script before using the new app: against the old script the jams refresh fails loudly. Not committed.

## 12 October 2026 - admin-mode-highlight accepted

Independent validator accepted on 12 October 2026 after rerunning `CI=true ./init.sh`. Orchestrator follow-ups: `AdminModeSwitchTest` (2 tests, flag reset in `@After`) and a stale `LocalAdminMode` KDoc reference fixed; `:core:ui:check` exit 0. Open follow-up: reset `AdminModeState` on dispose so admin previews cannot leak; TalkBack and logout revert on device still owed.

Admin mode now has its own clearly tinted background (deep wine #2A1218 / #331A21 / #371E25, A1) and a fixed MODO ADMIN strip drawn once by `AppNavHost` under the status bar. The three background tokens switch through `AdminModeState` (a `mutableStateOf` written by `BluesJamTheme(admin)`, read once from `AdminSession.observeIsAdmin()` in `MainActivity`), not the spec's CompositionLocal: that did not compile because ~20 `...Defaults` objects and ~16 JVM tests read the tokens outside composition. `BluesJamColorsTest` is unchanged (A2), no `...Defaults` changed, no amber role added. Contrast on the admin ramp is recorded in `AdminContrastTest` (all >= 5.03, AA).

Verification: `CI=true ./init.sh` exit 0, konsist/detekt/ktlint wired, 672 tests in 108 classes, 0 failures (baseline 660/106). Pixel 5 screenshots of each tab, the song detail and the key and assign pickers in both modes are in `docs/evidence/admin-mode-highlight/`; `local.properties` restored byte-for-byte. Not done: pre-slice pixel diff, on-device logout, TalkBack, login/catalog-picker/past-jam-detail screenshots. Awaiting independent validation.

## 12 October 2026 - admin-row-icon-actions accepted

Implemented per `docs/specs/admin-row-icon-actions.md` (T0-T8) plus its same-day amendment (removal
confirmation as a modal dialog, appended to the spec by the orchestrator mid-slice). `Subir`/`Bajar`
on the admin row bar are now up/down arrow icon buttons and `Quitar de la lista` a trash icon
button, grouped with the arrows at the start and the trash at the end of the row, all through a new
shared `:core:ui` component (`com.bbbjam.core.ui.action.IconRowAction` + `IconRowActionIcon` enum,
modeled on `BackButton`); no feature imports `androidx.compose.material.icons.*` directly, confirmed
by grep. `MoveActionUiModel`/`RemovalUiModel`/`SongRowAdminUiModel` shapes are unchanged except
`Confirming.confirmLabel` now reads `NextJamCopy.OK` ("OK") for the dialog. The removal confirmation
(`RemovalUiModel.Confirming`) is now drawn by a Material 3 `AlertDialog`
(`RemovalConfirmationDialog`) over the still-visible bar instead of the old inline block; `OK` and
`Cancelar`/back/outside still call the same handlers, which still call
`SetlistRepository.removeSong` (D-13 unchanged). Colours come from new
`AdminControlsDefaults.removalDialog()` (`surfaceRaised`/`text`/`textMuted`/`error`, never amber).

Bug found and fixed during device verification: the first `IconRowAction` draft set the icon's
`contentDescription` on the inner `Icon`, which created a semantics node separate from the outer
clickable `Box` carrying the disabled state, so `uiautomator` reported every move icon as
`enabled=true` even when visually muted and actually non-interactive. Fixed by moving the
`contentDescription` onto the clickable `Box` itself (matching `RowTextAction`'s existing pattern),
confirmed by uiautomator dumps before and after.

Verification: baseline 660 tests/106 classes; final `CI=true ./init.sh` exit 0 with `konsist`,
`detekt`, `ktlint` all `wired`, 660 tests in 106 classes, 0 failures (new assertions added to
existing test methods, not new classes). Lint `:core:ui`/`:feature:next-jam`: no issues. `git diff
--check` clean. Device (Pixel 5, `local.properties` backed up and restored byte-for-byte, demo jam
confirmed `(demo)` in logcat before every check, `demoUpcomingJamLive=true` needed in addition to
`demoUpcomingJam=true` because the Sheet already has a real upcoming jam): screenshots and
`uiautomator` dumps at font scale 1.0 and 2.0 confirm correct content descriptions, disabled state
on the edge rows, the dialog opening/closing via `Cancelar` and system back (never `OK`), and no
wrapping/overlap at 2.0 (the follow-up this slice resolves). `Subir`, `Bajar` and the dialog's `OK`
were never tapped. Evidence in `docs/evidence/admin-row-icon-actions/`. `DESIGN.md`,
`bb-blues-jam-bitacora.md` (6.20) and the architecture skill updated to record both the icon swap
and the dialog amendment as dated reversals of earlier decisions, not silent contradictions. Status
Independent validator accepted on 12 October 2026 after rerunning the gate (660 tests, 0 failures) and checking the uiautomator bounds and screenshots.

## 11 October 2026 - song-detail-replaces-row-expansion accepted

Próxima jam rows no longer expand (`docs/specs/song-detail-replaces-row-expansion.md`, T0-T9; user decisions: merge the module, list-level actions stay on the list, D-07 kept, H1 = P1, Konsist allowlist entry removal approved). `:feature:song-detail` merged into `:feature:next-jam` and deleted (settings, `:app` dependency, `songDetailModule`). A row header is one button ("ver el detalle del tema") that opens the detail by song id (route `song/{jamDate}/{songId}/{position}`, `findSong`: unique id wins, position only for repeated ids); admin rows keep a compact bar (`Subir`, `Bajar`, `Quitar de la lista`, confirmation/`Quitando…` replace it; the `Posición x de n` line is gone). The detail holds everything the expanded row had: the same open-first `LineupPanel` for musicians and admin (P1; `InstrumentGroups` deleted), and for the admin `Cambiar tonalidad`, `Anotar`, `Liberar`, extra `Quitar`, `Cambiar formación`, `Agregar a Otros`, `Guardando…` and its own failure cards. `SongOverlays` is the one overlay rule list and detail share; `SongDetailPresenter(JamsRepository, AdminSession, SetlistRepository)` stays `Loading` until the flag and the jams are read. No new mutation (D-13). `ExpandedRows`, `ExpandIndicator`, `AdminRowActions` deleted. Docs: architecture skill (+ presenter-pattern note), DESIGN.md, design prompt (enmiendas), bitácora (D-07 amendment, 6.19), risks, domain model, access model, design README.

Verification: T0 668 tests / 108 classes; gate green after every task; final `CI=true ./init.sh` exit 0 with `konsist`, `detekt`, `ktlint` all `wired`, 660 tests in 106 classes, 0 failures (per-class deltas in `feature_list.json`). Konsist failing case shown (`build-file-project-deps` on a temporary `:feature:past-jams` dependency, reverted). Lint `:feature:next-jam`, `:core:ui`: no issues. `git diff --check` clean. Device (Pixel 5, demo jam confirmed in logcat): musician and admin before/after screenshots in `docs/evidence/song-detail-replaces-row-expansion/` (before from HEAD fa13197), back keeps filter and scroll (identical dump), pickers return to the detail, font scale 2.0 shots. No write control tapped; `local.properties` (byte-identical), font scale, rotation and connectivity restored. Observations: `Quitar de la lista` wraps to two lines in its third at 1.0 and three at 2.0 (usable). Owed: TalkBack reading of the row action. Independent validator accepted on 11 October 2026 after rerunning the gate; follow-up polish: let `Quitar de la lista` take its natural width in the compact bar.

## 10 October 2026 - ui-polish-pass accepted

Per-screen UI polish (`docs/specs/ui-polish-pass.md`, tasks U1-U14; proposals P-A..P-D and deferred D1-D5 untouched). U1 tab label one centred line (`TabBarDefaults.LABEL_MAX_LINES`); U2 admin panel lines with an action stack instrument above detail (new `LineupLine.kt` in `:core:ui`, split out of `LineupPanel.kt` for detekt `TooManyFunctions`); U6 `sm` before every later panel heading; U4 extras' `Quitar` is now a panel line action (`toLineupPanel(onRemoveExtra)`, `LineupLineUiModel.actionDescription` "Quitar a {name}, {instrument}", same `removeExtraParticipant` call), the editor keeps only the add form with labelled `OutlinedTextField`s (`AdminControlsDefaults.extraField()`), `Agregar` enabled only when both trimmed fields are non-blank (`submitEnabled`) and `Cancelar` (`Event.Cancel`); `ExtraParticipantCopy.kt` deleted; U5 admin panel `hint = null`; U3 enabled lineup buttons `surfaceRaised` + `border` outline, disabled no fill/no outline, disabled move/submit actions not underlined; U7 lineup editor inset `spacing.md`; U8 collapsed title up to two lines; U11 header and admin status block end with an extra `sm`; U9 headings on Info title/cards and the Próxima jam date; U10 Info admin actions underlined; U12 assign screen `shapes.md` button and token field colours (`AssignMusicianDefaults.field()`), `slotName` uses `Instrument.fullName()`; U13 `SLOT_TAKEN`/`CLEAR_STALE` copy; U14 DESIGN.md mojibake (and those two CRLF lines). DESIGN.md and the architecture skill updated.

Verification: `CI=true ./init.sh` exit 0 with `konsist`, `detekt`, `ktlint` all `wired`; 668 JVM tests in 108 classes, 0 failures/errors (baseline 657 + 11 new). Lint for `:core:ui`, `:feature:next-jam`, `:feature:info`: no issues. `git diff --check` clean. Device (Pixel 5): before/after screenshots in `docs/evidence/ui-polish-pass/` for spec items a-g at font scale 1.0 and 2.0, plus `uiautomator` checks (one `Quitar a Valeria, saxo` node, no admin hint, disabled `−`/`+`/`Subir`/`Agregar` report `enabled=false`). No write control tapped; `local.properties`, font scale and connectivity restored. Owed: TalkBack heading navigation (U9). Observation outside scope: with a long suggestion list the assign screen's `Anotar` button starts under the gesture bar until the screen is scrolled (`before-g-assign-musician.png`); not investigated. Independent validator accepted on 10 October 2026 after rerunning the gate; the orchestrator then removed the now-unused `NextJamCopy.REMOVE_EXTRA`.

## 10 October 2026 - project-hygiene-pass accepted

Whole-project cleanliness pass with no behavior change (`docs/specs/project-hygiene-pass.md`). Fixed: dead `AdminDraftBanner` and unused copy constants (F1-F3); the five next-jam/past-jams lint warnings (`AdminRefreshEffect`, `modifier` naming and order; F4-F7); admin mapping moved unchanged from `NextJamPresenter.kt` (626 -> 376 lines) to `NextJamAdminMapping.kt`, with `decorate`'s two `copy` branches merged (F9); `SongListText` in `:core:ui` replaces the three features' copies of the position label, `Tonalidad` description and dropped-rows note (F10); `SetlistRequestFields` plus `ServiceCodes.SONG_NOT_IN_SETLIST`/`SLOT_NOT_IN_LINEUP` in `:core:data` (F11); one `QueuedPostTransport` test double instead of five (F12); mojibake (F13); stale KDoc and skill wording on row keys (F14); template instrumented test, its runner and deps, and `:app`'s unused tooling deps removed (F15, F16); `START-HERE.md`, this file's "Current Verified State" (old text kept verbatim under "Archived Verified State") and the architecture skill's "As built" paragraphs updated (F17-F19). Kept as the spec says: F8 (`:app` version warnings, H1), F20, F21, F23-F27; deferred D1-D7 (Post.js split, H2).

Verification: T0 baseline 654 JVM tests in 106 classes. Final `CI=true ./init.sh` exit 0 with `konsist`, `detekt` and `ktlint` all `wired`; 657 tests in 107 classes, 0 failures/errors (T0 + `SongListTextTest` 3, every other class count unchanged; Konsist 17). Lint: `:feature:next-jam` 4 -> 0 and `:feature:past-jams` 1 -> 0 ("No issues found"); `:app` only `GradleDependency`/`NewerVersionAvailable` (15). V3 archive check: 341 non-blank lines, missing 0. No added string literal in `src/main`; `backend/apps-script` and every verification rule untouched; `git diff --check` clean. No device run (nothing drawn changes). Next: independent validation, then `ui-polish-pass`.

## 9 October 2026 - admin-edit-extra-participants accepted

The feature is implemented and self-verified. Guarded Apps Script add/remove actions, repository mutations on the shared queue, a transactional Room mirror, and the admin-only inline editor are in place. `node --test backend/apps-script/test/*.test.js` passed 168/168. `CI=true ./init.sh` exited 0 with konsist, detekt and ktlint wired; the gate's data and next-jam suites passed, including 2 repository tests and 13 admin presenter tests. Local `checkSetlistWrite` covers append/readback, stale ordinal refusal without a write, removal/readback, the entry limit and disposable-tab cleanup. `git diff --check` passed. Under B2, shared deployment and live L1-L5 checks are deferred until app implementation is complete; the current shared router lists 15 actions and does not yet include these two. Device smoke remains a human follow-up because `adb` is unavailable. Validator repair: each visible `Quitar` keeps its text and has the participant-specific content description `Quitar a {nombre}, {instrumento}`; the presenter test verifies Juan/saxo and Mora/trompeta labels differ. Follow-up `CI=true ./init.sh` exited 0 with konsist, detekt and ktlint wired; `git diff --check` passed. Status: accepted after independent validation.

## 9 October 2026 - action-contract-registry accepted

Implemented an app-owned typed registry for all ten setlist mutations, with exhaustive dispatch preserving arguments and typed outcomes, plus singleton Koin wiring to the existing SetlistRepository. Updated the domain and risk inventory; the deeplink scheme remains deferred under D1. Independent validator accepted after rerunning CI=true ./init.sh (konsist, detekt and ktlint wired), inspecting the registry tests (2/2) and confirming there are no feature-module changes.

## 9 October 2026 - enrichment-background-fetch moved to future enhancement

At the user request, removed this optional enrichment from the active feature list and moved its preserved planning spec to docs/future-enhancements/enrichment-background-fetch.md. No implementation started. The future item remains conditional on decisions U1-U4. MusicBrainz documentation allows non-commercial API use with a meaningful User-Agent and a maximum of one request per second; Deezer is not part of the country-only proposal.

## Current Verified State

Short snapshot, rewritten by `project-hygiene-pass` on 10 October 2026. The earlier, longer
section (per-session gate history, the old "What exists" inventory) is kept verbatim under
"Archived Verified State" at the end of this file; per-slice evidence lives in `feature_list.json`
and the Session Log.

- Repository root: `C:/Users/Emmanuel/AndroidStudioProjects/BBBluesJam`
- Standard startup path: `./init.sh`
- Standard verification path: `CI=true ./init.sh`, which wraps `./gradlew build` and
  `./gradlew check` (unit tests, Android lint, Konsist, detekt, ktlint) and must end with
  `konsist`, `detekt` and `ktlint` all `wired`.
- Slices (`feature_list.json`, 50 entries): 49 `accepted`; `songsterr-browser-link` `blocked`
  (D-20); `project-hygiene-pass` accepted 10 October 2026 by the independent validator; `ui-polish-pass`
  accepted 10 October 2026; `song-detail-replaces-row-expansion` accepted 11 October 2026; `admin-row-icon-actions`, `admin-mode-highlight` and `lineup-grow-any-instrument` accepted 12 October 2026 (Sheet migration, redeploy and live check done the same day); `extras-dialog-and-lines` accepted 12 October 2026; `lineup-max-per-instrument` (Batería and Teclados stay at one, user decision) accepted 12 October 2026; the user redeployed `Post.gs` (Part C) the same day; a read-only GET afterwards still returns both jams intact. Live read-only GET on 12 October 2026: after the user widened the 2026-10-31 tab and renamed `Bajo`/`Voz`/`Armónica` to `… 1`, the still-deployed old script answers `missing_header` for that tab, so its setlist does not load until the new script is deployed (Part B of the migration guide). The user then deployed the new script; a second read-only GET the same day returned both jams with 13 songs each, 23-key slots, every new key '-' and matching legacy mirrors: the lineup-grow-any-instrument live check is done. `enrichment-background-fetch` moved to `docs/future-enhancements/`.
- Latest gate: see the `strip-extra-chip-filled` entry at the top of this file.
- Code layout: seven Gradle modules (`:app`, `:core:model`, `:core:ui`, `:core:data`,
  `:feature:info`, `:feature:next-jam`, `:feature:past-jams`; the song detail lives in
  `:feature:next-jam` since `song-detail-replaces-row-expansion`), plus
  `:konsist-test` (17 architecture rules) and the included build `build-logic`. The Apps Script
  backend lives in `backend/apps-script/` (Node tests outside the gate). Where each piece goes:
  `.claude/skills/architecture/SKILL.md`.
- Deployment: the shared Apps Script router is live with 15 actions (shared live batch L1–L5
  passed on 9 October 2026, no real jam modified or published). `addExtraParticipant` and
  `removeExtraParticipant` are implemented and tested locally but not deployed yet (B2: shared
  deployment after app implementation is complete).
- Human checks still owed: the `Actualizar` action with TalkBack; a device smoke of the
  `admin-edit-extra-participants` editor (`adb` was unavailable).
- **User to-do, non-blocking:** delete the `2026-10-31` test jam (the `Jams` row and its tab).
- `:app` lint: only version-check warnings (`GradleDependency`, `NewerVersionAvailable`) on
  `gradle/libs.versions.toml`. The pins are deliberate (Kotlin stdlib 2.2.10 trap, documented in
  the catalog and the architecture skill); `NewerVersionAvailable` queries Maven at lint time, so
  the count can rise with no repo change. Upgrading is a separate slice.

## Session Log

### Session 001 — 19 September 2026

- Goal: consolidate closed discovery into durable documents.
- Completed: ran `build-brief`, producing `CONTEXT.md`, `docs/build-brief.md`,
  `docs/domain-model.md`, `docs/user-and-access-model.md`, `docs/technical-discovery.md`,
  `docs/risks-and-open-questions.md` and `DESIGN.md`. Updated the bitácora.
- Verification run: cross-reference check for dangling document links; no product code to verify.
- Evidence captured: seven documents committed in `2cfc5ac`.
- Known risk or unresolved issue: the Sheet schema is undefined and is the top blocker.
- Next best step: run `harness-starter`.

### Session 002 — 19 September 2026

- Goal: create the minimal startup harness.
- Completed: `AGENTS.md`, `init.sh`, `PROGRESS.md` and `feature_list.json` created.
- Verification run: `feature_list.json` validated as JSON; every `depends_on` resolves to an
  existing id, no self-references, no cycles, one `in_progress` at most. `bash -n init.sh` passed
  and the file is executable.
- Evidence captured: 34 features, 1 blocked, 8 reachable without the Sheet schema.
- Known risk or unresolved issue: `./init.sh` passes, but the gate is currently thin — `check`
  runs unit tests and lint only, and the three quality tools report as unwired. The baseline
  becomes meaningful once `konsist-isolation-rules` and `detekt-ktlint-gate` land.
- Next best step: implement `gradle-kotlin-compose-baseline`.

### Session 003 — 19 September 2026

- Goal: write the three Claude Code subagents.
- Completed: `.claude/agents/planner.md`, `implementer.md` and `validator.md`. Added a `CI=true`
  guard to `init.sh` so the verification command feature-flow expects never tries to start the app.
  Documented the feature status ladder, including `accepted`, in `AGENTS.md`.
- Verification run: `bash -n init.sh` and `CI=true ./init.sh`, both clean, exit 0. Frontmatter of
  the three agents checked for name, description, tools and model.
- Evidence captured: the validator holds read-only tools plus Bash, so it can rerun the gate but
  cannot quietly repair what it is meant to judge.
- Known risk or unresolved issue: the pipeline has not been exercised end to end yet. The first
  real test is running feature-flow on `gradle-kotlin-compose-baseline`.
- Next best step: run the flow on `gradle-kotlin-compose-baseline`, or settle the Sheet schema.

### Session 004 — 19 September 2026

- Goal: generate the screens in Stitch and reconcile `DESIGN.md` against the export.
- Completed: export unpacked under `docs/design/`; palette and typography in `DESIGN.md` replaced
  with measured values. Four tokens remain derived (`textMuted`, `slotFilled`, `archive`, `error`)
  and are marked as such.
- Verification run: token values counted against the HTML of all twelve exported screens; the
  export's own prose palette appears zero times in its code, so the front-matter values were used.
- Evidence captured: commits `2d23970`, `dfa4d6e`, `847c8d2`; bitácora section 6.5 lists the
  product facts Stitch invented and that were rejected.
- Known risk or unresolved issue: none new.
- Next best step: run the flow on `gradle-kotlin-compose-baseline`.

### Session 005 — 28 September 2026

- Goal: check the harness against the week 1 and week 2 course material and close the gaps.
- Completed:
  - `AGENTS.md` reordered in a U layout: role, non-negotiable rules and literal commands at the
    top; reference in the middle; Definition of Done and a reminder of the critical rules at the
    end. 106 → 124 lines, still under the ~150 ceiling.
  - New project skill `.claude/skills/architecture/`: module layout, where each piece goes,
    allowed dependencies, presenter pattern, feature template, anti-patterns. Referenced from
    `AGENTS.md` and from the three subagents.
  - Course PDFs kept out of git: `/docs/clases/` added to `.gitignore`.
  - `START-HERE.md` and the bitácora brought up to date.
- Verification run: `CI=true ./init.sh`, exit 0. The architecture skill is listed by Claude Code
  after creation.
- Evidence captured: this entry; bitácora section 6.6.
- Known risk or unresolved issue:
  - **The subagents could not invoke their skill.** None of the three listed `Skill` in its
    `tools:` frontmatter, yet each is told to invoke `feature-spec`, `feature-implementer` or
    `feature-validator`. Fixed by adding `Skill` to all three; still to be confirmed on the first
    planner run.
  - The architecture skill left three points open on purpose: the dependency injection
    framework, the navigation and deeplink scheme, and whether admin UI is its own module. The
    first and third were settled in session 006.
  - The reference presenter sample did not exist in the repo. Addressed in session 006.
- Next best step: run the planner on `gradle-kotlin-compose-baseline` and review the spec before
  implementing.

### Session 006 — 28 September 2026

- Goal: record the user's decisions on dependency injection and admin, and write the canonical
  presenter example.
- Completed:
  - **D-15, admin is a state, not a module.** The nine `feature-admin` slices moved to
    `feature-next-jam` (eight mutations) and `feature-info` (passphrase login). No dependency
    changed.
  - **D-16, Koin**, constructor injection only; presenters `factory`, repositories `single`, one
    Koin module per Gradle module, `startKoin` only in `:app`.
  - `.claude/skills/architecture/references/presenter-pattern.md`: contracts, a next-jam example
    with a child row presenter and admin state, the screen, Koin wiring, and Molecule tests with
    fakes. Adapted from Doximity's two articles, with a table of every deviation. Both bugs the
    bitácora records (`equals`/`hashCode` mismatch, undeclared `invoke`) are present in the
    articles themselves and are corrected here.
  - The architecture skill, `AGENTS.md`, `technical-discovery.md`, START-HERE and the bitácora
    updated for D-15 and D-16; decision range references moved to D-01 … D-16.
- Verification run: `feature_list.json` rewritten with its original 2-space indentation; the diff
  is exactly the nine `area` lines. The presenter example is **not compiled** — there is no Compose
  in the project yet.
- Evidence captured: this entry; bitácora sections D-15, D-16 and 6.7.
- Known risk or unresolved issue: the example may not compile as written. `molecule-presenter-harness`
  must turn it into real code with a green test, then update the reference to match the code.
- Next best step: run the planner on `gradle-kotlin-compose-baseline`.

### Session 007 — 28 September 2026

- Goal: settle the Sheet schema, the top blocker, and seed it with a real jam.
- Completed:
  - `docs/sheet-schema.md`: tabs `Catalogo`, `Jams`, one tab per jam named `YYYY-MM-DD`, and
    `Config`. The planned assignments tab folded into the jam tabs as one column per slot: empty is
    open, a name is filled, `-` is not in that song's lineup (D-06). Headers are Spanish because the
    admin edits the Sheet; code maps them by name.
  - `docs/sheet-seed/`: four CSVs built from `docs/ejemplo jam.jpeg`, the 25 July 2026 setlist at La
    Macanuda — thirteen songs with artist and key. Artists normalized (`B.B. King`,
    `Memphis La Blusera`), confirmed by the user.
  - `sheet-schema-definition` moved from `blocked` to `not_started`.
  - Two open questions closed by the schema: catalog-deleted songs fall back to the jam tab's
    title/artist copies, and musician suggestions come from past jam tabs.
  - `Jam` gains `startTime` in the domain model; the poster and the next-jam header both need it.
- Verification run: seed CSVs regenerated and inspected; `feature_list.json` diff limited to the
  one slice. The Sheet itself was not written: it is private and no connector was authenticated.
- Evidence captured: this entry; bitácora section 6.8.
- Known risk or unresolved issue:
  - The seed is not in the real Sheet yet. The user imports it by hand, or a later session does it
    with the Chrome extension or the Drive connector.
  - `tono_default` in the seed is that night's key, a stand-in. Tempo, tags and difficulty are empty
    and are the admin's to fill; the week 5 assistant depends on them.
- Next best step: run the planner on `gradle-kotlin-compose-baseline`; import the seed in parallel.

### Session 008 — 28 September 2026

- Goal: first real run of the pipeline — plan `gradle-kotlin-compose-baseline`.
- Completed:
  - The planner wrote `docs/specs/gradle-kotlin-compose-baseline.md` (Compose in `:app` only,
    Kotlin 2.2.10 matching AGP 9.4.1's built-in Kotlin, Compose BOM 2025.09.00, activity-compose
    1.11.0, a launcher `MainActivity`, and a `#111318` placeholder screen).
  - The user reports the seed CSVs are imported into the real Sheet. Not verified from this session:
    the Sheet is private to it.
- Verification run: orchestrator review of the spec against the repo — no Kotlin plugin applied, no
  activity in the manifest, and hex values matching `DESIGN.md`, all confirmed. `adb devices` lists
  no device; three AVDs exist (`Pixel_2_API_29`, `Pixel_2_API_30b`, `Pixel_6a_API_34`).
- Evidence captured: the planner loaded `feature-spec` through the Skill tool, which confirms the
  session 005 fix of adding `Skill` to the subagents' tools.
- Known risk or unresolved issue:
  - `design-tokens-theme` depended only on this slice, but the architecture skill puts tokens in
    `:core:ui`, which `module-skeleton` creates. Fixed with user approval: `module-skeleton` added
    to its `depends_on` (no cycle: `module-skeleton` depends only on this slice).
  - Manual launch check: the user connected a Pixel 5 (`adb devices` shows it); the implementer
    runs the launch scenario on it.
  - The course skill `feature-spec` points to a reference spec, `docs/specs/bootstrap-nextjs-shell.md`,
    that does not exist here. Harmless; noted.
- Next best step: spec approved by the user; run the implementer.

### Session 009 — 28 September 2026

- Goal: implement `gradle-kotlin-compose-baseline` (implementer subagent).
- Completed:
  - Catalog: added `kotlin` 2.2.10, `composeBom` 2025.09.00, `activityCompose` 1.11.0, the Compose
    libraries and the `kotlin-compose` plugin (`version.ref = "kotlin"`); removed appcompat and
    material. Root build declares the plugin `apply false`; `:app` applies it, sets
    `buildFeatures.compose = true` and swaps the dependencies.
  - `MainActivity` and `PlaceholderScreen` (with `@Preview`), launcher entry in the manifest,
    colors/strings/theme reworked, `values-night` deleted.
  - No version bump was needed.
- Verification run:
  - Before: `CI=true ./init.sh` exit 0.
  - After: `./gradlew :app:assembleDebug` successful; `CI=true ./init.sh` exit 0, the three tools
    `NOT WIRED YET`. Lint: 4 warnings, all newer-version notices.
  - `grep` for `appcompat|com.google.android.material` in the catalog and `app/build.gradle.kts`:
    no matches. `grep` for `MaterialComponents|AppCompat` in `app/src/main`: no matches.
    `values-night` and `res/layout` absent.
  - `./gradlew buildEnvironment`: `kotlin-gradle-plugin:2.2.10` and
    `compose-compiler-gradle-plugin:2.2.10`, neither resolved to another version.
  - Pixel 5, Android 14 (API 34), system light mode, 3-button nav, held in landscape: `installDebug`
    exit 0; cold `am start -W` Status ok, 694 ms; `logcat -s AndroidRuntime` empty (cleared first).
    The screenshot shows `#111318` edge to edge (pixel-sampled, including under both system bars),
    the centered label (sampled `#E2E2E8`, one step off `#E2E2E9`, capture rounding), no action bar,
    light system bar icons. Two screencaps right after `am start` caught the window transition with
    the surface already dark. No white frame was caught, but screencap only samples frames.
- Evidence captured: `feature_list.json` entry. Screenshots kept out of the repo.
- Deviation from the spec: the spec calls `enableEdgeToEdge()` with no arguments. On the light-mode
  device that drew dark status icons (nearly invisible) and a light grey navigation-bar scrim over
  the dark screen, contradicting "dark `#111318` edge to edge". `MainActivity` now passes
  `SystemBarStyle.dark(Color.TRANSPARENT)` for both bars, called before `super.onCreate`. This is
  permanent behavior for a dark-only app, not placeholder-only.
- Known risk or unresolved issue:
  - The `@Preview` carries `backgroundColor = 0xFF111318` as the spec requires, so that hex appears
    twice (once in `colors.xml`), against the validator checklist's "appear once". The annotation
    needs a compile-time constant, so it cannot read the resource. Goes away with
    `design-tokens-theme`.
  - Portrait was also checked (rotation locked to 0 for the shot, then restored): same result,
    AndroidRuntime empty. Dark system mode was not checked.
  - Layout Inspector (optional in the spec) was not run.
- Next best step: run the validator on `gradle-kotlin-compose-baseline`.

### Session 010 — 28 September 2026

- Goal: independent validation of `gradle-kotlin-compose-baseline`.
- Completed: validator verdict **accept**; status set to `accepted` by the orchestrator. This is the
  first feature to go through the full planner → implementer → validator pipeline.
- Verification run (by the validator, not the implementer): `CI=true ./init.sh` exit 0; the spec's
  grep checks clean; `buildEnvironment` shows KGP and the Compose compiler plugin both at 2.2.10;
  reinstall and cold start on the Pixel 5 in 636 ms with an empty AndroidRuntime logcat; dark
  surface edge to edge with light system-bar icons, confirmed by eye.
- Rulings recorded in the spec's "Accepted Deviations": the `SystemBarStyle.dark` edge-to-edge
  call is justified and in scope; the `@Preview` hex literal is a spec inconsistency.
- Known risk or unresolved issue: `design-tokens-theme` inherits the cleanup of the temporary
  colors and the preview literal (added to its notes). The gate is still unit tests and lint only.
- Next best step: plan `module-skeleton`, the next dependency-ready slice.

### Session 011 — 28 September 2026

- Goal: implement `module-skeleton` (implementer subagent).
- Completed:
  - Catalog: `compileSdk = "37"`, `minSdk = "24"` versions; `android-library` (agp) and `kotlin-jvm`
    (kotlin) plugins, both declared at the root `apply false`. `settings.gradle.kts` includes
    `:core:model`, `:core:ui`, `:core:data`.
  - `:core:model` on `kotlin-jvm` with Java/JVM target 11 and JUnit; `:core:ui` and `:core:data` on
    `android-library` with namespaces `com.bbbjam.core.ui`/`.data`, catalog SDK levels, Java 11,
    `api(project(":core:model"))`. Sources in `src/main/kotlin`; one `/build` `.gitignore` each.
  - Marker objects `CoreModelMarker`, `CoreUiMarker`, `CoreDataMarker`; `CoreModelMarkerTest`;
    `:app` reads SDK levels from the catalog, depends on all three, and has `ModuleWiringTest`.
  - Architecture skill: new "Build Conventions" section.
- Verification run:
  - Before: `CI=true ./init.sh` exit 0. After: `./gradlew build --rerun-tasks` successful (263
    tasks, no compiler warnings), `CI=true ./init.sh` exit 0, the three tools `NOT WIRED YET`. Both
    new tests: 1 test, 0 failures.
  - Dependency reports match Scenario 3: `:core:model` only `kotlin-stdlib`; `:core:ui`/`:core:data`
    exactly one `project ':core:model'`; `:app` all three. `buildEnvironment`: library plugin 9.4.1,
    KGP 2.2.10 only. No `org.jetbrains.kotlin.android` anywhere.
  - Negative check: `import android.content.Context` in `CoreModelMarker.kt` made
    `:core:model:compileKotlin` fail with `Unresolved reference 'android'` (exit 1); reverted, compiles
    again.
  - Pixel 5, API 34: `installDebug` exit 0, cold `am start -W` Status ok 775 ms, AndroidRuntime
    logcat empty; screenshot unchanged from the baseline (dark surface, centered label), by eye only.
- Evidence captured: `feature_list.json` entry. Screenshot kept in the scratchpad, not the repo.
- Deviation from the spec: none.
- Known risk or unresolved issue:
  - The dependency direction is checked only by hand-read Gradle reports until Konsist lands.
  - The marker objects and `ModuleWiringTest` lines are scaffolding; the slices named in their KDoc
    must delete them.
  - Screenshot colors were not pixel-sampled this time (no image library in the shell).
- Next best step: run the validator on `module-skeleton`.

### Session 012 — 28 September 2026

- Goal: independent validation of `module-skeleton`.
- Completed: validator verdict **accept**; status set to `accepted` by the orchestrator.
- Verification run (by the validator): `CI=true ./init.sh` exit 0; the new tests rerun with
  `--rerun` and passing; dependency reports matching the architecture skill; one KGP version; the
  negative check reproduced independently and the file restored byte-identical (SHA-1); Pixel 5 cold
  start in 686 ms, empty AndroidRuntime logcat, background pixels sampled at `#111318`.
- Known risk or unresolved issue: dependency direction is still checked by reading Gradle reports
  until Konsist lands. The validator did not rerun `./gradlew build --rerun-tasks`, so the
  implementer's "no compiler warnings" claim stands on the implementer's run alone.
- Next best step: plan `konsist-isolation-rules`.

### Session 013 — 28 September 2026

- Goal: implement `konsist-isolation-rules` (implementer subagent), spec
  `docs/specs/konsist-isolation-rules.md`.
- Completed:
  - Catalog `konsist = "0.17.3"` and library entry; `include(":konsist-test")`; module
    `konsist-test/` (`kotlin-jvm`, Java 11, `/build` `.gitignore`, JUnit + Konsist, no project
    dependency). Its `tasks.test` declares the project's `.kt`/`.kts` files as inputs and passes
    `bbbjam.rootDir`.
  - `ModuleIsolationTest` with the 8 specified tests; Windows `\` module separators normalised; no
    hard-coded module list.
  - `init.sh` changed exactly as the spec's Decision 4 (approved by the user): a `konsist_wired`
    check replaces the task-name grep for Konsist; detekt/ktlint detection untouched.
  - Architecture skill (`:konsist-test` row, enforcement note, package-root convention) and
    `docs/technical-discovery.md` (one line) updated.
- Verification run (full evidence in `feature_list.json`):
  - Before: `CI=true ./init.sh` exit 0, three tools `NOT WIRED YET`. After: exit 0, `konsist: wired`,
    `tests="8" failures="0" errors="0"`.
  - Scenario 5: `:konsist-test:test` UP-TO-DATE, then executed after a one-line touch in
    `CoreModelMarker.kt`.
  - Scenarios 2-3 with temporary `:feature:probe-a`/`probe-b`: clean probes green; a cross-feature
    dependency plus import made `CI=true ./init.sh` exit 1 with `feature-imports-feature` and
    `build-file-project-deps` failing (`ProbeA.kt:4:1`, `feature/probe-a/build.gradle.kts:23`); a fully
    qualified reference without import failed only the build-file test.
  - Scenario 4: each remaining violation (scope sanity, package root, feature→app, core allowlist,
    Android in `:core:model`, ViewModel import, ViewModel subclass, core build file) failed exactly
    its own test and passed again after the revert.
  - init.sh negative control: suite file moved out → `konsist: NOT WIRED YET`; restored → `wired`.
  - Restore: SHA-1s of every touched file match; `feature/` gone; `git status` shows only the
    slice's files. Logs kept in the scratchpad, not the repo.
- Deviation from the spec: none in behavior. Interpretation: Decision 4 says to replace "the two
  comment lines" about "unit tests and lint only"; only one line says that, so only it was replaced.
  The next two comment lines (tools "picked up here automatically, with no change to this script")
  are now stale for Konsist and were left for the orchestrator/user to reword.
- Known risk or unresolved issue:
  - Konsist 0.17.3 (Dec 2024) parses with `kotlin-compiler-embeddable` 2.0.21 while the project
    compiles with 2.2.10; syntax newer than 2.0 could fail to parse. JDK 25 prints `sun.misc.Unsafe`
    warnings from that jar (noise).
  - Rules over `feature/*` are vacuous until the first feature module lands (Konsist passes on empty
    lists); the probes are the only proof so far.
  - Konsist sees imports, not resolved references; the build-file rule covers fully qualified use.
  - Konsist failure lines print a `???` glyph in this Windows console (encoding); the message is intact.
- Next best step: run the validator on `konsist-isolation-rules`.

### Session 014 — 28 September 2026

- Goal: independent validation of `konsist-isolation-rules`.
- Completed: validator verdict **accept**; status set to `accepted` by the orchestrator.
- Verification run (by the validator): the `init.sh` diff matches Decision 4 exactly; the gate is
  green with `konsist: wired` and 8/8 tests; the up-to-date trap fix, the probe-module cross-feature
  failure (`init.sh` exit 1), the fully qualified variant, the `init.sh` honesty check, and four
  extra violations of the validator's own choosing were reproduced; SHA-1 of all 139 non-ignored
  files identical before and after.
- Also: `docs/technical-discovery.md` still said the Sheet schema was undefined — a miss from
  session 007, corrected now to point at `docs/sheet-schema.md`.
- Known risk or unresolved issue:
  - `init.sh` lines 23–24 said tools are picked up "with no change to this script", false for
    Konsist (a spec inconsistency). Reworded with the user's approval, comment only; `bash -n` and
    `CI=true ./init.sh` (exit 0, konsist wired) rerun afterwards.
  - Keep one `include(":x")` per line in `settings.gradle.kts`: the scope-sanity guard parses only
    single-argument includes.
  - Konsist 0.17.3 parses with Kotlin 2.0.21 while the project compiles with 2.2.10.
- Next best step: plan `detekt-ktlint-gate`.

### Session 015 — 28 September 2026

- Goal: plan `detekt-ktlint-gate`.
- Completed: `docs/specs/detekt-ktlint-gate.md`, prototyped on a throwaway clone. ktlint via
  ktlint-gradle 14.2.0 (ktlint 1.8.0, `android_studio` style); detekt applied from a root
  `subprojects {}` block to every Kotlin module; Compose naming exceptions in `.editorconfig` and
  `config/detekt/detekt.yml`; today's tree passes with no baseline after config plus small fixes.
- Finding: **no stable detekt runs here.** detekt 1.23.8 fails three ways on the Java 25 daemon
  (invalid `--jvm-target`, its Kotlin 2.0.21 compiler cannot parse `25.0.2`, and forcing Kotlin
  2.2.10 is rejected). detekt 2.0.0-alpha.6 works, including with the configuration cache.
- Decisions by the user: the spec's `init.sh` change is **approved** (a tool counts as wired only
  when its task is scheduled in every Kotlin module); **detekt 2.0.0-alpha.6 approved** over
  lowering the daemon JVM pin to 21.
- Next best step: the implementer runs the spec.

### Session 016 — 28 September 2026

- Goal: implement `detekt-ktlint-gate` (spec `docs/specs/detekt-ktlint-gate.md`).
- Completed: catalog entries (detekt 2.0.0-alpha.6, ktlint-gradle 14.2.0, ktlint 1.8.0); root
  `build.gradle.kts` quality block (Decision 4); `.editorconfig` and `config/detekt/detekt.yml`
  (Decision 2); explicit `assertEquals` import in both template tests, then `./gradlew ktlintFormat`
  (import order, final newlines, one joined signature in `ModuleIsolationTest`), formatting only;
  `init.sh` detection replaced exactly as the user-approved Decision 5; architecture skill Build
  Conventions and `docs/technical-discovery.md` §Testing updated.
- Verification run:
  - Baseline `CI=true ./init.sh` exit 0 (detekt/ktlint NOT WIRED YET); warm 7.41 / 6.97 / 7.16 s.
  - `./gradlew check --warning-mode all --rerun-tasks` exit 0, no Gradle deprecation warning;
    `detekt` and `ktlint*SourceSetCheck` ran in all five Kotlin modules.
  - After: `CI=true ./init.sh` exit 0, `konsist: wired`, `detekt: wired`, `ktlint: wired`; warm
    6.21 / 6.22 / 6.09 s (about 1 s faster: one `check --dry-run` replaced two `tasks --all`).
  - ktlint probe (`PATH:String   =   ...` in `CoreModelMarker.kt`): only
    `:core:model:ktlintMainSourceSetCheck` failed (`8:20 Missing spacing after ":"`);
    `CI=true ./init.sh` exit 1.
  - detekt probe (empty `if` appended): only `:core:model:detekt` failed
    (`CoreModelMarker.kt:12:20 ... [EmptyIfBlock]`); `CI=true ./init.sh` exit 1.
  - Each probe restored by copy, SHA-1 `bb307eb9…` matched, `CI=true ./init.sh` exit 0.
  - init.sh negative control: without the `com.android.base` hook it printed `NOT WIRED YET
    (missing from check in: :app :core:data :core:ui)` for both tools; with the HEAD root build file
    it named all five modules; restored (SHA-1 `2eebddfb…` match), three `wired` again.
- Evidence captured: `feature_list.json` entry, status `passing` (awaiting the validator).
- Known risk or unresolved issue:
  - detekt is an alpha (user-approved); no stable detekt runs on the Java 25 daemon. Revisit when
    detekt 2.0 ships.
  - ktlint-gradle keeps stale errors when a new file with violations is added and then deleted; the
    gate stays red until `./gradlew ktlintCheck --rerun-tasks`. Probe by modifying existing files.
  - `.claude/agents/*.md` still describe detekt/ktlint as "not wired until their slices land"; left
    for the orchestrator/user as the spec says.
  - Root build scripts are not linted; the cross-project `subprojects {}` block is incompatible with
    Gradle Isolated Projects (not enabled).
- Next best step: validate `detekt-ktlint-gate`.

### Session 017 — 28 September 2026

- Goal: independent validation of `detekt-ktlint-gate`.
- Completed: validator verdict **accept**; status set to `accepted`. The three subagent files no
  longer say the tools are unwired: the gate is complete, a `NOT WIRED YET` line is now a defect,
  and baselines, `ignoreFailures` or rule disables need the user's approval.
- Verification run (by the validator): `CI=true ./init.sh` exit 0 with three `wired`;
  `check --rerun-tasks` runs detekt and ktlint in all five Kotlin modules; its own probes — ktlint in
  `:core:data`, detekt in `:core:ui`, the missing-hook NOT WIRED case, and a non-Composable
  PascalCase function flagged by both tools — each failed as expected and were restored by SHA-1.
- Known risk or unresolved issue:
  - `init.sh` can exit 1 with no message if `./gradlew check --dry-run` prints nothing (e.g. a
    Gradle startup flake): under `set -euo pipefail` the empty grep aborts the script. It fails
    closed, never falsely green. Fixed 29 September with the user's approval (`|| true` on the grep
    in `modules_running`): an empty plan now prints `NOT WIRED YET (missing from check in: every
    module)` for both tools instead of aborting; `bash -n` clean and the full gate still exits 0
    with three `wired`.
  - detekt is an alpha; the ktlint-gradle stale-results quirk (see session 016).
- Next best step: plan `molecule-presenter-harness`.

### Session 018 — 28 September 2026

- Goal: implement `molecule-presenter-harness` (spec `docs/specs/molecule-presenter-harness.md`).
- Completed: catalog entries (molecule 2.2.0, turbine 1.2.1, coroutines-test 1.10.2, BOM-managed
  compose runtime); `core/ui/build.gradle.kts` exactly as Decision 2; the four contracts in
  `core/ui/src/main/kotlin/com/bbbjam/core/ui/presenter/`; `SamplePresenter`,
  `SamplePresenterTest` and `EventHandlerTest` in `core/ui/src/test`; `CoreUiMarker` deleted and
  removed from `ModuleWiringTest`; `presenter-pattern.md` (contracts verbatim, module setup,
  compiled example, next-jam labelled illustrative), architecture `SKILL.md` and
  `docs/technical-discovery.md` updated.
- Verification run:
  - Baseline `CI=true ./init.sh` exit 0, three `wired`.
  - `./gradlew ktlintFormat` exit 0; `./gradlew check --continue` exit 0; 9/9 `:core:ui` tests.
  - Trace probe (`isReturnDefaultValues = false`): 3/3 `SamplePresenterTest` fail with
    `Method beginSection in android.os.Trace not mocked`; restored (SHA-1 `fb191622…` match).
  - Scenario 2 (no-op toggle): `toggle expanded event changes the state` and `local state survives
    a new value from the source` fail, `No value produced in 3s`; restored (SHA-1 `2d82f6e4…`).
  - Scenario 3 (`hashCode` from `handle`): the unkeyed-hash, same-key-hash and hash-set tests fail
    (`expected:<3> but was:<5>` for the set); restored (SHA-1 `414efa5f…`).
  - Scenario 4 (no `invoke`): `compileDebugUnitTestKotlin` fails, `Expression 'events' … cannot be
    invoked as a function`; restored (SHA-1 `414efa5f…`), green.
  - `:core:ui` compile + lint with `--warning-mode all --rerun-tasks`: no warning, lint no issues.
  - Final `CI=true ./init.sh` exit 0, `konsist: wired` (8/8), `detekt: wired`, `ktlint: wired`;
    warm 6.41 / 6.19 s. No device used or needed.
- Evidence captured: `feature_list.json` entry, status `passing` (awaiting the validator).
- Known risk or unresolved issue:
  - `isReturnDefaultValues` makes any stubbed Android call in a presenter unit test return a default
    instead of throwing; presenters must not call Android (Decision 4).
  - The unit-test classpath of `:core:ui` resolves kotlin-stdlib 2.2.20 (Molecule's requirement)
    while the compiler is 2.2.10; main classpaths are unchanged.
  - Carried over: detekt alpha, ktlint-gradle stale-results quirk, `init.sh` empty-grep exit.
- Next best step: validate `molecule-presenter-harness`.

### Session 019 — 28 September 2026

- Goal: independent validation of `molecule-presenter-harness`.
- Completed: validator verdict **accept**; status set to `accepted`. The `CoreUiMarker.kt`
  deletion, left unstaged by the implementer after an accidental `git rm` and reset, is staged with
  this commit.
- Verification run (by the validator): gate exit 0 with three `wired`; `:core:ui` tests 9/9 and
  Konsist 8/8; its own negative controls — presenter ignoring new source values, toggle not
  flipping, `equals` ignoring the key, a no-op `invoke`, and `isReturnDefaultValues = false` — each
  failed as expected and were restored by SHA-1; the four contract blocks in `presenter-pattern.md`
  match the source files verbatim.
- Known risk or unresolved issue: `isReturnDefaultValues` makes a stubbed Android call in a
  presenter unit test return a default instead of failing; `:core:ui`'s unit-test classpath
  resolves kotlin-stdlib 2.2.20 against the 2.2.10 compiler (no warnings).
- Next best step: plan `design-tokens-theme`.

### Session 020 — 28 September 2026

- Goal: plan `design-tokens-theme`.
- Completed: `docs/specs/design-tokens-theme.md`, prototyped on a throwaway clone and on the Pixel 5.
  Material 3 underneath with plain token objects on top in `com.bbbjam.core.ui.theme`; amber exposed
  only through semantic roles; bundled fonts (Barlow Condensed SemiBold/Bold/ExtraBold, Chivo
  Regular) because the app is used offline; one XML color left for the pre-Compose window, guarded
  by a drift test; WCAG contrast measured (amber on background 10.35, textMuted on surface 10.10,
  onPrimary on primary 9.52 — all AA and AAA).
- Also: `docs/design/README.md` and bitácora §6.5 still quoted `#0C0E13`/`#282A30` from a first
  reconciliation; corrected to the values `DESIGN.md` already had.
- Decisions by the user: fonts **approved** (fetch and commit the pinned OFL TTFs and licences);
  the Konsist rule **approved**; the theme approach **recorded as D-17** (bitácora, START-HERE,
  AGENTS.md, subagents' decision range).
- Finding for later device checks: the Pixel 5 display runs in Display P3, so screenshots return
  P3-encoded values (amber `#FFB300` reads `#F4B63F`); the spec lists the expected P3 values.
- Next best step: the implementer runs the spec.

### Session 021 — 28 September 2026

- Goal: implement `design-tokens-theme` (spec `docs/specs/design-tokens-theme.md`).
- Completed: token sources in `core/ui/src/main/kotlin/com/bbbjam/core/ui/theme/`
  (`BluesJamPalette`, `BluesJamColors`, `BluesJamTypography` with `BluesJamFonts`, `BluesJamDimens`,
  `BluesJamTheme` with `BluesJamMaterial`, `ThemeShowcase`); the four OFL fonts and two licence
  texts fetched from the pinned commits, all six SHA-256 matching the spec;
  `bluesjam_window_background` in `:core:ui`; `material3` in the catalog and `ui`/`material3` as
  `api` in `:core:ui`; `:app` draws the placeholder from the tokens, and its `colors.xml` and the
  preview literal are gone; the Konsist rule `no-color-literal-outside-core-ui` (user-approved);
  architecture skill and `docs/technical-discovery.md` updated.
- Verification run: `CI=true ./init.sh` baseline exit 0; after `./gradlew ktlintFormat`, exit 0
  with three `wired` lines; `:core:ui` 21 tests, `ModuleIsolationTest` 9, 0 failures; detekt 0
  findings; `:core:ui` lint clean. Negative probes, each restored with a matching SHA-1: an extra
  amber role, a missing `secondary` (M3 baseline `#CCC2DC` leaks), a drifted window color, a
  low-contrast `textMuted` (2.15 and 2.33) and two color literals in `PlaceholderScreen.kt` (Konsist
  and `init.sh` exit 1) each failed the named test. Pixel 5, landscape, Display P3: cold start
  530 ms, empty AndroidRuntime log, background `#111318`, label `#E2E2E8`. In the `ThemeShowcase`
  probe every swatch was within 1 per channel of its token converted to P3, and the three Barlow
  weights and Chivo rendered distinctly. `MainActivity` was restored (SHA-1 OK) and reinstalled.
- Evidence captured: `feature_list.json` → `design-tokens-theme` (status `passing`); logs and
  screenshots in the session scratchpad only.
- Known risk or unresolved issue: `core.autocrlf=true` and no `.gitattributes`. The licence texts
  are stored as LF blobs that hash-match upstream, but a fresh Windows checkout writes CRLF working
  copies with different SHA-256 values (TTFs are binary and unaffected). The Konsist rule is
  textual: it misses `Color.Red`, `Color.parseColor` and XML colors, and would flag an ARGB hex in
  a comment. `ThemeShowcase` ignores window insets, so its first row sits under the status bar;
  it is a probe, not a screen.
- Next best step: independent validation of `design-tokens-theme`.

### Session 022 — 28 September 2026

- Goal: independent validation of `design-tokens-theme`.
- Completed: validator verdict **accept**; status set to `accepted`. Orchestrator follow-ups:
  `.gitattributes` keeps the OFL licence texts byte-identical to upstream on any checkout
  (`core.autocrlf=true` would otherwise write CRLF copies) and marks `*.ttf` binary; the
  architecture skill now lists the Konsist colour rule's named-argument gap (`Color(red = …)`); a
  stale `passing` for `konsist-isolation-rules` in "What exists" corrected.
- Verification run (by the validator): gate exit 0 with three `wired`; `:core:ui` 21/21 and
  Konsist 9/9; fonts and licences re-fetched from the pinned commits with matching SHA-256 on disk,
  in the blob and in the APK; contrast recomputed; its own probes (amber on `surfaceTint`, amber on
  `archive`, an Int ARGB literal and a numeric `Color(…)` in an `:app` test, two typography
  drifts) all caught; Pixel 5 background `#111318` and label `#E2E2E8` under Display P3.
- Known risk or unresolved issue: `BluesJamTypographyTest` does not check line heights; the
  ThemeShowcase swatch probe was run by the implementer only; M3 component defaults (e.g. the
  navigation bar indicator) are not design decisions — each component slice sets them from tokens.
- Next best step: plan `domain-model-types`.

### Session 023 — 28 September 2026

- Goal: plan `domain-model-types`.
- Completed: `docs/specs/domain-model-types.md`, prototyped on a throwaway clone. Types in
  `com.bbbjam.core.model`: `JamStatus`, `Instrument`, `Tempo`, `Difficulty`, value classes `Key` and
  `SongId` (validated against the schema formats), `Slot`, `Lineup`, `JamSong`, `Jam`, `Song`.
  Positions must be exactly 1..n when a `Jam` is built; "historical" takes today's date from the
  caller.
- Finding: java.time on minSdk 24 is safe in `:core:model` as long as it never parses dates or reads
  the clock; the first Android slice that does must enable core library desugaring in `:app` and in
  its own module (lint and AAR metadata checks block the unsafe cases, proven in the prototype).
- Decisions by the user (29 September): the Konsist rule `core-model-no-system-clock` **approved**;
  lineups **only shrink** from the default seven, and anyone playing outside the lineup goes in a
  per-song "Otros" list with name and instrument — recorded as **D-18** in the bitácora,
  `CONTEXT.md`, `docs/domain-model.md`, `docs/sheet-schema.md` (new optional `Otros` column), the
  seed CSV, START-HERE and the spec's "User Approvals". Adding and removing an extra participant
  join the D-13 mutation list (noted on `admin-adjust-lineup` and `action-contract-registry`).
- Also refreshed `START-HERE.md` (it still pointed at the first spec) and the `AGENTS.md` gate line
  (it still said the tools were unwired).
- Next best step: the implementer runs the spec with its User Approvals.
- Open questions recorded in the spec, not blocking: empty slot cells in past jams mean "not
  recorded" (handled by `past-jam-detail`); a 21:00 jam counts as historical from 00:00; a DRAFT jam
  in the past and a song twice in one setlist are not enforced anywhere yet.

### Session 024 — 29 September 2026

- Goal: implement `domain-model-types` (spec `docs/specs/domain-model-types.md`, with its User
  Approvals: Konsist rule approved, D-18).
- Completed: eleven spec types plus `ExtraParticipant` in `core/model/src/main/kotlin/com/bbbjam/core/model/`;
  `Lineup` rejects more of an instrument than the default (2 guitars, 1 of each other), zero stays
  valid; `JamSong.extraParticipants` (default empty) never touches the lineup; `CoreModelMarker` and
  `CoreModelMarkerTest` deleted, `ModuleWiringTest` now uses `JamStatus` (KDoc says the `:core:model`
  edge is also reachable through the `api` edges of `:core:ui`/`:core:data`); Konsist rule
  `core-model-no-system-clock` (a textual match for `.now(`, `Clock.system`,
  `System.currentTimeMillis(`, `System.nanoTime(` in any `:core:model` file). Docs: the Core
  Concepts sketch in `docs/domain-model.md` (no `Jam.id`, `setlist`, `JamSong` title/artist/
  `extraParticipants`, `Lineup`, `ExtraParticipant`), and the architecture skill (module row, clock
  rule, java.time/desugaring convention).
- Verification run: `CI=true ./init.sh` baseline exit 0; `./gradlew ktlintFormat` exit 0; final
  `CI=true ./init.sh` exit 0 with three `wired`. `:core:model` 30/30 (`ExtraParticipantTest` 3,
  `JamSongTest` 5, `JamStatusTest` 1, `JamTest` 4, `KeyTest` 3, `LineupTest` 7, `SlotTest` 3,
  `SongIdTest` 2, `SongTest` 2); `ModuleIsolationTest` 10/10; `ModuleWiringTest` 1/1; detekt 0
  findings; `grep -rn CoreModelMarker --include=*.kt` empty. Fourteen negative demonstrations, each a
  scripted mutation restored from a copy with matching SHA-1: loosened key and id regexes, inverted
  `isOpen`, no blank-name check, no position rule, position ≥ 0, same-day historical, `KEYBOARDS`
  missing from the defaults, no over-default check, no `;()` check, no blank check on extras, extras
  turned into an open slot, an `ARCHIVED` status, and `LocalDate.now()` in `Jam.kt` (Konsist 10
  tests, 1 failed: `core-model-no-system-clock`). Each failed the named test; details in
  `feature_list.json`.
- Finding fixed in scope: the `KEYBOARDS` probe showed `Lineup` threw `NoSuchElementException` for
  an instrument absent from the defaults; it now treats the default count as 0, so every rejection
  is an `IllegalArgumentException`.
- No device check: nothing visible changed.
- Evidence captured: `feature_list.json` → `domain-model-types` (status `passing`); logs and the probe
  script in the session scratchpad only.
- Open questions from the spec, not blocking: **A** decided as D-18. **B** an empty slot cell in a
  past jam means "not recorded", but `Slot.isOpen` is structural, so `past-jam-detail` must not draw
  open state. **C** a 21:00 jam is historical from 00:00 (already in
  `docs/risks-and-open-questions.md`). **D** a DRAFT jam in the past and a song twice in one setlist
  are not enforced; "at most one upcoming jam" belongs to the `Jams` mapper/repository and Apps
  Script.
- Known risk or unresolved issue: java.time on `minSdk` 24 is safe only while `:core:model` never
  parses a date or reads the clock; the first Android module that builds dates must enable core
  library desugaring in `:app` and in itself (architecture skill). The clock rule is textual: a
  statically imported `now()` or a clock reached under another spelling slips past it. The extras probe had to replace
  `JamSong` with a plain class, because `Lineup` cannot see extras by construction.
- Next best step: independent validation of `domain-model-types`.

### Session 025 — 29 September 2026

- Goal: independent validation of `domain-model-types`.
- Completed: validator verdict **accept**; status set to `accepted`.
- Verification run (by the validator): gate exit 0 with three `wired`, Konsist 10/10; `:core:model`
  30/30 with `--rerun`; its own probes — trailing-space, tab and Spanish-name keys, two basses,
  positions `[1,3,2]`, a third guitar as an extra participant, the clock rule via
  `Clock.systemDefaultZone()` and `LocalTime.now()` (a parameter named `now` passes), android and
  serialization imports failing to compile — with SHA-1 and git state identical afterwards.
- Known risk or unresolved issue: `KeyTest` does not list a trailing-space key, so a regex letting
  `"B "` through would pass the suite; added to `catalog-repository-cache`'s notes. The clock rule
  is textual (a static import of `now` would pass it).
- Next best step: `sheet-schema-definition` needs the user to confirm the real Sheet by hand
  (including the new `Otros` column); `info-screen` can proceed meanwhile.

### Session 026 — 30 September 2026

- Goal: unblock `sheet-schema-definition` and `info-screen`.
- Completed:
  - The user reports: the real Sheet reviewed, the `Otros` column added to the jam tab, and more
    songs added to `Catalogo`. Not verifiable from this session (private Sheet); recorded as the
    user's manual evidence. The planner is specifying `sheet-schema-definition` on that basis.
  - Info content gathered from the user and the public @bahiablancablues Instagram and Linktree
    into `docs/info-content.md`, each fact with its source. **D-19**: Info presents Bahía Blanca
    Blues (the organizing group), the monthly jam, the Hideaway radio program (Tuesdays 20–22),
    social links and how to join (come and sign up there); **no venue**, because it can change —
    it belongs to each jam. Updated DESIGN.md, the design prompt, `info-screen` in
    `feature_list.json`, CONTEXT.md (Venue, new "Bahía Blanca Blues"), the build brief, the
    bitácora and START-HERE; decision range now D-01 … D-19.
- Known risk or unresolved issue: the Hideaway radio station/frequency is unknown, and its schedule
  comes from an automated summary of Instagram — confirm with the user before release.
- Next best step: finish `sheet-schema-definition`; plan `info-screen`.

### Session 027 — 30 September 2026

- Goal: plan `sheet-schema-definition` and `info-screen`, and settle their decisions.
- Completed:
  - `docs/specs/sheet-schema-definition.md`: a field-by-field check of the schema against the
    domain types found eleven documentation mismatches (M1–M11) and one gap. The user decided the
    gap (U1): a slot is identified by its order among that instrument's non-`-` columns.
  - `docs/specs/info-screen.md`: `:feature:info` with a presenter, Koin 4.1.1 (4.2.2 would lift
    Kotlin and Compose above the pinned versions), a shared `ExternalLinkOpener` in `:core:ui`, copy
    in Kotlin from `docs/info-content.md` only. The user approved the copy table as written, Koin
    now, and splitting build-logic into its own slice.
  - New slice `build-logic-conventions` (35 features now), placed before `next-jam-read-only-list`,
    which depends on it; no cycles.
- Known risk or unresolved issue: the Pixel 5 is disconnected (`adb devices` empty); `info-screen`
  needs it for the launch and link checks.
- Next best step: implement `sheet-schema-definition`; then `info-screen` once the phone is back.

### Session 028 — 30 September 2026

- Goal: implement `sheet-schema-definition` (spec `docs/specs/sheet-schema-definition.md`, U1 = B).
- Completed:
  - Re-ran the mapping check at HEAD `ec90c8f`: M1–M11 still held; no new mismatch.
  - `docs/sheet-schema.md`: new **Reading cells** (trim every cell; exact, case- and
    accent-sensitive enum and header matching, P1; the endpoint normalizes `fecha`, `hora`,
    `posicion`, M7); exact `SongId` alphabet in **Identifiers** (M1); enum mappings for `tempo` and
    `dificultad` (M2); `etiquetas` split rule (M3); a derived `setlist` row in `Jams` (M5); "at most
    one non-historical jam" (M6); `title` / `artist` (fallback only) on the jam tab (M8); a **Slot
    columns** header-to-`Instrument` table, all seven headers required (M9, P2); an **`Otros`**
    parsing section (M10); slot identity by ordinal among that instrument's non-`-` columns (U1 =
    B); a **Type-to-Sheet mapping** table; and a **Mapper rules** section, each rule "enforced by
    the repository slice", with the `Jams`/tab mismatch behavior left open.
  - `docs/domain-model.md`: `songsterrId` is admin-entered, not enrichment (M4); a song removed from
    the catalog points at `sheet-schema.md` (M11).
  - `docs/risks-and-open-questions.md`: the import and growing catalog; the cell-type question for
    `apps-script-read-endpoint`; the open `Jams`/tab mismatch rule and the P3 seed-as-fixtures
    hand-off for `catalog-repository-cache`.
  - `Lineup.kt`: one KDoc sentence reworded for U1 = B. Comment only.
  - Manual evidence, **the user's own report, not agent-verified** (no agent can read the private
    Sheet): on 29–30 September 2026 the four seed CSVs were imported, the tabs reviewed by hand, the
    `Otros` column added to the jam tab, and more songs added to `Catalogo`. The user did not
    mention the `Config` tab; nothing is claimed about it.
- Verification:
  - Seed check (scratch `seed_check.py`, not committed) on `docs/sheet-seed`: `CONFORMS`, exit 0
    (13 songs, 1 `Jams` row, tab `2026-07-25` positions 1..13; 0 names, 0 `-`, 0 `Otros`). A scratch
    copy with names, `-` cells and `Juan (saxo); Ana (percusión);` also conforms, so those checks
    are not only vacuous.
  - Failures on mutated scratch copies, each exit 1: `tono "Bmaj" is not a key`; `posicion values
    [1, …, 12, 14] are not exactly 1..13`; `Otros entry "Juan saxo" is not "Nombre (instrumento)"`;
    `tempo "rapido" is not one of ['lento', 'medio', 'rápido']` and `estado "PUBLICADO" is not one
    of ['BORRADOR', 'PUBLICADA']`; `missing required headers ['Teclados']`; `id_tema
    "got-my-mojo-workin" is not in Catalogo`; `Config: passphrase valor is filled`. The committed
    seed is unchanged.
  - `./gradlew ktlintFormat` exit 0, no file changed. `CI=true ./init.sh` exit 0: `konsist: wired`,
    `detekt: wired`, `ktlint: wired`, `Baseline OK.`; `:core:model` 30/30, Konsist 10/10.
- Known risk or unresolved issue: whether the real `fecha`, `hora` and `posicion` cells are text or
  typed values is unknown until `apps-script-read-endpoint` reads them. Behavior on a `Jams`/tab
  mismatch is undecided (for `catalog-repository-cache`).
- Next best step: validate `sheet-schema-definition`; then `info-screen` once the phone is back.

### Session 029 — 30 September 2026

- Goal: independent validation of `sheet-schema-definition`.
- Completed: validator verdict **accept**; status set to `accepted`; the stale "import the seed"
  note replaced with the user's reported hand check. The former top blocker is closed.
- Verification run (by the validator): gate exit 0 with three `wired`; `Lineup.kt` diff KDoc-only;
  every field of the 12 domain types checked against the new Type-to-Sheet mapping with no
  remaining mismatch; its own seed checker, independent of the implementer's, conforms on the seed
  and catches a duplicate catalog id and a date tab with no `Jams` row.
- Known risk or unresolved issue: left undefined for the mapper slice (noted on
  `catalog-repository-cache`): duplicate slot headers, `Nombre(instrumento)` without a space,
  duplicate `Jams.fecha`. Under U1 = B, restoring a guitar slot into `Guitarra 1` shifts a named
  musician from the 1st to the 2nd guitar slot (noted on `admin-adjust-lineup`). Whether the real
  Sheet's `fecha`/`hora`/`posicion` cells are plain text is unknown; the user was advised to format
  them as plain text.
- Next best step: implement `info-screen` on the Pixel 5.

### Session 030 — 30 September 2026

- Goal: implement `info-screen` (spec `docs/specs/info-screen.md`, with the user's approvals: copy
  table verbatim, Koin 4.1.1 and `startKoin` now, copy in Kotlin, the admin notice, build-logic
  deferred to `build-logic-conventions`).
- Completed:
  - `:feature:info` (`settings.gradle.kts`, `feature/info/.gitignore`, `build.gradle.kts`):
    `SocialLink`, `InfoUiModel`, `InfoCopy`, `InfoPresenter`, `InfoScreen`, `di/InfoModule.kt`;
    tests `InfoPresenterTest` and `InfoModuleTest`.
  - `:core:ui`: `ExternalLinkOpener` (`com.bbbjam.core.ui.link`).
  - `:app`: `BluesJamApp`, `di/AppModule.kt`, `link/IntentLinkOpener.kt`, manifest
    `android:name`, `MainActivity` shows Info; `PlaceholderScreen.kt` and `placeholder_title`
    deleted. Catalog: `koin` 4.1.1, `koin-bom`, `koin-core`, `koin-android`, `koin-compose`.
  - Architecture skill: `:core:ui` and `:app` rows, `:feature:info` exists, link-opening bullet,
    build-logic bullet pointing at `build-logic-conventions`, reference feature build file, Koin
    4.1.1 (and why not 4.2), copy in Kotlin, 48dp via `LocalMinimumInteractiveComponentSize`.
    `presenter-pattern.md` names `InfoPresenter`/`InfoPresenterTest` as the first compiled feature
    example.
- Verification run:
  - Baseline `CI=true ./init.sh` exit 0 before any change. `./gradlew ktlintFormat` exit 0 (it
    re-wrapped one call in `InfoPresenter.kt`). `CI=true ./init.sh` exit 0, three `wired`.
    `InfoPresenterTest` 4/4, `InfoModuleTest` 1/1, Konsist 10/10, every other suite unchanged.
  - `:app:dependencies --configuration debugRuntimeClasspath`: Koin 4.1.1; all kotlin-stdlib →
    2.2.10; compose-bom 2025.09.00, Compose 1.9.1, material3 1.3.2; lifecycle 2.9.3. Lint adds one
    `NewerVersionAvailable` (koin-bom 4.2.2).
  - Failure demonstrations, each restored and SHA-1 checked (`sha1sum -c` OK on all three files):
    m.youtube URL → `each link row opens exactly its url` fails with expected/actual URL lists;
    `linkError` never set → `a link that cannot be opened…` fails, `No value produced in 3s`;
    `import com.bbbjam.MainActivity` in `InfoModule.kt` → Konsist `feature-imports-app` violated.
  - Spec greps on `feature/info/src/main` clean (the `AM` pattern only hits `INSTAGRAM`).
  - Pixel 5, manual: cold start, empty crash/AndroidRuntime logs; each link tapped from
    `uiautomator` coordinates gave `act=android.intent.action.VIEW` for `www.instagram.com`,
    `www.youtube.com` and `linktr.ee` (Chrome, YouTube app, Chrome); back returned to the same
    `MainActivity` record each time (Instagram and YouTube needed a second back for the page modal and
    YouTube's own Home). Admin notice shown, no activity started. Rows and admin entry are 48dp
    clickable nodes. Screenshots and dumps in the session scratchpad only.
- Known risk or unresolved issue:
  - Link `onClickLabel`s are not verified on device: `uiautomator` does not export action labels,
    and turning TalkBack on through `adb settings` was refused by the permission system (settings
    confirmed unchanged). A validator with TalkBack or an instrumented semantics test can close it.
  - The YouTube link opens a channel named "Radio Hideaway"; the row says only YouTube /
    youtube.com. Confirm with the user that this is the channel to show.
  - With the insets inside the scroll (spec Decision 5), scrolled content passes under the
    transparent status bar (the clock overlaps a heading mid-scroll). As specified; `bottom-navigation`
    may want a status-bar scrim or top inset outside the scroll.
  - Opening the links left two tabs in the phone's Chrome; no setting was changed.
- Next best step: independent validation of `info-screen`; then `build-logic-conventions`.

### Session 031 — 30 September 2026

- Goal: independent validation of `info-screen`.
- Completed: validator verdict **accept**; status set to `accepted`. The first `:feature:*` module
  is in, with Koin 4.1.1 started in `:app` and the approved copy.
- Verification run (by the validator): gate exit 0 with three `wired`, Konsist 10/10 now checking a
  real feature module; `:feature:info` tests 5/5 rerun; dependency report Koin 4.1.1 only,
  kotlin-stdlib 2.2.10 only; 23/23 copy strings match the approved table by script; its own probes
  caught a changed copy word, a feature→`:app` build dependency, and two wrong admin-entry
  behaviours; on the Pixel 5 the Linktree and YouTube intents opened and back returned, and the
  admin notice appeared.
- Known risk or unresolved issue:
  - **Gate gap:** an amber role or `MaterialTheme.colorScheme` in a screen passes the whole gate;
    D-17 is enforced only by per-spec greps. Proposed as a Konsist rule for
    `next-jam-read-only-list` (needs the user's approval).
  - Content scrolls under the transparent status bar; noted on `bottom-navigation`.
  - Link click labels verified on the JVM model and by code reading, not on device.
  - The YouTube link opens a channel named "Radio Hideaway"; recorded in `docs/info-content.md`
    for the user to confirm.
- Next best step: plan `build-logic-conventions`.

### Session 032 — 30 September 2026

- Goal: plan `build-logic-conventions`.
- Completed: `docs/specs/build-logic-conventions.md`, proven on throwaway clones: an included
  `build-logic` with six Kotlin convention plugins, detekt/ktlint kept root-applied, `init.sh`
  unchanged; task plans, dependency sets, 20 test classes and the debug APK (392 non-META-INF
  entries by SHA-1) identical before and after; the Pixel 5 launches unchanged. The user
  **approved** the new Konsist rule `build-file-applies-convention` (10 → 11).
- Known risk or unresolved issue: the Kotlin inside `build-logic` is not linted (outside the root
  build); the first build on a fresh clone is ~30 s slower once; Android Studio sync not tried.
- Next best step: the implementer runs the spec.

### Session 033 — 30 September 2026

- Goal: implement `build-logic-conventions` (spec `docs/specs/build-logic-conventions.md`; the user
  approved the Konsist rule `build-file-applies-convention`, 10 → 11).
- Completed:
  - `build-logic/settings.gradle.kts` (repositories as the root, `FAIL_ON_PROJECT_REPOS`, catalog
    `libs` from `../gradle/libs.versions.toml`), `build-logic/convention/build.gradle.kts`
    (`kotlin-dsl`, AGP/KGP `compileOnly`, six registrations), `build-logic/convention/.gitignore`
    (`/build`), `ProjectExtensions.kt` and the six `*ConventionPlugin` classes.
  - `settings.gradle.kts`: `includeBuild("build-logic")` first in `pluginManagement`. Catalog:
    `targetSdk = "37"`, `android-gradlePlugin`, `kotlin-gradlePlugin`.
  - Module files converted: `core/model`, `konsist-test`, `core/data`, `core/ui`, `feature/info`,
    `app`, as the spec's Expected File Changes.
  - `ModuleIsolationTest`: `build-file-applies-convention` and a KDoc paragraph on the build-file
    rules.
  - Architecture skill, Build Conventions: convention plugins table and rules, rewritten plugin /
    SDK / Java / presenter bullets, Isolated Projects note and the unlinted `build-logic` gap,
    reference feature build file, Konsist at 11 rules, template comment; `:konsist-test` row.
- Verification run (logs in the session scratchpad, `impl-blc/`):
  - Baseline on untouched HEAD `095c88b`: `CI=true ./init.sh` exit 0, three `wired`, Konsist 10.
  - `./gradlew ktlintFormat` exit 0 (no change). `CI=true ./init.sh` exit 0, three `wired`,
    `ModuleIsolationTest` `tests="11" failures="0"`, 20 result files with `failures="0"`.
    `build-logic` compiles with no `w:` line.
  - Spec item 2 grep over `*/build.gradle.kts */*/build.gradle.kts`: no output, exit 1.
  - Zero behaviour change, clean `./gradlew build` before (HEAD) and after, same capture script:
    byte-identical `check --dry-run` (353 lines) and `build --dry-run` (590) plans,
    `buildEnvironment`, merged manifests, AAR names, APK entry list (466) and SHA-1 of all 392
    non-`META-INF` entries, and 15 of 22 dependency reports (all `:core:*`, `:konsist-test`, `:app`
    `debugCompileClasspath`). The other seven (`:app` runtime ×3, `:feature:info` ×4) differ in
    order only and are identical as sorted coordinate sets. Test classes identical; only
    `ModuleIsolationTest` 10 → 11 tests.
  - Failure demonstrations, `./gradlew :konsist-test:test` exit 1 each, each file restored by `cp`
    and SHA-1 checked: `core/data` at its HEAD content → `build-file-applies-convention` violated 7
    times ("applies no bluesjam.* convention plugin", ":2 applies a plugin directly…", ":7 sets
    'compileSdk'…"); `feature/info` with `bluesjam.android.presenter` → "must apply
    bluesjam.android.feature (applies [bluesjam.android.presenter])"; `core/ui` with
    `defaultConfig { minSdk = 26 } // targetSdk…` → one violation, ":7 sets 'minSdk'" (the comment
    word is ignored); `core/data/build.gradle.kts` moved out → "is missing";
    `implementation(project(":feature:info"))` in `core/data` → `build-file-project-deps` still
    fails on the new file shape.
  - Timings, `CI=true ./init.sh` seconds, before / after: warm 7, 7 / 7, 7; after `./gradlew clean`
    48 / 40; one module build file edited (configuration cache miss) 20 / 14; one convention source
    edited — / 18. Single runs on a shared machine; read as "no slower", not as a speed-up.
  - Pixel 5 (API 34), manual: `./gradlew :app:installDebug`; the installed `base.apk` has the same
    SHA-1 as `app-debug.apk`; `am start -W` `Status: ok`, `LaunchState: COLD`, 872 ms; crash buffer
    and AndroidRuntime log empty; Info drawn unchanged (screenshot in the scratchpad). No device
    setting changed.
- Deviations: the four Android module files were converted in one step and built together, not one
  build per file (the two JVM modules were built individually); the result is the same.
- Known risk or unresolved issue:
  - `build-logic` Kotlin is not linted by detekt/ktlint and not counted by `init.sh` (spec
    Decision 3, left for a later slice with the user's say).
  - A fresh clone pays for compiling `build-logic` once (planner measured ~30 s); Android Studio
    sync and opening `build-logic` standalone were not tried.
  - `build-logic/.kotlin/` (Kotlin session dir, empty after a build) is not ignored, the same as the
    root `.kotlin/` today.
  - With `core.autocrlf=true`, `git checkout -- <file>` rewrites LF files as CRLF; restore probes by
    copying the saved bytes, and check with `sha1sum`.
- Next best step: independent validation of `build-logic-conventions`.

### Session 034 — 30 September 2026

- Goal: independent validation of `build-logic-conventions`.
- Completed: validator verdict **accept**; status set to `accepted`. Orchestrator follow-up:
  `.kotlin/` added to the root `.gitignore` (the Kotlin daemon writes error logs there, at the root
  and in `build-logic/`; the root gap predated this slice).
- Verification run (by the validator): gate exit 0 with three `wired`, Konsist 11/11; against its
  own clean clone of HEAD, plans, `buildEnvironment`, the APK's non-META-INF entries by SHA-1 and
  dependency coordinate sets identical; its probes showed the new rule catching five evasions,
  the presenter convention being load-bearing, and `build-file-project-deps` still working.
- Known risk or unresolved issue: the rule `build-file-applies-convention` misses backtick plugin
  ids, `pluginManager.apply` / `plugins.apply`, and `java { toolchain }` — a hardening needing the
  user's approval (gate change). The Kotlin inside `build-logic` is not linted.
- Next best step: `apps-script-read-endpoint` — plan it; deploying the script is the user's step.

### Session 035 — 1 October 2026

- Goal: implement the repository half of `apps-script-read-endpoint` (spec
  `docs/specs/apps-script-read-endpoint.md`, with the user approvals U2–U6 and U1 copy-paste).
- Completed:
  - `backend/apps-script/`: `appsscript.json` (P8), `src/Normalize.js`, `src/Catalog.js`,
    `src/Code.js` (guarded `module.exports`, P1/P6), `.gitignore` (`.clasp.json`,
    `.clasprc.json`, `node_modules/`, `*.local.json`), `README.md` (copy-paste deployment as the
    primary path, clasp optional and noted as not ready for this layout, redeploy-as-new-version,
    live check commands), `tools/check-response.js`, and the tests: `test/normalize.test.js` (8),
    `test/catalog.test.js` (14), `test/router.test.js` (11), with helpers `load.js`, `csv.js`,
    `contract.js`, `edge-input.js`.
  - `docs/apps-script-api.md` (contract, errors, HTTP-200 and redirect notes, quotas) and
    `docs/api-samples/catalog-seed.json` / `catalog-edge.json`, generated once from the builder,
    reviewed against P4, and from then on compared by the tests.
  - Docs: `sheet-schema.md` (**Reading cells**: catalog display text and raw `songsterr_id`;
    jam normalization now named for `apps-script-jams-read-endpoint`; **Mapper rules**: the
    endpoint/mapper split), `technical-discovery.md` (Deployment and Operations, Testing),
    `risks-and-open-questions.md` (cell types, drafts, assumption 6, research task), the
    architecture skill (`backend/apps-script` row, one **Where Each Piece Goes** line), `AGENTS.md`
    (optional-doc line).
- Verification run (logs in the session scratchpad):
  - Baseline on untouched HEAD `3d41000`: `CI=true ./init.sh` exit 0, three `wired`.
  - `node --test backend/apps-script/test/*.test.js`: exit 0, 33 tests, 0 fail.
  - Failure demonstrations, each probe restored from a saved copy with the SHA-1 checked:
    `textCell` without `.trim()` → 5 of 33 fail (`+ '  Crossroads  ' - 'Crossroads'`); one title
    changed in `catalog-seed.json` → the seed test fails; a `config` route reading `Config` →
    4 router tests fail, including `passphrase leaked: {"schemaVersion":1,"rows":[["clave","valor"],
    ["passphrase","s3cret"]]}` and `Code.js contains "Config"`; `readCatalog_` also calling
    `getSheets()` → 3 fail (`accessed getSheets,getSheetByName`). The checker exits 1 on a copy
    with a missing key and a numeric value, on an HTML page and on an error body; 0 on both
    samples; 2 with no argument. One real failure while writing: the doPost guard caught a
    comment in `Code.js` that mentioned doPost; reworded.
  - Quotas read from Google's page (last updated 3 September 2026) on 1 October 2026: 6 min per
    execution, 30 simultaneous executions per user, no daily cap listed for web apps.
  - `./gradlew ktlintFormat` exit 0; `CI=true ./init.sh` exit 0, three `wired`, the 20 test
    result files identical to the baseline in suite names and counts. No Gradle, Kotlin, Konsist
    or `init.sh` change. (No Kotlin changed, so Gradle may have reused up-to-date test results.)
- Deviations: two extra test helpers not listed in the spec — `load.js` reproduces Apps Script's
  shared global scope in Node (the files call each other as globals), and `edge-input.js` holds the
  edge input so the sample could be generated from the same data the test uses. Extra tests
  beyond T1–T3: the files run in one `vm` context with no `module`, a manifest guard, and no
  `doPost`/`passphrase` in `src/`. The README saves live responses under
  `backend/apps-script/`, where `*.local.json` is ignored (the spec's command would have saved it at
  the root, which ignores nothing of the kind). `unknown_resource` does not echo the requested value.
- Remaining, for the user (the Google account is required):
  1. Deploy by copy-paste as `backend/apps-script/README.md` says, and hand the `/exec` URL over in
     chat (it goes into `local.properties` as `bluesjam.appsScriptUrl`, never committed).
  2. Then, by whoever runs the curl: M1 checker exit 0 on the live catalog; M2 song count against
     the Sheet; M3 a live song with `null` optional fields passes; M4 `resource=config` gives
     `unknown_resource`; M5 one cold call after 30+ idle minutes plus min/median/max of ten warm
     calls (input to the optimistic-update decision in `admin-add-song-to-setlist`). Also report
     whether the real `Catalogo` headers match the eight exactly.
  3. Only then set `passing` and record M1–M5, attributed to whoever ran them.
- Known risk or unresolved issue:
  - Nothing has run on Apps Script itself: the `vm` test reproduces its shared scope, but V8 on
    Google's side, the consent screen and the redirect are unobserved until the deployment.
  - The real `Catalogo` may have headers that differ from the eight (`missing_header`) or values
    the mapper will reject; the checker checks shape only.
  - Node tests are outside the gate: a change to `backend/apps-script` can break them with
    `init.sh` still green. Revisit at `apps-script-write-auth`.
  - What an anonymous caller gets when the 30-concurrent limit is hit is not verified.
- Next best step: the user's deployment (step 1 above), then M1–M5, then validation.

### Session 036 — 1 October 2026

- Goal: deploy `apps-script-read-endpoint` and run the live checks.
- Completed: the user deployed the script by copy-paste and handed over the `/exec` URL, stored in
  the git-ignored `local.properties` (`bluesjam.appsScriptUrl`). Live checks M1–M4 pass: the
  checker accepts the catalog (100 songs), `config` returns `unknown_resource`, and every live
  song with null optional fields passes. A data check on the live body found no invalid id, key or
  enum value. Status set to `passing`.
- Finding: **latency is ~2.5 s per call warm** (min 2.10, max 4.51 s over ten calls). That supports
  the plan to serve reads from the Room cache and refresh in the background, and makes optimistic
  writes important.
- Known risk or unresolved issue: a true cold-start call (after 30+ idle minutes) was not measured;
  the first observed call took 2.96 s. tempo, tags, difficulty and songsterrId are empty for all
  100 songs — the week-5 assistant needs at least tags and tempo.
- Next best step: independent validation of `apps-script-read-endpoint`.

### Session 037 — 1 October 2026

- Goal: independent validation of `apps-script-read-endpoint`.
- Completed: first verdict **revise** (docs only): three durable docs and this file's header still
  said latency was unmeasured and the feature `in_progress` — the orchestrator had recorded the live
  evidence without updating them. Repaired; second verdict **accept**; status `accepted`.
- Verification run (by the validator): Node 33/33, gate green; live checks repeated independently
  (catalog OK, every odd `resource` value refused, nothing from Config, 8 keys per song); its own
  code probes caught; the script id is absent from the tree and the git history.
- Known risk or unresolved issue: a true cold call after 30+ idle minutes is still unmeasured.
- Next best step: plan `apps-script-jams-read-endpoint`.

### Session 038 — 1 October 2026

- Goal: record the user's decision on unused catalog fields.
- Completed: **D-20** — tempo, tags, difficulty and songsterrId are not used in the MVP; they stay
  optional in the schema, the endpoint contract and the domain model. `song-detail-screen` no
  longer shows them; `songsterr-browser-link` is `blocked` until the user brings it back.
  Recorded in the bitácora, START-HERE, CONTEXT.md, DESIGN.md, the design prompt, the risks doc and
  `feature_list.json`; decision range now D-01 … D-20.
- Known risk or unresolved issue: the phase 2 assistant will choose from the catalog without
  tags or tempo ("slow blues", "arrancar lento y subir" cannot be filtered by data yet).
- Next best step: plan `apps-script-jams-read-endpoint`.

### Session 039 — 1 October 2026

- Goal: implement the repository half of `apps-script-jams-read-endpoint` (spec
  `docs/specs/apps-script-jams-read-endpoint.md`, with the user approvals A1–A4).
- Completed:
  - `backend/apps-script/src/Normalize.js`: `ContractError` and the header matcher `mapColumns`
    moved in from `Catalog.js`; new `isDateValue`, `isoDateCell`, `timeCell` (display first,
    zero-padded `HH:MM`, typed values formatted in the spreadsheet's zone). `Catalog.js` now calls
    `mapColumns`; the 33 existing tests passed before any test file was touched.
  - `src/Jams.js` (new): `buildJams`, `buildSetlist`, the header tables, the draft rule (exact
    `PUBLICADA` after trimming, fail closed, the tab never requested otherwise), the ISO-date guard,
    `duplicate_date`, and per-jam `setlistError` (A2). `src/Code.js`: route `jams` →
    `readJams_`, which uses only `getSheetByName` and `getSpreadsheetTimeZone`.
  - Tests: `normalize.test.js` +9 (T4), `jams.test.js` new (21, T5 and the checker),
    `router.test.js` +5 (T6) with three existing tests extended; helpers `format.js`
    (`Utilities.formatDate` stand-in on `Intl`, `zonedDate`) and `jams-edge-input.js`; `load.js`
    loads four files. `contract.js`: `checkJamsResponse` (draft rule always, formats with
    `strict`). `tools/check-response.js`: dispatches on `jams`/`songs`, `--strict`, jams summary.
  - Samples `docs/api-samples/jams-seed.json` and `jams-edge.json`, generated once from the
    builder, reviewed by eye, then only compared.
  - Docs: `apps-script-api.md` (the `jams` section, draft rule, per-jam errors, routes),
    `sheet-schema.md` (**Reading cells** normalization, **Mapper rules**: the endpoint's half of
    the mismatch, the draft rule, slot headers detected per jam), `risks-and-open-questions.md`
    (cell types settled, draft data settled for anonymous reads, mismatch script half settled),
    `technical-discovery.md` (tabs read per call; latency pending L5), `user-and-access-model.md`
    (server-side withholding), `backend/apps-script/README.md` (layout, four-file first deploy,
    the redeploy steps for this slice, the A3 test-jam steps, live checks L1–L5 with `$URL` read
    from `local.properties`).
- Verification run (logs in the session scratchpad):
  - Baseline on untouched HEAD `9f2ce59`: `CI=true ./init.sh` exit 0, three `wired`, 20 result files.
  - `node --test backend/apps-script/test/*.test.js`: exit 0, 68 tests (normalize 17, catalog 14,
    jams 21, router 16), 0 fail.
  - Failure demonstrations, each restored from a saved copy with the SHA-1 checked: (a) status
    check disabled → 11 of 68 fail, including `draft leaked: {…"songId":"zz-borrador-secreto"…}`
    and `requested 2026-09-26`; (b) ISO guard dropped → 8 fail, including the passphrase-tab test
    `requested Jams,2026-07-25,Config,Catalogo` (a `fecha` of `Config` opens the passphrase tab);
    (c) `timeCell` without padding → 3 fail (`'9:30'` vs `'09:30'`); (d) the checker on a copy of
    `jams-edge.json` whose `BORRADOR` jam carries a setlist → exit 1, `jams[1] has status
    "BORRADOR" but carries a setlist: a draft must be withheld`.
  - `./gradlew ktlintFormat` exit 0; `CI=true ./init.sh` exit 0, three `wired`, the 20 result files
    identical in names and counts. No Gradle, Kotlin, Konsist or `init.sh` change.
- Deviations: `timeCell` also requires minutes ≤ 59 (the spec names only hour ≤ 23), so `21:75`
  passes through as text for the mapper to reject. `isDateValue` also rejects an invalid `Date`,
  which would otherwise make `Utilities.formatDate` throw and fail the whole response.
  `buildSetlist` takes an optional third argument, the tab name, for the error message. A
  non-contract exception from a tab read is not turned into a per-jam error: it stays
  `internal_error`, as for the catalog. The passphrase-tab test now also accepts
  `getSpreadsheetTimeZone` as an access (the catalog-only test still requires exactly
  `getSheetByName`).
- Remaining:
  1. User: redeploy as `backend/apps-script/README.md`, **Redeploy for the jams route**, says:
     paste `src/Normalize.js`, `src/Catalog.js` and `src/Code.js` over their namesakes, add a
     `Jams` file with `src/Jams.js`, save, **Manage deployments → Edit → New version → Deploy**.
     Report the Sheet's time zone, the real `BORRADOR` jams, and whether every past jam is
     `PUBLICADA`.
  2. Orchestrator: L1 (`--strict` on the live jams), L2 (catalog and `config`), L4 (passphrase
     parameter byte-identical), L5 (latency, jam and tab counts; record in
     `technical-discovery.md`).
  3. User and orchestrator: the A3 test jam (add as `BORRADOR` → L3; flip to `PUBLICADA` → L3;
     delete → confirm absent).
  4. Then `passing`, with each item attributed to whoever produced it, then validation.
- Known risk or unresolved issue:
  - Nothing new has run on Apps Script: the real cell types, `Utilities.formatDate` and the
    1899-epoch time path are unobserved until L1. A real `hora` shown in an unusual format falls
    to the raw `Date` path, whose offset behavior on Google's side is unverified; L1 strict would
    flag a wrong `startTime`.
  - Pasting `Normalize.js` without `Catalog.js` (or the reverse) defines `ContractError` twice or
    not at all; the README says to paste both.
  - Latency grows with every published jam (one tab read each); unmeasured until L5.
  - Node tests remain outside the gate.
- Next best step: the user's redeploy (step 1), then L1–L5, then validation.

### Session 040 — 1 October 2026

- Goal: redeploy the jams route and run the live checks.
- Completed: after two attempts that left `Code.gs` on the old version (the deployment kept serving
  "Known: catalog"), the user re-pasted all four files and published Version N; the route table now
  reads "Known: catalog, jams". Live: L1 strict OK on the real jam; L2 catalog and config refusal
  unchanged; L3 the user's test jam was withheld as `BORRADOR`, served with its one row once
  `PUBLICADA`, and gone after deletion; L4 a `passphrase` parameter changes nothing (byte-identical);
  L5 jams warm median 3.06 s. Status `passing`.
- Finding: copy-paste deployment is error-prone — a file can silently stay old. The README now has
  a **Verify the paste** step (one distinctive line per file) before deploying, and a post-deploy
  check that `?resource=config` lists `Known: catalog, jams` (`backend/apps-script/README.md`,
  **Updating the code later** and **Redeploy for the jams route**).
- Finding: the first test entry came back as `2026-01-01` with an empty time — what the cells held
  (cause not established, likely an input slip); plain-text formatting is now strongly recommended
  in the schema.
- Validator verdict **revise** (tests and docs only; the shipped src is correct and live behaviour
  matches). Repaired by the implementer, no file under `backend/apps-script/src/` changed (SHA-1
  `Normalize.js` 129a8a89…, `Jams.js` 9bd5b743…, unchanged), so no redeploy:
  - `normalize.test.js` +1: a raw time `Date.UTC(1899, 11, 31, 0, 0)` (21:00 at a fixed -03:00)
    that formats as `19:43` in Buenos Aires' 1899 offset, with display `21:00:00` / `21:00`, must
    give `21:00`. Probe: raw-Date branch moved before the display regex → exit 1, 1 of 70 fails,
    `actual: '19:43' expected: '21:00'`; restored, SHA-1 equal.
  - `jams.test.js` +1: PUBLICADA with fecha `x2026-07-25` and `2026-07-25b` → `invalid_date`, no
    tab read. Probe: unanchored `/d{4}-d{2}-d{2}/` → exit 1, 1 of 70 fails, readTab calls
    `[ 'x2026-07-25', '2026-07-25b' ]` instead of `[]`; restored, SHA-1 equal.
  - Docs: `technical-discovery.md` jams latency merged (stale "not measured yet" removed; 1 published
    jam, first call 3.97 s, recheck 2.27–2.84 s); `sheet-schema.md` live-test sentence reworded;
    README verify-the-paste steps; L5 evidence line completed.
  - Reruns: `node --test backend/apps-script/test/*.test.js` exit 0, 70/70; `CI=true ./init.sh`
    exit 0, three `wired`, the 20 result files identical to the baseline.
- Next best step: independent re-validation.

### Session 041 — 1 October 2026

- Goal: independent validation of `apps-script-jams-read-endpoint`.
- Completed: first verdict **revise** — the shipped code was correct, but two rules had no test that
  could fail (display-first time reading, the anchored ISO date guard) and three docs were stale or
  misleading. The implementer added two discriminating tests and fixed the docs without touching
  `src/` (no redeploy); second verdict **accept**; status `accepted`.
- Known risk or unresolved issue: the README's paste markers are tied to this version; any later
  `src` change must update them (noted on `apps-script-write-auth`). A true cold call is still
  unmeasured.
- Next best step: plan `catalog-repository-cache`.

### Session 042 — 2 October 2026

- Goal: implement `catalog-repository-cache` (spec `docs/specs/catalog-repository-cache.md`; its
  **User Approvals** win over the body: dependencies and G1 approved, G2 approved, Q1 reject every
  duplicate, **Q2 drop an invalid tempo/difficulty/songsterrId and keep the song**, Q3 30 min /
  every start / 60 s, S1 jams split out).
- Completed:
  - Build: catalog versions `ksp` 2.3.12, `room` 2.8.4, `okhttp` 5.1.0, `kotlinxSerialization`
    1.9.0, `desugarJdkLibs` 2.1.5, `sqlite` 2.6.2 and their libraries/plugins; root `apply false`
    for `kotlin-serialization` and `ksp`; new 7th convention `bluesjam.android.data`
    (`AndroidDataConventionPlugin`); desugaring in `configureAndroidCommon` (every Android
    module); `buildFeatures.buildConfig = true` in the application convention;
    `app/build.gradle.kts` reads `local.properties` into `BuildConfig.APPS_SCRIPT_URL`.
  - `:core:data`: `AppsScriptEndpoint`, `DataFailure`, `Freshness`, `DataScope`;
    `catalog/` (`CatalogRepository`, `CatalogSnapshot`, `RefreshOutcome` + `toLogLine()`,
    `SongIssue`, `RejectedSong`, `DroppedFields`, `CatalogMapper`, `DefaultCatalogRepository`);
    `remote/` (`AppsScriptTransport`, `OkHttpAppsScriptTransport`, `AppsScriptEnvelope`,
    `SongDto`); `cache/` (`BluesJamDatabase`, `CatalogSongEntity`, `SyncStateEntity`,
    `CatalogDao`, `Converters`, entity mapping); `di/dataModule`. `CoreDataMarker` deleted.
  - `:app`: `INTERNET` permission; `appModule` binds `AppsScriptEndpoint`; `BluesJamApp` starts
    `dataModule`, refreshes the catalog once per start and logs the outcome line.
    `ModuleWiringTest` lost its `CoreDataMarker` line (the `JamStatus` line stays).
  - `KeyTest`: `"B "` and `"Bm "` added to the invalid keys.
  - Konsist: 12th rule `data-libraries-only-in-core-data` (no `okhttp3.`, `androidx.room.`,
    `kotlinx.serialization.` import outside `:core:data`).
  - Docs: architecture skill (7th plugin, desugaring everywhere, buildConfig, URL path,
    `:core:data` layout, pins, Room JVM tests, 12 Konsist rules, the data-library rule),
    `apps-script-api.md` (client wiring and timeouts; `setlistError` display now
    `jams-repository-cache`'s), `sheet-schema.md` (Reading cells and a `Catalogo` **Mapper rules**
    table with Q1 and Q2; the jam rules under their own heading for `jams-repository-cache`),
    `technical-discovery.md` (data stack, freshness policy, JVM Room testing),
    `risks-and-open-questions.md` (seed fixtures done for the catalog; the jams items moved to S1).
- Verification run (logs in the session scratchpad):
  - Baseline on untouched HEAD `b295443`: `CI=true ./init.sh` exit 0, three `wired`, 20 files.
  - `./gradlew ktlintFormat` exit 0, then `CI=true ./init.sh` exit 0 (cold 1 m 19 s), `konsist:
    wired`, `detekt: wired`, `ktlint: wired`. 29 result files, 0 failures: the 20 baseline files
    identical in names and counts except `ModuleIsolationTest` 11 → 12 (`ModuleWiringTest` 1,
    `KeyTest` 3), plus `AppsScriptEndpointTest` 3, `FreshnessTest` 4, `CatalogDaoTest` 5,
    `CatalogMapperTest` 12, `DefaultCatalogRepositoryTest` 14, `RefreshOutcomeTest` 2,
    `DataModuleTest` 1, `EnvelopeTest` 11, `OkHttpAppsScriptTransportTest` 6. `:core:data` tests
    rerun 5 times (`--rerun`): 58/58 each. No baseline, `ignoreFailures`, `@Suppress` or rule
    disable added.
  - Lint: no errors; `:app` 6 `GradleDependency` + 8 `NewerVersionAvailable` warnings (the pins).
  - `:app:dependencies` (debug runtime): kotlin-stdlib 2.2.10 (every request resolves to it;
    release runtime too), OkHttp 5.1.0, serialization 1.9.0, coroutines 1.9.0, Room 2.8.4, Koin
    4.1.1. `buildEnvironment`: one KGP (2.2.10), one AGP (9.4.1), KSP 2.3.12.
  - Failure demonstrations, each an edit of an existing file, restored with the SHA-1 checked:
    Konsist (`import okhttp3.OkHttpClient` in `InfoPresenter.kt` → "Assert
    'data-libraries-only-in-core-data' was violated (1 time)"); desugaring off →
    `:core:data:lintDebug` 14 `NewApi` errors (`java.time.Duration#ofSeconds`,
    `Clock#systemUTC`, …); duplicate-id rule weakened → `every valid row sharing an id is
    rejected` fails; Q2 inverted (`InvalidTempo` rejects) → `an invalid tempo drops the field
    and keeps the song` fails (expected the song, was `[]`); `Key` accepting a trailing space →
    `KeyTest` fails on `"B "`. Details in `feature_list.json`.
  - URL hygiene: `git grep -E 'script\.google\.com/macros'` empty; no new file holds the URL;
    `BuildConfig` checked to hold an `https` URL without printing it.
  - Optional manual live check (outside the gate): curl of the catalog route, URL read from
    `local.properties` in the shell: 200 after one redirect, 2.70 s, checker OK on 100 songs; a
    Python approximation of the required-field rules found nothing to reject. The Kotlin mapper
    was not run on the live body.
- Deviations from the spec body, and why:
  - Q2 changes the outcome shape: `SongIssue` (with `rejectsSong`) replaces `RejectionReason`,
    `RejectedSong.issues` replaces `reasons` (it lists every issue of the row, as Scenario 4
    expects for `sin-tono`), and `DroppedFields` plus `RefreshOutcome.Updated.dropped` report
    the kept songs whose optional values were dropped.
  - `OkHttpAppsScriptTransport` takes the URL string (`AppsScriptEndpoint.url`, internal) instead
    of the endpoint, because `AppsScriptEndpoint` only accepts `https` and MockWebServer serves
    `http`. The https rule has its own test.
  - `sync_state` is written with `@Insert(onConflict = REPLACE)`, not `@Upsert`: Room's upsert
    recognizes the conflict by the exception message, which the stub
    `android.database.SQLException` of JVM tests drops (7 repository and 2 DAO tests failed with a
    bare `SQLException` until this changed). Same behavior on device for a one-row-per-resource
    table.
  - The background-refresh decision runs on the first snapshot of each collection (not in a
    separate `onStart` read), so it uses the same `sync_state` row it emits.
  - The test JVM prints a "restricted method System::loadLibrary" warning for the bundled SQLite
    driver; harmless today, not silenced.
- Remaining before `passing` — the Pixel 5 check (not connected: `adb devices` empty). With
  `ADB="$LOCALAPPDATA/Android/Sdk/platform-tools/adb.exe"` and the URL in `local.properties`:
  1. `./gradlew :app:installDebug`.
  2. `$ADB logcat -c`, then `$ADB shell am start -W -n com.bbbjam/.MainActivity` (record
     `TotalTime`), wait about 10 s, `$ADB logcat -d -s BluesJam`: expect `catalog refresh: updated
     N songs, R rejected, D with dropped fields` (N about 100). `$ADB logcat -d -b crash` and
     `$ADB logcat -d -s AndroidRuntime` empty. This covers `INTERNET`, Koin's `Context` for the
     database, and the desugared `Clock`/`Instant` path (the APK is built for minSdk 24, so its
     java.time calls go through the desugared library on API 34 too).
  3. `$ADB shell am force-stop com.bbbjam`, then `$ADB exec-out run-as com.bbbjam cat
     databases/bluesjam-cache.db > cache.db` (plus `-wal`/`-shm` if present). With Python
     `sqlite3`: `catalog_song` has N rows; the `sync_state` row `catalog` has `fetched_at` set
     and `failure` NULL.
  4. `$ADB shell cmd connectivity airplane-mode enable` (or Wi-Fi and data off by hand),
     `$ADB logcat -c`, relaunch: expect `catalog refresh: failed Offline`, no crash. Force-stop
     and pull again: still N rows, the same `fetched_at`, a newer `attempted_at`, `failure` =
     `Offline` (so `isStale` is true: what a staleness indicator would show).
  5. `$ADB shell cmd connectivity airplane-mode disable`.
  6. Record cold start, the log lines and the row counts here (never the URL); then `passing` and
     validation.
- Known risk or unresolved issue:
  - The device path is unproven: framework SQLite (tests use the bundled driver), the `INTERNET`
    permission, `androidContext` → `Context` for Room, a real redirect from the app.
  - The pins hold kotlin-stdlib at 2.2.10; a Kotlin upgrade must move OkHttp, serialization and
    Koin together. KSP 2.3.x may later demand a newer KGP.
  - A `tempo`/`dificultad` cell typed in NFD Unicode would not match and would be dropped (Q2).
  - Rejections and drops are only in the log line; no admin surface shows them yet.
  - The 45 s call timeout is an estimate; a cold Apps Script start is unmeasured.
  - `combine` over two Room flows can emit once with the new songs and the old `fetchedAt` for an
    instant after a replace; never a partial catalog.
- Next best step: run the device check above, then independent validation.

### Session 043 — 2 October 2026

- Goal: the pending device check of `catalog-repository-cache`.
- Completed (orchestrator, Pixel 5 API 34, user consented to airplane mode): online the app
  fetched 100 songs, 0 rejected, 0 dropped, no crash; the on-device Room database held 100 rows and
  a clean `sync_state`. In airplane mode the app logged `failed Offline`, kept the 100 rows and the
  same `fetched_at`, and recorded the failure for the staleness indicator. Airplane mode restored.
  Status `passing`.
- Next best step: independent validation.

### Session 044 — 2 October 2026

- Goal: independent validation of `catalog-repository-cache`.
- Completed: validator verdict **accept**; status `accepted`. The app now reads the real catalog
  (100 songs) and keeps it offline.
- Verification run (by the validator): gate green, Konsist 12/12, 58 data tests rerun; five probes of
  its own (Q2 both directions, cache wiped on failure, empty list before the cache, error envelope
  as empty catalog) all caught; Pixel 5 reinstall fetched 100 songs; no URL in tree or history.
- Known risk or unresolved issue (moved to `jams-repository-cache`'s notes): unhandled non-IO
  exceptions in the refresh coroutines could crash the app; the data-libraries Konsist rule is
  import-only (the compile classpath backs it up except possibly for serialization-core).
- Next best step: plan `jams-repository-cache`.

### Session 045 — 2 October 2026

- Goal: implement `jams-repository-cache` (spec `docs/specs/jams-repository-cache.md`; its **User
  Approvals** win over the body: D1 sealed `Setlist` and `DataFailure.Storage` approved, **P4 drop
  only the bad row**, G1 the 13th Konsist rule approved, P1, P2, P3, P5, P6, P7, P8 as recommended).
- Completed (all seven spec tasks; no split was needed):
  - `:core:model`: new `Setlist` (`Available(songs, droppedRows)`, `Withheld`,
    `Unavailable(SetlistProblem)`) and `SetlistProblem`; `Jam.setlist: Setlist`, the positions rule
    moved to `Setlist.Available` (≥ 1, unique, ascending, gaps allowed; an empty `Available` with
    dropped rows is rejected) and `Jam` rejects a published jam with a withheld setlist. `JamTest`
    rewritten for P4 (gaps now build), new `SetlistTest`.
  - `:core:data`: `remote/JamDto.kt` (`JamDto`, `SetlistRowDto`, `SlotsDto`, `SetlistErrorDto`),
    `Resources.JAMS`; `jams/` (`JamsRepository`, `JamsSnapshot`, `JamCalendar`,
    `JamsRefreshOutcome` + `toLogLine()`, `JamIssue`/`RejectedJam`, `SetlistIssue`/`SetlistRowIssue`,
    `JamsMapper`, `SetlistMapper`, `DefaultJamsRepository`); `cache/` (`JamEntities.kt` with four
    entities, the `jam_song_resolved` view and `JamWithChildren`, `JamsDao`, `JamCacheMapping.kt`,
    `SyncStates.kt` with the helpers both repositories share); `BluesJamDatabase` version 2;
    `DataFailure.Storage`; `DataScope.create` with a `CoroutineExceptionHandler`;
    `DefaultCatalogRepository` gets the same storage and mapping handling (D5); `dataModule` binds
    `JamCalendar` (Buenos Aires), `JamsDao`, `JamsRepository` and the reporting `DataScope`.
  - `:app`: `BluesJamApp` refreshes catalog and jams concurrently, logs both lines and then `jams
    cache: upcoming …, past …, songs … (… from catalog)`; its scope has an exception handler.
  - Konsist: 13th rule `data-libraries-only-in-core-data-qualified`.
  - Tests: `JamsMapperTest` 19, `JamsDaoTest` 5, `DefaultJamsRepositoryTest` 19,
    `JamsRefreshOutcomeTest` 3, `DataScopeTest` 1, `SetlistTest` 5; `DefaultCatalogRepositoryTest`
    +3 (storage explicit, storage background, mapper exception), `FreshnessTest` (Storage
    round-trip), `DataModuleTest` (jams repository and Buenos Aires calendar), `Fixtures` (jams
    body, jams sample, seed CSV reader).
  - Docs: `docs/domain-model.md` (Setlist states, positions under P4, Buenos Aires day, past slots,
    held-back jams), `CONTEXT.md` (withheld, unavailable), `docs/sheet-schema.md` (jam Mapper rules
    now enforced, with a rules table and P1–P8; `posicion`, `Otros` and `Jam.setlist` rows),
    `docs/risks-and-open-questions.md` (`setlistError` display, jam fixtures and the midnight
    boundary settled), `.claude/skills/architecture/SKILL.md` (model types, jams layout, Room v2,
    the catch rule, 13 Konsist rules).
- Verification run (logs in the session scratchpad, `s045/`):
  - Baseline on untouched HEAD `c01a5f2`: `CI=true ./init.sh` exit 0, three `wired`, 29 files.
  - `./gradlew ktlintFormat` exit 0, then `CI=true ./init.sh` exit 0, `konsist: wired`, `detekt:
    wired`, `ktlint: wired`; 35 result files, 0 failures (see Current Verified State).
    `:core:data` + `:core:model` with `--rerun` five times: 145/145 each. Lint: `:core:data` no
    issues; `:app` the same 14 pin warnings. No baseline, `ignoreFailures`, `@Suppress` or rule
    disable; no catch of `Exception`, `RuntimeException`, `IllegalStateException` or `Throwable`.
  - Robustness red → green: with `DefaultCatalogRepository.kt` still the HEAD blob, the two new
    storage tests failed (`SQLiteFullException` thrown from `refresh()`; the background one escaped
    the refresh); after the fix, 17/17.
  - Failure demonstrations (each an edit of an existing file, restored with the SHA-1 checked):
    Konsist G1 (a qualified `kotlinx.serialization.KSerializer` typealias in `InfoPresenter.kt` →
    "Assert 'data-libraries-only-in-core-data-qualified' was violated (1 time)"); duplicate-date
    rule off → 8 tests fail; P4 "blank the whole setlist" → 3 fail; P4 "renumber" → `expected:<[1,
    3]> but was:<[1, 2]>`; a draft mapped to its setlist → `expected:<[Withheld, Withheld,
    Withheld]> but was:<[Available(…`. Details in `feature_list.json`.
  - Pixel 5 (API 34): the installed accepted build's database was `user_version` 1 with 100
    songs; `./gradlew :app:installDebug` upgraded it (first install time unchanged). Online: cold
    start 797 ms, `jams refresh: updated 1 jams, 0 rejected, 0 setlist issues, 0 held back`,
    `catalog refresh: updated 100 songs, 0 rejected, 0 with dropped fields`, `jams cache: upcoming
    none, past 1, songs 13 (13 from catalog)`; crash buffer and AndroidRuntime empty. Pulled
    database: `user_version` 2, `jam` 1, `jam_song` 13, `jam_slot` 91, `jam_extra` 0,
    `catalog_song` 100, `sync_state` `catalog` and `jams` with `fetched_at` set. Offline (airplane
    mode on through adb, with the user's consent): cold start 745 ms, both refreshes `failed
    Offline`, the `jams cache:` line unchanged, no crash; same rows, same `fetched_at`, newer
    `attempted_at`, `failure` `Offline`. Airplane mode then disabled: `airplane_mode_on` = 0.
  - URL hygiene: no tracked or new file and no log holds the URL.
- Deviations from the spec body, and why:
  - P4 (user approval) replaces the body's "any bad row makes the setlist `INVALID_ROWS`": a bad
    row is dropped and counted in `Setlist.Available.droppedRows`; `PositionGap` does not exist
    (gaps are allowed). Duplicate positions drop **every** row that shares a parsed position,
    valid or not, like P2 for dates, so the mapper never guesses which row owns a write identity.
  - Issues: `SetlistIssue` is a sealed type (`DraftSetlistIgnored`, `SetlistMissing`,
    `SetlistError(code)`, `RowIssues(index, issues)`) and `SetlistRowIssue` carries `dropsRow`.
    `MalformedExtraParticipant` holds no entry text, because an `Otros` entry is a person's name and
    log lines never hold names. A draft that arrives with a `setlistError` is reported as
    `DraftSetlistIgnored` too. Script `setlistError`s are counted as setlist issues in the log.
  - The mapper's output pairs each `Jam` with `slotColumns` (`MappedJam`), the column index the
    cache keeps for each slot, because `Lineup` cannot tell which guitar column a lone guitar is.
  - Both repositories take an optional `mapper` constructor parameter (default the real mapper) so
    the "mapper exception → `InvalidResponse`" path is tested; `dataModule` still passes four.
  - The catalog repository's private freshness helpers moved to `cache/SyncStates.kt`;
    `DefaultCatalogRepositoryTest`'s existing 14 test bodies are unchanged (its `repository()`
    helper now passes a delegating DAO that can fail on demand).
  - The `jams cache:` line counts "from catalog" as setlist songs whose id is in the cached catalog
    (computed in `:app`), since the domain `JamSong` does not say where its title came from.
- Known risk or unresolved issue:
  - The read Flows still throw on a Room read exception (corrupt file); left to `list-states`.
  - No midnight re-split: a screen open across midnight keeps the old split until it collects again.
  - Rejected jams, dropped rows and held-back jams are visible only in logcat until an admin
    surface exists.
  - The live data has no names, `-` or `Otros`; those paths are proven by `jams-edge.json` only.
  - The last-resort handler logs the throwable; an unforeseen exception message could in theory
    carry request data. Every expected failure is already a typed outcome that never holds the URL.
  - The v1 → v2 upgrade drops the cached catalog too (destructive); the next start refetches it.
- Next best step: independent validation of `jams-repository-cache`.

### Session 046 — 2 October 2026

- Goal: repair `jams-repository-cache` after the validator's `revise` (test and docs only; no device
  rerun needed). Status stays `passing`, awaiting re-validation.
- Completed:
  - F1: `JamsDaoTest` gains `a lone guitar keeps the column it was typed in, Guitarra 2 or Guitarra
    1` (a published jam whose row 1 is `-`/`Pedro` and row 2 `Ana`/`-` under the two guitar
    columns, through the mapper, `jamRows`, `replaceJams` and `observeJams`; the guitar slot's
    `column_index` is 1 and 0, and `toDomain()` equals the mapped jam).
  - F3: the `SetlistRowIssue.DuplicatePosition` KDoc now matches the rule (shared with another row,
    every such row dropped, valid or not).
  - F2 (docs only, rule unchanged): the known limits of
    `data-libraries-only-in-core-data-qualified` are stated in its KDoc and the architecture skill.
- Verification run:
  - Red demonstration: `cache/JamCacheMapping.kt` (sha1 `7ad9c125…`) with `zip(columns)` replaced
    by `DEFAULT_INSTRUMENTS.indexOf(instrument) + occurrence index` (the variant that passed all 108
    tests before) → 109 tests, 1 failed: `expected:<{1=1, 2=0}> but was:<{1=0, 2=0}>`. Restored,
    sha1 `7ad9c125f5fdb9069ef83c898492f546c1729997`.
  - `./gradlew ktlintFormat` exit 0; `CI=true ./init.sh` exit 0, three `wired`, Konsist 13/13, 35
    result files, 0 failures; `:core:model:test :core:data:testDebugUnitTest --rerun` 146/146.
- Next best step: re-validation of `jams-repository-cache`.

### Session 047 — 2 October 2026

- Goal: re-validation of `jams-repository-cache`.
- Completed: validator verdict **accept** after one revise round (a lone guitar's Sheet column was
  not guarded through the cache; now a test proves it, red under an independent mutation). Status
  `accepted`. The app now caches jams and setlists offline with withheld drafts, unavailable
  setlists and dropped rows represented in the domain (D1/P4).
- Known risk or unresolved issue: hardening `data-libraries-only-in-core-data-qualified` against
  names split across lines or with backticks needs the user's approval (limits documented). The
  only jam in the Sheet (2026-07-25) is past, so there is no upcoming jam to show until the user
  adds the next date.
- Next best step: the next ready slice in list order.

### Session 048 — 2 October 2026

- Goal: implement `next-jam-read-only-list` (spec `docs/specs/next-jam-read-only-list.md`, with the
  user approvals C1 copy as written, C2 venue as `lugar`, G1 both D-17 Konsist rules).
- Status: `in_progress`, not `passing`: everything but the device check is done and verified; the
  Pixel 5 (`09281FDD4004U6`) was absent from `adb devices` at three checks during the session, so
  spec steps A and B (and the tab switch on the device) have not run.
- Completed:
  - New `:feature:next-jam` (`feature/next-jam/`, package `com.bbbjam.feature.nextjam`):
    `NextJamCopy`, `JamDateText.kt` (`timeRemaining`, `jamDateLabel`), `NextJamUiModel.kt`,
    `NextJamPresenter.kt` (+ pure `JamsSnapshot.toUiModel(today)`), `NextJamScreen.kt` (public
    `NextJamScreen`, internal `NextJamContent`, a `@Preview`), `di/NextJamModule.kt`; tests
    `JamDateTextTest`, `NextJamPresenterTest`, `NextJamModuleTest`, `FakeJamsRepository`.
  - `:app`: `TemporaryTabs.kt` (Próxima jam first, Info), `MainActivity` draws it,
    `BluesJamApp` adds `nextJamModule`, `app/build.gradle.kts` and `settings.gradle.kts` include
    the module.
  - Konsist 13 → 15: `no-material-theme-outside-core-ui` and `amber-roles-allowlisted`
    (`AMBER_ROLE_ALLOWLIST = mapOf("feature/next-jam" to setOf("key"))`). `:feature:info` and
    `:app` pass both unchanged.
  - Docs: architecture `SKILL.md` (module exists, `TemporaryTabs`, today per snapshot, hand-written
    date names, the two rules with their limits and the allowlist convention, 15 rules),
    `references/presenter-pattern.md` (`NextJamPresenter` compiled; the sketch's
    `SetlistRepository`/catalog lookup superseded), `docs/risks-and-open-questions.md` (phrasing
    settled, ticker still open, venue address per C2).
- Verification run:
  - Baseline on untouched HEAD `62375ac`: `CI=true ./init.sh` exit 0, three `wired`, 35 result
    files, Konsist 13/13.
  - After: `./gradlew ktlintFormat` exit 0; `CI=true ./init.sh` exit 0 (19 s on the last run),
    `konsist: wired`, `detekt: wired`, `ktlint: wired`; 38 result files, 0 failures; the 35
    baseline files identical in names and counts except `ModuleIsolationTest` 13 → 15; new
    `JamDateTextTest` 7, `NextJamPresenterTest` 6, `NextJamModuleTest` 1. Lint `:feature:next-jam`
    "No issues found"; `:app` 0 errors, the same 6 GradleDependency + 8 NewerVersionAvailable.
  - Greps on `feature/next-jam/src/main` and `TemporaryTabs.kt`: no `MaterialTheme`, the only amber
    role is `colors.key` (`NextJamScreen.kt`), no `.dp`, no `Color(`/hex, no `LocalDate.now`,
    `Clock.system` or `.now(`, no tú forms, no "Motivo".
  - Failure demonstrations, each an edit of an existing file, restored, SHA-1 checked (`sha1sum`;
    for tracked `InfoScreen.kt` also `git hash-object` = HEAD blob `550c45b0…`):
    1. `MaterialTheme.colorScheme.primary` (+ import) as the tagline color in `feature/info`
       `InfoScreen.kt` → Konsist 15 tests, 1 failed: "Assert 'no-material-theme-outside-core-ui'
       was violated (1 time). Invalid files: └── File InfoScreen.kt …". Restored `35f1d950…`.
    2. `BluesJamTheme.colors.primaryAction` in `InfoScreen.kt` → 1 failed: "Assert
       'amber-roles-allowlisted' was violated (1 time) … InfoScreen.kt". Restored `35f1d950…`.
    3. `BluesJamColors.slotOpen` (+ import) in `InfoScreen.kt`, the `BluesJamColors.` branch alone
       (`Colors` is capitalized, so `colors.` cannot match) → 1 failed, same rule, InfoScreen.kt.
       Restored `35f1d950…`.
    4. `colors.slotOpen` instead of `colors.key` in `NextJamScreen.kt` (allowlisted module, role not
       allowed) → 1 failed, same rule, NextJamScreen.kt. Restored `bd776f70…`.
    5. Copy: `SETLIST_WITHHELD` "armando" → "preparando" in `NextJamCopy.kt` → 14 tests, 1 failed:
       `expected:<…NotShown(message=La lista de temas se está armando. …)> but was:<…se está
       preparando. …>`. Restored `cde25e42…`.
    6. UTC today: `calendar.today()` → `calendar.now().atZone(ZoneOffset.UTC).toLocalDate()` in
       `NextJamPresenter.kt` → 1 failed (`time remaining uses today in Buenos Aires, not UTC`):
       `expected:<[Mañana]> but was:<[Esta noche]>`. Restored `522ce58e…`.
    7. 18:00 split moved to 19:00 in `JamDateText.kt` → 1 failed: `expected:<[Esta noche]> but
       was:<[Hoy]>`. Restored `092643cb…`.
    8. `fetchedAt` guard removed (`false ->`) → 1 failed: `expected:<Loading> but
       was:<NoUpcomingJam(message=La próxima jam todavía no tiene fecha. …)>`. Restored `522ce58e…`.
    After all restores: `:feature:next-jam:testDebugUnitTest` and `:konsist-test:test` green, and
    the final gate above.
  - Device: **not run**. `adb devices` listed nothing (three checks). Nothing was installed.
- Pending device steps (agent, once the Pixel 5 is back): `./gradlew :app:installDebug`; `adb
  shell am force-stop com.bbbjam`; `adb logcat -c`; `adb shell am start -W -n
  com.bbbjam/.MainActivity`; wait for `jams cache:` in `adb logcat -d -s BluesJam`; check the
  crash buffer (`logcat -b crash -d`) is empty; screenshot and `uiautomator dump`. If the line says
  `upcoming none`: step A, the no-upcoming line. If it says `upcoming 2026-10-31` (the user's
  temporary jam): step B, header "Sábado 31 de octubre · 21:00", "La Macanuda", "En N días" (N
  from the device date; 29 on 2 October), 13 rows "01"…"13" with title and a key node whose
  `content-desc` is "Tonalidad <key>", key drawn in amber; scroll to the end. Then tap Info and
  back. Step E (the user deletes the temporary jam; relaunch shows `upcoming none`) is the
  orchestrator's.
- Deviations from the spec, and why:
  - Mapping tests for dropped rows, withheld/unavailable and never-fetched call the pure
    `JamsSnapshot.toUiModel(today)` directly (all 4 `SetlistProblem`s, droppedRows 0/1/2, empty
    `Available`), with Molecule transitions for loading → jam, no-upcoming → jam, never-fetched →
    fetched, withheld → unavailable and the two Buenos Aires clocks.
  - The never-fetched Molecule test does not assert one `Loading` per emission (Molecule may or may
    not re-emit an equal model); it asserts every model before the fetched snapshot is `Loading` and
    then the no-upcoming line.
  - The UTC demonstration uses `calendar.now()` at UTC instead of `LocalDate.now(UTC)` so the fixed
    test clock is used and the failure is exactly the boundary (Mañana vs Esta noche).
- Known risk or unresolved issue:
  - Device evidence (A, B, the tab switch, E) is missing; row height ≥ 56dp, long-title truncation
    and the key's amber are not seen on a device yet.
  - The user may have added the temporary 2026-10-31 jam to the Sheet; if it stays, any musician
    who installs the app sees it (step E pending).
  - First offline launch with an empty cache shows only the background (`Loading`) until
    `list-states`; no midnight ticker; `TemporaryTabs` drops each tab's scroll position.
  - The two new rules are text matches with the documented limits (aliases, `with(MaterialTheme)`,
    Material defaults).
- Next best step: reconnect the Pixel 5 and run the pending device steps; then set `passing` and
  hand to the validator.

### Session 049 — 2 October 2026

- Goal: the device check of `next-jam-read-only-list`.
- Completed (orchestrator, Pixel 5): with the user's temporary jam 2026-10-31 in the Sheet, the app
  showed "Sábado 31 de octubre · 21:00", "La Macanuda", "En 29 días" and all 13 rows with amber keys
  and "Tonalidad <key>" descriptions; the temporary tabs switch to Info and back; no crash. Status
  `passing`.
- Known risk or unresolved issue: the temporary jam must be deleted by the user (step E) once
  validation is done — until then any musician would see it.
- Next best step: independent validation, then step E.

### Session 050 — 2 October 2026

- Goal: independent validation of `next-jam-read-only-list`.
- Completed: validator verdict **accept**; status `accepted`. The validator reproduced the device
  evidence (header, 13 rows, amber keys at #F4B63F in Display P3, ~69dp rows) and confirmed the
  copy by script.
- Known risk or unresolved issue: step E pending (temporary jam still in the Sheet). Gate gaps
  found: an amber role added to the allowlist map passes the gate (reviewer-only), and a hardcoded
  dp literal is caught by nothing but per-spec greps (noted on `list-states`).

### Session 051 — 2 October 2026

- Goal: step E of `next-jam-read-only-list`.
- Completed: the user deleted the temporary jam; on the Pixel 5 the app now logs `upcoming none` and
  shows the approved no-upcoming line. The Sheet holds only the real 2026-07-25 jam again.

### Session 052 — 2 October 2026

- Goal: implement `instrument-strip-component` (spec `docs/specs/instrument-strip-component.md`,
  with its User Approvals: C1 copy as written; E1 extras **shown** after the slot chips in a distinct
  style; P1 static dot; D1 `material-icons-core` declared; amber allowlist unchanged).
- Status: `in_progress`, not `passing`. Everything but spec step C is done and verified. Step C
  needs an upcoming jam with names and an `Otros` cell; the Pixel 5 logs `jams cache: upcoming none,
  past 1, songs 13`, so the strip is not on screen. Pending the user's steps A/B (temporary
  `2026-10-31` jam with names, a long name, an all-filled song and `Juan (saxo)` in `Otros` on song
  1), then C (colour, greyscale, font scale 1.3 restored to 1.0, uiautomator), then D (cleanup).
- Completed:
  - `:core:ui` `com.bbbjam.core.ui.strip`: `InstrumentChipUiModel.kt` (with `InstrumentChipKind`),
    `InstrumentStripCopy.kt`, `LineupChips.kt`, `InstrumentStripDefaults.kt`, `InstrumentStrip.kt`
    (previews all-open, all-filled with a long name, mixed, mixed with two extras). Tests
    `LineupChipsTest` (9) and `InstrumentStripDefaultsTest` (5); `ContrastTest` + `open slot on its
    chip fill` (7.03) and `muted text on a filled chip` (7.22). An extra chip has no fill, so its
    contrast is the existing `muted text on a surface` (10.10); no duplicate test added.
  - `gradle/libs.versions.toml` + `androidx-compose-material-icons-core` (BOM-managed);
    `core/ui/build.gradle.kts` `implementation` of it.
  - `:feature:next-jam`: `SongRowUiModel.instruments` (last, no default), presenter maps
    `lineup.toInstrumentChips(extraParticipants)`, `SongRow` is a `Column` (title line `Row` with
    `fillMaxWidth`, then `InstrumentStrip`), preview rows with strips; `NextJamPresenterTest`
    expected rows gain the seven default chips, new case `each row carries its strip, slots in
    column order and then the extras` (scenario 2 + `Juan (saxo)`, plus an empty lineup).
  - Docs: `DESIGN.md` Instrument strip (static dot, filled text at full `textMuted`, extras style,
    "three signals" corrected to glyph and wording, the per-chip glyph question closed);
    architecture `SKILL.md` (strip as the shared-component example, shared copy in `:core:ui`, amber
    inside `:core:ui` needs no allowlist entry, the explicit icons dependency);
    `docs/risks-and-open-questions.md` (correction, pulse decision, amber saturation risk).
- Deviation from the spec body (the approvals win): the chip carries `kind:
  InstrumentChipKind` instead of `isOpen: Boolean` (a third, extra, style needed a third state;
  `isOpen` stays as a derived property), and the mapper is `Lineup.toInstrumentChips(extras)`.
  The extra's "+" is the first character of its label rather than a separate drawn icon, so the
  label is exactly `+ saxo: Juan` as approved. Chip styles live in `InstrumentStripDefaults.style`
  so a JVM test can check them.
- Verification run:
  - Baseline on untouched HEAD `d4e85f0`: `CI=true ./init.sh` exit 0, three `wired`, 38 files.
  - After: `./gradlew ktlintFormat` exit 0; `CI=true ./init.sh` exit 0, `konsist: wired` (15/15),
    `detekt: wired`, `ktlint: wired`; 40 result files, 220 tests, 0 failures (counts above).
  - Greps on `feature/next-jam/src/main` and `core/ui/.../strip`: no `.dp` literal, no `Color(`, no
    `MaterialTheme.`, no `animate`/`InfiniteTransition`, no tú forms; `slotOpen` appears only in
    `InstrumentStripDefaults.kt`.
  - Failure demonstrations, each an edit of an existing file, restored from a copy, `sha1sum -c`
    OK (`LineupChips.kt` `d3a18471…`, `InstrumentStripDefaults.kt` `80f1f8c2…`, `NextJamScreen.kt`
    `ee5d6197…`):
    1. `slots.reversed().map` in the mapper → `:core:ui` 37 tests, 5 failed (`LineupChipsTest`:
       default order, second guitar, mixed, extras, without extras) and `:feature:next-jam` 15, 4
       failed (every `NextJamPresenterTest` case with rows), `expected:<[…GTR: LIBRE…]> but was:<…>`.
    2. Extras mapped as slot chips (`kind = OPEN_SLOT`) → `:core:ui` 2 failed (`an extra never
       looks like an open slot`, `extras come after every slot chip…`) and `NextJamPresenterTest`
       1 failed (`each row carries its strip…`).
    3. `BluesJamTheme.colors.slotOpen` for the key in `NextJamScreen.kt` → Konsist 15, 1 failed:
       "Assert 'amber-roles-allowlisted' was violated (1 time). Invalid files: └── File
       NextJamScreen.kt".
    4. `OPEN_FILL_ALPHA = 0.9f` → `ContrastTest` `open slot on its chip fill`: "contrast
       1.196784838139893 is below AA text (4.5)"; `InstrumentStripDefaultsTest` open style fails.
    5. Extra text `slotOpen` → `InstrumentStripDefaultsTest` `an extra never uses amber or the slot
       fills`: "Values should be different. Actual: Color(1.0, 0.7019608, 0.0, 1.0 …)" and `an extra
       has no fill, muted text and no slot glyph` fail.
    6. Extra glyph `DOT` → `an extra has no fill, muted text and no slot glyph`: "expected:<NONE>
       but was:<DOT>".
  - Device (Pixel 5 `09281FDD4004U6`, API 34): `./gradlew :app:installDebug` exit 0, force-stop,
    `logcat -c`, `am start -W` COLD 912 ms; `BluesJam`: `catalog refresh: updated 100 songs…`,
    `jams refresh: updated 1 jams…`, `jams cache: upcoming none, past 1, songs 13 (13 from
    catalog)`; crash buffer and AndroidRuntime empty; screenshot (scratchpad) shows the approved
    no-upcoming line. `font_scale` read 1.0 and was not changed. Steps A–D not run.
- Next: the user runs steps A/B (including the `Otros` cell); then step C on the device, step D
  cleanup, and only then `passing`.

### Session 053 — 2 October 2026

- Goal: the device check of `instrument-strip-component`.
- Completed (orchestrator, Pixel 5): with the user's temporary jam carrying names and two `Otros`
  entries, the strip showed open, filled and extra chips in column order with one accessibility
  description each; at font scale 1.3 (restored to 1.0) the chips wrap without clipping. Status
  `passing`.
- Known risk or unresolved issue: a fully open song shows seven amber chips (song 4) — the amber
  density risk is for the user to judge; step D (delete the temporary jam) pending.

### Session 054 — 2 October 2026

- Goal: independent validation of `instrument-strip-component`.
- Completed: validator verdict **block**, on one human step only: the spec makes the cleanup of the
  temporary jam part of the device check. Code, copy, probes and device evidence all held; the
  validator also measured greyscale (open vs filled fills 50 vs 53 luma), confirming that glyph and
  wording carry the distinction. Status back to `in_progress`.
- Known risk or unresolved issue: a chip whose content description is cleared passes the gate (no
  Compose semantics test harness yet).
- Next best step: the user deletes the temporary jam; the orchestrator confirms the no-upcoming line
  and asks the validator for a narrow recheck.

### Session 055 — 2 October 2026

- Goal: step D of `instrument-strip-component`.
- Completed: the user deleted the temporary jam; on the Pixel 5 the app logs `upcoming none` and
  shows the no-upcoming line. Status `passing` again for the validator's recheck.

### Session 056 — 2 October 2026

- Goal: close `instrument-strip-component`.
- Completed: validator verdict **accept** after the narrow recheck; status `accepted`. The user kept
  the seven-amber-chip rows "for now" (recorded in the risks doc).

### Session 057 — 3 October 2026

- Goal: implement `song-row-expansion` (spec `docs/specs/song-row-expansion.md`, with its User
  Approvals: C1 copy as written with `contraído`; I1 the panel replaces the strip when expanded; I2
  open slots available but not interactive for musicians, compact lines, DESIGN.md's "tappable"
  moved to the admin view; H1 hint included; **T1 declined**: no Robolectric or Compose UI test
  dependencies).
- Status: `in_progress`, not `passing`. Everything but spec step C is done and verified. Step C
  needs an upcoming jam; the Pixel 5 logs `jams cache: upcoming none, past 1, songs 13`, so there is
  no row to expand. Pending: the user's steps A/B (temporary `2026-10-31` jam with names, a long
  name, an all-filled song and `Juan (saxo)` in `Otros`), then C (uiautomator bounds before/after,
  panel nodes, two rows expanded, a tap on a panel line doing nothing), then D (cleanup).
- Completed:
  - `:core:ui` `com.bbbjam.core.ui.lineup`: `LineupPanelUiModel.kt`, `LineupPanelMapper.kt`,
    `LineupPanelCopy.kt`, `LineupPanelDefaults.kt`, `LineupPanel.kt`, `ExpandIndicator.kt`;
    `InstrumentStripCopy.name()` no longer private. Tests `LineupPanelMapperTest` (7) and
    `LineupPanelDefaultsTest` (3); `ContrastTest` follow-up: `open slot on its chip fill` now
    composites `InstrumentStripDefaults.style(OPEN_SLOT).fill` (7.03), new `text on a filled slot`
    (measured 9.5196, recorded 9.52).
  - `:feature:next-jam`: `ExpandedRows.kt` (+ `ExpandedRowsTest`, 5), `SongRowUiModel` gains
    `artist`, `isExpanded`, `stateDescription`, `toggleLabel`, `lineup`, `events`; presenter state in
    `rememberSaveable`; `NextJamCopy` row state and action; `NextJamScreen` header/panel split
    (`SongRow`, `RowHeader`, `TitleLine`, preview rows from a helper). `NextJamPresenterTest`
    expected rows gain the new fields (helper `row(...)`), plus four cases: `rows start collapsed, a
    tap expands only that row, and two rows stay expanded at once`; `expansion follows the position
    through a refresh, and a new jam starts collapsed`; `an earlier model's handler still writes
    through the same state after a refresh`; `an expanded row carries the artist and its lineup with
    open slots before filled ones`.
  - Docs: `DESIGN.md` "Song row, expanded" (header-only toggle, panel replaces strip, sections,
    compact non-interactive lines, "tappable" only in the admin view, motion, screen readers);
    architecture `SKILL.md` (the `lineup` package, per-row state in the parent presenter, never
    recreate it, no Compose UI test harness); `references/presenter-pattern.md` (the
    `SongRowPresenter` sketch superseded for expansion, the call-order pitfall);
    `docs/risks-and-open-questions.md` (the T1 gap, panel height, no auto-scroll, tab switch).
- Deviations from the spec body (the approvals win where they differ): `LineupPanelUiModel` has a
  fifth field, `hint: String?` (H1 is conditional on an open slot, so the mapper decides it and the
  `UiModel` carries it); an extra's "+" is part of its instrument text (`+ saxo`), as in the strip's
  label, because `InstrumentStripDefaults` gives extras no glyph; `ExpandIndicator` lives in its own
  `ExpandIndicator.kt` (detekt `TooManyFunctions` 12 > 11 in `LineupPanel.kt`; split, not
  suppressed). No Robolectric/semantics test, per T1.
- Verification run:
  - Baseline on untouched HEAD `bcccd0e`: `CI=true ./init.sh` exit 0, three `wired`, 40 result
    files, 220 tests, 0 failures.
  - After: `./gradlew ktlintFormat` exit 0; first gate exit 1 on detekt `TooManyFunctions` (fixed
    by the split above); then `CI=true ./init.sh` exit 0, `konsist: wired` (15/15), `detekt:
    wired`, `ktlint: wired`; 43 result files, 240 tests, 0 failures (counts above).
  - Greps on `feature/next-jam/src/main` and `core/ui/.../lineup`: no `.dp`/`.sp` literal, no
    `Color(` literal, no `MaterialTheme.`, no `clickable`/`Role`/`onClick`/`heightIn` in `lineup/`,
    no "Pedir", no tú forms; `slotOpen` only in `LineupPanelDefaults.kt` (and the strip's defaults).
  - Failure demonstrations, each an edit of an existing file, run, restored from a copy, SHA-1
    equal before and after (`NextJamPresenter.kt` `f14bdedd…`, `ExpandedRows.kt` `c93863f2…`,
    `LineupPanelMapper.kt` `5b2ed0ea…`, `NextJamCopy.kt` `07bbf445…`, `InstrumentStripDefaults.kt`
    `80f1f8c2…`, `NextJamScreen.kt` `e9f38c34…`):
    1. Expansion keyed by list index (`songs.mapIndexed`, `isExpanded(date, index)`) →
       `NextJamPresenterTest` 2 of 11 failed: `expansion follows the position through a refresh…`
       (expected row 02 expanded and row 03 collapsed; got row 02 collapsed and row 03 expanded:
       the expansion moved to the neighbour) and `an expanded row carries the artist…`
       ("expected:<true> but was:<false>").
    2. State recreated, `remember(snapshot) { mutableStateOf(ExpandedRows.NONE) }` → 2 failed: `an
       earlier model's handler still writes through the same state after a refresh`
       ("TurbineAssertionError: No value produced in 3s") and the refresh test (row 02 collapsed).
    3. Toggle replacing the set (`copy(positions = setOf(position))`) → `ExpandedRowsTest` `two
       positions stay expanded together…` ("expected:<ExpandedRows(jamDate=2026-10-31,
       positions=[1, 3])> but was:<…positions=[3])>") and `NextJamPresenterTest` `rows start
       collapsed… two rows stay expanded at once` ("expected:<[1, 3]> but was:<[3]>").
    4. Open slots not first (`slots.partition { !it.isOpen }`) → `:core:ui` 48 tests, 6 failed
       (every `LineupPanelMapperTest` case with slots) and `:feature:next-jam` 24, 8 failed (every
       presenter case with rows).
    5. Extras counted as open (`openSlots = open.map … + extras.map …`) → `LineupPanelMapperTest`
       `open slots first…` and `extras are never open nor filled slots…`, `NextJamPresenterTest`
       `an expanded row carries…` and `each row carries its strip…`.
    6. Copy change, `ROW_COLLAPSED = "colapsado"` → `NextJamPresenterTest` 6 failed (every case
       comparing rows).
    7. The drawn fill changed in `InstrumentStripDefaults.style` (`alpha = 0.9f`, constant
       `OPEN_FILL_ALPHA` untouched, so the old ContrastTest would have passed) → `ContrastTest`
       `open slot on its chip fill`: "contrast 1.196784838139893 is below AA text (4.5)", plus
       `InstrumentStripDefaultsTest` and `LineupPanelDefaultsTest` open styles.
    8. `BluesJamTheme.colors.slotOpen` for the artist in `NextJamScreen.kt` → Konsist 15, 1 failed:
       "Assert 'amber-roles-allowlisted' was violated (1 time). Invalid files: File
       NextJamScreen.kt". The helper script crashed printing this message, before its own restore;
       the file was restored by hand from the copy and SHA-1 `e9f38c34…` confirmed.
    Not demonstrable without T1: dropping the header's `stateDescription`, a line's
    `clearAndSetSemantics`, or drawing the strip while expanded passes the gate (risks doc).
  - Device (Pixel 5 `09281FDD4004U6`): `./gradlew :app:installDebug` exit 0, force-stop,
    `logcat -c`, `am start -W` COLD 609 ms; `BluesJam`: `catalog refresh: updated 100 songs…`,
    `jams refresh: updated 1 jams…`, `jams cache: upcoming none, past 1, songs 13 (13 from
    catalog)`; crash buffer and AndroidRuntime empty; `uiautomator dump` shows only the
    no-upcoming line and the two tabs. `font_scale` read 1.0; no setting was changed. Steps A–D not
    run.
- Next: the user runs steps A/B; then step C on the device, step D cleanup, and only then `passing`.

### Session 058 — 3 October 2026

- Goal: step C of `song-row-expansion`.
- Completed (orchestrator, Pixel 5): rows above a tapped row do not move; the panel replaces the
  strip with artist, open slots first, the hint, filled slots and extras; tapping an open slot does
  nothing; two rows expand at once; expansion survives rotation; font scale 1.3 wraps cleanly. All
  settings changed for the check were restored (rotation automatic, user_rotation 0, font 1.0).
  The user's malformed `Otros` entry ("Uno") was dropped and logged, as approved. Status `passing`.
- Known risk or unresolved issue: the header's expanded/collapsed state description cannot be read
  by uiautomator and there is no semantics harness (T1 declined) — unverified on device.

### Session 059 — 3 October 2026

- Goal: independent validation of `song-row-expansion`.
- Completed: validator verdict **block**, on step D only; status back to `in_progress`. Code, copy,
  probes and device behaviour ready to accept.
- Known risk or unresolved issue: the header's state description and click label cannot be verified
  by uiautomator (T1 declined); the approval assumed they could — the user is told. Optional
  follow-ups: a copy test for the panel headings; ellipsis for a very long extra instrument.

### Session 060 — 3 October 2026

- Goal: step D of `song-row-expansion` and close it.
- Completed: the user deleted the temporary jam; the Pixel 5 shows the no-upcoming line again.
  Status `accepted` per the validator's ruling.

### Session 061 — 4 October 2026

- Goal: implement `instrument-filter-chips` (spec `docs/specs/instrument-filter-chips.md` with its
  User Approvals, which win: C1 copy with the heading `Filtrá por cupo libre`; **F1 multi-select
  with OR** (checkbox chips, `Todos` checked exactly when nothing is selected and clears, "Ver todos
  los temas" clears, names joined lowercase in chip order with ", " and " o "); F3 zero-count chips
  tappable; F4 superseded; F5 selection not tied to the jam date; S1 no-results shipped here).
- Status: `passing` (step C done on the device). **Step D pending**: the user deletes the temporary
  `2026-10-31` row and tab; then a relaunch must log `upcoming none`.
- Validator (commit a2c2c10): **accept, conditional on step D**. It reran the gate (exit 0, three
  wired), showed an `any`→`all` mutation fails 3 tests, and confirmed the corrected count line on
  the Pixel 5 after a reinstall, with no device setting changed.
- Step D done: the user deleted the test jam; the relaunch logs `upcoming none` and shows the
  no-upcoming line. **Status `accepted`.**
- Completed:
  - `:core:ui` `com.bbbjam.core.ui.filter`: `InstrumentFilterUiModel.kt`
    (`InstrumentFilterBarUiModel` with `Event.Clear`, `FilterChipUiModel` with `Event.Toggle`),
    `InstrumentFilterChange.kt` (`Toggle(instrument)`, `Clear`, `Set<Instrument>.updatedBy`),
    `InstrumentFilterMapper.kt` (`instrumentFilterBar(lineups, selected, onChange)`,
    `Lineup.matchesInstrumentFilter`), `InstrumentFilterCopy.kt`, `InstrumentFilterDefaults.kt`,
    `InstrumentFilterBar.kt` (FlowRow of `toggleable(Role.Checkbox)` chips at least 48dp tall,
    heading, live-region count line, no-results block, five `@Preview`s). Tests
    `InstrumentFilterMapperTest` (8), `InstrumentFilterDefaultsTest` (3), `ContrastTest` +2
    (`onActiveFilter` on `activeFilter` 9.52, `textMuted` on `surfaceRaised` 9.66).
  - `:feature:next-jam`: `Songs.filterBar`; presenter state `Set<Instrument>` with
    `InstrumentFilterSaver`; `toUiModel(…, filter, onFilterChange)`; screen item `"filter"` after
    the header. `NextJamPresenterTest` expectations gain the bar (`FilterBarExpectations.kt`), and
    the filter cases live in the new `NextJamFilterTest` (10).
  - Docs: `DESIGN.md` "Filter chip" (behaviour, layout, semantics, state, component); architecture
    `SKILL.md` (the `filter` package, change-not-set handlers, presenter-held selection);
    `docs/risks-and-open-questions.md` (bar height, not sticky, extra amber, lost on relaunch and tab
    switch, live region and TalkBack unverified).
- Deviations from the spec body (approvals and tooling): multi-select replaces the body's
  single-select and `Role.RadioButton` (approval F1); the chip event is `Toggle` and handlers send
  an `InstrumentFilterChange` instead of `onSelect(Instrument?)`, because an unchanged chip keeps
  an equal model and Compose may reuse its old handler, so a handler carrying a computed set would
  undo another chip (tested: a stale `Voz` handler adds to the current `Bajo`); no
  `selectableGroup` (a radio-group notion); the row predicate is shared from `:core:ui` so the count
  line always equals the rows drawn; the filter cases are in `NextJamFilterTest`, not
  `NextJamPresenterTest`, because detekt `LargeClass` (600 lines) failed the latter (split, not
  suppressed); `InstrumentFilterChange` has its own file (detekt `MatchingDeclarationName`).
  Singular rule, **corrected after the device run** (the orchestrator fixed an error in the
  approval): the count line's noun agrees with the total, so "1 de 13 temas…" and "tema" only for a
  one-song setlist ("1 de 1 tema…"). The chip descriptions keep agreeing with their own count
  ("Bajo: 1 tema con cupo libre"), as approved. The spec's demonstration "selected style `slotOpen`" cannot fail by value
  (`slotOpen` and `activeFilter` are the same amber); instead the defaults test pins the exact roles
  and that no filter chip uses the open-slot chip's fill or text colour.
- Verification run:
  - Baseline at `71f44b3`: `CI=true ./init.sh` exit 0, 43 files, 240 tests.
  - `./gradlew ktlintFormat` exit 0. First gate exit 1 (detekt: MagicNumber in previews,
    MatchingDeclarationName, MaxLineLength, LargeClass), fixed by restructuring. Final
    `CI=true ./init.sh` exit 0, three `wired`, Konsist 15/15, 46 files, 263 tests, 0 failures.
  - Greps on `feature/next-jam/src/main` and `core/ui/.../filter`: no `.dp`/`.sp` literal, no
    `Color(`, no `MaterialTheme.`, no `horizontalScroll`/`LazyRow`, no tú forms; `activeFilter` only
    in `InstrumentFilterDefaults.kt` (plus tokens, showcase, tests, Konsist). No Gradle, Konsist,
    `init.sh` or dependency change; no Robolectric/ui-test.
  - Failure demonstrations (edit an existing file, run, restore from a copy, SHA-1 equal before and
    after: `InstrumentFilterMapper.kt` `4377ab26…`, `NextJamPresenter.kt` `bf21864e…`,
    `InstrumentFilterCopy.kt` `ced1cc0c…`, `NextJamScreen.kt` `77c7267e…`):
    1. AND (`selected.all`) → `InstrumentFilterMapperTest` "expected:<[3 de 5 temas]…> but
       was:<[1 de 5 tema]…>"; `NextJamFilterTest` 2 failed "expected:<[2, 3, 6]> but was:<[3]>".
    2. Extras counted as open in the presenter's filter → `NextJamFilterTest` 7 of 10 failed, the
       D-18 case "expected:<false> but was:<true>", others "expected:<[2, 3]> but was:<[1, 2, 3]>".
    3. `Todos` never checked → `InstrumentFilterMapperTest` 1, `NextJamFilterTest` 5
       ("expected:<[Todos]> but was:<[]>"), `NextJamPresenterTest` 5.
    4. " y " for " o " → "expected:<…para bajo [o] voz> but was:<…para bajo [y] voz>" (mapper 1,
       filter test 2).
    5. `BluesJamTheme.colors.activeFilter` in `NextJamScreen.kt` → Konsist "Assert
       'amber-roles-allowlisted' was violated (1 time). Invalid files: File NextJamScreen.kt".
    6. Selection in `remember(snapshot)` → "the selection survives a refresh…" "expected:<[2]> but
       was:<[1, 2, 3, 4, 5, 6, 7]>" and the stale-handler test "TurbineAssertionError: No value
       produced in 3s".
  - Device (Pixel 5 `09281FDD4004U6`), step C with the user's jam (details in the feature's
    evidence): counts Todos 13, Guitarra 13, Bajo 2, Batería 13, Voz 1, Armónica 0, Teclados 13
    (the user's data, not the spec's suggested numbers); Bajo → rows 03, 07 and "2 de 13 temas con
    cupo libre para bajo"; + Voz → 03, 07, 09 and "…para bajo o voz"; − Bajo → 09, "1 de 13 tema…" (the old singular rule; see the
    correction below);
    Todos clears; expansion kept for shown and hidden rows; Armónica → no-results and the 48dp
    action, which clears; Bajo survives rotation; at 360dp the chips wrap to 3 rows at font 1.0 and
    1.3, all 48dp. Originals recorded and restored: font_scale 1.0, accelerometer_rotation 1,
    user_rotation 0, density 440 (`wm density reset`). Crash buffer empty.
  - Copy correction after the device run (copy-only, no device rerun): `InstrumentFilterCopy.summary`
    now picks "tema"/"temas" from the total, not the matched count; expectations written out
    literally ("1 de 5 temas…", "1 de 7 temas…", "1 de 1 tema…"). Demonstration: the matched-count
    rule restored for a run → `InstrumentFilterMapperTest` 1 failed "expected:<1 de 5 tema[s] con
    cupo libre para...> but was:<1 de 5 tema[] con cupo libre para...>", `NextJamFilterTest` 2
    failed (the per-instrument case and "expected:<1 de 7 tema[s]…> but was:<1 de 7 tema[]…>");
    `InstrumentFilterCopy.kt` restored, SHA-1 `ea7ed9f6…` before and after. `./gradlew
    ktlintFormat` exit 0; `CI=true ./init.sh` exit 0, three `wired`, 46 files, 263 tests, 0
    failures.
- Known risk or unresolved issue: step D; live regions and TalkBack wording unverified (T1).
- Next: the user deletes the temporary jam (step D) and tells the orchestrator; then the validator.

### Session 062 — 4 October 2026

- Goal: implement `list-states` (spec `docs/specs/list-states.md`; User Approvals answered 4
  October 2026: C1 copy as written, K1 the Konsist rule `no-dp-literal-outside-core-ui` in this
  slice, demonstrated failing first, S1 catch `SQLException` in the jams read flow).
- Status: **`accepted`** — the validator reran the gate, three mutations of its own and the four
  Pixel 5 steps (commit 071755e).
- Completed:
  - `:core:data`: `DefaultJamsRepository.observeJams()` ends in `Flow.catch` for
    `android.database.SQLException` only: one `JamsSnapshot(null, [], Freshness(null,
    Storage(<class>), false))`, then completes; anything else is rethrown. KDoc on
    `JamsRepository.observeJams()`. Catalog flow untouched.
  - `:core:ui` `com.bbbjam.core.ui.state`: `ListStateUiModel.kt` (`EmptyStateUiModel`,
    `ListErrorUiModel`, `StalenessNoticeUiModel`, each retry an `Event.Retry`), `ListStateMapper.kt`
    (`listError`, `stalenessNotice`, negative age clamped), internal `ListStateCopy.kt` and
    `ListStateDefaults.kt` (only reader of `primaryAction`), `SkeletonList.kt` (static, one
    semantics node) and `ListStateBlocks.kt` (`ListErrorBlock`, `StalenessNotice`,
    `EmptyStateBlock`, `ListStatePreviewFrame`), six `@Preview`s.
  - `:feature:next-jam`: `Loading(description)`, `Failed(error)`, `NoUpcomingJam(empty,
    staleness)`, `Jam(header, setlist, staleness)`, `SetlistUiModel.Empty(empty)`; presenter
    Decision 1 table, Retry (subscription counter + `rememberCoroutineScope().launch {
    refresh() }`), `now` from `JamCalendar` per snapshot; screen draws the four components (notice
    above the header); `NextJamStatesPreview.kt` with seven previews built through `toUiModel`.
    Copy in `NextJamCopy` (`LOADING`, `LOAD_FAILED`, `NO_UPCOMING_TITLE`, `EMPTY_SETLIST_TITLE`,
    `EMPTY_SETLIST`).
  - `:konsist-test`: `no-dp-literal-outside-core-ui` (16th rule).
  - Docs: `DESIGN.md` "Required States" (how each state is drawn, no notice on age alone, static
    skeleton, components and package); architecture `SKILL.md` (the `state` package as the fourth
    example, the retry pattern, the jams read-exception behaviour, the 16th rule);
    `docs/risks-and-open-questions.md` (frozen age, no automatic refresh after 30 min, catalog
    flow still throws, previews not rendered, TalkBack unverified); `docs/technical-discovery.md`
    (how screens read `Freshness`). `CONTEXT.md`, `AGENTS.md`, `domain-model.md`: not needed
    (spec).
- Deviations from the spec body: the composables are in two files, `SkeletonList.kt` and
  `ListStateBlocks.kt`, not one (detekt `TooManyFunctions`, split rather than suppressed);
  `toUiModel` gains `now` (default: the fetch time) and `onRetry` as trailing defaulted
  parameters so existing call sites keep compiling; demonstration 3 ("retry button reading
  `slotOpen`") cannot fail by colour value (every amber role is the same colour), so
  `ListStateDefaultsTest` reads the roles from `ListStateDefaults.kt`'s source, the way
  `WindowBackgroundTest` reads `colors.xml`; the spec's `Songs.filterBar` stays nullable, but the
  presenter no longer has a `songs.isEmpty()` branch for it (that case is now `Empty`).
- Verification run:
  - Baseline at `660c09f`: `CI=true ./init.sh` exit 0, 46 files, 263 tests, Konsist 15/15.
  - S1 red → green: the new read-failure test failed with `android.database.sqlite.SQLiteException`
    before the catch, passed after (`DefaultJamsRepositoryTest` 21/21).
  - `./gradlew ktlintFormat` exit 0. First gate exit 1 (detekt MagicNumber in preview dates,
    TooManyFunctions), fixed by restructuring. Final `CI=true ./init.sh` exit 0, three `wired`,
    Konsist 16/16, 49 files, 290 tests, 0 failures (per class in the feature's evidence).
  - K1 shown failing first: `4.dp` in `NextJamScreen.kt` → "Assert 'no-dp-literal-outside-core-ui'
    was violated (1 time). Invalid files: File NextJamScreen.kt"; restored (SHA-1 `dc8b595b…`).
  - Demonstrations 1–6 (isStale notice, Failed while refreshing, retry on `slotOpen`,
    `primaryAction` in the screen, no catch, copy change) each failed as expected and were restored
    by SHA-1; messages in the feature's evidence.
  - Greps: no dp/sp literal, `Color(`, `MaterialTheme.`, progress indicator, infinite transition or
    tú form in `feature/next-jam/src/main` and `core/ui/.../state`; `primaryAction` only in
    `ListStateDefaults.kt`.
  - Pixel 5: steps (a)–(d) of the spec with airplane mode (on and off twice, restored to 0; wifi,
    mobile data, screen timeout and accessibility unchanged), app data cleared once. Error block
    with a 48dp full-width `Reintentar`; skeleton captured right after Retry; notice "Sin conexión /
    Mostrando lo guardado hace 1 minuto. / Reintentar" above "Todavía no hay fecha"; notice gone
    after an online Retry. `Actualizando…` too brief to capture. Crash buffer empty.
- Known risk or unresolved issue: notice age frozen while the screen stays open; no TalkBack run;
  previews not rendered; catalog read flow still throws (no screen reads it).
- Next: the validator for `list-states`.

### Session 063 — 4 October 2026

- Goal: implement `song-detail-screen` (spec `docs/specs/song-detail-screen.md` at commit
  `72282d9`; User Approvals answered 4 October 2026: N1 Navigation Compose 2.9.8 in `:app` only,
  K1 `keyDisplay` 96sp, G1 grouped by instrument, C1 copy as written, R1 string routes, K2 the
  Konsist rule `navigation-only-in-app`, demonstrated failing first).
- Status: **`passing`** — implemented and self-verified; not accepted. Awaiting the validator and
  the device steps that need a temporary upcoming jam (listed below). The session resumed after a
  rate-limit cut; the tree was clean at resume, so nothing from the cut attempt survived.
- Completed:
  - Catalog `navigationCompose = "2.9.8"` + `androidx-navigation-compose`, with the pin's reason;
    `app/build.gradle.kts` declares it and `:feature:song-detail`; `settings.gradle.kts` includes
    the module.
  - `:core:ui`: `BluesJamTypography.keyDisplay` (Barlow Condensed ExtraBold 96/96sp);
    `com.bbbjam.core.ui.nav` (`BackButton`, `BackUiModel` + `Event.Back`, `backUiModel(onBack)`,
    internal `NavCopy.BACK = "Volver"`); `com.bbbjam.core.ui.lineup` `InstrumentGroups`,
    `InstrumentGroupsUiModel`/`InstrumentGroupUiModel`, `Lineup.toInstrumentGroups(extras)`;
    `LineupPanel.kt`'s `Line` internal with `showInstrument`, its instrument text ellipsized and
    bounded by `LineupPanelDefaults.INSTRUMENT_MAX_WIDTH` (160dp; the song-row-expansion
    validation note); the panel's note/hint and line builders shared as internal functions.
  - `:feature:song-detail` (new): `SongDetailPresenter` (`Params(jamDate, position, onBack)`,
    `onBack` through `rememberUpdatedState`), pure `JamsSnapshot.toSongDetail`, `SongDetailUiModel`
    (`Loading`, `NotFound`, `Song` with exactly title, artist?, keyLabel, key, keyDescription,
    lineup, back), `SongDetailScreen` + `SongDetailContent` and three previews, `SongDetailCopy`,
    `SongDetailDefaults`, `songDetailModule`; own `FakeJamsRepository` and fixtures.
  - `:feature:next-jam`: `SongRowUiModel.detailLabel` + `Event.OpenDetail`;
    `NextJamPresenter.Params(onOpenSong)` read through `rememberUpdatedState`; `toUiModel(…,
    onOpenSong)`; the expanded row draws "Ver detalle del tema" under the panel (underlined `text`,
    48dp, `Role.Button`); `NextJamScreen(onOpenSong = …)`; `NextJamCopy.OPEN_DETAIL`.
  - `:app`: `navigation/AppRoutes.kt` (`TABS`, `SONG_DETAIL = "song/{jamDate}/{position}"`,
    `songDetail`, `parseSongDetail`), `navigation/AppNavHost.kt` (two destinations, no
    transitions, the double-tap guard on `RESUMED`, defensive pop on bad arguments),
    `MainActivity` sets `AppNavHost()`, `TemporaryTabs(onOpenSong)`, `songDetailModule` in
    `startKoin`; `AppRoutesTest`.
  - `:konsist-test`: `navigation-only-in-app` (17th rule); `AMBER_ROLE_ALLOWLIST`
    `feature/song-detail -> {key}`.
  - Docs: `DESIGN.md` (`keyDisplay` in the front matter and Typography, the row's detail action,
    the panel's width bound, a "Song detail" section with the G1 exception); architecture
    `SKILL.md` (module table and feature list, the fifth `:core:ui` example, navigation callbacks in
    `Params`, the navigation pin, the 17th rule, the allowlist, "Still Open" resolved for the
    library, deeplink scheme still open); `docs/technical-discovery.md` (stack);
    `docs/risks-and-open-questions.md` (song detail risks). Not the bitácora (orchestrator).
- Deviations from the spec body: the dependency check ran right after adding the catalog entry and
  the `:app` line (before any other code, as the orchestrator asked), and again after wiring the
  feature; the shared back copy is reached through a public `backUiModel(onBack)` mapper, because
  `NavCopy` is internal to `:core:ui` (the `listError` pattern); `SongDetailDefaults` also exposes
  `keyColor(colors)` and `otherStyles`; the spec's "coroutines 1.10.2" is the test pin — the
  runtime classpath resolves 1.9.0 before and after; `AppRoutes.parseSongDetail` delegates the date
  parse to a private helper (detekt `ReturnCount`).
- Verification run:
  - Dependency check (reports in the feature's evidence): only `androidx.navigation` 2.9.8 and
    `lifecycle-viewmodel-compose` 2.9.3 added on both runtime classpaths; stdlib 2.2.10, Compose
    1.9.1, material3 1.3.2, activity-compose 1.11.0, serialization-core 1.9.0, lifecycle 2.9.3
    unchanged; nothing removed or moved.
  - `./gradlew ktlintFormat` exit 0. Gate runs: exit 1 (detekt `ReturnCount`, fixed), exit 1
    (Konsist 15/17 with "rootDir must be verified to be directory beforehand", passed alone and on
    the next run; recorded as a risk), then exit 0 with konsist/detekt/ktlint `wired`, Konsist
    17/17, 56 files, 321 tests, 0 failures.
  - Demonstrations 1–8 each failed as expected and were restored by SHA-1 (messages in the
    feature's evidence); K2's first demonstration also caught a real `96.sp` in a test.
  - Greps: no navigation outside `:app`; no serialization, `viewModel(` or `deepLinks` in `:app`;
    no D-20 words, dp/sp literals, `MaterialTheme.`, link intents or tú forms in the new feature.
  - Lint: `:app` 15 warnings (14 + the navigation 2.10.2 notice for the deliberate pin).
  - Pixel 5: install, start on the tabs destination, Info and back, rotation on Info, system back
    closes the app; rotation restored to `1`/`0`; empty crash buffer.
- Device steps with the temporary jam (5 October 2026; the user loaded it, no agent wrote the
  Sheet). Log: `jams cache: upcoming 2026-10-31, past 1, songs 26`. Settings before: rotation
  `1`/`0`, font_scale 1.0. Filter Guitarra on, list scrolled ~305 px, row 02 expanded, tap `Ver
  detalle del tema` → detail full screen, no tab bar; back target 132×132 px (48dp) described
  `Volver`; one node "Tonalidad A", 356 px tall against a 92 px title; groups Guitarra, Bajo,
  Batería, Voz, Teclados, then Otros. Volver → the list's 38 labelled nodes identical, bounds
  included, to the dump before opening (filter, expansion, scroll). System back → identical. Fast
  double tap on Volver, four tries → the identical list every time, never blank (the second tap's
  timing cannot be proven from adb; it never cleared the filter chip under it). Rotation on the
  detail → same song; back in landscape and in portrait → the list restored. Font scale 2.0 on row
  05 → "Bm" on one line, 368×397 px, still the tallest. Restored font_scale 1.0 and rotation `1`/`0`;
  crash buffer empty, no FATAL. Nothing failed. Step D (the user deletes the jam; relaunch logs
  `upcoming none`) is pending on purpose until the validator has looked at it.
- Known risk or unresolved issue: no staleness notice on the detail; NavHost behaviour only
  device-checked; previews compile but are not rendered; the one-off Konsist scan error above.
- Next: the validator for `song-detail-screen`, then step D (the user deletes the temporary
  jam). Note for `bottom-navigation` (orchestrator to record): the library is
  chosen; that slice replaces the `TABS` destination with per-tab routes.

### Session 064 — 5 October 2026

- Goal: implement `debug-demo-upcoming-jam` (spec `docs/specs/debug-demo-upcoming-jam.md` at
  commit `6a46ed8`; requested by the user on 5 October 2026, no approval pending).
- Status: **`passing`** — implemented and self-verified; not accepted. Awaiting the validator.
- Completed:
  - `app/build.gradle.kts`: reads `local.properties` once; `bluesjam.demoUpcomingJam` (absent →
    false) becomes `BuildConfig.DEMO_UPCOMING_JAM` in `debug`, hard `false` in `release`.
  - `app/src/debug/java/com/bbbjam/debug/`: `DemoUpcomingJam` (fixture: today in Buenos Aires + 10
    days, 21:00, venue `Demo (solo debug)`, published, 8 catalog-seed songs: every instrument open
    and filled somewhere, `got-my-mojo-working` with no open slot, `the-thrill-is-gone` all open,
    `-` columns in four songs, `Otros` `saxo` and a 60-character instrument, keys `Bb` and `F#m`);
    `DemoUpcomingJamRepository(real, calendar)` (fills only a null `upcoming`; `past`, `freshness`
    untouched; `refresh()` delegates); `DebugOverrides.kt` (`Koin.debugOverrides()`: with the flag
    on, resolves the real `JamsRepository` and `JamCalendar` and returns a module overriding
    `JamsRepository` with the decorator; `Jam.isDemo()` by venue).
  - `app/src/release/java/com/bbbjam/debug/DebugOverrides.kt`: the same two signatures, no module
    and `false`.
  - `BluesJamApp`: `koin.loadModules(koin.debugOverrides(), allowOverride = true)` right after
    `startKoin`, before anything resolves `JamsRepository` for use; the `jams cache:` line prints
    `upcoming <date> (demo)` for the demo.
  - `app/src/testDebug/java/com/bbbjam/debug/DemoUpcomingJamRepositoryTest` (6 tests).
  - Docs: architecture `SKILL.md` ("Debug demo jam"), `docs/technical-discovery.md` (Testing and
    Verification). `AGENTS.md` unchanged (no command changed).
- Deviations from the spec body: the variant function is `Koin.debugOverrides(): List<Module>`
  (receiver instead of no argument) because the override must wrap the real repository, whose
  implementation is internal to `:core:data`; the receiver lets the debug variant resolve it
  before overriding, and the release no-op has no unused parameter for detekt. The `(demo)` marker
  comes from a second variant function, `Jam.isDemo()`.
- Verification run:
  - `./gradlew ktlintFormat` exit 0 (it re-wrapped the fixture's argument lists).
  - `CI=true ./init.sh` exit 0; `konsist: wired`, `detekt: wired`, `ktlint: wired`; Konsist 17/17;
    57 result files, 327 tests, 0 failures. `:app` lint 0 errors, 15 warnings, all version notices
    in `libs.versions.toml` (Room 2.8.5 is a new notice since session 063; nothing from this code).
  - `./gradlew :app:assembleRelease :app:assembleDebug` exit 0. A Python `zipfile` scan of every
    `.dex` in each APK: release (4 dex) has no `Lcom/bbbjam/debug/DemoUpcomingJam;`, no
    `Lcom/bbbjam/debug/DemoUpcomingJamRepository;` and no `Demo (solo debug)`, only
    `Lcom/bbbjam/debug/DebugOverridesKt;` (the no-op); debug (23 dex) has all four.
    `app/build/intermediates/built_in_kotlinc/release/compileReleaseKotlin/classes/com/bbbjam/debug/`
    holds only `DebugOverridesKt.class` (debug: 7 classes).
  - Failure demonstrations (`DemoUpcomingJamRepository.kt` SHA-1
    `a8597e691cc1a1f7262b3e3ce73276cacfacc60c` before and after each): (1) always replacing
    `upcoming` → 6 run, 2 failed: `realUpcomingJamWinsAndPassesThroughUnchanged`,
    `everyEmissionIsDecoratedOnItsOwn`; (2) also `past = emptyList()` → 6 run, 1 failed:
    `pastAndFreshnessAreTheRealOnes`. Restored; the class reran 6/6.
- Device (Pixel 5, serial 09281FDD4004U6, 5 October 2026). Airplane mode before: `0`.
  - Flag on, online: `jams cache: upcoming 2026-10-31, past 1, songs 26 (26 from catalog)` (no
    `(demo)`), screen `Sábado 31 de octubre · 21:00` / `La Macanuda`, no `Demo (solo debug)` node:
    the real jam wins.
  - Flag on, airplane mode on, `pm clear com.bbbjam`: `jams refresh: failed Offline`,
    `jams cache: upcoming 2026-10-15 (demo), past 0, songs 8 (0 from catalog)`; screen `Jueves 15 de
    octubre · 21:00` / `Demo (solo debug)` / `En 10 días`, filter `Todos 8`, rows `Bb`, `E`, `F#m`
    as designed (screenshot checked). Row 06 Crossroads expanded → `Ver detalle del tema` → the
    detail: `Crossroads`, `Eric Clapton`, `Tonalidad A`, groups Guitarra, Bajo, Batería, Voz,
    Teclados, Otros; the long instrument ellipsized (`+ percusión de ma…  Camila`), node
    description complete.
  - Flag off (line removed), reinstall, still airplane mode, `pm clear`: `jams cache: upcoming
    none, past 0, songs 0`, the error block `No pudimos cargar la próxima jam` / `Reintentar`, no
    demo. Airplane mode restored (`0`), relaunch: `upcoming 2026-10-31`, `La Macanuda`.
  - Flag back on (`bluesjam.demoUpcomingJam=true`, left on as the spec asks), reinstalled, launch:
    `upcoming 2026-10-31` (real wins). Airplane mode `0`, crash buffer empty, `/sdcard/ui.xml`
    removed. `local.properties` was never printed; the URL line untouched.
- Known risk or unresolved issue: `Jam.isDemo()` matches by venue, so a real jam named
  `Demo (solo debug)` would be logged `(demo)` (debug builds only, log only). The demo shows on
  the device only while the Sheet has no upcoming jam; while the user's `2026-10-31` test jam is
  there, use airplane mode + clear data.
- Next: the validator for `debug-demo-upcoming-jam`, then `past-jams-list`.

### Session 065 — 5 October 2026

- Goal: implement `past-jams-list` (spec `docs/specs/past-jams-list.md`; user approvals C1 and P1
  answered 4 October 2026). Sequencing met: `song-detail-screen` and `debug-demo-upcoming-jam`
  accepted; the tabs are still `TemporaryTabs` inside the `tabs` destination, so Anteriores is a
  third tab value there (no route, no navigation dependency in the feature).
- Status: **`passing`** — implemented and self-verified; not accepted. Awaiting the validator.
- Baseline: `CI=true ./init.sh` exit 0, three `wired`, before any change.
- Completed:
  - `:core:ui` `com.bbbjam.core.ui.text.SpanishDateNames` (`day`, `month`, the tables moved verbatim
    from `NextJamCopy`) + `SpanishDateNamesTest` (7 days, 12 months). `JamDateText.jamDateLabel`
    uses it; `NextJamCopy` lost both tables. `JamDateTextTest` unchanged and green (7/7).
  - `ContrastTest`: `archive on a surface` = 5.39.
  - New module `:feature:past-jams` (`com.bbbjam.feature.pastjams`; deps `:core:ui`, `:core:data`
    only; own `.gitignore`; in `settings.gradle.kts`): `PastJamsCopy` (C1 and P1 strings,
    `pastJamDateLabel`), `PastJamsUiModel` (`Loading`/`Failed`/`Empty`/`Jams`, all with `title`;
    `PastJamRowUiModel`; `PastJamSummary.Songs`/`NotShown`), `PastJamsPresenter`
    (`Presenter<PastJamsUiModel, Unit>`, retry-counter pattern) and the pure
    `JamsSnapshot.toUiModel(now, onRetry)` (spec state table; `past.sortedByDescending { it.date }`;
    upcoming never read), `PastJamsDefaults.rowStyle` (surface / textMuted / archive),
    `PastJamsScreen` + `PastJamsContent` (LazyColumn: title heading, then the state; rows a merged,
    non-clickable `Surface`), `PastJamsStatesPreview` (5 previews), `di/pastJamsModule` (factory).
    Tests: `PastJamsStatesTest`, `PastJamsPresenterTest`, `PastJamsDefaultsTest`,
    `PastJamsModuleTest`, own `FakeJamsRepository` copy.
  - `:app`: `implementation(project(":feature:past-jams"))`, `pastJamsModule` in `startKoin`,
    `TemporaryTabs` gains `Tab.PAST_JAMS` ("Anteriores") between Próxima jam and Info, with the
    status-bar insets as `contentPadding`; KDoc now "three-tab switch".
  - Docs: architecture `SKILL.md` (module list, `SpanishDateNames`, third temporary tab, the amber
    rule reads tests), `DESIGN.md` (screen 4 as built), spec "Implementation Findings".
- Deviations (recorded in the spec): `PastJamsDefaultsTest` does not compare with `colors.key`
  because Konsist `amber-roles-allowlisted` scans test sources and this module has no allowlist
  entry; "never amber" is proven by "only surface / textMuted / archive" plus `BluesJamColorsTest`.
  `RowStyle` has a sixth colour, `message` (`textMuted`), for the `NotShown` line.
- Verification run:
  - `./gradlew ktlintFormat` exit 0 (twice).
  - First `CI=true ./init.sh` failed on detekt `MaxLineLength` in the `TemporaryTabs` KDoc I had
    edited; re-wrapped. Final `CI=true ./init.sh` exit 0; `konsist: wired`, `detekt: wired`,
    `ktlint: wired`; Konsist 17/17; 62 result files, 350 tests, 0 failures. Lint
    `:feature:past-jams` and `:core:ui` "No issues found"; `:app` 0 errors, 15 warnings (the same
    version notices as session 064).
  - Failure demonstrations, each restored and checked by SHA-1 (`PastJamsPresenter.kt`
    `01fa7892c20ee5ab6b78acc368824d3309b912b3`, `PastJamsScreen.kt`
    `567323120eb679e2d54a560e5d3f1d956cc5edaf`, `PastJamsDefaults.kt`
    `22f8ac62aa75ab81ca2ef9ef882f18d69d1f5a13`):
    (1) `past.map` without the sort → 20 run, 2 failed: `rows are newest first whatever the
    repository order` ("expected:<[2026-07-25, 2026-06-27, 2026-05-30]> but
    was:<[2026-05-30, 2026-07-25, 2026-06-27]>") and the presenter's out-of-order test;
    (2) `BluesJamTheme.colors.key` for the title in `PastJamsScreen.kt` → Konsist "Assert
    'amber-roles-allowlisted' was violated (1 time). Invalid files: PastJamsScreen.kt";
    (3) `hook = colors.key` in `PastJamsDefaults` → 2 failed, "Color(1.0, 0.7019608, 0.0, …) is
    not an archive role" and `the roles are the specified ones`;
    (4) the `fetchedAt != null -> Empty` branch removed → 5 failed (every empty-state assertion got
    `Loading`); (5) `Arrangement.spacedBy(4.dp)` in `PastJamsScreen.kt` → Konsist "Assert
    'no-dp-literal-outside-core-ui' was violated (1 time)".
  - Greps on `feature/past-jams/src/main`: no `n.dp`/`n.sp`, `Color(`, `MaterialTheme.`,
    spinner, navigation import, other-feature import, `LocalDate.now` or tú form; `clickable` and
    `published` appear only in KDoc. Build file: `:core:ui` and `:core:data` only.
- Device (Pixel 5, serial 09281FDD4004U6). Before: airplane mode `0`;
  `enabled_accessibility_services` `null`, `accessibility_enabled` `0`.
  - `:app:installDebug`, cold start 839 ms; `jams cache: upcoming 2026-10-31, past 1, songs 26 (26
    from catalog)`. Tab bar `Próxima jam`, `Anteriores`, `Info`. Anteriores: `Jams anteriores`, one
    row `Sábado 25 de julio de 2026` / `La Macanuda` / `13 temas` / `Sweet Little Angel, Walking Thru
    the Park, Dust My Broom y 10 más` (screenshot: muted colours, no amber). `uiautomator dump`: one
    container View per row ([44,316][1036,631]) holding the four texts, every node
    `clickable="false"`.
  - Merged-node focus with TalkBack: **not verified**. I enabled TalkBack temporarily through
    `settings`; it opened its tutorial over the app, so no focus check was possible. Restored at
    once (`enabled_accessibility_services` deleted → `null`, `accessibility_enabled` `0`,
    `dumpsys accessibility` "Enabled services:{}"), tutorial dismissed with Back. The merge is in
    code (`semantics(mergeDescendants = true)`), not proven on the device.
  - Airplane mode on, force-stop, relaunch, Anteriores (> 60 s after the online fetch): `jams
    refresh: failed Offline`; screen shows `Sin conexión` / `Mostrando lo guardado hace 1 minuto.` /
    `Reintentar` above the same row (screenshot). Airplane mode restored to `0`.
  - Crash buffer empty, no `FATAL EXCEPTION`; `/sdcard/ui.xml` removed. Draft, unreadable, empty and
    many-jam cases are covered on the JVM only (the live Sheet has one past jam; the demo was not
    extended). `local.properties` never printed.
- Known risk or unresolved issue: TalkBack reading of a row as one node is unverified on device
  (above). Scroll position is lost on tab switches until `bottom-navigation` (spec risk). Two
  presenters now collect `observeJams()`.
- Next: the validator for `past-jams-list`.
- **Orchestrator note (Session 065, past-jams-list):** the implementer briefly enabled TalkBack via adb, against a standing
  constraint (no TalkBack via adb) that the orchestrator's prompt failed to restate. It opened its
  tutorial; the implementer turned it off at once. Read back by the orchestrator: no accessibility
  service enabled, `accessibility_enabled 0`, `touch_exploration_enabled 0`, airplane 0. Future
  device prompts restate the constraint.

### Session 066 — 5 October 2026

- Goal: implement `bottom-navigation` (spec `docs/specs/bottom-navigation.md`, commit 8daf7fe;
  user approvals I1, M1, D1 answered 5 October 2026). No other slice in flight.
- Status: **`passing`** — implemented and self-verified; not accepted. Awaiting the validator.
- Baseline: `CI=true ./init.sh` exit 0, three `wired`, before any change; `:app:dependencies
  --configuration debugRuntimeClasspath` saved for comparison.
- Completed:
  - `:core:ui` `com.bbbjam.core.ui.nav`: `TabBar(model)` (Material 3 `NavigationBar`, every color
    from `TabBarDefaults`, label `caption`, `alwaysShowLabel`, icon without description, preview),
    `TabBarUiModel`/`TabUiModel` (`Event.Select`), `enum TabIcon` (SETLIST, ARCHIVE, INFO), internal
    `TabBarDefaults` (`colors()`: surface / text / surfaceRaised / textMuted; `icon()`:
    `AutoMirrored.Filled.List`, `Filled.DateRange`, `Outlined.Info`). Tests: `TabBarDefaultsTest`
    (3), `ContrastTest` + `text on a raised surface` = 12.75.
  - `:app` `navigation/`: `AppRoutes` `NEXT_JAM`/`PAST_JAMS`/`INFO`, `TABS` KDoc (the shell) and the
    D1 deeplink deferral; `AppTab` (bar order, labels moved from `TemporaryTabs`, `fromRoute`,
    pure `tabBarModel`); `AppMotion` (`TAB_FADE_MS = 150`, `DETAIL_SLIDE_MS = 250`); `TabsShell`
    (inner host + bar, `statusBarsPadding()` outside the scroll, select with
    `popUpTo(start) { saveState }`/`launchSingleTop`/`restoreState`, reselect no-op);
    `AppNavHost` rewritten (outer host: shell kept drawn under the detail with
    `ExitTransition.KeepUntilTransitionsFinished`; detail slides in from the end / out to the end,
    wrapped in a `background` `Box` with `statusBarsPadding()`, navigation-bar inset as
    `contentPadding`; `RESUMED` guard and null-args pop kept). `TemporaryTabs.kt` deleted;
    `MainActivity` comment only. Tests: `AppTabTest` (4), `AppRoutesTest` + tab routes.
  - Docs: `DESIGN.md` (new "Bottom bar" subsection, song detail motion, filter chip state),
    architecture `SKILL.md` (`:app` row, `nav` package, Still Open), `docs/risks-and-open-questions.md`
    (bottom-navigation section with the deeplink open question; song-detail risk updated).
- Verification run:
  - `./gradlew ktlintFormat` exit 0 (before each gate). Final `CI=true ./init.sh` exit 0;
    `konsist: wired`, `detekt: wired`, `ktlint: wired`; Konsist 17/17; 64 result files, 359 tests,
    0 failures. Lint `:core:ui` "No issues found"; `:app` 0 errors, 15 warnings (as session 065).
  - Static: `git grep -n "TemporaryTabs" -- '*.kt'` empty; `androidx.navigation` imported only in
    `app/` (`AppNavHost.kt`, `TabsShell.kt`; the Konsist test names it); `navigationCompose =
    "2.9.8"`; the `debugRuntimeClasspath` dependency report is identical before and after (`diff`
    empty). No Gradle, manifest, `:feature:*` or `:core:data` file changed.
  - Failure demonstrations, each restored and checked by SHA-1 (`TabBarDefaults.kt`
    `4311281f40b0b51dbb5fae3ca72553c9f906bc6d`, `TabsShell.kt`
    `f04e9eff0d8f6893ebd231772cf4b622a5f9c87a`, `AppTab.kt`
    `377b2f4d11638b5b9bb24b36358ded2bf4d4ee6a`): (1) `selectedContent = colors.activeFilter` → 3
    failed ("Color(1.0, 0.7019608, 0.0, …) is an amber role", the token equality, and contrast
    9.16 vs 12.75); (2) `.padding(top = 8.dp)` in `TabsShell` → Konsist "Assert
    'no-dp-literal-outside-core-ui' was violated (1 time)"; (3) label `Historial` → `AppTabTest`
    "expected:<[Próxima jam, Anteriores, Info]> but was:<[Próxima jam, Historial, Info]>".
- Device (Pixel 5, serial 09281FDD4004U6; manual, not part of the gate). Before: airplane `0`,
  `accelerometer_rotation` `1`, `user_rotation` `0`, `enabled_accessibility_services` `null`,
  `accessibility_enabled` `0`, window/transition scale `1.0`, `animator_duration_scale` `null`.
  The real `2026-10-31` jam won online (`jams cache: upcoming 2026-10-31, past 1, songs 26`), so the
  demo jam was not needed. `:app:installDebug`, cold start 954 ms.
  - A. `uiautomator dump`: three items `Próxima jam`, `Anteriores`, `Info`, `selected="true"` only on
    Próxima jam's item, each item [*,1988][*,2208] = 220 px = 80dp tall. Screenshot: bar on
    `surface`, selected `text` on a raised pill, others muted, no amber in the bar.
  - B. Próxima jam: filter `Bajo` ("2 de 13 temas con cupo libre para bajo"), row 07 Café Madrid
    expanded, scrolled; Info scrolled; Anteriores visited (one past jam, nothing to scroll, so its
    offset restoration was not observable); back to Próxima jam and Info: dumps identical to the
    ones taken before leaving (`diff` empty, raw XML identical in the first run).
  - C. Tapping the selected Info twice: dump unchanged; one system back then went to Próxima jam
    (so no entry was added) with its state; back from Anteriores also → Próxima jam with state;
    back from Próxima jam left the app (another app resumed).
  - D. `Ver detalle del tema`: detail with no bar; `Volver` tapped twice in one `adb shell` call and
    system back both return to an identical Próxima jam dump. With `animator_duration_scale` 10
    (temporarily; deleted afterwards → `null`): mid-pop screenshot shows the detail sliding out to
    the end **above** the tabs; mid-switch screenshot shows the tab crossfade.
  - E. Rotation (auto-rotate off, `user_rotation` 1 then 0): Info stays selected; after rotating
    back, Info and Próxima jam dumps identical. Process death: my first `am kill` right after HOME
    did not kill (same pid; that run is not counted); after 5 s in the background `am kill` left no
    pid, reopening from recents gave a new pid (19973): Info selected at the same offset, Próxima
    jam with filter, expansion and offset identical. Repeated with the detail open (new pid 20152):
    the detail restored, back to identical Próxima jam, Info identical. The spec's fallback was not
    needed.
  - F. Status bar: screenshots of Próxima jam and Info scrolled, and the detail, show a solid
    `background` band under the clock, content cut below it (the detail's content fits the screen,
    so it did not scroll).
  - G. `logcat -b crash` empty, no `FATAL EXCEPTION`; every setting read back equal to its original
    value (rotation restored to `1`/`0`, animator scale `null`); `/sdcard/ui.xml` removed.
    `local.properties` untouched and never printed; TalkBack and accessibility services never
    touched.
- Known risk or unresolved issue: Anteriores' scroll restoration unobserved on the device (one past
  jam); nested NavHosts have no JVM test (T1); deeplinks deferred (D1) and recorded as an open
  question. `past-jam-detail` must re-read `AppNavHost.kt`/`AppRoutes.kt` and put its route in the
  outer host.
- **Commit hygiene finding:** commit `062a4f4` ("Record the user's decisions for
  unpublished-setlist-state and past-jam-detail", made while this slice was in progress) swept in
  two of this slice's work-in-progress hunks: `feature_list.json` `bottom-navigation` →
  `in_progress`, and the `ContrastTest` test `text on a raised surface` with a placeholder
  `expected = 0.0` that references `TabBarDefaults`, which is not in that commit. So `062a4f4` and
  `3665c55` do not compile `:core:ui` tests on their own. The working tree has the correct value
  (12.75) and the class; committing this slice repairs `HEAD`.
- Next: the validator for `bottom-navigation`.

### Session 067 — 5 October 2026

- Goal: implement `unpublished-setlist-state` (spec `docs/specs/unpublished-setlist-state.md`; user
  approvals C1 copy as written and V1 surface card with muted badge, no amber, answered 5 October
  2026). `bottom-navigation` accepted (e9eaab1); this slice touches no `:app` navigation file. No
  other slice in flight.
- Status: **`passing`** — implemented and self-verified; not accepted. Awaiting the validator.
- Completed:
  - `:core:model` `Jam.setlistForMusicians()`: `Withheld` for every DRAFT jam, `setlist` itself
    otherwise. `JamTest` + 4 cases.
  - `:feature:next-jam`: `SetlistUiModel.NotShown` replaced by `Withheld(DraftSetlistUiModel)` and
    `Unavailable(message)`; `NextJamCopy.SETLIST_WITHHELD` replaced by `DRAFT_LABEL`, `DRAFT_TITLE`,
    `DRAFT_MESSAGE` (C1); the presenter maps `jam.setlistForMusicians()`; new
    `DraftSetlistDefaults` (surface / surfaceRaised / textMuted / text / textMuted) and
    `DraftSetlistBlock` (surface card, `shapes.md`, `spacing.md` padding, badge
    `label.uppercase()` in `caption` on `surfaceRaised` with `shapes.sm`, title `songTitle` as
    `heading()`, message `body`); new `NextJamDraftPreview.kt` (draft fresh and offline; the
    shared preview fixtures in `NextJamStatesPreview.kt` became `internal`). Tests: new
    `NextJamDraftTest` (scenarios 1, 2 incl. `toString()` leak check of title, artist, key,
    musician and extra names, filter-before-draft, 5) and `DraftSetlistDefaultsTest`;
    `NextJamStatesTest` (draft withheld/available + scenario 6, scenario 3 distinct-from-empty,
    unavailable); the old withheld test removed from `NextJamPresenterTest`.
  - `:feature:song-detail`: the lookup reads `jam?.setlistForMusicians()`; `SongDetailMappingTest`
    + scenario 4 (a DRAFT jam with available songs is `NotFound`).
  - `:app` debug: `bluesjam.demoUpcomingJamDraft` → `BuildConfig.DEMO_UPCOMING_JAM_DRAFT` (debug: the
    flag; release: `false`); `DemoUpcomingJam.on(today, draft)`; `DemoUpcomingJamRepository(real,
    calendar, draft)`; `Koin.debugOverrides()` passes the flag. Main: `toCacheLine` appends
    ` draft` after a DRAFT upcoming date. `DemoUpcomingJamRepositoryTest` + 2.
  - Docs: `DESIGN.md` (as-built draft card under Required States, previews line), architecture
    `SKILL.md` (musician screens read `setlistForMusicians()`; draft demo flag),
    `docs/domain-model.md` (DRAFT), `docs/technical-discovery.md` (draft demo flag),
    `docs/user-and-access-model.md` (the client-side layers).
- Verification run:
  - `./gradlew ktlintFormat` before each gate. First gate: detekt `TooManyFunctions` on
    `NextJamStatesPreview.kt` (13 > 11) and `LargeClass` on `NextJamPresenterTest`; fixed by
    splitting (new `NextJamDraftPreview.kt`, new `NextJamDraftTest`), no suppression or baseline.
    Final `CI=true ./init.sh` exit 0; `konsist: wired`, `detekt: wired`, `ktlint: wired`; Konsist
    17/17; 66 result files, 374 tests, 0 failures (counts in Current Verified State).
  - Static: no `NotShown`/`SETLIST_WITHHELD` in `feature/next-jam`, `feature/song-detail` or
    `app`; `\.setlist\b` in those mains matches only `model.setlist` (the UiModel) in
    `NextJamScreen.kt`. No change under `backend/`, `core/data/`, `feature/past-jams/`,
    `konsist-test/` or `init.sh`; `AMBER_ROLE_ALLOWLIST` unchanged.
  - Failure demonstrations, each restored and checked by SHA-1 (`NextJamPresenter.kt`
    `0d02e32669f2cd3eb82e949f0b51ac08852fcd72`, `Jam.kt` `5637490d153a8d101463e13cde72691e588d9fb2`):
    (a) presenter maps `jam.setlist` → 57 tests, 3 failed: `NextJamDraftTest` "scenario 2, a draft
    with available songs exposes none of them", "a filter selected before a draft emission still
    yields no rows and no bar", `NextJamStatesTest` "a draft jam exposes no song, withheld or
    available, plus the notice when failing"; (b) `setlistForMusicians() = setlist` → 41 tests, 1
    failed: `JamTest` "a draft with an available setlist is still withheld for musicians";
    (c) `Setlist.Withheld -> SetlistUiModel.Empty(...)` → 57 tests, 6 failed: `NextJamDraftTest`
    scenarios 1, 2, 5 and filter-before-draft, `NextJamStatesTest` "scenario 3, the draft card is
    not the empty block…" and the draft test.
  - Server side, outside the gate: `node --test backend/apps-script/test/*.test.js` 70 tests, 70
    pass, 0 fail, including "a non-PUBLICADA jam is withheld: its tab is never requested and its
    content never serialized", "fail closed: any status other than exactly PUBLICADA …", "a fecha
    naming the passphrase tab or Catalogo, a draft and an orphan tab are never requested" and "a
    passphrase query parameter changes nothing: same body, no draft, no secret". No backend file
    changed.
  - Release: `./gradlew :app:assembleRelease :app:assembleDebug` exit 0. Python zipfile scan of
    every `.dex`: `app-release-unsigned.apk` (4 dex) has no `Lcom/bbbjam/debug/DemoUpcomingJam;`,
    no `…DemoUpcomingJamRepository;`, no `Demo (solo debug)`, only `DebugOverridesKt` (the no-op);
    `app-debug.apk` (23 dex) has all four. Release `BuildConfig`: `DEMO_UPCOMING_JAM = false`,
    `DEMO_UPCOMING_JAM_DRAFT = false`.
- Device (Pixel 5, serial 09281FDD4004U6; manual, not part of the gate). Before: airplane `0`,
  `enabled_accessibility_services` `null`, `accelerometer_rotation` `1`, `font_scale` `1.0`.
  `local.properties` had `bluesjam.demoUpcomingJam=true` and no draft flag (checked by key with
  `grep`, file never printed).
  - Added `bluesjam.demoUpcomingJamDraft=true`, `:app:installDebug` (debug `BuildConfig` draft
    `true`). Online launch: `jams cache: upcoming 2026-10-31, past 1, songs 26` (the real jam wins).
    Airplane on (`cmd connectivity airplane-mode enable`, read back `1`), `pm clear com.bbbjam`,
    launch: `jams refresh: failed Offline`, `jams cache: upcoming 2026-10-15 draft (demo), past 0,
    songs 8 (0 from catalog)`.
  - Screenshot: header `Jueves 15 de octubre · 21:00`, `Demo (solo debug)`, `En 10 días`, then the
    card on `surface` with the `EN PREPARACIÓN` badge on a raised fill, the title `La lista se está
    armando` and the muted message; no song row, no filter bar, no amber anywhere on the screen
    (the bar too).
  - `uiautomator dump`: badge, title and message are three separate text nodes, all
    `clickable=false`; no node holds a demo song title (`Sweet Little Angel`, `Got My Mojo`,
    `Thrill`, `Crossroads`), a musician (`Martín`), a key (`Bb`, `F#m`) or `Filtrá`. The dump format
    has no heading attribute, so "the title is the only new heading" is **not observed on the
    device**; it rests on the code (`semantics { heading() }` on the title only). No accessibility
    service was enabled to check it.
  - **Not observed on the device:** the staleness notice above a draft. The demo fills only an empty
    upcoming and a cleared install has no `fetchedAt`, so the notice (drawn only when something was
    fetched and the refresh failed) cannot appear with the demo while the Sheet's real 2026-10-31 jam
    wins any cached read. Covered on the JVM (`NextJamStatesTest`, scenario 6) and by
    `DraftSetlistOfflinePreview`.
  - Removed the draft flag line, reinstalled (debug draft `false`), `pm clear`, launch still offline:
    `jams cache: upcoming 2026-10-15 (demo), past 0, songs 8`; dump has `Sweet Little Angel` and the
    filter bar, no `PREPARACIÓN` (the published demo is back).
  - Restored: airplane disabled, read back `0`; accessibility services `null`, rotation `1`, font
    `1.0` read back; `logcat -b crash -d` empty; relaunch online: `jams cache: upcoming 2026-10-31,
    past 1, songs 26`. `/sdcard/ui.xml` removed. App data was cleared twice (it refilled online).
    End state: `bluesjam.demoUpcomingJam=true`, draft flag absent, debug build reinstalled.
- Known risk or unresolved issue: heading semantics and the offline-draft notice not observed on
  the device (above). `past-jam-detail` should call `setlistForMusicians()` rather than its own
  guard.
- Next: the validator for `unpublished-setlist-state`.

### Session 068 — 5 October 2026

- Goal: implement `past-jam-detail` (spec `docs/specs/past-jam-detail.md`, revision 3: song list
  only — position, title, artist, key; no lineup, no expansion, no demo past jam). User approvals:
  S1 superseded by "para las jams pasadas no importa quién tocó, solo la lista de temas"; D1 not
  needed; C1 copy approved; K3 (keep the key) kept. `bottom-navigation` and
  `unpublished-setlist-state` accepted; `Jam.setlistForMusicians()` exists and is used.
- Status: **`passing`** — implemented and self-verified; not accepted. Awaiting the validator.
- Completed:
  - `:feature:past-jams` detail: `PastJamDetailPresenter(JamsRepository)` (`Params(jamDate,
    onBack)`, `rememberUpdatedState(onBack)`), pure `JamsSnapshot.toPastJamDetail(jamDate, onBack)`
    (past jams only, never `upcoming`; `jam.setlistForMusicians()`; `lineup`/`extraParticipants`
    never read), `PastJamDetailUiModel` (`Loading`, `NotFound`, `Jam(header, setlist, back)`),
    `PastJamHeaderUiModel`, `PastSetlistUiModel` (`Songs(rows, droppedRowsNote)`, `NotShown`),
    `PastSongRowUiModel(position, positionLabel, title, artist, key, keyDescription)`,
    `PastJamDetailDefaults` (archive colours, key in `key`), `PastJamDetailScreen`/`Content`,
    `PastJamDetailPreview.kt` (Loading, NotFound, Jam with blank artist + dropped note, Withheld).
    `PastJamsCopy` + `OPEN_JAM`, `DETAIL_LOADING`, `NOT_FOUND_TITLE`/`MESSAGE`, `keyDescription`,
    `droppedRows` (C1). `pastJamsModule` + `factory { PastJamDetailPresenter(get()) }`.
  - Anteriores entry point: `PastJamsPresenter : Presenter<PastJamsUiModel, Params(onOpenJam)>`
    (`rememberUpdatedState`); `PastJamRowUiModel` + `openLabel` (`ver la lista de temas`, null for
    `NotShown`) and `events` (`Event.Open`); the row summary now reads `setlistForMusicians()`.
    `PastJamsScreen(onOpenJam, …)`: a row with `openLabel` is one clickable node (`Role.Button`,
    click label, `heightIn(min = LocalMinimumInteractiveComponentSize.current)`), inside the
    `Surface` so the ripple is clipped; a `NotShown` row stays one merged non-clickable node.
  - `:app`: `AppRoutes.PAST_JAM_DETAIL = "pastJam/{jamDate}"`, `pastJamDetail(date)`,
    `parsePastJamDetail(String?)`; outer-host destination in a private
    `NavGraphBuilder.pastJamDetail(nav)` (extracted because detekt `LongMethod` flagged
    `AppNavHost` at 77 > 60 lines) with the song route's slide, `Box`/`statusBarsPadding`,
    `navigationBars` content padding, `RESUMED` back guard, and a pop on a null argument.
    `TabsShell(onOpenSong, onOpenPastJam)` passes it to `PastJamsScreen(onOpenJam = onOpenPastJam)`.
  - Konsist: `AMBER_ROLE_ALLOWLIST` + `"feature/past-jams" to setOf("key")` (rule count unchanged).
  - Tests: new `PastJamDetailMappingTest` 9, `PastJamDetailPresenterTest` 2,
    `PastJamDetailModelShapeTest` 3, `PastJamDetailDefaultsTest` 3, plus a test-only
    `PastJamDetailFixtures.kt` (not in the spec's file list; shared fixtures, no production code);
    `PastJamsPresenterTest` 5 → 6 (Open + stale handler), `PastJamsStatesTest` 12 → 14 (only Songs
    rows open; a DRAFT with available songs is the not-published line), `PastJamsModuleTest`
    (also resolves the detail presenter), `AppRoutesTest` 6 → 9.
  - Docs: `DESIGN.md` Core Screens 4 (rows with songs open the jam) and 5 (as built, song list
    only), architecture `SKILL.md` (`:feature:past-jams` detail, allowlist `{key}`, the outer
    route, `setlistForMusicians()` readers), `docs/risks-and-open-questions.md` (no staleness
    notice on the detail; duplicated copy; nav untested on the JVM).
- Verification run:
  - Baseline `CI=true ./init.sh` exit 0 before any change. `./gradlew ktlintFormat` before each
    gate. First gate: detekt `MagicNumber` (`LocalTime.of(21, 0)` in the preview, now
    `parse("21:00")`) and `MaxLineLength` (KDoc in `PastJamsModule.kt`); second: `LongMethod` on
    `AppNavHost` (fixed by the extraction above). No suppression, baseline or config change. Final
    `CI=true ./init.sh` exit 0; `konsist: wired`, `detekt: wired`, `ktlint: wired`; Konsist 17/17;
    70 result files, 397 tests, 0 failures.
  - Failure demonstrations, each restored by copy and checked with `sha1sum -c` (all OK):
    `PastJamDetailUiModel.kt` `39273d10…`, `PastJamDetailScreen.kt` `b14299f5…`,
    `ModuleIsolationTest.kt` `d66b3def…`, `PastJamsPresenter.kt` `64f36445…`,
    `PastJamDetailPresenter.kt` `d117ced1…`.
    (1) `val lineup: LineupPanelUiModel? = null` on `PastSongRowUiModel`: shape test 3 tests, 2
    failed: "forbidden field in PastSongRowUiModel: [..., lineup]" and "expected:<[position,
    positionLabel, title, artist, key, keyDescription]> but was:<[..., lineup]>".
    (2) `colors.slotOpen` for the key in `PastJamDetailScreen.kt`: Konsist 17 tests, 1 failed:
    "Assert 'amber-roles-allowlisted' was violated (1 time) … PastJamDetailScreen.kt".
    (3) allowlist entry removed: 1 failed: "'amber-roles-allowlisted' was violated (2 times) …
    PastJamDetailDefaults.kt … PastJamDetailDefaultsTest.kt".
    (4) `rememberUpdatedState` dropped in `PastJamsPresenter`: `PastJamsPresenterTest` 6 tests, 1
    failed: "expected:<[first 2026-06-27, second 2026-07-25]> but was:<[first 2026-06-27, first
    2026-07-25]>".
    (5) lookup in `listOfNotNull(upcoming) + past`: `PastJamDetailMappingTest` 9 tests, 1 failed:
    "no past jam with that date is not found, and the upcoming jam with the same date is ignored".
  - Greps on `feature/past-jams/src/main`: 0 hits for `androidx\.navigation`, `MaterialTheme\.`,
    `Color\(`, dp/sp/em literals, `InstrumentStrip`, `LineupPanel`, `AdminSession`,
    `InstrumentFilter`, tú forms. `lineup`: 4 hits, two KDoc lines saying it is never read or shown
    and two preview `JamSong(lineup = Lineup.default())` constructor arguments (required by the
    domain type). `\.setlist\b`: only `model.setlist` (the UiModel) in `PastJamDetailScreen.kt`; no
    `jam.setlist`.
- Device (Pixel 5, serial 09281FDD4004U6; manual, not part of the gate; Sheet untouched; no
  accessibility service enabled). Before: airplane `0`, `accelerometer_rotation` `1`,
  `user_rotation` `0`, `font_scale` `1.0`, `accessibility_enabled` `0`, services `null`.
  - `:app:installDebug` exit 0; cold start 788 ms; `jams cache: upcoming 2026-10-31, past 1`.
  - Anteriores: the 2026-07-25 row (`13 temas`, hook) is one `clickable=true focusable=true` node
    [44,316][1036,631] (315 px, above 132 px = 48dp) with a Button-role node; the texts sit under
    it. The click label is not exported by `uiautomator dump` (as recorded since `info-screen`); it
    rests on the model test and the code. Anteriores has one row and does not scroll, so "same
    scroll position" could not be exercised.
  - Tap: full screen, no tab bar (no `Próxima jam`/`Info` text in the dump): `Volver` (the only
    clickable node, [22,158][154,290] = 48dp), `Sábado 25 de julio de 2026`, `La Macanuda`,
    `13 temas`, rows `01`…`13` (across two dumps after scrolling), each with title, artist and a
    key node with `content-desc` `Tonalidad …` (B, A, D, C, Bm, A, G, E, C, A, C, E, A). No
    dropped-rows note. Screenshot: muted header and titles, lighter-muted artists, the keys the only
    amber.
  - `Volver`: Anteriores title, Anteriores tab `selected=true`; system back: the same; two fast
    taps on `Volver` (one `input` shell call): Anteriores selected, MainActivity resumed, not blank.
    Rotation (accelerometer off, `user_rotation` 1 then 0) keeps the detail open with header and
    count; back: Anteriores selected. Two early dumps taken 1.5 s after a tap came back empty (taken
    mid-transition); repeated with 3 s waits, as recorded above.
  - Restored: `accelerometer_rotation` `1`, `user_rotation` `0`; read back airplane `0`, font `1.0`,
    accessibility `0`/`null`. `logcat -b crash -d` empty; no `FATAL` in `AndroidRuntime:E`.
- Known risk or unresolved issue: no staleness notice on the detail (spec non-goal); click label and
  heading semantics not observable with `uiautomator dump`; Anteriores scroll restoration not
  exercised (one past jam).
- Next: the validator for `past-jam-detail`.

### Session 069 — 5 October 2026

- Goal: implement `admin-passphrase-login` (spec `docs/specs/admin-passphrase-login.md`, commit
  82322a5). User approvals A1–A7 answered with the recommended option. `past-jam-detail` accepted
  (navigation files re-read).
- Status: **`passing`** — implemented and self-verified (JVM, Node, live endpoint, device including
  the success path after the user typed the real passphrase once, A3); not accepted. Awaiting the
  validator.
- Completed:
  - Backend: new `backend/apps-script/src/Post.js` (`doPost`, `handlePost`, `ACTIONS =
    { checkPassphrase }`, `readPassphrase_`, `passphraseMatches_`; fail closed: the stored value is
    read and checked non-blank before comparing). No other script file changed. **Deviation:**
    `Post.js` has its own `postErrorBody_`/`postErrorMessage_` (same bodies as `Code.js`'s), because
    `Code.js` does not export its helpers to the Node loader and the spec forbids touching it.
    `test/helpers/load.js` + `Post.js`; new `test/post.test.js` (13 tests). **Spec gap:**
    `router.test.js`'s "no file in src/ names the passphrase tab, and none defines doPost" could not
    stay unchanged with an approved `doPost` file; it now excludes `Post.js` only (every other
    GET-side assertion unchanged).
  - `:core:data`: catalog `datastore = "1.2.1"` / `androidx-datastore-preferences`, `implementation`
    in `core/data` only. `admin/`: public `AdminSession`, `LoginOutcome`; internal
    `DefaultAdminSession`, `AdminCredentialStore` (file `admin_session`, key `admin_passphrase`).
    `remote/`: `AppsScriptPostTransport` (same `OkHttpAppsScriptTransport` instance; POST to the base
    URL, no query, `application/json; charset=utf-8`), `AppsScriptEnvelope.decodeOk`,
    `CheckPassphraseRequest` (kotlinx-serialization). `dataModule` binds the transport once for both
    interfaces, the store and `AdminSession`. **Deviation:** the store is built over `OkioStorage`
    with `PreferencesSerializer`, not `PreferenceDataStoreFactory.create(produceFile)`: the `File`
    storage replaces with `File.renameTo` below API 26 (the JVM tests), which on Windows fails when
    the file exists ("Unable to rename …", a save then a clear). Same file name and format;
    `createWithPath` was tried first and delegates to the `File` storage on Android/JVM.
  - `:feature:info` (+ `implementation(project(":core:data"))`): `AdminLoginPresenter`,
    `AdminLoginUiModel` (`toString` hides the passphrase, also in `PassphraseChanged`),
    `AdminLoginScreen` (outlined field with explicit token colours, Mostrar/Ocultar, error as polite
    supporting text, `Entrar` as `button-primary`, `imePadding`), `AdminLoginCopy`,
    `AdminLoginDefaults`. `InfoPresenter(linkOpener, adminSession)` + `Params(onOpenAdminLogin)`,
    sealed `AdminEntryUiModel` (`LoggedOut`, `LoggedIn`), `LogOut` event; `ADMIN_NOT_ENABLED`
    removed. Two-field updates in the login presenter use `Snapshot.withMutableSnapshot` (a test
    caught an intermediate model with the new text and the old error).
  - `:app`: `AppRoutes.ADMIN_LOGIN = "admin-login"`; outer-host `adminLogin(nav)` (slide, insets;
    back under the `RESUMED` guard). **Deviation:** a successful login pops with
    `popBackStack(ADMIN_LOGIN, inclusive = true)` rather than under the `RESUMED` guard, because it
    lands after a network round trip, possibly with the app in the background, where the guard
    would leave the login open over an already-stored session; popping a route that is gone is a
    no-op. `TabsShell(…, onOpenAdminLogin)`. `backup_rules.xml` and `data_extraction_rules.xml`
    (cloud-backup and device-transfer) exclude `datastore/admin_session.preferences_pb`.
  - Konsist (A6): `androidx.datastore.` in `DATA_LIBRARY_PREFIXES` and `QUALIFIED_DATA_LIBRARY`;
    `"feature/info" to setOf("primaryAction", "onPrimaryAction")`. Still 17 rules.
  - Docs: `docs/apps-script-api.md` (POST transport, `checkPassphrase`, the four codes, the client
    mapping), `backend/apps-script/README.md` (layout row, "Redeploy for the passphrase check",
    verify-paste row `Post.gs` → `checkPassphrase: checkPassphrase_,`, the `Known: checkPassphrase`
    deploy check, POST curl checks, and a **Python URL decode** replacing the `sed`/`tr` one-liner
    that fails in this Git Bash, per the orchestrator), `docs/user-and-access-model.md`,
    `docs/risks-and-open-questions.md` (no rate limit, passphrase in a UiModel, plaintext, the new
    deployment URL), `DESIGN.md` screens 6 and 7 as built, architecture `SKILL.md`.
- Verification run:
  - Dependency check first (A2): resolved-version lists of `:app` debug and release runtime
    classpaths before/after: only twelve `androidx.datastore` artifacts added. `dependencyInsight`
    (both): stdlib 2.2.10, coroutines-core 1.9.0, okio 3.15.0, compose runtime 1.9.1,
    lifecycle-runtime 2.9.3, all unchanged.
  - `./gradlew ktlintFormat` before each gate. Gate 1: detekt `MaxLineLength` (AppNavHost KDoc);
    gate 2: `ReturnCount` (`logIn`, split into `check`/`save`). Final `CI=true ./init.sh` exit 0,
    three tools `wired`, Konsist 17/17, 74 result files, 427 tests, 0 failures. Lint `:core:data` and
    `:feature:info` no issues; `:app` the same 15 version notices. Node 83/83.
  - Failure demonstrations, restored and checked with `sha1sum -c` (all OK): (1) a probe in
    `:feature:info` importing and qualifying `androidx.datastore.core.DataStore` passed Konsist
    before the list change (17/0) and failed both data-library rules after it; probe deleted.
    (2) Failing first: `AdminLoginDefaults` reading `primaryAction` without the entry →
    `amber-roles-allowlisted` violated 2 times (`AdminLoginDefaults.kt`,
    `AdminLoginDefaultsTest.kt`); entry added → 17/17. (3) `DefaultAdminSession` (`9fef4ff3…`)
    storing before the outcome: 3 of 8 failed ("expected null, but was:<…>"). (4) `Post.js`
    (`a8e13c69…`) without the blank check: Node 1 of 83 failed ("an unset passphrase rejects every
    attempt, blank included").
  - Live (orchestrator after the user's deploy, then this session; Python urllib, codes only, URL
    never printed): `{}` → `unknown_action … Known: checkPassphrase`; wrong and empty →
    `invalid_passphrase` (so `Config` holds a non-empty passphrase); `not json` →
    `invalid_request`; `?resource=config` → `… Known: catalog, jams`.
  - Greps: no `Log.` call mentions a passphrase; `rememberSaveable` only in a KDoc saying it is not
    used; no navigation, `MaterialTheme.`, `Color(` or dp/sp literal in `feature/info/src/main`;
    `Code.js`, `Normalize.js`, `Catalog.js`, `Jams.js`, `appsscript.json` unchanged.
- Device (Pixel 5, 09281FDD4004U6; no accessibility service; Sheet untouched; only the test string
  `definitely-wrong`). Before: airplane `0`, `accelerometer_rotation` `1`, `user_rotation` `0`,
  `font_scale` `1.0`, `accessibility_enabled` `0`, services `null`, `touch_exploration_enabled` `0`.
  - `:app:installDebug` (new URL) exit 0; cold start 818 ms. Info → `Entrar como admin` (132 px
    clickable) → full-screen login, no tab bar: `Volver` 132 px, title, `EditText password=true`,
    `Mostrar` 132 px, `Entrar` 132 px and disabled while blank.
  - Typed the test string: 16 dots, `Entrar` enabled. Tap: `Verificando…` (disabled), then
    `La frase de acceso no es correcta.` under the field, text kept. Screenshot: amber only on
    `Entrar`; red border and error text; no amber in the field. One more character cleared the
    error. Airplane on: `No hay conexión. Para entrar como admin necesitás internet.`; airplane off
    again. `Mostrar` showed the test text, toggle `Ocultar`. `Volver` and system back return to Info
    with `Entrar como admin`. `files/datastore` never created. Crash buffer empty; logcat 0 hits for
    the test string or `passphrase`, no `FATAL`. Settings read back as before.
  - Success path (A3): the user typed the real passphrase on the Pixel 5 and tapped `Entrar`; the
    login closed to Info (the agent never saw, typed or printed it). Agent: Info shows
    `Modo admin activo` and `Salir del modo admin`; `files/datastore/admin_session.preferences_pb`
    exists (existence only, never read). `am force-stop` (no pid) + relaunch (cold start 1028 ms):
    still `Modo admin activo`; the logout is a 132 px clickable node. `Salir del modo admin`:
    `Entrar como admin` at once; the file stays but is 0 bytes (`stat` size only; DataStore writes an
    empty preference set); after another force-stop + relaunch still `Entrar como admin`. Left
    logged out. Crash buffer empty; logcat 9578 lines (since the session's clear, covering the
    user's login), 0 matches for `passphrase` or the test string, no `FATAL` (counts only).
    Settings read back unchanged.
- Not run: the `No se pudo verificar…` copy live (the user deployed before the device check; it
  rests on `DefaultAdminSessionTest`'s HTML-page case and `AdminLoginPresenterTest`).
- Known risk or unresolved issue: the user made a **new deployment** (new URL) instead of a new
  version; other installed builds keep the old URL. The outlined field's floating label sits on a
  `background`-coloured notch over the `surface` container (Material behaviour; cosmetic).
- Next: the validator for `admin-passphrase-login`. To be admin again on the Pixel 5, the user
  types the passphrase once more (the device was left logged out).

### Session 070 — 5 October 2026

- Goal: implement `debug-admin-session` (spec `docs/specs/debug-admin-session.md`, commit ca5d8f0),
  requested by the user on 5 October 2026 so device checks of admin controls need no passphrase.
- Status: **`passing`** — implemented and self-verified; not accepted. Awaiting the validator.
- Completed:
  - `app/build.gradle.kts`: `bluesjam.debugAdmin` → `BuildConfig.DEBUG_ADMIN` (debug: the flag,
    `false` when absent; release hard `false`).
  - `app/src/debug/.../DebugAdminSession.kt`: `DebugAdminSession(real: AdminSession)`; a
    `MutableStateFlow(true)` forced state combined with the real flow (`forced || real`,
    `distinctUntilChanged`); `logOut()` clears the forced state then calls the real one; `logIn`
    delegates. No passphrase stored, sent or known.
  - `DebugOverrides.kt` (debug): `DebugFlags(demoUpcomingJam, demoUpcomingJamDraft, debugAdmin)`
    with `fromBuildConfig`; `Koin.debugOverrides()` delegates to `debugOverrides(flags)`, which adds
    one module per flag on, independently (previously nothing unless the demo flag was on).
    `debugAdminLogSuffix()` (debug: ` admin (debug)` when the flag is on; release no-op `""`).
  - `BluesJamApp`: the `jams cache` startup line ends with `debugAdminLogSuffix()`. No UI copy
    change; no `:core:data`, backend or feature change.
  - Tests: `app/src/testDebug/.../DebugAdminSessionTest.kt` (6): forced true over a logged-out real
    session; logout ends forcing, calls the real logout once, then follows the real value; `logIn`
    delegates once with the same argument; admin flag alone overrides only `AdminSession`; demo flag
    alone only `JamsRepository`; both / none (Koin `koinApplication` with fakes).
  - Docs: architecture `SKILL.md` (debug admin session, independent overrides),
    `docs/technical-discovery.md` (verification bullet), `docs/user-and-access-model.md` (debug-only
    flag draws controls, authorizes nothing).
- Verification run:
  - `./gradlew ktlintFormat` (no changes), `CI=true ./init.sh` exit 0 twice (flag off; then flag on,
    the final state): three tools `wired`, Konsist 17/17, 75 result files, 433 tests, 0 failures;
    `:app` lint 0 errors, the same 15 version notices.
  - Failure demonstrations, restored and checked with `sha1sum -c` (both OK;
    `DebugAdminSession.kt` `f9057915…`, `DebugOverrides.kt` `c348e360…`): (1) `logOut` without
    `real.logOut()` → 1 of 6 failed, `logOutEndsTheForcedStateAndCallsTheRealLogOutOnce`
    ("expected:<1> but was:<0>"); (2) `if (!flags.demoUpcomingJam) return emptyList()` gating the
    admin override again → 1 of 6 failed, `adminFlagAloneOverridesOnlyTheAdminSession`.
  - Release: `:app:assembleRelease :app:assembleDebug` exit 0; release `BuildConfig.DEBUG_ADMIN =
    false`. Python zipfile scan: `app-release-unsigned.apk` (5 dex) has no `DebugAdminSession`,
    `DebugFlags`, ` admin (debug)` or demo class, only the no-op `DebugOverridesKt`; `app-debug.apk`
    (24 dex) has them (` admin (debug)` only with the flag on, otherwise constant-folded).
- Device (Pixel 5, 09281FDD4004U6; no accessibility service; Sheet untouched; no passphrase typed).
  Before: airplane `0`, `accelerometer_rotation` `1`, `user_rotation` `0`, `font_scale` `1.0`,
  `accessibility_enabled` `0`, services `null`, `touch_exploration_enabled` `0`.
  - Added `bluesjam.debugAdmin=true` (keys checked by grep, file never printed); `installDebug`,
    `pm clear com.bbbjam`, launch (863 ms): `jams cache: upcoming 2026-10-31, past 1, songs 26 (26
    from catalog) admin (debug)`. Info, scrolled: `Modo admin activo` and `Salir del modo admin`,
    no login (screenshot, muted text as before).
  - `Salir del modo admin` → `Entrar como admin` at once; `files/datastore` does not exist (the
    debug session stored nothing; the real logout on an empty store wrote no file).
    `am force-stop` + relaunch: log ends ` admin (debug)`, Info shows `Modo admin activo` again.
  - Flag line removed, `installDebug` (debug `DEBUG_ADMIN = false`), relaunch: log line without the
    suffix; Info shows `Entrar como admin`.
  - Flag restored, `installDebug` (`DEBUG_ADMIN = true`), relaunch: ` admin (debug)`, `Modo admin
    activo`. Crash buffer empty; logcat 0 lines matching `passphrase|FATAL`. Settings read back as
    before; `/sdcard/ui.xml` removed. App data cleared once (refilled online).
  - End state: `local.properties` has `bluesjam.demoUpcomingJam=true` and
    `bluesjam.debugAdmin=true`; the flag-on debug build is installed.
- Known risk or unresolved issue: a write from a debug-admin session without a stored passphrase
  will be rejected by the server; how write slices verify real writes remains their own question
  (spec non-goal).
- Next: the validator for `debug-admin-session`; then `apps-script-write-auth`.

### Session 071 — 5 October 2026

- Feature: `apps-script-write-auth` (spec `docs/specs/apps-script-write-auth.md`, revision 7caaf69;
  user approvals W1 (a), W2 (a), W3 = a refused write keeps admin mode). Status `in_progress`:
  everything but the live checks is done.
- What changed:
  - `backend/apps-script/src/Post.js` (the only `src` file changed; `Code.js`, `Jams.js`,
    `Catalog.js`, `Normalize.js` untouched): `ACTIONS` entries are `{ write, run }`
    (`checkPassphrase` read, `checkWriteAccess` write). `handlePost(request, spreadsheet, services)`
    runs `invalid_request`, `unknown_action`, the guard `requirePassphrase_` for every action, the
    script lock (`tryLock(10000)`, `busy`, release in `finally`) for write actions, then the action.
    The guard: rate limit `auth_failures_<floor(now/600000)>` ≥ 10 → `rate_limited` without reading
    `Config`; `readPassphrase_` on every request; a mismatch counts one failure (TTL 1200 s) and is
    `invalid_passphrase`; cache exceptions ignored (fail open). `checkWriteAccess_` deletes a
    leftover `_prueba_escritura`, inserts it, writes and reads back A1, deletes it; a mismatch is
    `internal_error` after the delete. `doPost` builds `services` from `CacheService`,
    `LockService` and `Date.now()`. Final SHA-1 `c4c12993306704e1e15276ea0e703783b93eb904`.
  - `backend/apps-script/test/post.test.js`: fake cache, lock and writable spreadsheet; table-driven
    guard tests over `Object.keys(ACTIONS)` with spy `run`s; rotation; rate-limit window, edge
    millisecond and fail-open; busy and release; `checkWriteAccess` ops, leftover and mismatch; no
    passphrase in responses, cache keys or values; doPost and the vm (Apps Script scope) run with
    `CacheService`/`LockService`; the README marker (and the old one gone).
  - `:core:data` `admin/`: public `WriteOutcome`, internal `AdminWriter` (reads the stored
    passphrase; none → `AccessRefused`, no request; `JsonObject` body; never saves or clears the
    store); `remote/ServiceCodes` (shared with `DefaultAdminSession`); `dataModule`
    `single { AdminWriter(get(), get()) }`. Tests: new `AdminWriterTest` (10), `DefaultAdminSessionTest`
    (`rate_limited`, `busy` → `Unavailable`), `DataModuleTest` (resolves one `AdminWriter`).
  - Docs: `docs/apps-script-api.md` (router and guard, `checkWriteAccess`, `rate_limited`, `busy`,
    `AdminWriter` mapping), `docs/user-and-access-model.md` (guard as built, W3, revocation, debug
    session sends nothing), `docs/risks-and-open-questions.md` (W2 lockout trade-off, W3 bullet,
    scope assumption and write latency pending the live checks), `docs/sheet-schema.md`
    (`_prueba_escritura`), architecture `SKILL.md` (`AdminWriter`, `WriteOutcome`, router-guarded
    actions), `backend/apps-script/README.md` (**Redeploy for write auth**, Verify-the-paste marker
    `checkWriteAccess: { write: true, run: checkWriteAccess_ },` and the old marker as must-not,
    `Known: checkPassphrase, checkWriteAccess`, live commands with wrong values only).
- Verification run:
  - `node --test backend/apps-script/test/*.test.js`: 97/97 (83 before; `post.test.js` 13 → 27).
  - Failure demonstrations, each restored and checked with `sha1sum -c` (OK): (a) guard skipped for
    write actions → 7 of 27 fail; (b1) the stored passphrase cached across requests → 8 of 27 fail,
    rotation among them; (b2) the passphrase put in the cache → 4 of 27 fail, the leak test among
    them; (c) `AdminWriter` calling `store.clear()` on `AccessRefused` → `AdminWriterTest` 2 of 10
    fail ("a refused write keeps the stored passphrase and admin mode": expected the value, was
    null), `AdminWriter.kt` `e0d892de…` restored. (An early restore of Post.js by `git checkout`
    briefly reverted it to the committed version; it was rewritten and matched the recorded SHA-1
    before any demonstration was counted.)
  - `./gradlew ktlintFormat`, `CI=true ./init.sh` exit 0: `konsist: wired` (17/17, unchanged),
    `detekt: wired`, `ktlint: wired`; 76 result files, 443 tests, 0 failures.
  - No Gradle, Konsist, manifest, UI or `:app` change. No device check (nothing on screen changes);
    the device was not touched.
  - `local.properties`: `bluesjam.appsScriptUrl` present, `bluesjam.debugAdminPassphrase` absent
    (`grep -c`, values never printed). No build reads the passphrase key.
- Live checks (6 October 2026, after the user's deploy on the same URL). The deployed `Post.gs` is
  not `c4c12993…`: by a user-approved single-deploy exception it is the Part A version of
  `admin-add-song-to-setlist` (commit 29d3b54, `Post.js` SHA-1
  `94bb91548469d3f9c6c868788f09d3d2684c5cf1`, the working tree's file at the time of the checks),
  with the write-auth router, guard, rate limit and lock unchanged. Scratchpad Python script (URL
  decoded from `local.properties`, nothing but codes and `Known:` tails printed; one call per
  check, 3 counted failures, no lockout):
  - L1 `{}` → `unknown_action`, `Known: checkPassphrase, checkWriteAccess, readJams, addSong,
    checkSetlistWrite` (the five actions of the deployed file).
  - L2 `checkWriteAccess` with no passphrase → `invalid_passphrase`.
  - L3 `checkWriteAccess` with `definitely-wrong` → `invalid_passphrase`.
  - L4 `checkPassphrase` with `definitely-wrong` → `invalid_passphrase` (not `internal_error`:
    `doPost` obtained the script cache and lock without extra authorization; cache get/put and
    `tryLock` themselves are not proven live, see the risks doc).
  - L5 `?resource=config` → `unknown_resource`, `Known: catalog, jams`; `?resource=jams` saved to
    the git-ignored `backend/apps-script/jams.local.json`, `check-response.js --strict` exit 0
    ("2 jams, 2 published with setlist, 0 withheld, 0 with errors, 26 setlist rows").
  - L6, first pass **skipped**: `bluesjam.debugAdminPassphrase` absent (`grep -c` = 0). After the
    user added it (W1; key presence checked with `grep -c`, value never read into output), L6 ran
    once: `checkWriteAccess` with the stored passphrase → `ok`, 4.94 s end to end. The lock, tab
    create, write, read-back and delete work live; no new authorization was asked. Rotation,
    lockout and busy not run live, by design.
  - No passphrase was read or printed; the URL never appeared in output.
- Docs: risks doc scope status (checked live, L4 and L6; cache get/put not provable from outside)
  and write latency (one sample, 4.94 s).
- Status `passing` (implemented and self-verified, L1–L6 live), awaiting the validator.
- Next: the validator for `apps-script-write-auth`.

### Session 072 — 6 October 2026

- Feature: `admin-add-song-to-setlist`, **Part A only** (backend and `:core:data`, no UI), spec
  `docs/specs/admin-add-song-to-setlist.md` (a60039d). User approvals: S1 (b) one feature over two
  sessions (this one is Part A), K1 (a) the catalog default key (applied by Part B's picker; the
  repository and the server take the key they are given), J1 all three edge rules, V1 and C1 for
  Part B, L1 (a) `checkSetlistWrite` on `_prueba_lista` plus the probes and the `readJams` read.
  **User exception (6 October 2026):** built on top of the undeployed, unaccepted
  `apps-script-write-auth` Post.js (c9ca15f) so one paste and one deploy cover both. Both features
  stay `in_progress`. Write-auth's recorded SHA-1 `c4c12993…` is superseded for deployment by the
  combined file below; its behaviour is unchanged.
- What changed:
  - `backend/apps-script/src/Post.js` (the only `src` file changed; `Code.js`, `Jams.js`,
    `Catalog.js`, `Normalize.js` byte-identical, `git diff --quiet HEAD` on them exit 0). New
    `ACTIONS` entries, guarded by the unchanged router: `readJams` (read; `ROUTES.jams` plus the
    tab of every exactly-`BORRADOR` jam dated today or later in the spreadsheet zone, with the GET's
    per-jam guards; answers `{ok, jams}`), `addSong` (write; validation in the spec's order before
    any write: `invalid_date`, `invalid_song`, `invalid_key`, `unknown_jam`/`duplicate_date`,
    `jam_not_editable`, `unknown_song`, `missing_header`/`duplicate_header`,
    `song_already_in_setlist`; creates a missing tab with the documented header; appends at
    1 + max valid `posicion`, mapped columns only, `@` format before each value, key from the
    request, seven empty slots; answers `{ok, position, title, artist}`) and `checkSetlistWrite`
    (write; self-cleaning on `_prueba_lista` with marker title `7/4` and key `Bbm`, read back with
    `buildSetlist`). Helpers `todayIso_`, `isCalendarDate_`, `requireEditableJam_` (dates through
    `buildJams` with no tab reads), `catalogSong_` (never reads `tono_default`), `nextPosition_`,
    `createSetlistTab_`, `appendSetlistRow_`. Final SHA-1
    `94bb91548469d3f9c6c868788f09d3d2684c5cf1`.
  - `backend/apps-script/test/setlist.test.js` (new, 16 tests): a grid-backed fake spreadsheet that
    turns `d/m` into a date unless the cell is `@`; readJams (current/future drafts only, today's
    boundary at Buenos Aires midnight, per-jam errors, lowercase status not a draft, GET
    unchanged); addSong (append, op order, column order, `7/4`, tab creation, consecutive adds,
    30 validation cases each with no write and the lock released, editable rules, key never from
    `tono_default`); checkSetlistWrite (ok, leftover, a converting Sheet → `internal_error` with
    the tab deleted); the guard on all three.
  - `backend/apps-script/test/post.test.js`: only enumerations changed (write-auth behaviour
    untouched): the action-table test now lists five actions, the two `Known:` assertions carry
    the new list, the leak test's allow-list of opened tabs adds `_prueba_lista`, `Jams` and
    `Catalogo` (the tabs the new actions are documented to open), and the README-marker test also
    looks for `addSong: { write: true, run: addSong_ },`.
  - `:core:data`: `remote/Envelope.kt` `decodeOkObject` (same checks as `decodeOk`, which now
    delegates to it); `admin/AdminWriter.kt` `send(action, fields): AdminAnswer`
    (`Ok(body)`/`Refused(outcome, failure)`; `write` = `send` with `Ok` → `Done`; W3 unchanged);
    `jams/JamsMapper.map(rows, includeDrafts = false)` (a draft maps like a published jam when
    true, `missing_tab` → `Available(emptyList())`); `jams/DefaultJamsRepository` takes
    `AdminWriter` and `AdminCredentialStore`: with a passphrase stored the refresh is the
    `readJams` POST; `AccessRefused` remembers the refused passphrase in memory and falls back to
    the GET; any other failure is a failed refresh with the cache untouched and no GET;
    `JamsRefreshOutcome.Updated`/`Failed` gain `adminRead` and the log line ends ` (admin read)`;
    `cache/CatalogDao.song(id)`; new `cache/SetlistDao` (`insertSetlistSong`: IGNORE, only while
    the cached setlist is `AVAILABLE`, one transaction) registered in `BluesJamDatabase` with no
    schema or version change (a separate DAO because detekt's `TooManyFunctions` limit of 11 on
    `JamsDao`; the spec put it in `JamsDao`); new `setlist/` (`SetlistRepository`,
    `AddSongOutcome`, `SetlistAdd`, `DefaultSetlistRepository(AdminWriter, SetlistDao, CatalogDao,
    DataScope)`); `dataModule` binds `SetlistDao` and `SetlistRepository` as singles.
  - Tests: `EnvelopeTest` +1, `AdminWriterTest` +1 (`send`), `JamsMapperTest` +3,
    `JamsRefreshOutcomeTest` +1, `CatalogDaoTest` +1, `DefaultJamsRepositoryTest` +5 (admin read,
    empty draft, refused fallback remembered per passphrase, failures keep the cache, no POST
    without a passphrase), `DataModuleTest` (the store over a temp file; one `SetlistRepository`),
    new `SetlistDaoTest` 1 and `DefaultSetlistRepositoryTest` 8 (no-UI add with the Sending entry
    and the POST body, 12 failing answers with no phantom row, dismiss, unknown song, no
    passphrase, call order, caller cancellation, refresh-wins and non-available jam).
  - Docs: `docs/apps-script-api.md` (routes, `readJams`, `addSong` with its validation order,
    `checkSetlistWrite`, `AdminWriter.send`, how the admin reads a draft, `SetlistRepository`,
    the `Known:` list), `docs/sheet-schema.md` (`_prueba_lista`, how Apps Script writes a jam tab,
    the `readJams` half of the draft rule), `backend/apps-script/README.md` (intro, layout, Known
    list, Verify-the-paste with both markers, **Redeploy for write auth and add song, in one
    paste**, add-song live commands), architecture `SKILL.md` (Part A as built). Not touched yet,
    left for Part B with the UI: `docs/domain-model.md`, `docs/user-and-access-model.md`,
    `docs/risks-and-open-questions.md`, `DESIGN.md`.
- Verification run:
  - `node --test backend/apps-script/test/*.test.js`: 113/113 (97 before; `setlist.test.js` 16).
  - Failure demonstrations on the final Post.js, each restored and checked with
    `sha1sum -c` (Post.js `94bb9154…` OK every time): (a) `addSong_` creates the tab before the
    catalog check → 1 fail ("addSong validates in order and writes nothing on any failure":
    `unknown_song {"songId":"zz-no-existe"} wrote`); (b1) `readJamsAsAdmin_` without the
    `date < today` guard (releases a past draft) → 2 fail; (b2) every non-`PUBLICADA` status read
    as a draft → 1 fail (the lowercase `borrador` test); (e) the `@` format not set → 4 fail
    (append, `7/4`, both `checkSetlistWrite` tests). An earlier variant "PUBLICADA also re-read"
    passed all tests: re-reading a published tab returns what the GET already served, so it is not
    observable, and was replaced by (b2).
  - Kotlin demonstrations, restored with `sha1sum -c` (OK): (c) `DefaultSetlistRepository` storing
    a row on a refused answer → `DefaultSetlistRepositoryTest` 2 of 8 fail ("every answer but a
    well-formed ok leaves no phantom row…", "with no passphrase stored…": expected `[1]` was
    `[1, 2]`), file `4fc9861f…`; (d) `includeDrafts` defaulting to `true` → 4 fail
    (`JamsMapperTest` 3, `JamsRefreshOutcomeTest` 1), `JamsMapper.kt` `df9da60b…`; (f) the admin
    read falling back to the GET on every refusal → `DefaultJamsRepositoryTest` 1 of 26 fails
    ("any other admin read failure…": `Updated` instead of `Failed(Offline, adminRead = true)`),
    `DefaultJamsRepository.kt` `eaa1708d…`.
  - `./gradlew ktlintFormat`, then `CI=true ./init.sh` exit 0: `konsist: wired` (ModuleIsolationTest
    17/17, no rule change), `detekt: wired`, `ktlint: wired`; 78 result files, 464 tests, 0
    failures (443 before: +21). The first gate run failed detekt (6 findings: `TooManyFunctions` on
    `JamsDao`, two `ReturnCount`, `ComplexCondition`, two `MaxLineLength`); all fixed in code, no
    baseline or suppression.
  - `DefaultSetlistRepositoryTest`, `DefaultJamsRepositoryTest` and `DataModuleTest` re-run three
    times with `--rerun`: no failure.
  - No Gradle dependency, Konsist, manifest, Room version, UI or `:app` change. No device work; the
    device was not touched. No live check (nothing is deployed yet). The passphrase, the URL and
    musician names appear in no output, file or log of this session.
- Not run yet: live checks L1–L6 of this feature and of write-auth (they need the one paste and
  deploy). Part B (UI) not started.
- Next: the user pastes `src/Post.js` into `Post.gs`, verifies both markers
  (`checkWriteAccess: { write: true, run: checkWriteAccess_ },` and
  `addSong: { write: true, run: addSong_ },`, and that `checkPassphrase: checkPassphrase_,` is
  absent), deploys **Manage deployments → Edit → New version**; then write-auth's L1–L6 (its
  `Known:` check now expects the five-action list), validation of write-auth, this feature's
  L1–L6, then Part B.

### Session 073 — 6 October 2026

- Feature: `admin-add-song-to-setlist`: Part A live checks, the review note, then **Part B (UI)**.
  The user deployed the combined Post.js (SHA-1 `94bb9154…`, same URL) and `apps-script-write-auth`
  was accepted before this session's work.
- Live checks (scratchpad script reading `local.properties`; it printed only codes, counts, dates
  and timings, never the URL, the passphrase or a name):
  - L1 `{}`: `unknown_action`, tail `Known: checkPassphrase, checkWriteAccess, readJams, addSong,
    checkSetlistWrite` (1.74 s).
  - L2 `readJams` with no passphrase: `invalid_passphrase` (3.14 s). L3 `addSong` with
    `definitely-wrong`: `invalid_passphrase` (2.85 s). These were the only two deliberate wrong
    guesses.
  - L4 `readJams` with the passphrase: `ok`, 2 jams: `2026-07-25 PUBLICADA` 13 songs and
    `2026-10-31 PUBLICADA` 13 songs, no `setlistError` (3.78, 3.62, 3.69 s). No draft exists, so
    the draft branch was not exercised live (Node covers it).
  - L5 non-mutating `addSong` probes, all as expected: `31/10/2026` → `invalid_date` (3.06 s);
    key `H` → `invalid_key` (2.44 s); `1999-01-01` → `unknown_jam` (2.60 s); `2026-07-25` →
    `jam_not_editable` (4.21 s); `2026-10-31` with `zz-no-existe` → `unknown_song` (5.11 s).
  - L6 `checkSetlistWrite`: `ok` (4.91, 4.43, 5.09 s). No song was added to a real jam.
- Review note (one failing `readJams` per process start after a rotation): **kept, recorded as an
  accepted risk** in `docs/risks-and-open-questions.md`. One guess per cold start of a stale admin
  device; persisting the refusal would mean storing something derived from the passphrase.
- Part A change: `DefaultSetlistRepository.addSong` now runs in `DataScope` from its first
  instruction (`scope.async(start = UNDISPATCHED)`), so a caller cancelled before the song is
  resolved still adds it (the picker closes at once). New test "a caller cancelled at once…".
- Part B, what changed:
  - `:feature:next-jam`: `NextJamPresenter(jams, calendar, AdminSession, SetlistRepository)`,
    `Params(onAddSong, onOpenSong)`; admin layer `NextJamAdminUiModel` (badge, note, pending rows,
    failure cards, `AddSongActionUiModel`), `NoUpcomingJam.adminHint`, admin empty copy, failure
    messages by outcome (C1); one `jams.refresh()` per login from the flag's real values. New
    `AdminControls.kt`, `AdminControlsDefaults.kt`, `AddSongPresenter.kt`, `AddSongUiModel.kt`,
    `AddSongScreen.kt`, `AddSongCopy.kt`, `AddSongDefaults.kt`; `NextJamScreen` appends the admin
    items after the rows (the setlist and admin items moved into `LazyListScope` functions for
    detekt's `CyclomaticComplexMethod`/`LongMethod`/`TooManyFunctions`); `nextJamModule` binds both
    presenters.
  - `:app`: `AppRoutes.ADD_SONG`/`addSong`/`parseAddSong`, the `addSong` destination (the song
    detail destination moved into its own `NavGraphBuilder` function for detekt `LongMethod`),
    `TabsShell(onOpenAddSong)`.
  - `:core:ui`: `BluesJamTheme` provides non-amber `LocalTextSelectionColors`.
  - Tests: new `NextJamAdminTest` 10, `AddSongPresenterTest` 7, `AdminControlsDefaultsTest` 2,
    `AddSongDefaultsTest` 3, `TextSelectionColorsTest` 1, `AppRoutesTest` +1, `NextJamModuleTest`
    (both presenters), `DefaultSetlistRepositoryTest` +1; shared fakes `AdminFakes.kt`; the three
    existing presenter tests construct the presenter with a musician `FakeAdminSession`.
  - Docs: `DESIGN.md` (Admin controls as built, screen 2), architecture `SKILL.md` (Part B),
    `docs/risks-and-open-questions.md` (offline mutations decided, draft read settled, add-song
    risks, write latency), `docs/domain-model.md`, `docs/user-and-access-model.md`.
- Verification run:
  - `./gradlew ktlintFormat`, then `CI=true ./init.sh` exit 0: `konsist: wired` (17/17, no rule or
    allowlist change), `detekt: wired`, `ktlint: wired`; 83 result files, 489 tests, 0 failures
    (464 before). Earlier gate runs failed detekt (`LongMethod` on `AppNavHost` and
    `NextJamContent`, `CyclomaticComplexMethod`, then `TooManyFunctions` on `NextJamScreen.kt`),
    all fixed by extraction; no baseline or suppression. A first test run failed because the
    nullable admin flag added an extra recomposition to musician models (24 failures); fixed by
    collecting the flag separately in the effect.
  - Node 113/113; Post.js SHA-1 unchanged.
  - Failure demonstrations, restored with `sha1sum -c` (OK): (g) musicians mapped from
    `jam.setlist` → 5 fail (`NextJamDraftTest` 2, `NextJamStatesTest` 1, `NextJamAdminTest` 2),
    `NextJamPresenter.kt` `f34a8968…`; (h) no double-tap guard → `AddSongPresenterTest` 1 fails,
    `AddSongPresenter.kt` `e05bb183…`; (c') a row stored on a refused answer → 2 of 9 fail, and (j)
    `addSong` run in the caller instead of `DataScope` → 1 of 9 fails,
    `DefaultSetlistRepository.kt` `58cee21f…`.
  - Device, Pixel 5 (debug build; flags recorded first: `demoUpcomingJam=true`, `debugAdmin=true`,
    `demoUpcomingJamDraft` absent; `local.properties` backed up, edited only to add or flip those
    flags, restored byte-identical by SHA-1 and the backup deleted). No passphrase stored on the
    device at any point (`run-as … ls files/datastore`: no such directory, before and after the
    pick), so no add could reach the server:
    1. Online, `debugAdmin`: the real published 2026-10-31 jam with its 13 rows unchanged and
       `Agregar tema` after row 13 (no badge, published). Startup line `… songs 26 (26 from
       catalog) admin (debug)`.
    2. Picker: title, field, catalog sorted by title; listed songs muted with `Ya está en la
       lista` and not clickable (dump: no clickable node for them); `CLAPTON` filtered to the
       Clapton songs; rotation kept the query; system back returns to the list.
    3. Picked `Cocaine`: the picker closed and the card `No se pudo agregar «Cocaine»` with the
       `AccessRefused` message and `Cerrar` (clickable node 132 px tall, 48dp) appeared above the
       button; the pending row was too short-lived to capture (no request is sent). `Cerrar`
       removed it.
    4. Airplane mode + cleared data + `demoUpcomingJamDraft=true`: the demo draft with `BORRADOR`
       and `Los músicos todavía no ven esta lista.` under the header, its 8 songs and the button;
       the picker offline showed `No pudimos cargar el catálogo` with `Reintentar`.
    5. `debugAdmin=false`: the same demo draft shows the musician card (`EN PREPARACIÓN`), no admin
       control.
    Restored: original flags rebuilt and installed, airplane mode 0, rotation auto (1/0), font
    scale 1.0, accessibility off (`enabled_accessibility_services null`, `accessibility_enabled
    0`, `touch_exploration_enabled 0`), empty crash buffer, `/sdcard/ui.xml` removed. TalkBack and
    accessibility settings were never touched. App data was cleared twice (a re-fetchable cache);
    the last launch online repopulated it (`upcoming 2026-10-31`).
- Status: `passing` (not accepted). Next: independent validation.

### Session 074 — 6 October 2026

- Feature: `admin-remove-song-from-setlist`, **Part A only** (server half and `:core:data`, no UI),
  spec `docs/specs/admin-remove-song-from-setlist.md`. User approvals recorded in 00aa192: R1 (a)
  find the row by `id_tema` and renumber 1..n; U1 as specified (Part B); B1 (a) one batched
  `Post.js` deploy with `admin-set-key`, remove-song's server half first.
  **User-approved exception (B1 (a), as write-auth/add-song):** set-key's server half is added on
  top of this `Post.js` by a later implementer, and both features stay `in_progress` until the one
  paste and deploy. Dependency `admin-add-song-to-setlist` is `accepted` (7e56ed1); deployed
  `Post.js` `94bb9154…`.
- What changed:
  - `backend/apps-script/src/Post.js` (the only `src` file changed; the other four byte-identical,
    `git diff --quiet HEAD` exit 0): `ACTIONS.removeSong` and `ACTIONS.checkSetlistRemove` (both
    `write: true`, guarded by the unchanged router). `removeSong_` validates `invalid_date`,
    `invalid_song`, `requireEditableJam_` (unchanged), then no tab → `song_not_in_setlist`;
    `removeSetlistRow_(sheet, songId)` maps the header (`missing_header`/`duplicate_header`), finds
    the row by trimmed `id_tema` (`song_not_in_setlist`, `duplicate_song`), and only then writes:
    `insertRowAfter` when the row is the grid's last, `deleteRow`, and the later whole-number
    positions rewritten as `posicion - 1` in plain text, in ascending order, **batched** by runs of
    consecutive rows (`positionRuns_`: one `setNumberFormat` and one `setValues` per run; an
    app-built tab is one run). Answers `{ok, position}` (number or null). `checkSetlistRemove_` on
    `_prueba_lista`: three markers appended with `appendSetlistRow_`, the second removed with
    `removeSetlistRow_`, read back with `buildSetlist`, tab deleted in `finally`. SHA-1
    `faf0fd85d53ce9277b3882e6573fedfe6ad64256`.
  - `backend/apps-script/test/setlist.test.js` +11 tests; the fake sheet gained `getMaxRows`,
    `deleteRow`, `insertRowAfter` and range-wide `setNumberFormat`. `post.test.js`: enumerations
    only (seven actions, `Known:` x2, the README marker test).
  - `:core:data`: `SetlistRepository.removeSong`/`observeRemoves`, `dismiss` for either kind;
    new `RemoveSongOutcome`, `SetlistRemove`, internal `SetlistRemovals` (entries, request, cache
    mirror; built by `DefaultSetlistRepository`, which keeps the shared mutexes, ids and
    `DataScope`; constructor and `dataModule` unchanged); `SetlistDao.removeSetlistSong` (one
    transaction, explicit deletes children first, later rows reinserted one position up) with
    `songsOf`, `slotsFrom`, `extrasFrom`, `deleteRows`, `insertRows`. No schema or version change.
    **Deviation:** no `SetlistDao.songTitle`; the title is resolved in `SetlistRemovals` by the
    `jam_song_resolved` rule (catalog title, else the tab copy, else the id), because a twelfth DAO
    function trips detekt `TooManyFunctions`.
  - Test-only support: `feature/next-jam` `AdminFakes.FakeSetlistRepository` implements the two new
    interface members (no production change in `:feature:next-jam`).
  - KDoc: `core/model` `Setlist.kt` and `SetlistMapper.kt` now say positions are the read identity
    and are never renumbered **by the read path**.
  - Docs: `docs/apps-script-api.md`, `backend/apps-script/README.md` (marker
    `removeSong: { write: true, run: removeSong_ },`, Known list, new batched-redeploy section that
    set-key will extend), `docs/sheet-schema.md` ("(`fecha`, `posicion`) is the read identity",
    rows located by `id_tema`, how `removeSong` writes, `_prueba_lista`), `docs/domain-model.md`
    (identity sentence), architecture `SKILL.md` (Part A as built). Part B owns `DESIGN.md`,
    `user-and-access-model.md`, `risks-and-open-questions.md`.
- Verification run:
  - `node --test backend/apps-script/test/*.test.js`: 124/124 (113 before).
  - Failure demonstrations, each restored from a byte copy in the scratchpad (not `git checkout`,
    because of `core.autocrlf`) and checked with `sha1sum -c` (OK): (a) a row deleted before the
    `duplicate_song` throw → Node 1 fail (`duplicate_song … wrote`); (b) renumbering `setValues`
    skipped → Node 7 fail; Post.js `faf0fd85…` OK and 124/124 again; (c) `SetlistRemovals`
    mirroring into Room on every outcome → `DefaultSetlistRepositoryTest` 2 of 15 fail,
    `SetlistRemovals.kt` `c45fae3b…` OK and the suite green again. (d) is Part B.
  - `./gradlew ktlintFormat`, then `CI=true ./init.sh` exit 0: `konsist: wired`
    (ModuleIsolationTest 17/17, no rule change), `detekt: wired`, `ktlint: wired`; 83 result files,
    498 tests, 0 failures (489 before; `SetlistDaoTest` 1 → 4, `DefaultSetlistRepositoryTest`
    9 → 15). The first gate failed detekt `TooManyFunctions` on `DefaultSetlistRepository` (13);
    fixed by extracting `SetlistRemovals`, no baseline or suppression. One targeted test run failed
    on a test-fixture bug (the LATER jam was `AVAILABLE`), fixed in the fixture.
  - No Gradle dependency, Konsist, manifest, Room version, UI or `:app` change. No device touched.
    No live check (not deployed). The passphrase, the URL and musician names appear in no output.
- Not run yet: live checks LR1–LR5 (after the batched deploy), Part B (UI), device checks.
- Next: `admin-set-key`'s server half on top of this `Post.js` (it adds its own README marker to
  the batched-redeploy section and extends the `Known:` list), then the user's single paste and
  **New version** deploy, then remove-song's LR1–LR5 (LR1 `Known:` must include `removeSong,
  checkSetlistRemove` plus set-key's actions), then Part B.
### Session 075 — 6 October 2026

- Feature: `admin-set-key`, **Part A only** (server half and `:core:data`, no UI), spec
  `docs/specs/admin-set-key.md`. Approvals recorded through f026cc3: B1 (a) one batched deploy with
  remove-song, V1, O1 optimistic, L1 (a) extend `checkSetlistWrite`, R1, C2 `Guardando…`, row found
  by `id_tema`. Built on remove-song's Part A (e3c7287, `Post.js` `faf0fd85…`, not deployed).
  **Same user-approved exception as session 074:** both features stay `in_progress` until the one
  paste and deploy. Dependency `admin-add-song-to-setlist` is `accepted` (7e56ed1).
- What changed:
  - `backend/apps-script/src/Post.js` (the only `src` file changed; the other four byte-identical,
    `git diff --quiet HEAD` exit 0): `ACTIONS.setKey` (`write: true`, guarded by the unchanged
    router). Remove-song's row scan extracted as `findSongRow_(sheet, columns, values, songId)`
    (1-based row; `song_not_in_setlist`, `duplicate_song`); `removeSetlistRow_` calls it and
    remove-song's Node tests pass unchanged. `setKey_` validates `invalid_date`, `invalid_song`,
    `invalid_key`, `requireEditableJam_`, no tab → `song_not_in_setlist`, header mapping, then
    `findSongRow_`, and only then `writeKeyCell_` (`setNumberFormat('@')`, `setValue(key)` on the
    one `tono` cell). Never opens `Catalogo`. Answers `{ok:true}`. `checkSetlistWrite_` gains one
    step: after appending the `Bbm` marker, `findSongRow_` + `writeKeyCell_(…, 'F#m')`; the
    read-back must be the marker with `F#m`. Header comment updated. SHA-1
    `be205ea3f5d5081e5896666d3490ae30cab06119`.
  - `backend/apps-script/test/setlist.test.js` +8 tests; the fake sheet gained an additive
    `lostValues` option (a dropped `setValue`). `post.test.js`: enumerations only (eight actions,
    `Known:` x2, the README marker `setKey: { write: true, run: setKey_ },`).
  - `:core:data`: `SetlistRepository.setKey`/`observeKeyChanges`, `dismiss` for all three kinds;
    new `SetKeyOutcome` (`KeySet`, `NotSet(reason)`), `KeyChange` (`Sending`, `Failed(reason)`),
    internal `SetlistKeyChanges` (entries, request, mirror; built by `DefaultSetlistRepository`,
    constructor and `dataModule` unchanged) and internal `displayedTitle` in `SongTitles.kt` (the
    `jam_song_resolved` title rule, moved out of `SetlistRemovals`, which now calls it).
    `SetlistDao.updateKey(date, songId, key): Int`. On `Done` the cache is updated first, then the
    entry removed; every other answer leaves Room alone. No schema or version change.
    **Deviation from the spec:** the spec named `@Transaction suspend fun updateKey(…): Boolean`
    reusing `songTitle` and a separate `UPDATE`. `songTitle` does not exist (remove-song's
    deviation), and a second DAO function would push `SetlistDao` past detekt `TooManyFunctions`
    (10 → 12). Instead `updateKey` is **one** `@Query UPDATE` whose `WHERE` carries the `AVAILABLE`
    and exactly-one-cached-id conditions as subqueries (atomic as one statement), returning the
    rows changed (1 or 0). Same behaviour, no suppression.
  - Test-only support: `feature/next-jam` `AdminFakes.FakeSetlistRepository` implements the two
    new interface members (no production change in `:feature:next-jam`).
  - Docs: `docs/apps-script-api.md` (`setKey` section, `findSongRow_` note, extended
    `checkSetlistWrite`, `Known:` x2, client key change), `backend/apps-script/README.md` (intro,
    file table, `Known:` x3, verify-the-paste table, the batched-redeploy section with both markers
    and the final `Known:` list, set-key probes), `docs/sheet-schema.md` (`setKey` writes one
    `tono` cell; `_prueba_lista`), `docs/domain-model.md` (setting a key as built), architecture
    `SKILL.md` (Part A as built, the overlay rule). Part B owns `DESIGN.md` and
    `risks-and-open-questions.md`.
- Verification run:
  - `node --test backend/apps-script/test/*.test.js`: 132/132 (124 before).
  - Failure demonstrations, each restored from a byte copy in the scratchpad (not `git checkout`)
    and checked with `sha1sum -c` (OK): (a) `setKey_` writes the first matching row before
    `findSongRow_` → Node 4 fail, among them `duplicate_song {"songId":"the-thrill-is-gone"}
    wrote`; `Post.js` `be205ea3…` OK and 132/132 again. (b) `updateKey` without `song_id` in its
    `WHERE` → `SetlistDaoTest` "updateKey sets only the key of the matching song of that date"
    (expected 1, was 4) and the repository success test fail; `SetlistDao.kt` `5a1f1256…` OK.
    (c) `SetlistKeyChanges` mirroring into Room on `Rejected` → "every failed key change leaves
    the cache and the catalog as they were…" fails; `SetlistKeyChanges.kt` `222e8fbf…` OK.
  - `./gradlew ktlintFormat` (no change), then `CI=true ./init.sh` exit 0: `konsist: wired`
    (ModuleIsolationTest 17/17, no rule change), `detekt: wired`, `ktlint: wired`; 83 result
    files, 509 tests, 0 failures (498 before; `SetlistDaoTest` 4 → 6,
    `DefaultSetlistRepositoryTest` 15 → 24).
  - No Gradle dependency, Konsist, manifest, Room version, UI or `:app` change. No device touched.
    No live check (not deployed). The passphrase, the URL and musician names appear in no output.
- Not run yet: the deploy, remove-song's LR1–LR5 and set-key's L1–L5, both Parts B, device checks.
- Next: the user pastes `src/Post.js` (SHA-1 `be205ea3f5d5081e5896666d3490ae30cab06119`) into `Post.gs`,
  verifies the markers `removeSong: { write: true, run: removeSong_ },` and
  `setKey: { write: true, run: setKey_ },` (and that `checkPassphrase: checkPassphrase_,` is
  absent), and deploys **New version**; then the live checks (L1 `Known:` ends `removeSong,
  checkSetlistRemove, setKey`), then remove-song's Part B, then set-key's Part B.

### Session 076 — 6 October 2026

- Feature: `admin-remove-song-from-setlist`, **Part B (UI)**, spec
  `docs/specs/admin-remove-song-from-setlist.md` (approvals R1 (a), U1 as specified, B1 (a)). Built
  on a2c9a0e (set-key Part A on top of remove-song Part A). Status stays `in_progress`: the batched
  `Post.js` is not deployed and live checks LR1–LR5 are the orchestrator's after the deploy.
- What changed (`:feature:next-jam`, plus one `:core:ui` test):
  - `ExpandedRows` keyed by (date, song id text), not position (scenario 9); Saver stores strings.
    The lazy list keeps position keys (a hand-edited tab may repeat a song id).
  - `SongRowUiModel.admin: SongRowAdminUiModel?` (null for musicians) with `removal:
    RemovalUiModel` — `Idle`, `Confirming(prompt, details, confirmLabel, cancelLabel)`,
    `Removing(status)`; events `RequestRemove`, `Confirm`, `Cancel`.
  - `NextJamPresenter`: collects `observeRemoves()`; the confirming row is one `rememberSaveable`
    String (`removalKey` = "date|songId"); `Confirm` acts only while that key is the row's, clears
    it and launches `removeSong` undispatched (double tap removes once). `AdminState.removal:
    RemovalState`. Failures merge failed adds and removes in id order (`AddFailureUiModel` kept);
    `failureMessage` adds `song_not_in_setlist` and `duplicate_song`.
  - Screen: `AdminRowActions` after `Ver detalle del tema` in an expanded row (set-key's `Cambiar
    tonalidad` goes inside it, before the removal); the confirmation block and `Quitando…` with
    polite live regions; colours `AdminControlsDefaults.removal()` (`error`, `text`, `textMuted`; no
    amber); 48dp `Role.Button` targets. Copy in `NextJamCopy` as approved. New preview file
    `NextJamRemovalPreview.kt`.
  - Tests: new `NextJamRemoveTest` (9), `ExpandedRowsTest` for song ids, three `ExpandedRows(...)`
    call sites in `NextJamDraftTest`/`NextJamPresenterTest`, `AdminControlsDefaultsTest` (removal
    roles), `ContrastTest` `error on a surface` 10.12:1.
  - Docs: `DESIGN.md`, `docs/user-and-access-model.md`, `docs/risks-and-open-questions.md`,
    `docs/domain-model.md` (removal edge case), architecture `SKILL.md`.
- Verification run:
  - Failure demonstrations, `NextJamPresenter.kt` restored from a byte copy in the scratchpad (not
    `git checkout`), `sha1sum -c` OK each time: (d) expansion keyed by position → 2 of 88 fail,
    scenario 9 among them; (e) `Confirm` without the key check → 2 of 88 fail (double tap; stale
    Confirm after Cancel). Green after each restore.
  - `./gradlew ktlintFormat`, then `CI=true ./init.sh` exit 0: `konsist: wired` (17/17,
    `konsist-test` and the amber allowlist unchanged), `detekt: wired`, `ktlint: wired`; 84 result
    files, 519 tests, 0 failures (509 before). The first gate failed detekt on `NextJamScreen.kt`
    (`TooManyFunctions` 12/11, one KDoc `MaxLineLength`); fixed by moving the preview out, no
    suppression.
  - Device, Pixel 5, debug build (`demoUpcomingJam`, `debugAdmin` on; the demo published jam, 13
    songs): no `files/datastore` before. Expanded row 02 → `Quitar de la lista` (48dp); tap → the
    prompt, `Se borran también los 3 músicos anotados.`, the published line, `Quitar`/`Cancelar`;
    `Cancelar` → back; requested again, rotated to landscape and back, still confirming; `Quitar` →
    row back to the action, card `No se pudo quitar «Walking Thru the Park»` with the access copy
    and `Cerrar`, 13 rows intact; `Cerrar` → card gone. `Quitando…` not observable (no request is
    made without a passphrase). No `files/datastore` after. Settings recorded and read back equal
    (rotation, airplane, accessibility 0, no services, touch exploration 0, timeout, stay-on).
    TalkBack never touched. Not done on the device: flag off (covered by the JVM musician test).
  - No live check (not deployed). No secret, URL or real musician name in any output.
- Next: the user's batched deploy (`Post.js` `be205ea3…`), then remove-song's LR1–LR5 (including
  `removeSong` latency for the risks doc) and validation; then set-key's live checks and Part B.
  Note for set-key Part B: its spec maps `song_not_in_setlist` to `JAM_CHANGED` for a key change,
  while `failureMessage` now maps it to remove-song's `Ese tema ya no estaba en la lista.`; set-key
  needs a per-kind message for that code.
- **Live checks LR1–LR5** (7 October 2026, after the user's batched deploy of `Post.js`
  `be205ea3…`; script in the scratchpad, URL and passphrase read inside it, never printed):
  - LR1 `{}` → `unknown_action`, `Known:` ends `removeSong, checkSetlistRemove, setKey`.
  - LR2 wrong passphrase → `invalid_passphrase` (one deliberate guess).
  - LR3, all refused before any write: `invalid_date`, `invalid_song`, `unknown_jam`
    (1999-01-01), `jam_not_editable` (past 2026-07-25), `song_not_in_setlist` (upcoming
    2026-10-31, `zz-no-existe`); 2.3–3.5 s each.
  - LR4 `checkSetlistRemove` → `ok` twice, 7.12 s and 4.91 s.
  - LR5 `readJams` before and after: both jams 13 rows, counts and full body identical (no real jam
    modified). `removeSong` was never called with a real song id.
- Every check in the spec has now run; the feature is ready for independent validation.

### Session 077 — 6 October 2026

- Feature: `admin-set-key`, **Part B (UI)**, spec `docs/specs/admin-set-key.md` (approvals B1 (a), V1
  as specified, O1 optimistic, L1 (a), R1, C2 `Guardando…`; row found by `id_tema`; route
  `setKey/{jamDate}/{songId}`). Built on 1aca145 (remove-song Part B). Status stays `in_progress`:
  the batched `Post.js` (`be205ea3…`) is not deployed and the live checks L1–L5 are pending.
- What changed:
  - `:feature:next-jam`: `NextJamPresenter.Params(onAddSong, onSetKey, onOpenSong)`; collects
    `observeKeyChanges()` into `AdminState.keyChanges`; for the admin, a row with a `Sending` change
    draws the latest one's key (highest id) and `keyDescription`, with
    `SongRowAdminUiModel.keyStatus` `Guardando…`. A `Failed` change never overlays (the revert).
    `SongRowAdminUiModel(setKey: SetKeyActionUiModel, removal, keyStatus)`. Failure cards merge
    adds, removals and key changes by id; key changes use `keyFailureMessage`
    (`song_not_in_setlist` and the jam codes → `La jam cambió en la planilla…`, `duplicate_song` →
    the shared duplicate line, else `failureMessage`), so remove-song keeps `Ese tema ya no estaba
    en la lista.` New `KeyChangeOverlay.kt` (`pendingKey`) and `FailureMessages.kt` (moved
    `failureMessage` out of `NextJamPresenter.kt` for detekt `TooManyFunctions`).
  - Screen: `KeyStatusLine` under the title line (`caption`, `textMuted`, polite live region);
    `AdminRowActions` draws `Cambiar tonalidad` (`AdminControlsDefaults.keyChange()`, `text`) before
    the removal, which stays last.
  - Picker: `SetKeyPresenter(JamsRepository, AdminSession, SetlistRepository)`, `SetKeyUiModel`
    (`Loading`, `Gone`, `Content`), `SetKeyScreen` (scrollable, preview inside), `SetKeyCopy`,
    `SetKeyDefaults` (24 keys, `COLUMNS = 4`, cell and header colours; `key` only on the current key;
    outline `BorderStroke(Dp.Hairline, border)`, no dp literal). `di/NextJamModule` factory.
  - `:app`: `AppRoutes.SET_KEY`, `setKey(date, songId)`, `parseSetKey` (ISO date,
    `SongId.parseOrNull`) and `SetKeyArgs`; `AppNavHost` `setKey` destination beside `addSong` (same
    slide, insets, `RESUMED` back guard; `onDone` pops by route); `TabsShell(onOpenSetKey)` →
    `NextJamScreen(onSetKey)`.
  - Tests: new `NextJamKeyChangeTest` 9, `SetKeyPresenterTest` 7, `SetKeyDefaultsTest` 2;
    `AppRoutesTest` 10 → 11, `NextJamModuleTest` (SetKeyPresenter factory),
    `AdminControlsDefaultsTest` (keyChange roles).
  - Docs: `DESIGN.md` (Setting a key, the optimistic rule, Key picker as built, Core Screens item 2),
    `docs/risks-and-open-questions.md` (Set-key risks), architecture `SKILL.md` (Part B as built).
- Verification run:
  - Failure demonstration (d): `pendingKey` without the `Sending` filter (a `Failed` entry overlays)
    → 3 of 106 `:feature:next-jam` tests fail: `a sending change draws the new key with Guardando,
    and a failure reverts it and adds a card` (expected A, was Bb), `when the later change fails
    after the earlier one succeeded…` (expected Bb, was C) and the picker's `a pending change is the
    current key… and a failed one is not` (expected A, was Bb). `KeyChangeOverlay.kt` restored from
    a byte copy in the scratchpad, `sha1sum -c` OK (`40bf33ad897df61023fe1d7d2822d431d412c109`).
  - `./gradlew ktlintFormat`, then `CI=true ./init.sh` exit 0: `konsist: wired` (17/17,
    `konsist-test` unchanged, so `AMBER_ROLE_ALLOWLIST` still `{key}` for `:feature:next-jam`),
    `detekt: wired`, `ktlint: wired`; 87 result files, 538 tests, 0 failures (519 before). Two
    earlier gate runs failed detekt (a KDoc `MaxLineLength` in `NextJamScreen.kt`; `ReturnCount` 3/2
    in `setKeyModel`); fixed by wrapping and restructuring, no suppression.
  - Device, Pixel 5, debug build (`demoUpcomingJam`, `debugAdmin` on). The upcoming jam was the
    Sheet's own `2026-10-31` test jam (startup line `upcoming 2026-10-31 … admin (debug)`, no
    `(demo)`), 13 songs; no passphrase stored, so nothing was sent. No `files/datastore` before.
    Expanded row 02 (Walking Thru the Park, A): `Ver detalle del tema`, `Cambiar tonalidad`, `Quitar
    de la lista`, in that order. The picker: `Volver`, `Cambiar tonalidad`, the song title,
    `TONALIDAD ACTUAL` over an amber `A`, `MAYORES`/`MENORES` 4×3 grids in the approved spelling,
    the `A` cell outlined, amber, `actual`; `uiautomator dump`: 24 clickable nodes (Volver + 23
    cells, the `A` cell not clickable), every cell described `Tonalidad X`, cell height 132 px (50dp).
    Landscape (`user_rotation 1`) and back: the picker redrawn the same; in landscape the right-hand
    navigation bar overlaps the last column's edge (recorded as a risk; the add-song picker shares
    the inset pattern). Font scale 2.0: everything fits, `actual` on one line, the screen scrolls;
    restored to 1.0. Tap `Bb` → the picker closed, row 02 shows `A` with no status line, and the
    card `No se pudo cambiar la tonalidad de «Walking Thru the Park»` / `La frase de acceso cambió o
    no es válida. Salí del modo admin en Info y volvé a entrar.` / `Cerrar` sits after the rows,
    before `Agregar tema`. The optimistic `Bb` with `Guardando…` was **not** captured: three
    back-to-back screencaps right after the tap already show `A` (AccessRefused returns without a
    request); the overlay and the revert are proven by the JVM tests and demonstration (d).
    `Cerrar` → card gone. Info → `Salir del modo admin` (ends the debug forced state) → Próxima jam:
    expanded row 02 shows only `Ver detalle del tema` (musician view unchanged). App force-stopped
    and relaunched: `admin (debug)` again. No `files/datastore` after; crash buffer empty.
  - Settings: recorded before (`font_scale 1.0`, `accelerometer_rotation 1`, `user_rotation 0`,
    `enabled_accessibility_services null`, `screen_off_timeout 1800000`,
    `stay_on_while_plugged_in 7`) and read back equal after. `accelerometer_rotation` was 0 during
    the rotation check and restored to 1. TalkBack and accessibility never touched.
    `local.properties`, the URL and the passphrase never printed.
  - No live check (not deployed).
- Next: the user's batched deploy (`Post.js` `be205ea3…`), remove-song's LR1–LR5 and validation,
  then set-key's L1–L5 (with the L3 latency for the risks doc) and validation.
- Addendum, 7 October 2026: live checks after the user's batched deploy (`Post.js`
  `be205ea3f5d5081e5896666d3490ae30cab06119`, local SHA-1 read back equal). Scratchpad script
  `live_setkey.py` (SHA-1 `4d97e857…`): URL and passphrase read inside Python from
  `local.properties`, `json.dumps` bodies, only codes, counts and timings printed; `setKey` never
  called with a real song id.
  - L1 `{}` → `unknown_action`; the `Known:` list (8 actions) includes `setKey`, `removeSong` and
    `checkSetlistRemove`.
  - L2 `setKey` with a wrong passphrase → `invalid_passphrase` (one wrong guess).
  - L3 `checkSetlistWrite` (now including the key rewrite on `_prueba_lista`) → `ok` in 4439 ms.
  - L4 `readJams` → `ok`, upcoming `2026-10-31` with 13 songs, 1 past jam.
  - L5, each writing nothing: `invalid_date` (2026-02-30), `invalid_song` (`No Valido`),
    `invalid_key` (`H`), `unknown_jam` (1999-01-01), `jam_not_editable` (the past jam),
    `song_not_in_setlist` (upcoming date, `zz-no-existe`). Latencies 1.9–6.5 s.
  - `readJams` after: song counts and SHA-256 of the jams JSON identical to before.
  - No URL, passphrase or name in any output. Next: independent validation of `admin-set-key`.

### Session 078 — 6–7 October 2026

- Feature: `live-refresh-during-jam`, spec `docs/specs/live-refresh-during-jam.md` (approvals L1–L4
  recorded in c6feb11, all as recommended). Built on b981cbf. **Three features `in_progress` at
  once** during the session: `admin-remove-song-from-setlist` and `admin-set-key` (code-complete,
  waiting for the user's batched deploy and live checks, user-approved exception) and this one,
  which needs no deploy. Status now **`passing`**, awaiting independent validation. The device run
  was interrupted on 6 October by the phone's secure lock screen and finished on 7 October.
- Task 1 (dependency check): `./gradlew :feature:next-jam:dependencies --configuration
  debugCompileClasspath` shows `androidx.lifecycle:lifecycle-runtime-compose:2.8.7 -> 2.9.3` under
  `androidx.compose.ui:ui:1.9.1` (an `api` of `:core:ui`); `LocalLifecycleOwner` and
  `currentStateAsState` compiled in `:feature:next-jam` with no build file change. No new dependency.
- What changed:
  - `:core:ui` `state/PullRefresh.kt`: `PullRefreshUiModel` (`Event.Refresh`, `IDLE`),
    `RefreshableContent` (Material 3 `PullToRefreshBox`, opt-in inside `:core:ui` only, custom
    accessibility action `Actualizar`), internal `PullRefreshDefaults` (`surfaceRaised`, `text`) and
    `PullRefreshCopy`.
  - `:feature:next-jam`: `LiveRefresh.kt` (constants, `liveWindow`, `liveJams`, `jitter`,
    `runLiveRefresh`); `NextJamRefreshes.kt` (`rememberNextJamRefreshes`: the loop in
    `LaunchedEffect(isResumed, liveJams)`, quiet masking, pull and Retry as user refreshes; after a
    periodic call it stays quiet until the snapshot says "not refreshing", bounded by 30 s, so the
    notice cannot flash for one frame); `NextJamPresenter` (`Params.isResumed` default false, fifth
    constructor parameter `random = Random.Default`, KDoc); `NextJamUiModel` (`pullRefresh` on every
    variant); `NextJamScreen` (lifecycle to `isResumed`, `RefreshableContent` around every state; the
    loading and error states scroll).
  - `:feature:past-jams`: pull only (`PastJamsPresenter`, `PastJamsUiModel`, `PastJamsScreen`).
  - `:app` debug: `bluesjam.demoUpcomingJamLive` to `BuildConfig.DEMO_UPCOMING_JAM_LIVE` (release
    hard `false`), `DebugFlags.demoUpcomingJamLive`; the demo decorator in live mode replaces the
    upcoming jam with the demo dated today, start = now (BA, minute) + 10 min, computed once, and
    logs `demo jams refresh: <Updated|Failed> at <instant>`. The flag works on its own.
  - Tests: new `PullRefreshDefaultsTest` 4, `LiveRefreshWindowTest` 5, `LiveRefreshLoopTest` 9,
    `NextJamLiveRefreshTest` 13 (including the requested race check: a refresh landing mid-write
    leaves the optimistic key, `Guardando…` and `Quitando…` in place; and a refresh already holding
    an added song while its add is sending shows the row and the pending row until the add ends),
    `PastJamsPullRefreshTest` 3; `DemoUpcomingJamRepositoryTest` 8 → 11, `DebugAdminSessionTest`
    6 → 7. Both `FakeJamsRepository` fakes are now single-flight with `fetches`, `hold` and `fails`.
    Existing admin tests (add, remove, set key) unchanged and green.
  - Docs: `docs/risks-and-open-questions.md` (Live refresh risks: load estimate, growth, battery,
    the race, TalkBack, the out-of-view notice, experimental API; assumption 6),
    `docs/apps-script-api.md` Quotas (jam-night polling), `DESIGN.md` Required States (pull and live
    window), `CONTEXT.md` (Live Window), architecture `SKILL.md` (live-refresh pattern, sixth
    `core.ui.state` example, the debug flag), presenter KDoc.
- Verification run:
  - `./gradlew ktlintFormat`, then `CI=true ./init.sh` exit 0: `konsist: wired` (17/17, unchanged),
    `detekt: wired`, `ktlint: wired`; 92 result files, 576 tests, 0 failures (538 before). The first
    gate run failed detekt (`MaxLineLength` in a `PastJamsScreen` KDoc; `TooManyFunctions` 12/11 in
    `NextJamScreen.kt` from a new helper); fixed by wrapping and inlining, no suppression. No source
    file changed after that run (docs and harness only).
  - Failure demonstrations, each restored from a byte copy in the scratchpad with `sha1sum -c` OK:
    (a) loop keyed on the snapshot: 2 of 133 fail (`a refresh that emits a new snapshot does not
    restart the loop`, `a Retry during a periodic refresh shows Actualizando`: 3 calls, expected 2);
    (b) no quiet masking: 2 fail (`a periodic refresh is quiet` saw `Actualizando…`; `a Failed model
    stays Failed` got `Loading`); (c) no pull guard: 1 fails (the second pull made 2 calls). Restored
    `NextJamRefreshes.kt` SHA-1 `200edac5cb34f773a173d3726abc991376443209`. (d) `liveJams` without
    `past.first()`: 3 fail (window candidates, the after-midnight test, `a Failed model stays
    Failed`); restored `LiveRefresh.kt` SHA-1 `d78bb93a94c28754740e4d61b89d61d7de1b7ae7`.
  - `:app:assembleRelease` exit 0; release `BuildConfig.DEMO_UPCOMING_JAM_LIVE = false`; no
    `demo jams refresh` or `DemoUpcomingJamRepository` string in any release dex (the debug dex has
    the string, so the check can find it).
  - Device, Pixel 5, debug build. `local.properties` backed up once; `bluesjam.demoUpcomingJamLive=true`
    appended for each run (the file already had the demo and debug-admin flags on) and the file
    restored from the byte copy after each run (SHA-1 match, `cmp` identical). The real Sheet still
    has the 2026-10-31 test jam; the live demo replaced it, as designed.
    - First run, 6 October. Startup `jams cache: upcoming 2026-10-06 (demo) … admin (debug)`, the
      screen `Martes 6 de octubre · 15:18`, `Demo (solo debug)`, `Hoy`. Step 1: three
      `demo jams refresh: Updated` lines at `15:08:57.412` (the startup refresh, the debug-admin
      login refresh and the first periodic call joined one fetch: one `jams refresh: updated 2 jams`
      line), then `15:09:30`, `15:10:02`, `15:10:35` (every 32–33 s: 30 s plus the call). Step 2:
      Home at 15:10:37, no line until 15:11:47; screen off at 15:11:47, no line until 15:12:59. The
      screen-off brought up the phone's secure lock screen (`deviceLocked=1`, screencap blank); the
      agent cannot unlock it and did not try, so that run stopped (no polling behind the lock screen,
      as intended).
    - Second run, 7 October (phone unlocked). Launch 08:57:54, demo jam `Miércoles 7 de octubre ·
      09:07`; lines 08:57:59 (three joined) and 08:58:33.
    - Step 2: Home at 08:58:43, no line until back at 08:59:48; then 08:59:52 (data older than 30 s,
      so at once) and 09:00:26.
    - Step 3: Anteriores at 09:00:29, no line until back on Próxima jam at 09:01:34; then 09:01:37
      and 09:02:10.
    - Step 4: airplane on 09:02:30: `Failed` at 09:02:40 and 09:03:40 (60 s); off at 09:04:31,
      `Updated` at 09:04:44, then 09:05:17. Repeated to read the notice (inserted above the header
      while the list stays anchored on the header, it starts just out of view; two short swipes under
      the pull threshold revealed it, and no extra refresh line appeared): `uiautomator dump` at
      09:14:00, 09:14:23 (one second after the failed tick at 09:14:22) and every ~6 s to 09:15:03
      read `Sin conexión` / `Mostrando lo guardado hace menos de un minuto.`, then `… hace 1 minuto.`
      / `Reintentar`, never `Actualizando…`. Off at 09:15:06, `Updated` at 09:15:26; the dump at
      09:16:16 had no notice. Airplane mode read back 0 after each run.
    - Step 5: pull on Próxima jam at 09:05:42, one line at 09:05:46 (the 09:05:51 line is the
      periodic tick due 30 s after 09:05:17 plus the call); pull on Anteriores at 09:05:55, one line
      at 09:06:03. Both screenshots show the indicator: a raised-surface disc with a light arc, no
      amber.
    - Step 6: `local.properties` restored, flagless build reinstalled, launched 09:16:40: startup
      lines only (`jams cache: upcoming 2026-10-31, … admin (debug)`, the real jam, more than 30 min
      away) and no `demo jams refresh` and no further `jams refresh` line through 09:18:26 (106 s).
  - Settings read back equal to the values recorded before (`airplane_mode_on 0`, `font_scale 1.0`,
    `accelerometer_rotation 1`, `user_rotation 0`, `enabled_accessibility_services null`,
    `accessibility_enabled 0`, `screen_off_timeout 1800000`, `stay_on_while_plugged_in 7`); crash
    buffer empty. TalkBack and accessibility never touched (the `Actualizar` custom action is not
    checked on a device); `local.properties`, the URL and the passphrase never printed.
  - Finding outside this slice: a staleness notice that appears while the list is at its top is out
    of view until the user scrolls up (a `list-states` behaviour that polling makes more frequent).
    Recorded in the risks doc.
- Next: independent validation of `live-refresh-during-jam`; the two admin slices still wait for the
  batched deploy.

## Codex Infrastructure Setup — 7 October 2026

- Shared the seven existing `.claude/skills` packages through the local `.agents/skills` Windows
  junction. No skill copies or separate workflow definitions were introduced.
- Added `scripts/setup-codex.ps1` to recreate and verify the checkout-local junction; two consecutive
  runs succeeded and listed all seven skills. Luna independently verified the seven manifests and
  ignored junction; a full hash comparison verified all 22 linked files, including references and
  `agents/openai.yaml` metadata. Windows symlink creation was refused for lack of
  administrator privilege, including after an approved retry, so the setup uses a junction.
- Documented skill invocation and the reuse of `.claude/agents/<role>.md` instructions by Codex
  subagents in `AGENTS.md`. There are no Claude command files to link.
- Verification: `CI=true ./init.sh` exited 0 with `konsist`, `detekt`, and `ktlint` all `wired`;
  `git diff --check` exited 0. Existing application and feature-list changes belong to prior work.
- Feature statuses were not changed: this session only configures the development infrastructure.
  Restart Codex if its skill selector does not show the newly linked packages.

## Offline Notice Visibility — 7 October 2026

- `offline-notice-visible` is `accepted` after independent validator acceptance. Both list screens own
  their scroll state through the shared `rememberRevealingLazyListState`; a newly appearing notice
  reveals itself only at rest. NextJam recognizes its keyed header after Compose shifts it to
  index 1, while Anteriores keeps its title at index 0. Temporary runtime logs were removed.
- Verification: `./gradlew ktlintFormat` succeeded; final `CI=true ./init.sh` exited 0 with build,
  check, Android lint and 587 debug/JVM tests (11 notice tests, 17 Konsist rules), and all three
  tools `wired`. Regression demonstrations removed the at-top condition (4/104 failures), removed
  the appearance condition (2/104), and changed offset comparison to `> 0` (5/104). Source SHA-1
  restored after each: `AD099CD5AC3CD6B9A1E99922B44601D2061CBACF`. The strict comparison corrects
  the spec's demonstration typo: `>= 0` would still include resting offset 0.
- Pixel 5: freshly installed diagnostic build, next notice appeared 14:55:10 at retained header
  index 1/offset 0; UI dump then showed `Sin conexión` at y246 and header y636 without a corrective
  swipe. Anteriores pull failed 14:56:15 at title index 0/offset 0, with notice y360. Recovery removed
  the notices. Next recovery 14:59:53 kept song key `1`, offset 250; new failure 15:01:00 kept the
  same key/offset and visible songs 02–05, with no snap. Animation was too quick to characterize;
  the settled visible state is confirmed.
- The archive has one row, which fits the normal viewport. A temporary 1080x800 viewport permitted
  scrolling, but the direct appearance transition while reading that row was not independently
  demonstrated. A tab-return trial passes through Loading and is not counted as preservation proof.
  The spec's archive device step repeats top/recovery checks; the shared scrolled primitive rule is
  covered by unit tests and the next-list runtime check.
- Restored device: physical 1080x2340, no display override, airplane mode 0, WiFi on,
  accessibility 0/null untouched. Crash buffer empty. Restored local.properties SHA-1
  `818A707DB27F77443CE029728AD8BE21024478F4`; installed the normal flagless APK successfully.
- Independent validator (7 October 2026): `accept`. Standard gate exit 0, all three tools wired;
  inspected 11 notice tests and 17 Konsist tests with zero failures/errors, source/wiring, restored
  hash and specific device evidence. Optional forced rerun did not complete and is not claimed.
- Next: planner review for `admin-adjust-lineup`. Existing Codex infrastructure changes remain separate.

## Adjust Lineup: Local Implementation Complete — 7 October 2026

- `admin-adjust-lineup` is `blocked` by the user's decision to defer Apps Script deployment and
  live checks until the app implementation is complete. Parts A+B are implemented and locally
  verified; L1-L5 and independent acceptance remain pending. No commit or acceptance was created.
- Backend `setSlotCount` removes open columns last-first, restores absent columns first-first,
  refuses occupied removal, validates/authenticates server-side and writes only changed plain-text
  slot cells. The extended `checkSetlistWrite` verifies removal/restoration on its temporary tab.
  Model/data mirror the confirmed seven-cell answer through a transaction for one cached song.
- Admin rows have an inline formation editor, bounded +/- controls, an optimistic lineup before
  strip/panel/filter mapping, unified saving status and persistent dismissible failures. Retained
  event handlers reserve the latest target counts, including taps before recomposition. Musician
  models remain unchanged. Added the separate `admin-edit-extra-participants` backlog slice and
  its registry dependency; total backlog is now 42 slices, with 33 accepted.
- Verification actually executed: `./gradlew ktlintFormat`; final `CI=true ./init.sh` exit 0 after
  mutation restores, build/check, Android lint, Konsist 17/17, detekt and ktlint all wired. XML count:
  95 debug/JVM result files, 602 tests, zero failures/errors (587 previously). New coverage includes
  model count operations, exact-song DAO replacement, confirmation/failure/order/cancellation and
  Molecule lineup/filter/failure/retained-handler behavior. `node --test backend/apps-script/test/*.test.js`
  rerun by the orchestrator: 146 passed, zero failed. `git diff --check` passed.
- Early gate failures were repaired without rule suppression: function/class size, presenter
  complexity and declaration name; also corrected a model test fixture that incorrectly expected
  three guitars. Repaired shell-induced text encoding before the green gate; existing copy is
  preserved except the specified new lineup strings.
- Failure demonstrations (a,b) from backend implementer: reversed open-column removal and removal
  of occupied cells each failed the corresponding Node tests, then restored Post.js SHA-1
  `4129D6ACE9D8BFD9431C078BE1C339A7860A0E6B`.
  Demonstrations (c,d) ran together through the standard gate: two of 186 data tests failed when
  the cache lookup used the first song, and one of 138 next-jam tests failed when Failed changes
  overlaid. Actual failing tests were `replaceSlots targets one song by id and refuses duplicate
  and unavailable setlists`, `setSlotCount mirrors all seven confirmed columns before clearing the
  sending entry`, and `Sending overlays strip panel filter and counts and Failed reverts`.
  Byte restores plus `sha1sum -c` passed: SetlistSlotDao `C60906843EAA7022DA7BD58460ADAD6370FC4BC4`,
  LineupChangeOverlay `8ABFD328D771958142CD3E98620AE6B308D69D26`, and Post.js hash above.
- Pixel 5, debug demo/admin flags: Dust My Broom editor showed guitar 1 occupied and guitar 2
  absent, count 1, add enabled, remove disabled, and the specified occupied-slot explanation.
  Described buttons measured 132x132px (48dp). Adding guitar reverted to count 1 and produced
  the formation failure card. On the all-open The Thrill Is Gone, removing harmonica reverted to
  count 1 and produced the correct title, access-refused explanation and Cerrar action; dismissal
  removed the card. AccessRefused returns immediately, so the optimistic frame was not captured;
  delayed Molecule tests cover that frame. No request with a real song id was made.
- Font scale 2.0: instrument and count wrap in a column with both trailing controls retained;
  editor remains scrollable. Rotation preserved the editor. Residual shared navigation findings:
  the next-tab label wraps/clips at font scale 2.0, and the system navigation bar overlaps the
  right edge in landscape. Neither prevented operating the editor; recorded in risks.
- After restoring the original properties and reinstalling the normal APK, logging out of the
  debug admin session produced an expanded musician row with one detail action and zero admin
  controls. Relaunched the original debug configuration afterward. Device readback: font 1.0,
  accelerometer rotation 1, user rotation 0, airplane 0, physical 1080x2340 with no override,
  accessibility services null/enabled 0/touch exploration 0 unchanged; crash buffer empty.
  `local.properties` restored byte-for-byte from the private backup. No URL or passphrase was
  printed. No app DataStore directory exists after the smoke (no stored credential). Temporary
  dumps/screenshots remain outside the repository; they contain demo fixtures.
- Resume the deferred live path after the app implementation is complete: rotate the exposed admin
  credential, update `local.properties`, deploy the complete `Post.js` as a new version, run L1-L5
  without changing a real jam, then independent validation and acceptance. Do not print credentials.
- Deployment is manual per backend README; clasp/OAuth/script-id automation is not configured.
  Existing Codex infrastructure changes in .gitignore, AGENTS.md, scripts and its progress section
  remain untouched and separate from the feature.

## Assign Musician: Local Implementation Complete — 8 October 2026

- `admin-assign-musician` is `accepted`: local implementation and self-verification completed, and
  the independent validator returned `accept`. Apps Script deployment and live checks are
  intentionally deferred until app implementation is complete, per the user's instruction. No live
  request ran.
- Added `MusicianName` normalization/validation and 1-based `SlotPosition` identity in `:core:model`.
  `SetlistRepository.assignSlot` is public and ordered with the existing setlist mutations; the
  Room mirror updates only the exact cached date/song/instrument/ordinal after a matching server
  confirmation. Failures leave the cache unchanged.
- Apps Script `assignSlot` authorizes and validates the request, resolves the active U1 column, and
  writes only its single plain-text slot cell. The disposable `checkSetlistWrite` also exercises
  assignment/readback/cleanup. Current and past jam suggestions use the existing cache; the admin
  gets a fixed-slot full-screen entry flow and a Sending-only optimistic overlay.
- Verification: `ktlintFormat` succeeded; `CI=true ./init.sh` exited 0, with 87 JVM test suites,
  555 tests, zero failures/errors, and `konsist`, `detekt`, `ktlint` all wired. Focused results:
  `:core:data:test` 190/190, `:feature:next-jam:test` 148 tests, Node 152/152. No device is required
  by this spec. Independent validator returned `accept` on 8 October 2026 after rerunning the gate,
  Node suite and diff check; it confirmed the deferred live checks do not block acceptance under
  this spec.
- The user directed committing the local work in parts. The shared slot-mutation code is committed
  as a source checkpoint separate from Codex infrastructure; this does not change
  `admin-adjust-lineup`'s `blocked` status or imply deployment/live validation. `admin-assign-musician`
  remains accepted under its current local-verification spec.
- Deployment-sensitive evidence remains pending: after the app implementation is complete, rotate
  the exposed admin credential, update `local.properties`, deploy the combined Apps Script changes,
  and perform the documented live checks without changing a real jam.

## Notes For The Next Session

- The Sheet schema is settled (`docs/sheet-schema.md`) and the seed is imported (user's report).
  What a human still owns, in parallel with coding: **loading real repertoire** with tempo, tags and
  difficulty.
  Week 5 needs a catalog large enough for the assistant to produce an interesting themed setlist.
- Before `action-contract-registry` runs, confirm the mutation list is complete. The current list is
  add song, remove song, set key, adjust lineup, assign musician, clear slot, reorder, publish
  (D-13).
- Capture course evidence as it appears rather than reconstructing it later: the Konsist output, the
  feature-module diff when the assistant lands, and a timed recording of the manual flow before the
  app replaces it.

## 8 October 2026 — admin-clear-slot

- Implemented the guarded Apps Script `clearSlot` action with compare-and-clear against the expected cached display text, U1 ordinal resolution, one-cell writes, canonical readback and temporary check cleanup. Added the repository mutation, shared id/order/write queue state, confirmed seven-slot Room mirror, admin-only Sending overlay, 48dp `Liberar` action and dismissible stale/failure card. Updated API, domain, Sheet, design and architecture docs.
- `CI=true ./init.sh`: exit 0; 100 JVM test-result suites, 629 tests, zero failures/errors; `konsist`, `detekt`, and `ktlint` all `wired`. `node --test backend/apps-script/test/*.test.js`: 157/157. `git diff --check`: passed. Validator repair keeps open-slot `Anotar` amber and uses `BluesJamTheme.colors.text` for filled-slot `Liberar`; reran `ktlintFormat`, `CI=true ./init.sh` (exit 0), and `git diff --check` after repair. No device verification or deployment/live requests were run.
- `admin-clear-slot` and `admin-reorder-songs` are `accepted` after independent validation. The combined deployment and live-check sequence remains deferred until app implementation is complete.

## 8 October 2026 — admin-reorder-songs

- User decisions: visible `Subir`/`Bajar` buttons (M1), optimistic movement with rollback and a failure notice (O2), and one shared deployment for reorder, publish, adjust-lineup and assign after app implementation completes (B2). The local implementation adds guarded Apps Script `moveSong` and self-cleaning `checkSetlistMove`; batched position writes preserve unique positions at every write. `:core:data` serializes and mirrors the absolute move into Room with song slots/extras, and `:feature:next-jam` shows the optimistic admin order, rollback card, disabled edge actions and row anchoring.
- Verification: `ktlintFormat` exited 0; `CI=true ./init.sh` exited 0, with `konsist`, `detekt`, and `ktlint` all wired. Focused results: `:core:data:test` 198 tests/0 failures; `:feature:next-jam:test` 157 tests/0 failures. `node --test backend/apps-script/test/*.test.js` passed 162/162; `git diff --check` passed. No device verification, deployment or live Apps Script requests were run.
- Independent validator accepted after two documentation fixes: both executable README `unknown_action` examples include all current actions, and risks-and-open-questions records park-path partial writes, optimistic-order/refresh races and pending live-latency measurement. `CI=true ./init.sh` and Node 162/162 passed; `git diff --check` passed after the docs-only repair. No device verification, deployment or live Apps Script request was run.

## 8 October 2026 — admin-publish-setlist planning

- Updated `docs/specs/admin-publish-setlist.md` to use the user's shared post-app deployment (B2) and keep deployment/live checks deferred. The user selected E1 (reject empty/tab-less drafts with `empty_setlist` and hide the action) and approved C1's copy and placement. U1 (no unpublish) is resolved in the domain model; implementation is in progress.

## 2026-10-08 — admin-publish-setlist implementation

- Implemented guarded Apps Script publish/read-back and temporary check action; cache status changes only after server confirmation. Added explicit admin confirmation, non-optimistic Sending state, persistent failure/retry status, and safe local write-failure logging.
- Updated API, domain, Sheet, access, design, architecture, and Apps Script README documentation. User-approved B2 remains in effect: shared deployment/live checks and latency measurement are deferred; no credentials or live endpoint were used.
- Verification passed: `ktlintFormat`; `CI=true ./init.sh` exit 0, build/check complete, `konsist`, `detekt` and `ktlint` all wired; 104 JVM result suites, 649 tests, zero failures/errors; Node Apps Script suite 165/165; `git diff --check`. No device or live Apps Script verification; shared deployment/live checks remain deferred under B2.
- Independent validator accepted after rerunning the gate, Node 165/165 and `git diff --check`; it verified E1/C1/U1/B2, server refusal/read-back, confirmed-only cache update, failure handling and musician visibility. No deployment or live requests were run.

## 9 October 2026 - `admin-edit-extra-participants` implementation checkpoint

The feature is implemented and self-verified. Guarded Apps Script add/remove actions, repository mutations on the shared queue, a transactional Room mirror, and the admin-only inline editor are in place. `node --test backend/apps-script/test/*.test.js` passed 168/168. `CI=true ./init.sh` exited 0 with konsist, detekt and ktlint wired; the gate's data and next-jam suites passed, including 2 repository tests and 13 admin presenter tests. Local `checkSetlistWrite` covers append/readback, stale ordinal refusal without a write, removal/readback, the entry limit and disposable-tab cleanup. `git diff --check` passed. Under B2, shared deployment and live L1-L5 checks are deferred until app implementation is complete; the current shared router lists 15 actions and does not yet include these two. Device smoke remains a human follow-up because `adb` is unavailable. Validator repair: each visible `Quitar` keeps its text and has the participant-specific content description `Quitar a {nombre}, {instrumento}`; the presenter test verifies Juan/saxo and Mora/trompeta labels differ. Follow-up `CI=true ./init.sh` exited 0 with konsist, detekt and ktlint wired; `git diff --check` passed. Status: `passing`, not accepted.
## 9 October 2026 - `action-contract-registry` implementation checkpoint

Implemented the app-owned typed `SetlistActionRegistry` for exactly ten setlist mutations and bound it as a Koin singleton to `SetlistRepository`. Exhaustive dispatch delegates once and wraps each original typed outcome without collapsing error details. `./gradlew ktlintFormat` exited 0. Baseline and final `CI=true ./init.sh` both exited 0; the final gate reports konsist, detekt and ktlint wired. The app test report records 2 registry tests, 0 failures/errors: full ten-action inventory/dispatch argument and outcome checks, plus Koin singleton/repository resolution. `git diff --check` passed, and `git diff --name-only -- feature` returned no feature-module changes. Updated domain/risk mutation inventory from the open eight/ten wording to the resolved ten actions; deeplink scheme remains deferred. Status is `passing`, not accepted.

## Archived Verified State (moved 10 October 2026)

Moved verbatim from "Current Verified State" by `project-hygiene-pass`; historical, not current.


- Repository root: `C:/Users/Emmanuel/AndroidStudioProjects/BBBluesJam`
- Standard startup path: `./init.sh`
- Standard verification path: `CI=true ./init.sh`, which wraps `./gradlew build` and
  `./gradlew check`
- Current state: 40 of 41 active slices accepted; `action-contract-registry` is latest accepted (9 October 2026). Human check owed: the `Actualizar` action with TalkBack.
- **User to-do, non-blocking:** delete the `2026-10-31` test jam (the `Jams` row and its tab).
- Shared Apps Script deployment for reorder, publish, adjust-lineup, assign, and clear-slot was completed by the user. Initial POST exposed a missing `SCHEMA_VERSION` global; the user corrected `Code.gs` and deployed current `Post.js`. L1 now confirms all batch actions. Full read-only L1-L5 checks passed on 9 October 2026; details below. No real jam was modified or published.
  The seed was imported into the real Sheet and reviewed by hand by
  the user (29–30 September 2026, the user's report; no agent can read the Sheet).
- Shared live batch, 9 October 2026: L1 all expected actions present; L2/L3/L4 checks passed for lineup, reorder and publish; L5 readJams identical before/after (2 jams, 26 songs; aggregate SHA-256 `42CFABE0DE3C8D71`). Temporary-tab self-checks `checkSetlistMove`, `checkSetlistWrite`, `checkSetlistRemove`, and `checkPublish` all returned `ok`; no real jam was modified or published. Local `src/Post.js` SHA-1 `721F7CCF1481F964FEAAF6A772E16B350CFF724C`; remote source hash was not independently observable. `admin-adjust-lineup` is accepted after independent validation.
- Latest verification, 9 October 2026: independent validator accepted `admin-adjust-lineup`; `CI=true ./init.sh` exited 0 with `konsist`, `detekt`, and `ktlint` all wired.
- Previous full local verification at: 8 October 2026 (`admin-publish-setlist`, local verification only) — `CI=true ./init.sh` exit 0, all three tools `wired`; 104 JVM test-result suites, 649 tests, zero failures/errors; Node 165/165. Independent validator accepted after rerunning the gate and reviewing E1/C1 behavior and server-confirmed publication. This acceptance preceded the user-reported shared deployment; the subsequent live probe is recorded above.
  Before that, 7 October 2026 (`offline-notice-visible`, independently accepted) —
  `CI=true ./init.sh` exit 0; `konsist`, `detekt`, `ktlint` all `wired`; 587 tests,
  including 11 notice tests and 17 Konsist rules. Before that, 7 October 2026 (session 078,
  `live-refresh-during-jam`, `passing`) —
  `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 92 result files, 576 tests, 0 failures. Pixel 5: device steps 1–6 of the spec;
  see session 078. Before that, 6 October 2026 (session 077, `admin-set-key` Part B, `in_progress`) —
  `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 87 result files, 538 tests, 0 failures. Pixel 5: picker, rotation, font scale
  2.0, `AccessRefused` revert and card, musician view; no DataStore dir before or after; settings
  restored. Before that, session 076 ( `admin-remove-song-from-setlist` Part B,
  `in_progress`) — `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 84 result files, 519 tests, 0 failures. Pixel 5: confirmation, rotation,
  `AccessRefused` card, no DataStore dir before or after; settings restored. Before that, session
  075 (`admin-set-key` Part A, `in_progress`) —
  `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 83 result files, 509 tests, 0 failures; Node 132/132. `src/Post.js` SHA-1
  `be205ea3f5d5081e5896666d3490ae30cab06119` (both Part A halves), **not deployed** (the deployed one is
  still `94bb9154…`). Before that, session 074 (`admin-remove-song-from-setlist` Part A,
  `in_progress`) — `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 83 result files, 498 tests, 0 failures; Node 124/124. `src/Post.js` SHA-1
  `faf0fd85d53ce9277b3882e6573fedfe6ad64256`, **not deployed** (the deployed one is still
  `94bb9154…`). Before that, session 073 (`admin-add-song-to-setlist` Parts A and B,
  `passing`) — `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 83 result files, 489 tests, 0 failures; Node 113/113. Deployed Post.js SHA-1
  `94bb91548469d3f9c6c868788f09d3d2684c5cf1`; live checks L1–L6 as expected. Pixel 5: admin view,
  picker, `AccessRefused` card, demo draft, musician view; settings restored. Before that, session
  072 (Part A): 78 result files, 464 tests.
  Before that, 5 October 2026 (session 070, `debug-admin-session`, since accepted) — `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 75 result files, 433 tests, 0 failures (new `DebugAdminSessionTest` 6). Release
  dex has no `DebugAdminSession`. Pixel 5: `Modo admin activo` with no login, flag left on. Before
  that, session 069 (`admin-passphrase-login`, since accepted) —
  `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 74 result files, 427 tests, 0 failures; Node 83/83. Before that, session 068
  (`past-jam-detail`, since accepted)
  — `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 70 result files, 397 tests, 0 failures (`AppRoutesTest` 6 → 9,
  `PastJamsPresenterTest` 5 → 6, `PastJamsStatesTest` 12 → 14, new `PastJamDetailMappingTest` 9,
  `PastJamDetailPresenterTest` 2, `PastJamDetailModelShapeTest` 3, `PastJamDetailDefaultsTest` 3).
  Pixel 5: Anteriores, then the 2026-07-25 detail with 13 rows and amber keys; back paths and
  rotation. Before that, session 067 (`unpublished-setlist-state`, since accepted) — `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 66 result files, 374 tests, 0 failures (`JamTest` 6 → 10, `NextJamPresenterTest`
  17 → 16, `NextJamStatesTest` 9 → 11, `SongDetailMappingTest` 7 → 8, `DemoUpcomingJamRepositoryTest`
  6 → 8, new `NextJamDraftTest` 4 and `DraftSetlistDefaultsTest` 3). Node 70/70. Pixel 5: the draft
  card on the draft demo jam. Before that, session 066 (`bottom-navigation`) — `CI=true ./init.sh`
  exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`,
  `ktlint: wired`; 64 result files, 359 tests, 0 failures (`ContrastTest` 14 → 15, `AppRoutesTest`
  5 → 6, new `AppTabTest` 4 and `TabBarDefaultsTest` 3). Pixel 5: per-tab state across tab
  switches, the song detail, rotation and process death. Before that, session 065
  (`past-jams-list`) —
  `CI=true ./init.sh` exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`, `ktlint: wired`;
  62 result files, 350 tests, 0 failures (the 57 previous files unchanged except `ContrastTest`
  13 → 14, plus `SpanishDateNamesTest` 2, `PastJamsStatesTest` 12, `PastJamsPresenterTest` 5,
  `PastJamsDefaultsTest` 2, `PastJamsModuleTest` 1). Pixel 5: Anteriores shows the 2026-07-25 row;
  offline relaunch shows the staleness notice above it. Before that, session 064
  (`debug-demo-upcoming-jam`) — `CI=true ./init.sh`
  exit 0, `konsist: wired` (17/17, unchanged), `detekt: wired`, `ktlint: wired`; 57 result files,
  327 tests, 0 failures (the 56 previous files plus `DemoUpcomingJamRepositoryTest` 6).
  `:app:assembleRelease` exit 0 with no demo class in the release dex. Pixel 5: the demo jam on
  Próxima jam and its song detail with the flag on, the Sheet's state with it off. Before that,
  4 October 2026 (session 063, `song-detail-screen`) — `CI=true ./init.sh` exit
  0, `konsist: wired` (17/17, new `navigation-only-in-app`), `detekt: wired`, `ktlint: wired`; 56
  result files, 321 tests, 0 failures. Navigation Compose 2.9.8 added to `:app` with no resolved
  version moving. Pixel 5 (5 October, temporary jam 2026-10-31): detail opened from an expanded
  row with a filter and a scroll set; key the tallest node, 48dp "Volver", one "Tonalidad A" node;
  Volver, system back, fast double taps and rotation all return an identical list; "Bm" on one line
  at font scale 2.0; settings restored, empty crash buffer. Before that, session 062 (`list-states`) — `CI=true ./init.sh` exit 0,
  `konsist: wired` (16/16, new `no-dp-literal-outside-core-ui`), `detekt: wired`, `ktlint: wired`;
  49 result files, 290 tests, 0 failures. Pixel 5: offline first launch shows the error block,
  Retry online shows the skeleton then the no-upcoming block, offline with cache shows the
  staleness notice; empty crash buffer, every setting restored. Before that, session 061
  (`instrument-filter-chips`) — `CI=true ./init.sh`
  exit 0, `konsist: wired` (15/15, unchanged), `detekt: wired`, `ktlint: wired`; 46 result files,
  263 tests, 0 failures: the 43 previous files unchanged except `ContrastTest` 9 → 11, plus
  `InstrumentFilterMapperTest` 8, `InstrumentFilterDefaultsTest` 3 and `NextJamFilterTest` 10. Lint
  `:core:ui` and `:feature:next-jam` no issues, `:app` the same 14 warnings. Pixel 5: cold start
  636 ms, `jams cache: upcoming 2026-10-31, past 1, songs 26`, spec step C done (session 061),
  empty crash buffer, every setting restored. Before that, 3 October 2026 (session 057,
  `song-row-expansion`) — `CI=true ./init.sh` exit 0,
  `konsist: wired` (15/15, unchanged), `detekt: wired`, `ktlint: wired`; 43 result files, 240 tests,
  0 failures: the 40 previous files unchanged except `ContrastTest` 8 → 9 and `NextJamPresenterTest`
  7 → 11, plus `LineupPanelMapperTest` 7, `LineupPanelDefaultsTest` 3 and `ExpandedRowsTest` 5. Lint
  `:core:ui` and `:feature:next-jam` no issues, `:app` the same 14 warnings. Pixel 5: installed, cold
  start 609 ms, empty crash buffer and AndroidRuntime log, `jams cache: upcoming none`, so only the
  no-upcoming line is drawn (no row to expand). Before that, 2 October 2026 (session 052,
  `instrument-strip-component`) — `CI=true
  ./init.sh` exit 0, `konsist: wired` (15/15, unchanged), `detekt: wired`, `ktlint: wired`; 40
  result files, 220 tests, 0 failures: the 38 previous files unchanged except `ContrastTest` 6 → 8
  and `NextJamPresenterTest` 6 → 7, plus `LineupChipsTest` 9 and `InstrumentStripDefaultsTest` 5.
  Lint `:core:ui` and `:feature:next-jam` no issues, `:app` the same 14 warnings. Pixel 5: installed,
  cold start 912 ms, empty crash buffer and AndroidRuntime log, `jams cache: upcoming none`, so only
  the no-upcoming line is drawn (no strip to check). Before that, session 048
  (`next-jam-read-only-list`, JVM only) —
  `CI=true ./init.sh` exit 0, `konsist: wired` (15/15, new `no-material-theme-outside-core-ui` and
  `amber-roles-allowlisted`), `detekt: wired`, `ktlint: wired`; 38 result files, 0 failures: the 35
  baseline files unchanged except `ModuleIsolationTest` 13 → 15, plus `JamDateTextTest` 7,
  `NextJamPresenterTest` 6, `NextJamModuleTest` 1. Lint: `:feature:next-jam` no issues, `:app` the
  same 14 pin warnings. No device run (Pixel 5 absent from `adb devices`). Before that, session 045
  (`jams-repository-cache`) — `CI=true ./init.sh`
  exit 0, `konsist: wired` (13/13, new `data-libraries-only-in-core-data-qualified`), `detekt:
  wired`, `ktlint: wired`; 35 result files, 0 failures (the 29 baseline files unchanged except
  `JamTest` 4 → 6, `DefaultCatalogRepositoryTest` 14 → 17, `ModuleIsolationTest` 12 → 13, plus six
  new classes). Pixel 5 (API 34): upgrade over the accepted v1 build, cold start 797 ms, `jams
  refresh: updated 1 jams …`, `jams cache: upcoming none, past 1, songs 13 (13 from catalog)`,
  database `user_version` 2; offline (airplane mode, restored to 0) both refreshes `failed Offline`,
  same rows and `fetched_at`. Before that, session 042 (`catalog-repository-cache`, JVM only) —
  `CI=true ./init.sh` exit 0, `konsist: wired` (12/12, new `data-libraries-only-in-core-data`),
  `detekt: wired`, `ktlint: wired`; 29 result files, 0 failures: the 20 baseline files unchanged
  except `ModuleIsolationTest` 11 → 12, plus nine new `:core:data` classes (58 tests). No device
  run. Before that, 1 October 2026 (session 039, `apps-script-jams-read-endpoint` repo half) —
  `node --test backend/apps-script/test/*.test.js` 68/68 (outside the gate); `CI=true ./init.sh`
  exit 0, three `wired`, the 20 test result files identical to the baseline. Before that, session 036 — live endpoint: checker OK on 100 songs,
  `config` → `unknown_resource`, warm read median ~2.5 s. Session 035 (`apps-script-read-endpoint` repo half) —
  `CI=true ./init.sh` exit 0, three `wired`, the 20 test result files identical in names and
  counts to the baseline; `node --test backend/apps-script/test/*.test.js` 33/33 (outside the
  gate). Before that, 30 September 2026 (session 033, `build-logic-conventions`) — `CI=true ./init.sh`
  exit 0, `konsist: wired` (11/11, new `build-file-applies-convention`), `detekt: wired`,
  `ktlint: wired`; every other suite unchanged (20 result files, 0 failures). Task plans,
  `buildEnvironment`, manifests, dependency sets and the debug APK (392 non-`META-INF` entries by
  SHA-1) identical to HEAD `095c88b`. Pixel 5 (API 34): cold start 872 ms, `Status: ok`, empty
  crash buffer and AndroidRuntime log, Info drawn unchanged.
  Before that, session 030 — `CI=true ./init.sh` exit 0, `konsist: wired`
  (10/10, now checking the real `:feature:info`), `detekt: wired`, `ktlint: wired`; new
  `InfoPresenterTest` (4) and `InfoModuleTest` (1), all other counts as below, 0 failures. Pixel 5
  (API 34): cold start 760 ms, empty crash buffer and AndroidRuntime logcat, Info drawn from the
  tokens (background `#111318`, no amber), each link starts an `ACTION_VIEW` for its host (Chrome for
  Instagram and Linktree, the YouTube app for YouTube) and back returns to Info; the admin notice
  appears. Link `onClickLabel`s are not verified on device (see session 030).
  Session 028 (docs and one KDoc sentence only) kept the gate green. Before that, 29 September 2026 (session 024) — `CI=true ./init.sh` exit 0; it prints
  `konsist: wired` (10 Konsist tests, 0 failures), `detekt: wired`, `ktlint: wired`; `:core:model`
  runs 30 tests in 9 classes on the JVM, 0 failures; `:core:ui` runs `EventHandlerTest` (6),
  `SamplePresenterTest` (3), `BluesJamColorsTest` (3), `BluesJamTypographyTest` (2),
  `ContrastTest` (6) and `WindowBackgroundTest` (1), 0 failures. Last launch check on the Pixel 5
  (API 34) was session 021: cold start, empty AndroidRuntime logcat, background `#111318`, label
  Barlow Condensed Bold. The display runs in Display P3, so saturated colors in screenshots read
  as their P3 encoding (amber `#FFB300` → `#F4B63F`). Session 024 changed nothing visible.

### What exists

Six product modules: `:app`, `:core:model`, `:core:ui`, `:core:data` (`module-skeleton`,
`accepted`), `:feature:info` (`info-screen`, `accepted`) and `:feature:next-jam`
(`next-jam-read-only-list`, `accepted`).
`:core:model` is a Kotlin JVM module with no Android; `:core:ui` and `:core:data` are Android
libraries (`com.android.library`, built-in Kotlin) that each `api`-depend on `:core:model`; `:app`
depends on all three. `:app`'s `ModuleWiringTest` proves `:core:model` is visible from `:app`
(through `JamStatus`); the `:core:data` marker is gone (session 042).

`:core:data` (`catalog-repository-cache`, `accepted`, convention `bluesjam.android.data`) reads
the catalog: `OkHttpAppsScriptTransport` (OkHttp 5.1.0) → `AppsScriptEnvelope`
(kotlinx-serialization 1.9.0) → `CatalogMapper` (the catalog Mapper rules, Q1 duplicates reject
every copy, Q2 a bad tempo/difficulty/songsterrId is dropped and the song kept) → Room 2.8.4
(`bluesjam-cache.db`, tables `catalog_song` and `sync_state`). `CatalogRepository` is
cache-first: `observeCatalog()` emits the cached songs with `Freshness` (`fetchedAt`,
`lastFailure`, `isRefreshing`, `isStale(now)`: stale after 30 min or a failure) and refreshes in
the background when stale, never within 60 s of the last attempt; `refresh()` is single-flight. A
failure (`NotConfigured`, `Offline`, `Service(code)`, `InvalidResponse`) never touches the cache.
`:app` reads `bluesjam.appsScriptUrl` from the git-ignored `local.properties` into
`BuildConfig.APPS_SCRIPT_URL`, binds `AppsScriptEndpoint` in `appModule`, starts `dataModule`,
refreshes once per process start and logs `catalog refresh: …` (tag `BluesJam`, never the URL).
The manifest now has `INTERNET`. Core library desugaring is on in every Android module.

`:core:data` also reads the jams (`jams-repository-cache`, `passing`): `GET ?resource=jams` →
`JamDto` → `JamsMapper` (the `Jams` rows: P2 a shared `fecha` rejects every such row, P8 `hora`
and `lugar` required) and `SetlistMapper` (one tab: P4 a bad row is dropped and reported, the rest
stay available, positions never renumbered; P1 `Juan(saxo)` valid, a malformed `Otros` entry
dropped alone) → Room v2 (`jam`, `jam_song`, `jam_slot` with the slot's column index, `jam_extra`,
foreign keys CASCADE, and the view `jam_song_resolved`, which resolves titles against the cached
catalog at read time). `JamsRepository.observeJams()` emits `JamsSnapshot(upcoming, past,
freshness)`: today comes from `JamCalendar` in Buenos Aires (P7), the earliest future jam is
upcoming and later ones are held back (P5), past jams are newest first with only filled slots (P6).
Both repositories now turn a refused write into `DataFailure.Storage` and a mapper exception into
`InvalidResponse("mapping: …")`, and `DataScope` and `BluesJamApp`'s scope log an escaped exception
instead of crashing. `BluesJamApp` refreshes catalog and jams concurrently and logs `jams refresh:
…` and `jams cache: …` (counts and dates only).

`:core:model` holds the domain types in `com.bbbjam.core.model` (`domain-model-types`, `accepted`):
`Jam` (date as identity, `setlist: Setlist`, `isHistorical(today)` with the date from the caller; a
published jam is never withheld), `Setlist` (`Available(songs, droppedRows)` with positions ≥ 1,
unique and ascending, gaps allowed, never empty when rows were dropped; `Withheld`;
`Unavailable(SetlistProblem)`, set by `jams-repository-cache`), `JamStatus` (`DRAFT`, `PUBLISHED` only), `JamSong` (position ≥ 1, `songId`,
`title`, `artist`, `key`, `lineup`, `extraParticipants` default empty), `Lineup` (`openSlots`,
`hasOpenSlotFor`, `default()` = seven open slots in Sheet column order; never more of an instrument
than the default, zero allowed — D-18), `Slot` (open when `musicianName` is null; blank names
rejected), `ExtraParticipant` (name and free-text instrument, both non-blank, no `;`, `(`, `)`;
never open), `Instrument` (six values, `KEYBOARDS` not `KEYS`), `Song` (optional catalog and
enrichment fields default to null), `Tempo`, `Difficulty`, and the validated value classes `Key`
(schema **Keys** format, `isMinor`, `parseOrNull`) and `SongId` (lowercase slug, `parseOrNull`).
Pure Kotlin with java.time; no serialization, no date parsing, no clock (Konsist
`core-model-no-system-clock`). Invalid values throw `IllegalArgumentException` naming the value.

`:core:ui` holds the presenter contracts of D-02 in `com.bbbjam.core.ui.presenter`: `UiModel`,
`UiEvent`, `Presenter` and `EventHandler` (`equals` and `hashCode` both from `key`, `operator invoke`
declared) (`molecule-presenter-harness`, `accepted`). It applies the Compose compiler plugin and
exposes the Compose BOM, `androidx.compose.runtime:runtime`, `ui` and `material3` (1.3.2) as `api`.

`:core:ui` also holds the design system in `com.bbbjam.core.ui.theme` (`design-tokens-theme`,
`passing`; D-17): `BluesJamTheme { }` wraps `MaterialTheme` with every dark-scheme role, the type
scale and the shapes mapped from the `DESIGN.md` tokens, and provides `LocalContentColor` = `text`.
Screens read `BluesJamTheme.colors` / `.typography` / `.shapes` / `.spacing`. The palette is
`internal`; amber is public only as `primaryAction`, `slotOpen`, `key`, `published`,
`activeFilter` (plus their `on…` colors). Fonts are bundled static TTFs (Barlow Condensed
SemiBold/Bold/ExtraBold, Chivo Regular) with their OFL texts in `assets/licenses`. The only XML
color is `bluesjam_window_background` in `core/ui/src/main/res/values/colors.xml`, guarded by
`WindowBackgroundTest`. `ThemeShowcase` (public, with a `@Preview`) draws every role and style.
Its test sources hold a sample presenter with no domain types, `SamplePresenterTest` (Molecule
2.2.0 + Turbine 1.2.1 + coroutines-test 1.10.2, asserting transitions after events) and
`EventHandlerTest`. Unit tests set `isReturnDefaultValues = true` because the Android Compose
runtime calls `android.os.Trace`; every presenter module needs the same (architecture skill).
`compileSdk` and `minSdk` come from the catalog. Build conventions are recorded in `.claude/skills/architecture/SKILL.md`.

Module build setup lives in `build-logic/` (`build-logic-conventions`, `accepted`): an included build
(`includeBuild("build-logic")` in `pluginManagement`) whose `:convention` subproject holds six binary
plugins in `com.bbbjam.buildlogic` — `bluesjam.jvm.library` (`:core:model`, `:konsist-test`),
`bluesjam.android.library` (`:core:data`), `bluesjam.android.application` + `bluesjam.android.compose`
(`:app`), `bluesjam.android.presenter` (`:core:ui`) and `bluesjam.android.feature` (`:feature:info`).
They set SDK levels (`compileSdk`, `minSdk`, and now `targetSdk` from the catalog), Java 11,
Compose, `isReturnDefaultValues`, the presenter test libraries and Koin for features. Module files
keep only `id("bluesjam.…")`, namespace, `:app`'s identity and build types, and their own
dependencies. The catalog is shared from `gradle/libs.versions.toml` (new `targetSdk`,
`android-gradlePlugin`, `kotlin-gradlePlugin`); detekt and ktlint are still applied from the root
`subprojects {}` block and do not lint `build-logic` itself.

A test-only module `:konsist-test` (`bluesjam.jvm.library`, no project dependency) holds
`ModuleIsolationTest`: 15 Konsist 0.17.3 tests (12th `data-libraries-only-in-core-data`, 13th
`data-libraries-only-in-core-data-qualified`, 14th `no-material-theme-outside-core-ui`, 15th
`amber-roles-allowlisted` with its per-module `AMBER_ROLE_ALLOWLIST`, today only
`feature/next-jam` → `key`) that enforce the architecture skill's dependency rules
(no feature→feature or feature→`:app` imports, `:core:*` import allowlist, no Android in
`:core:model`, no system clock in `:core:model`, no ViewModel, package roots `com.bbbjam.<module path>` without hyphens, allowed
`project(":…")` dependencies in `core/*`/`feature/*` build files, every module build file applying
its `bluesjam.*` convention with no raw plugin and no convention-owned setting, and no color literal
outside `:core:ui`). Module groups are read from paths,
so the first `:feature:*` module is covered without editing the suite. The test task declares every
`.kt`/`.kts` file as an input, so a change elsewhere reruns it (`konsist-isolation-rules`, `accepted`).

`:app` is on a Kotlin + Jetpack Compose baseline (`gradle-kotlin-compose-baseline`,
`accepted`). AGP 9.4.1 with its built-in Kotlin (no `org.jetbrains.kotlin.android`
plugin), Kotlin/KGP 2.2.10, the Compose compiler plugin `org.jetbrains.kotlin.plugin.compose` on the
same `kotlin` catalog key, Compose BOM 2025.09.00 (ui, foundation, ui-tooling-preview, ui-tooling for
debug only) and activity-compose 1.11.0. appcompat and Material Views are gone; Material 3 arrives
through `:core:ui`.

`MainActivity` (a `ComponentActivity`, the launcher) turns on edge-to-edge with dark system bars and
shows `TemporaryTabs` inside `BluesJamTheme`: Próxima jam (first) or Info above a plain two-cell tab
row (`selectable`, `Role.Tab`, 48dp, `text`/`textMuted`, no amber), each screen with the status-bar
insets as `contentPadding`; `bottom-navigation` deletes it. `BluesJamApp` (the manifest's
`android:name`) calls `startKoin` with `appModule`, `dataModule`, `infoModule` and `nextJamModule`; `appModule` binds `ExternalLinkOpener` to `IntentLinkOpener`. Koin is
4.1.1 (BOM); kotlin-stdlib stays 2.2.10 and Compose 1.9.1 on `:app`'s runtime classpath. `:app` has
no colors of its own: its `colors.xml` is gone, and the window
theme `Theme.BBBluesJam` (parent `android:Theme.Material.NoActionBar`) uses
`@color/bluesjam_window_background` from `:core:ui`. Dark only: `values-night` was deleted.

`./gradlew check` runs unit tests, Android lint, the Konsist suite, detekt 2.0.0-alpha.6 and ktlint
1.8.0 (ktlint-gradle 14.2.0). The root `build.gradle.kts` applies both tools to every module that
applies `kotlin-jvm` or an Android plugin, so a new module gets them with no build code; config is in
`.editorconfig` (`android_studio` style, Composable naming exception) and `config/detekt/detekt.yml`;
no baseline file. `init.sh` prints `konsist: wired` only when `:konsist-test:test` exists and its
results hold at least one test, and `detekt`/`ktlint: wired` only when `check --dry-run` schedules
the tool's task in every module that compiles Kotlin; otherwise it names the modules missing it.
The unit tests are the two template tests plus the nine `:core:model` classes (`ExtraParticipantTest`,
`JamSongTest`, `JamStatusTest`, `JamTest`, `KeyTest`, `LineupTest`, `SlotTest`, `SongIdTest`,
`SongTest`), `ModuleWiringTest`, `EventHandlerTest`, `SamplePresenterTest`, `BluesJamColorsTest`, `BluesJamTypographyTest`,
`ContrastTest`, `WindowBackgroundTest`, `LineupChipsTest`, `InstrumentStripDefaultsTest`, `LineupPanelMapperTest`, `LineupPanelDefaultsTest`, `:feature:info`'s `InfoPresenterTest` and `InfoModuleTest`,
`InstrumentFilterMapperTest`, `InstrumentFilterDefaultsTest`,
`:feature:next-jam`'s `JamDateTextTest`, `NextJamPresenterTest`, `NextJamFilterTest`, `ExpandedRowsTest` and `NextJamModuleTest`, and the
`:core:data` classes.

`:feature:info` (`info-screen`, `accepted`) is the first feature module and the template for the
others: `InfoPresenter` (`Presenter<InfoUiModel, Unit>`, constructor `ExternalLinkOpener` from
`:core:ui`), `InfoUiModel` with `OpenLink`/`DismissLinkError`/`AdminEntryTapped`, the approved copy
in `internal object InfoCopy`, `SocialLink` (three URLs), `InfoScreen` (renders only,
`koinInject()` default) and `infoModule`. It shows who organizes the jam, the jam, Hideaway, how to
join, three social links and "Entrar como admin", which only shows "El ingreso de admin todavía no
está habilitado." until `admin-passphrase-login`. No venue (D-19), no station, no amber.

`:feature:next-jam` (`next-jam-read-only-list`, `accepted`) is the first feature that reads data
(project deps `:core:ui` and `:core:data`): `NextJamPresenter(JamsRepository, JamCalendar)` maps
`observeJams().upcoming` to `NextJamUiModel` (`Loading` until something was ever fetched,
`NoUpcomingJam`, or `Jam(header, setlist)` with `Songs(rows, droppedRowsNote)` or `NotShown` for a
withheld or unavailable setlist). The header is "Sábado 31 de octubre · 21:00", the venue as
written in `lugar`, and the time remaining ("Esta noche" from 18:00 on its own date, "Hoy",
"Mañana", "En n días") from `JamCalendar.today()` read once per snapshot. Rows show the zero-padded
position, the title and the key in `typography.key` / `colors.key` (content description
"Tonalidad <key>"). Copy in `NextJamCopy` (approved C1), day and month names hand-written.
Under that line each row draws the instrument strip (`instrument-strip-component`, `accepted`):
`SongRowUiModel.instruments` comes from `lineup.toInstrumentChips(extraParticipants)` in the
presenter; the screen calls `InstrumentStrip`. `:feature:next-jam` still reads only the amber `key`.
Rows expand in place (`song-row-expansion`, `in_progress`): the presenter holds one
`ExpandedRows(jamDate, positions)` in `rememberSaveable` (keyed by the Sheet's position, scoped to
the jam date, never recreated) and passes it into `toUiModel(today, expanded, onToggle)`; each
`SongRowUiModel` adds `artist`, `isExpanded`, `stateDescription` ("expandido"/"contraído"),
`toggleLabel` ("ver los cupos"/"ocultar los cupos"), `lineup: LineupPanelUiModel` and `events`
(`ToggleExpanded`). The screen's header (title line with `ExpandIndicator`, then the strip collapsed
or the artist expanded) is the only clickable part (`Role.Button`, `onClickLabel`,
`stateDescription`); the `LineupPanel` sits below it, and the row animates its size.

`:core:ui` holds the instrument strip in `com.bbbjam.core.ui.strip` (`instrument-strip-component`,
`in_progress`): `InstrumentChipUiModel(label, contentDescription, kind)` with `InstrumentChipKind`
`OPEN_SLOT`/`FILLED_SLOT`/`EXTRA` (`isOpen` only for an open slot), the pure mapper
`Lineup.toInstrumentChips(extras)` (slots in Sheet column order, then the extras in `Otros` order),
the approved copy in `internal object InstrumentStripCopy` (`GTR: LIBRE` / `Gtr: Tincho` /
`+ saxo: Juan`; "Guitarra: libre" / "Guitarra: Tincho" / "Otros: saxo, Juan"),
`InstrumentStripDefaults` (`OPEN_FILL_ALPHA` 0.15, `DOT_TO_EM` 0.5, `style(kind)`), and the
`InstrumentStrip(chips)` composable: a `FlowRow` of non-interactive chips, one semantics node each,
static dot, `Icons.Filled.Check` (from `material-icons-core`, now declared explicitly), glyph sizes
from the caption font size, four `@Preview`s.

Próxima jam filters by instrument (`instrument-filter-chips`, `passing`): under the header,
`SetlistUiModel.Songs.filterBar` (null for a setlist with no song) draws `InstrumentFilterBar`: the
heading "Filtrá por cupo libre", `Todos` and six checkbox chips with per-instrument counts, then the
count line ("3 de 13 temas con cupo libre para bajo o voz") or the no-results block with "Ver todos
los temas". Multi-select with OR; the presenter holds a `Set<Instrument>` in
`rememberSaveable(InstrumentFilterSaver)`, never recreated and not tied to the jam date, applies
the `InstrumentFilterChange`s its handlers send, and filters rows with `matchesInstrumentFilter`;
expansion is untouched. `:core:ui` `com.bbbjam.core.ui.filter` holds the component, its `UiModel`s,
the mapper, `InstrumentFilterCopy` and `InstrumentFilterDefaults` (the only `activeFilter` reader).

`:core:ui` also holds the expanded lineup in `com.bbbjam.core.ui.lineup` (`song-row-expansion`,
`in_progress`): `LineupPanelUiModel(openSlots, filledSlots, extras, noOpenSlotsNote, hint)` of
`LineupLineUiModel(instrument, detail, contentDescription, kind)`, the pure mapper
`Lineup.toLineupPanel(extras)` (open slots, then filled, each in lineup order, then extras), the
approved copy in `internal object LineupPanelCopy` ("Cupos libres", "Cupos cubiertos", "Otros",
"LIBRE", "No quedan cupos libres.", the hint), `LineupPanelDefaults` (the strip's style per kind
plus the detail colour), `LineupPanel(model)` (headings, compact non-interactive lines, one
semantics node each, five `@Preview`s with the indicator's) and `ExpandIndicator(expanded)` (the
`KeyboardArrowDown` chevron, `textMuted`, turned 180° when expanded). `InstrumentStripCopy.name()`
is now visible inside `:core:ui`.

Product code: the `:core:model` domain types, the Info screen, the read-only Próxima jam screen and
the catalog and jams data layer (`:core:data`).

`backend/apps-script/` (not a Gradle module; `apps-script-read-endpoint`, `in_progress`) holds
the Apps Script web app: `appsscript.json` (V8, `spreadsheets.currentonly`, executes as the owner,
anonymous access) and `src/Normalize.js`, `Catalog.js`, `Code.js` — one route,
`GET ?resource=catalog`, which never opens `Config`. Node tests (33, `node:test`, no
`package.json`) run outside `init.sh`; `tools/check-response.js` checks a live response. The
contract is `docs/apps-script-api.md`, with mapper fixtures in `docs/api-samples/`. Not deployed
yet: deploying is the user's step.

The Sheet contract is `docs/sheet-schema.md` (`sheet-schema-definition`, `accepted`): tabs, headers,
exact Spanish enum values, cell reading rules, slot identity (the k-th slot of an instrument is the
k-th column of it not holding `-`), a Type-to-Sheet mapping of every `:core:model` field, and the
**Mapper rules** the repository slices must enforce. `docs/sheet-seed/` is the one-time import
file; the real Sheet is the authority and already holds more songs.

### Reachable without unblocking the Sheet schema

Eight slices, in plan order: `gradle-kotlin-compose-baseline`, `module-skeleton`,
`konsist-isolation-rules`, `detekt-ktlint-gate`, `molecule-presenter-harness`,
`design-tokens-theme`, `domain-model-types`, `info-screen`.

Everything from `apps-script-read-endpoint` onward waits on the Sheet schema.
