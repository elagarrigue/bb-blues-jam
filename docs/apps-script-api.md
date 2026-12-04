# Apps Script API

The contract between the Apps Script web app (`backend/apps-script/`) and the Android client in
`:core:data`. The Sheet behind it is described in `sheet-schema.md`. Deployment steps are in
`backend/apps-script/README.md`.

Current routes: two reads, `catalog` (`apps-script-read-endpoint`) and `jams`
(`apps-script-jams-read-endpoint`), and thirty POST actions in local source (`ACTIONS` in `Post.js` is the full set; the latest is `announcePresence`, `admin-presence-notice`): `checkPassphrase`,
`checkWriteAccess`, `readJams`, `addSong`, `checkSetlistWrite`, `removeSong`, `checkSetlistRemove`,
`setKey`, `setSlotCount`, `assignSlot`, `clearSlot`, `moveSong`, `checkSetlistMove`, `publishSetlist`, `checkPublish`, `createJam`, `checkCreateJam`, `setJamStatus`, `updateJam`, `deleteJam`, `checkJamEdit` and `checkFutureSetlistWrite`. Every POST
action passes the passphrase guard in the router. Earlier actions have the deployment history below;
the latest local mutations are not live-verified. The user deferred one shared deployment and live
checks until app implementation is complete.

## Transport

- **URL:** the deployment's `/exec` URL. It is not committed; the client reads it from the
  git-ignored `local.properties` key `bluesjam.appsScriptUrl`. Redeploying as a *new version* of
  the same deployment keeps the URL; a *new deployment* changes it.
- **Client wiring** (`catalog-repository-cache`): `app/build.gradle.kts` reads that key with
  `java.util.Properties` (so `\:` escapes are undone) into `BuildConfig.APPS_SCRIPT_URL`, `""` when
  the file or the key is missing. `:app`'s `appModule` binds `AppsScriptEndpoint.of(…)` from it; a
  blank or non-`https` URL means not configured, and every read then fails with `NotConfigured`
  without a request (CI and a fresh clone build and start). The URL is never logged:
  `AppsScriptEndpoint.toString()` hides it and the log line carries only counts and failure kinds.
  Changing `local.properties` invalidates the configuration cache, so the next build picks it up.
- **Client:** OkHttp 5.1.0 in `:core:data` (`OkHttpAppsScriptTransport`), with timeouts connect
  15 s, read 30 s and a whole-call 45 s. Any `IOException` (timeouts included) is `Offline`; a
  non-2xx status is `InvalidResponse`. Requests are `GET <url>?resource=<route>`, built with
  `HttpUrl.newBuilder()`, and the body is read as UTF-8.
- **Method:** `GET` for reads, with the route in the query: `<url>?resource=catalog`. Matching is
  exact and case-sensitive. `POST` for actions (see **POST actions**), with a JSON body and no
  query. **A passphrase only ever travels in a POST body, never in a URL** (a URL ends up in logs
  and histories).
- **Redirect:** the web app answers with a `302` to a one-time URL on
  `script.googleusercontent.com`. The client must follow redirects. OkHttp does by default; `curl`
  needs `-L`. (Google, "Content Service" guide, checked 1 October 2026.) After a POST, the `302`
  is followed as a `GET` (OkHttp's default for a 302, and `curl -L -d` does the same), which is
  what Apps Script expects; the body is not sent again and the passphrase is in no URL.
- **Status:** `ContentService` cannot set an HTTP status, so **every response is HTTP 200, errors
  included**. The client decides by the body: an `error` key means failure. A non-JSON body (an
  HTML page from Google) is a transport failure, not a contract error.
- **Content type:** `application/json`, UTF-8.
- **Access:** anonymous. The script executes as the Sheet owner, so the Sheet itself stays private
  and every call counts against the owner's quotas (below).

## Envelope

Every body has `schemaVersion` first. It is `1` for this contract and changes only on a breaking
change.

Success:

```json
{"schemaVersion":1,"songs":[ … ]}
{"schemaVersion":1,"jams":[ … ]}
```

Error:

```json
{"schemaVersion":1,"error":{"code":"missing_header","message":"Catalogo is missing required headers: tono_default"}}
```

| `code` | When |
|---|---|
| `unknown_resource` | `resource` missing, empty, or not a route (`config`, `CATALOG`, `Jams`) |
| `missing_tab` | The route's tab does not exist (`Catalogo`, `Jams`) |
| `missing_header` | A required header is missing, or the tab is empty |
| `duplicate_header` | A mapped header appears twice (after trimming) |
| `invalid_jam_statuses` | `jamStatuses` is present and not `3` (`jams` GET and `readJams`; D-26) |
| `internal_error` | Any other exception; `message` is the exception message |

`message` is English and for logs only. The app maps `code` to Spanish copy; it never shows
`message`. On the client, `WriteRejection` (`:core:data`, `admin/`) lists the error codes of the write
actions that the app maps to copy.

## `GET ?resource=catalog`

The `Catalogo` tab, one object per non-blank row, in Sheet row order.

| Sheet header | Field | Header required | Value |
|---|---|---|---|
| `id` | `id` | yes | string or null |
| `titulo` | `title` | yes | string or null |
| `artista` | `artist` | yes | string or null |
| `tono_default` | `defaultKey` | yes | string or null |
| `tempo` | `tempo` | no | string or null, Sheet vocabulary (`lento`, `medio`, `rápido`) |
| `etiquetas` | `tags` | no | string or null, the raw comma-separated cell |
| `dificultad` | `difficulty` | no | string or null, Sheet vocabulary (`fácil`, `media`, `difícil`) |
| `songsterr_id` | `songsterrId` | no | string or null, decimal digits when the cell is a whole number |

Rules:

- **Every song has exactly these 8 keys, in this order.** Every value is a non-empty trimmed
  string or `null`. There are no enrichment fields (`mbid`, `artistArea`, `deezerTrackId`,
  `previewUrl`, `artworkUrl`): they are not in the Sheet (D-09).
- **Null rule.** A cell that is empty after trimming, or an optional column that does not exist,
  gives `null`. A missing *required header* is a `missing_header` error. An empty *required cell*
  is still emitted, as `null`, and the mapper rejects that row.
- A row whose 8 mapped cells are all empty is skipped. Columns with other headers are ignored.
  Headers are matched by trimmed exact name: case and accents count.
- Text fields carry the cell's display text, trimmed (NBSP included). `songsterrId` comes from the
  cell's raw value: a whole number `12345` gives `"12345"` whatever the cell's number format
  (never `"12.345"`), any other number gives `String(n)` (`"12.5"`), a text cell is trimmed.
- **The script does not interpret values** (decision P2 of the spec). Keys, the id alphabet, enum
  values, tag splitting, `songsterrId` parsing and duplicate ids are checked by the Kotlin mapper in
  `catalog-repository-cache`, which turns this response into `Song` (`sheet-schema.md`, **Mapper
  rules**).
- `Config` is never opened and never returned, by this or any read route (the `jams` route
  included: see **The draft rule**). Only the POST actions open it (`src/Post.js`), and none
  returns its value.

Samples, both produced by `buildCatalog` and asserted equal to its output by
`backend/apps-script/test/catalog.test.js`:

- [`api-samples/catalog-seed.json`](api-samples/catalog-seed.json): the response for
  `sheet-seed/Catalogo.csv`, 13 songs, every optional field `null`. The mapper's happy path.
- [`api-samples/catalog-edge.json`](api-samples/catalog-edge.json): the response for a messy tab
  (`test/helpers/edge-input.js`). Four songs: every optional field set with a numeric
  `songsterr_id`; none set; `rápido`/`fácil` with a padded string id; and `sin-tono`, with a `null`
  `defaultKey`, tempo `Rápido` and `songsterrId` `"12.5"`, which the mapper rejects for its
  missing key, reporting all three problems (`sheet-schema.md`, **Mapper rules**).

To check a live response: `node backend/apps-script/tools/check-response.js <file>` (exit 0 when
valid). It checks shape only, like the samples' test.

## `GET ?resource=jams`

The `Jams` rows that musicians may see, in Sheet row order: only a row whose `estado`, trimmed, is
exactly `CREADA` or `PUBLICADA` (D-26, **The jam status rule**), each with its setlist read from the
tab named by its date when it is `PUBLICADA`. Body: `{"schemaVersion":1,"jams":[ … ]}`. Rows whose
four mapped cells are all empty are skipped. The script does not split jams into upcoming and past:
that is `Jam.isHistorical(today)` in the app, with today from the caller.

### The jam status rule (`jam-status-created`, D-26)

A jam has three states in the `estado` column: `BORRADOR` (the jam does not exist for musicians),
`CREADA` (musicians see the date, time and venue) and `PUBLICADA` (they see the list too).

- **The GET serves only `CREADA` and `PUBLICADA` rows.** `BORRADOR`, any typo (`Borrador`) and an empty
  `estado` are **omitted entirely**, so not even the date or the venue goes out. Fail closed. The filter
  is applied by the GET route only: `buildJams` is unfiltered, because the admin read, the writes and
  the checks use it. Duplicate-date detection still runs on the full table.
- **`jamStatuses`** (query parameter, `"jamStatuses": 3` in the `readJams` body) tells the script the
  client knows the three states. The current app always sends `3`. **Without it** (an app that predates
  `CREADA`) a `CREADA` row is presented as `BORRADOR`, which that build already draws as "la lista se
  está armando". With any other value (`String(v) !== '3'`) the answer is the error
  `invalid_jam_statuses`, checked before the Sheet is opened. The current client never sends it, so it
  doubles as the **deploy proof** (`GET ?resource=jams&jamStatuses=9`, no passphrase, no write).
- `docs/api-samples/*` stay the unfiltered `buildJams` output (they still show a `BORRADOR` row);
  they are not a GET response of the new script.

### The draft rule

**A setlist is served only for a jam whose `estado`, trimmed, is exactly `PUBLICADA`.** For any
other value the jam is served with `setlist: null` and `setlistError: null` (`CREADA`) or, since
D-26, not at all (`BORRADOR`, a typo, empty: see **The jam status rule**), and its tab is never even
requested. This is the one value the script interprets: withholding a draft cannot be left to the
client. Failing closed is deliberate, so a past jam left in `CREADA` shows no setlist until the admin
marks it `PUBLICADA` (user approval A1). No query parameter changes this: `?resource=jams&passphrase=…` gives the same body as
`?resource=jams`. The admin reads a draft through the POST action `readJams` (below), with the
passphrase in the body; this route never changes for it.

A tab is requested only by a `date` that is `YYYY-MM-DD`, so a `fecha` such as `Config` or
`Catalogo` can never name another tab. The spreadsheet is accessed only through `getSheetByName`
and `getSpreadsheetTimeZone`; tabs are never listed, so a date-named tab with no `Jams` row is
never read or served.

### Jam

Every jam has exactly these keys, in this order:

| Field | Sheet source | Value |
|---|---|---|
| `date` | `fecha` | `YYYY-MM-DD` from a typed date or a text cell; any other text passed through trimmed; `null` when empty |
| `startTime` | `hora` | `HH:MM`; any other text passed through trimmed; `null` when empty |
| `venue` | `lugar` | trimmed display text or `null` |
| `status` | `estado` | trimmed display text or `null`, Sheet vocabulary (`BORRADOR`, `PUBLICADA`); the mapper owns the enum |
| `setlist` | the tab named `date` | an array of setlist rows, or `null` (withheld or broken) |
| `setlistError` | none | `null`, or `{"code","message"}` (below); always `null` for a withheld jam |
| `finished` | `finalizada` | boolean completion marker; independent of publication; missing/empty Sheet cells use the fixed date boundary `2026-12-03` |

`setlist` is an array only when `status` is `PUBLICADA` and `setlistError` is `null`. An empty
array is a published jam whose tab has its headers and no rows. Required `Jams` headers: `fecha`,
`hora`, `lugar`, `estado`.

How typed cells become text (the spreadsheet's own time zone, display text first for `hora`) is
in `sheet-schema.md`, **Reading cells**.

### Setlist row

Every row has exactly these keys, in this order (`played` last), and `slots` has exactly these eighteen:

| Field | Jam tab header | Value |
|---|---|---|
| `position` | `posicion` | integer text from the raw value (`3` gives `"3"`, `2.5` gives `"2.5"`), or `null` |
| `songId` | `id_tema` | text or `null` |
| `title` | `titulo` | text or `null`: the fallback copy; the mapper resolves the catalog |
| `artist` | `artista` | text or `null`: same fallback |
| `key` | `tono` | text or `null` |
| `slots` | the eighteen slot columns, three per instrument | `{"guitar1","guitar2","guitar3","bass1","bass2","bass3","drums1","drums2","drums3","vocals1","vocals2","vocals3","harmonica1","harmonica2","harmonica3","keyboards1","keyboards2","keyboards3"}` from `Guitarra 1`-`3`, `Bajo 1`-`3`, `Batería 1`-`3`, `Voz 1`-`3`, `Armónica 1`-`3`, `Teclados 1`-`3` (the first of the five single-slot instruments also under its old un-numbered header); each `null` (empty), `"-"` (raw) or a name. A column the tab does not have reads `"-"`, never `null`. The five legacy keys `bass`, `drums`, `vocals`, `harmonica`, `keyboards` are **also** sent, after the eighteen, each equal to its `...1` key (23 keys in all), so an app that predates the layout keeps reading |
| `extraParticipants` | `Otros` | the raw trimmed cell, or `null` when empty or when the column is missing (D-18) |
| `played` | `tocado` | the raw trimmed cell, or `null` when empty or when the column is missing (`song-played-state`, D-31); the Kotlin mapper interprets it (`sí` is played). Added after `extraParticipants` without changing `schemaVersion` (still 1): the client ignores unknown keys, so an older build ignores it, and a newer build reads an older script as "nothing played" |

Rows come in tab order, not sorted: the mapper sorts by `position`. A row whose mapped cells are
all empty is skipped, and unmapped columns are ignored. The key order of `slots` is the column
order of `Lineup.MAX_INSTRUMENTS`, so the mapper can compute a slot's ordinal (the k-th
non-`-` column of that instrument). `-` and `Otros` are passed through raw: the Kotlin mapper is
their only parser. Required tab headers: `posicion`, `id_tema`, `titulo`, `artista`, `tono` and
the original seven slot columns (`Guitarra 1`, `Guitarra 2`, and `Bajo`/`Bajo 1`, `Batería`/`Batería 1`,
`Voz`/`Voz 1`, `Armónica`/`Armónica 1`, `Teclados`/`Teclados 1`); the other eleven slot columns and
`Otros` and `tocado` are optional. Having both spellings of one slot is `duplicate_header`.

### Errors

Whole-response errors use the envelope above and concern the `Jams` tab only: `missing_tab`,
`missing_header` (an empty tab, or a missing `fecha`, `hora`, `lugar` or `estado`) and
`duplicate_header`. Any uncaught exception is `internal_error`.

A problem with one published jam is reported in that jam's `setlistError`, with `setlist: null`,
and every other jam is still served, so one broken past tab cannot blank the app (user approval
A2):

| `setlistError.code` | When (only for a `PUBLICADA` jam) |
|---|---|
| `invalid_date` | `date` is empty or not `YYYY-MM-DD`; no tab is requested |
| `duplicate_date` | the same `date` is on more than one `Jams` row; that tab is not read for any of them |
| `missing_tab` | no tab has that name |
| `missing_header` | the tab is empty or lacks a required header, a slot column included |
| `duplicate_header` | a mapped header appears twice in the tab (after trimming) |

`message` is English and for logs only. What the app shows for a jam with a `setlistError` is
`jams-repository-cache`'s decision. The script still does not interpret values: keys, ids, the
`estado` enum, `-`, `Otros`, unique or contiguous positions, catalog resolution and "at most one
upcoming jam" are the mapper's (`sheet-schema.md`, **Mapper rules**).

Samples, both produced by `buildJams` and asserted equal to its output by
`backend/apps-script/test/jams.test.js`:

- [`api-samples/jams-seed.json`](api-samples/jams-seed.json): the response for
  `sheet-seed/Jams.csv` and `sheet-seed/2026-07-25.csv`. One `PUBLICADA` jam with 13 rows, every
  slot and `extraParticipants` `null`. The mapper's happy path.
- [`api-samples/jams-edge.json`](api-samples/jams-edge.json): the response for a messy spreadsheet
  (`test/helpers/jams-edge-input.js`), nine jams. A published jam with typed `fecha`, `hora` and
  `posicion`, names, a `-`, an `Otros` list with a trailing `;`, padded cells and positions out of
  row order; a `BORRADOR` jam and a `Publicada` typo, both withheld (their tabs hold a marker song
  that is absent from the sample); `missing_tab`; `missing_header` (no `Teclados`);
  `duplicate_date` with its `BORRADOR` twin; `invalid_date` for a `fecha` of `Config`; and a
  published jam whose tab has no `Otros` column and whose `hora` is a typed time shown as
  `9:00 p. m.`.

To check a live response: `node backend/apps-script/tools/check-response.js [--strict] <file>`. It
dispatches on `jams` or `songs`, always enforces the draft rule (a `status` other than `PUBLICADA`
implies `setlist: null` and `setlistError: null`), and with `--strict` also rejects a `date`,
`startTime` or `position` outside its format and any `setlistError`. `jams-edge.json` passes
without `--strict` and fails with it, by design.

## POST actions

`POST <url>` with a JSON object body, `{"action": "<name>", "passphrase": "…", …}`, content type
`application/json; charset=utf-8`. Served by `doPost`/`handlePost` in `src/Post.js`, the only file
that opens `Config`. The answer uses the same envelope (HTTP 200, `schemaVersion` 1, an `error` key
on failure). Actions are matched exactly; an unknown or missing one is `unknown_action`, whose
message ends `Known: checkPassphrase, checkWriteAccess, readJams, addSong, checkSetlistWrite, removeSong, checkSetlistRemove, setKey, setSlotCount, assignSlot, clearSlot, addExtraParticipant, removeExtraParticipant, moveSong, checkSetlistMove, publishSetlist, checkPublish, createJam, checkCreateJam, setJamStatus, updateJam, deleteJam, checkJamEdit, checkFutureSetlistWrite, createSong, updateSong, deleteSong, checkCatalogWrite, setSongPlayed, announcePresence` (the list of the locally implemented
`Post.gs`; a deploy check).

### The router and the guard (`apps-script-write-auth`)

`ACTIONS` maps each name to `{ write: boolean, run: fn }`. `handlePost(request, spreadsheet,
services)` runs, in order:

1. `invalid_request` when the body is not a JSON object;
2. `unknown_action` when the action is not in `ACTIONS`;
3. **the passphrase guard** `requirePassphrase_`, for **every** action. No action calls it itself,
   so an action added later cannot forget it;
4. for a `write: true` action, the **script lock** (`LockService.getScriptLock().tryLock(10000)`),
   otherwise `busy`; it is released in a `finally`;
5. the action's `run(request, spreadsheet, services)`.

`services` is `{ cache, lock, now }`; `doPost` builds it from `CacheService.getScriptCache()`,
`LockService.getScriptLock()` and `Date.now()`, and the Node tests pass fakes.

The guard, in order:

1. **Rate limit** (user approval W2). The key is `auth_failures_<floor(now / 600000)>`: one global
   counter per fixed 10-minute window. When it already holds 10 failures, the answer is
   `rate_limited` and `Config` is not read, **whatever the passphrase**, the right one included,
   until the window ends.
2. `readPassphrase_` reads `Config` (`passphrase_not_set` when unusable). It is read on **every**
   request and never cached, so rotating the passphrase rejects every device at once.
3. The submitted `passphrase` must be a string exactly equal (case-sensitive) to the stored one.
   A mismatch, a missing or a non-string value increments the counter (TTL 1200 s) and answers
   `invalid_passphrase`. `passphrase_not_set` counts nothing.
4. Any exception from the cache is ignored (**fails open**): the passphrase check still runs. The
   increment is not atomic, so simultaneous failures may count once.

The cache only ever holds a number under a key made of the window number: never the stored or the
submitted passphrase. No response or message contains either.

| Case (any action) | Body |
|---|---|
| body missing, not JSON, or not a JSON object | error `invalid_request` |
| `action` missing or unknown | error `unknown_action` (`… Known: checkPassphrase, checkWriteAccess, readJams, addSong, checkSetlistWrite, removeSong, checkSetlistRemove, setKey, setSlotCount, assignSlot, clearSlot, addExtraParticipant, removeExtraParticipant, moveSong, checkSetlistMove, publishSetlist, checkPublish, createJam, checkCreateJam, setJamStatus, updateJam, deleteJam, checkJamEdit, checkFutureSetlistWrite, createSong, updateSong, deleteSong, checkCatalogWrite, setSongPlayed, announcePresence`) |
| 10 failed guesses already in the current 10-minute window | error `rate_limited` |
| `Config` tab, its `clave`/`valor` headers or the `passphrase` row missing, or `valor` blank after trimming | error `passphrase_not_set` |
| `passphrase` missing, not a string, or not equal | error `invalid_passphrase` |
| a write action while another write holds the lock for more than 10 s | error `busy` |
| any other exception | error `internal_error` |

### `checkPassphrase` (`admin-passphrase-login`)

Request: `{"action":"checkPassphrase","passphrase":"…"}`. The client trims the passphrase before
sending; the server compares it with the trimmed `valor` of the `Config` row whose `clave` is
`passphrase` (`sheet-schema.md`, read with `getDisplayValues`). Not a write: no lock. After the
guard it just answers `{"schemaVersion":1,"ok":true}`. The stored value is read **before**
comparing, so an unset passphrase rejects every attempt (fail closed) and a blank submission can
never match a blank cell.

Client (`:core:data`, `admin/`): `DefaultAdminSession.logIn` POSTs through
`AppsScriptPostTransport` (the same `OkHttpAppsScriptTransport` instance), decodes with
`AppsScriptEnvelope.decodeOk` and maps: `ok` → store, `Success`; `invalid_passphrase` →
`WrongPassphrase`; `Offline` → `Offline`; anything else (`NotConfigured`, `passphrase_not_set`,
`rate_limited`, `unknown_action`, an HTML page from a deployment without `doPost`, any invalid
answer) → `Unavailable` ("Probá de nuevo en un rato."). Nothing is stored unless the server said
`ok`.

### `checkWriteAccess` (`apps-script-write-auth`)

Request: `{"action":"checkWriteAccess","passphrase":"…"}`. A write action, so it runs under the
lock. A **self-cleaning deploy check**, not a product mutation (no repository function): it
deletes a leftover `_prueba_escritura` tab if one exists, creates `_prueba_escritura`, writes
`write check <ISO time>` to A1, reads A1 back with `getDisplayValue`, deletes the tab and answers
`{"schemaVersion":1,"ok":true}`. A read-back that differs is `internal_error`, after the tab is
deleted. It touches no other tab. It proves the deployment can create, write, read back and
delete a tab with the owner's authorization.

### `readJams` (`admin-add-song-to-setlist`)

Request: `{"action":"readJams","passphrase":"…"}`. A read action: no lock. The answer is
`{"schemaVersion":1,"ok":true,"jams":[…]}`, the `jams` array in exactly the GET's shape (**Jam**,
**Setlist row**), built by the same unfiltered build as the GET (`readAllJams_`, so the `Jams` tab
errors are the GET's), with two differences. It returns **every row**, `BORRADOR` included (D-26,
`jam-status-created`), and every jam whose `status` is exactly `BORRADOR` or `CREADA` **and** whose
`date` is `YYYY-MM-DD` and today or later in the spreadsheet's time zone (`todayIso_`, from
`services.now`) also carries its tab's rows, with the GET's per-jam guards: `duplicate_date`,
`missing_tab`, and `buildSetlist`'s `missing_header`/`duplicate_header`, all in `setlistError`.
Every other jam is left exactly as the unfiltered build made it: a past draft or created jam, a
`Publicada` typo or a draft whose `fecha` is not a date never has its tab opened. The `jamStatuses`
rule applies last (`"jamStatuses": 3`; without it a `CREADA` jam is presented as `BORRADOR`, songs
kept, for an old admin build; another value is `invalid_jam_statuses`). Only the admin's device
receives draft songs.

### `addSong` (`admin-add-song-to-setlist`)

Request: `{"action":"addSong","passphrase":"…","date":"2026-10-31","songId":"crossroads","key":"A"}`.
A write action, under the lock. Every check runs **before anything is written**, in this order:

| Order | Check | Code |
|---|---|---|
| 1 | `date` is a string, `YYYY-MM-DD`, a real calendar day | `invalid_date` |
| 2 | `songId` is a string matching `^[a-z0-9]+(-[a-z0-9]+)*$` | `invalid_song` |
| 3 | `key` is a string matching `^[A-G][#b]?m?$` | `invalid_key` |
| 4 | the `Jams` tab has exactly one row with that `fecha` (dates normalized as the reads do) | `unknown_jam`, `duplicate_date` (and the `Jams` tab's own `missing_tab`/`missing_header`) |
| 5 | that jam's `estado` is `BORRADOR`, `CREADA` or `PUBLICADA` and its date is today or later: the upcoming jam **or a jam held back behind it** (`requireFutureJam_`, D-29; before `assistant-proposal-targets` only the upcoming jam passed). Here `jam_not_editable` means "not a future jam" | `jam_not_editable` |
| 6 | `songId` is on exactly one `Catalogo` row (trimmed `id`), with a non-blank `titulo` and `artista` | `unknown_song` (and `Catalogo`'s own `missing_tab`/`missing_header`) |
| 7 | the jam's tab, when it exists, has every required header once | `missing_header`, `duplicate_header` |
| 8 | `songId` is not already in the tab (user approval J1) | `song_already_in_setlist` |

Then: when the tab does not exist it is inserted with the header row `posicion, id_tema, titulo,
artista, tono, Guitarra 1, Guitarra 2, Bajo, Batería, Voz, Armónica, Teclados, Otros`. The row goes
on `getLastRow() + 1`, at `posicion` = 1 + the largest whole-number `posicion` in the tab (invalid
cells ignored; 1 for an empty tab). Only the mapped columns are written, found by header as the
reads find them; each cell is set to the plain-text format `@` **before** its value, so Sheets
cannot turn a title such as `7/4` into a date. `posicion` is written as text (the read path
accepts it, `integerTextCell`). `titulo` and `artista` are the catalog's; `tono` is the request's
`key`, never `tono_default` (D-08); the seven default slot cells and `Otros` are written empty (open,
D-18) and the slot cells beyond the default are written `-` where the tab has the column (a tab created by the app has 14 slot columns, so no `Batería 2`-`3` or `Teclados 2`-`3`). The answer is `{"schemaVersion":1,"ok":true,"position":4,"title":"Crossroads",
"artist":"Eric Clapton"}`, `position` a JSON number.

Codes are English and never contain the passphrase. A Sheets failure after the checks (rare) is
`internal_error`; a tab created just before such a failure stays, empty, and reads as an empty
setlist.

### `checkSetlistWrite` (`admin-add-song-to-setlist`)

Request: `{"action":"checkSetlistWrite","passphrase":"…"}`. A write action, under the lock. A
**self-cleaning deploy check** for `addSong`'s write path (user approval L1 (a)), with no
repository function: it deletes a leftover `_prueba_lista` tab, creates `_prueba_lista` with the
jam tab header (the same function `addSong` uses), appends the marker row `1, zz-prueba-lista,
7/4, Prueba <ISO time>, Bbm` with `addSong`'s own append function, reads it back with
`buildSetlist`, deletes the tab and answers `{"schemaVersion":1,"ok":true}`. Since
`admin-set-key` (user approval L1 (a)) one step sits between the append and the read-back: the
marker row is found with `setKey`'s own finder (`findSongRow_`) and its key rewritten to `F#m` with
`setKey`'s own cell writer (`writeKeyCell_`), so the read-back must be the marker with key `F#m`.
A read-back that differs (a title turned into a date, a slot not open, the key not rewritten) is
`internal_error`, after the tab is deleted. `_prueba_lista` has no `Jams` row, so no read ever serves it. Only the glue between a
`Jams` row and its tab name is left to the Node tests.

### Row identity of setlist mutations (`admin-remove-song-from-setlist`, user decision R1 (a))

Every setlist mutation that changes an existing row (remove now; set key, reorder, lineup, assign
and clear later) **locates the row by its trimmed `id_tema`** in the jam's tab, never by
`posicion`. (`fecha`, `posicion`) stays the **read identity** (the order and the cache key);
`addSong` keeps `id_tema` unique within a tab. A renumber by one admin therefore never makes
another admin's write hit the wrong song. A tab where the id is on more than one row (a hand edit)
is refused with `duplicate_song`.

The scan is one shared function, `findSongRow_(sheet, columns, values, songId)` (since
`admin-set-key`): it returns the 1-based sheet row of the one data row whose trimmed `id_tema` is
`songId`, or throws `song_not_in_setlist` (none) or `duplicate_song` (more than one). It only
reads. `removeSong` (through `removeSetlistRow_`) and `setKey` both call it.

### `removeSong` (`admin-remove-song-from-setlist`)

Request: `{"action":"removeSong","passphrase":"…","date":"2026-10-31","songId":"crossroads"}`. A
write action, under the lock. Every check runs **before anything is written**, in this order:

| Order | Check | Code |
|---|---|---|
| 1 | `date` is a string, `YYYY-MM-DD`, a real calendar day | `invalid_date` |
| 2 | `songId` is a string matching `^[a-z0-9]+(-[a-z0-9]+)*$` | `invalid_song` |
| 3 | the `Jams` tab has exactly one row with that `fecha` | `unknown_jam`, `duplicate_date` (and the `Jams` tab's own `missing_tab`/`missing_header`) |
| 4 | that jam is the upcoming jam (the same rule as `addSong`; a `PUBLICADA` jam is allowed) | `jam_not_editable` |
| 5 | the jam's tab has every required header once | `missing_header`, `duplicate_header` |
| 6 | the tab exists and a row's trimmed `id_tema` equals `songId` | `song_not_in_setlist` |
| 7 | only one row has it | `duplicate_song` |

Then, with `p` the removed row's `posicion` read as the reads read it (`integerTextCell`; a whole
number of at least 1, otherwise null): when the row is the grid's last row (`getMaxRows()`) a row
is inserted after it first, because Sheets refuses to delete the only non-frozen row of a trimmed
tab; the row is deleted with `deleteRow`; and every other row whose `posicion` is a whole number
above `p` gets `posicion - 1`, written as plain text (`@` format, then the value). The renumbering
goes in **ascending `posicion` order**, batched: consecutive positions on consecutive rows are one
`setNumberFormat` and one `setValues` call (an app-built tab is one run whatever its length), so a
failure midway can leave a gap, which the reads tolerate, but never two rows with one position.
When `p` is null nothing is renumbered. Slots and `Otros` go with the deleted row. `Catalogo` is
never opened. The answer is `{"schemaVersion":1,"ok":true,"position":2}`, `position` the removed
`p` as a JSON number, or `null`.

Codes are English and never contain the passphrase. A Sheets failure after the checks (rare) is
`internal_error`.

### `checkSetlistRemove` (`admin-remove-song-from-setlist`)

Request: `{"action":"checkSetlistRemove","passphrase":"…"}`. A write action, under the lock. A
**self-cleaning deploy check** for `removeSong`'s write path, with no repository function: it
deletes a leftover `_prueba_lista` tab, creates it with the jam tab header, appends three marker
rows at 1, 2 and 3 (`zz-prueba-uno`, `zz-prueba-dos`, `zz-prueba-tres`) with `addSong`'s append
function, removes `zz-prueba-dos` with `removeSong`'s own row function (`removeSetlistRow_`),
reads the tab back with `buildSetlist`, deletes it and answers `{"schemaVersion":1,"ok":true}`.
Anything but exactly `zz-prueba-uno` at `"1"` and `zz-prueba-tres` at `"2"` is `internal_error`,
after the tab is deleted. It proves `deleteRow` and the renumbering on real Sheets.

### `setKey` (`admin-set-key`)

Request: `{"action":"setKey","passphrase":"…","date":"2026-10-31","songId":"crossroads","key":"Bb"}`.
A write action, under the lock. Every check runs **before anything is written**, in this order (the
same codes and order as `removeSong`, plus `invalid_key`):

| Order | Check | Code |
|---|---|---|
| 1 | `date` is a string, `YYYY-MM-DD`, a real calendar day | `invalid_date` |
| 2 | `songId` is a string matching `^[a-z0-9]+(-[a-z0-9]+)*$` | `invalid_song` |
| 3 | `key` is a string matching `^[A-G][#b]?m?$` | `invalid_key` |
| 4 | the `Jams` tab has exactly one row with that `fecha` | `unknown_jam`, `duplicate_date` (and the `Jams` tab's own `missing_tab`/`missing_header`) |
| 5 | that jam is the upcoming jam (the same rule as `addSong`; a `PUBLICADA` jam is allowed) | `jam_not_editable` |
| 6 | the jam's tab exists, then has every required header once | `song_not_in_setlist` (no tab), then `missing_header`, `duplicate_header` |
| 7 | exactly one row's trimmed `id_tema` equals `songId` (`findSongRow_`) | `song_not_in_setlist`, `duplicate_song` |

Then `writeKeyCell_` writes **only that row's `tono` cell**: `setNumberFormat('@')`, then
`setValue(key)`, in the spelling the admin picked (`A#` stays `A#`; nothing is normalized). No other
cell, row or tab is written, and `Catalogo` is never opened, so `tono_default` is never read or
written (D-08). The answer is `{"schemaVersion":1,"ok":true}`. Because the row is found by id, a
removal that renumbered the tab in between never misdirects the write. A published jam's new key
is what the next GET returns.

### `announcePresence` (`admin-presence-notice`, D-32)

Request: `{"action":"announcePresence","passphrase":"…","date":"2026-10-31","songId":"crossroads","holder":"<uuid>","leaving":true}`
(`leaving` is optional and counts only when it is exactly `true`). Last in `ACTIONS`, `write: false` on purpose: it never
touches the Sheet, so it takes **no lock** (it must not wait behind writes or make them `busy`). The router's passphrase
guard runs as for every action. Validation, before the cache is touched: `invalid_date`, `invalid_song`, `invalid_holder`
(a string matching `^[A-Za-z0-9-]{16,64}$`). No jam or song existence check.

State lives only in `CacheService.getScriptCache()`, never in the Sheet: key `presence_<date>_<songId>`, value JSON
`{"<holder>": <expiresAtMs>, …}`, cache TTL 120 s, entries live 120 s (`PRESENCE_TTL_MS_`), at most 10 holders (the 10 latest
expiries). Each call drops expired entries, counts the **other** holders, then sets the caller to `now + 120 s` or, with
`leaving`, removes it (the key is removed when empty). Answer: `{"schemaVersion":1,"ok":true,"others":<count>}`; never
holder ids. Not atomic (no lock): two announces in the same instant may lose one entry, and the next heartbeat restores it.
A cache exception is `internal_error`; the client treats every failure as unknown and stays silent. It refuses nothing and
authorizes nothing: writes stay last-write-wins under the script lock.

Client: `:core:data` `SongPresence` (`announce` every 30 s while an admin song detail is open and visible, `leave` once on
exit), over `AdminWriter.send`, not on the mutation queue.

### `setSongPlayed` (`song-played-state`, D-31)

Request: `{"action":"setSongPlayed","passphrase":"…","date":"2026-10-31","songId":"crossroads","played":true}`.
A write action (last in `ACTIONS`), under the lock, guarded by the router (the action never calls the guard).
Every check runs **before anything is written**, in this order:

| Order | Check | Code |
|---|---|---|
| 1 | `date` is a string, `YYYY-MM-DD`, a real calendar day | `invalid_date` |
| 2 | `songId` is a string matching `^[a-z0-9]+(-[a-z0-9]+)*$` | `invalid_song` |
| 3 | `played` is a JSON boolean | `invalid_played` |
| 4 | the `Jams` tab has exactly one row with that `fecha` | `unknown_jam`, `duplicate_date` |
| 5 | that jam is the upcoming jam (published or not) | `jam_not_editable` |
| 6 | the jam's tab exists, then has every required header once | `song_not_in_setlist` (no tab), `missing_header`, `duplicate_header` |
| 7 | exactly one row's trimmed `id_tema` equals `songId` (`findSongRow_`) | `song_not_in_setlist`, `duplicate_song` |

The value already stored answers `{"schemaVersion":1,"ok":true,"played":true,"changed":false}` with no write.
Otherwise `writePlayedCell_` writes **only that row's `tocado` cell**: `setNumberFormat('@')`, then `setValue('sí')` or
`setValue('')`; on a tab without the column, marking first writes the header `tocado` after the last column (same
plain-text order) and unmarking writes nothing. The cell is read back and a disagreement is an `Error`
(`internal_error`). The answer is `{"schemaVersion":1,"ok":true,"played":<bool>,"changed":true}`.

**Guard.** `requireNotPlayed_(sheet, row, columns, songId)` throws `song_played` when the row's `tocado` cell reads as
played (a tab without the column is never played). It runs right after `findSongRow_` and before the first write in
`setKey`, `setSlotCount`, `assignSlot`, `clearSlot`, `addExtraParticipant`, `removeExtraParticipant` and `removeSong`
(through `removeSetlistRow_`). `moveSong`, `addSong`, `publishSetlist`, `setJamStatus` and the jam edits are not guarded.

**Deploy check.** No new action: `checkSetlistWrite` has one more step on its temporary tab. It marks the marker row played
with `writePlayedCell_`, requires the guard to throw `song_played`, unmarks it, requires the guard to pass, and the final
read-back must have `played: null`.

### `setSlotCount` (`admin-adjust-lineup`)

Request: `{"action":"setSlotCount","passphrase":"?","date":"2026-10-31","songId":"crossroads","instrument":"guitar","count":1}`.
A guarded write under the shared script lock. Before any write it validates, in order: real ISO
calendar date (`invalid_date`), canonical song id (`invalid_song`), one of `guitar`, `bass`,
`drums`, `vocals`, `harmonica`, `keyboards` (`invalid_instrument`), JSON integer count from zero
to the instrument's ceiling (`invalid_count`, "count must be an integer from 0 to N", before any Sheet read; N is 3 for `guitar`, `bass`, `vocals`, `harmonica` and 1 for `drums`, `keyboards`; the ceiling is the domain's, not the tab's), unique editable jam (`unknown_jam`,
`duplicate_date`, `jam_not_editable`), tab and headers, and exactly one song row through
`findSongRow_` (`song_not_in_setlist`, `duplicate_song`). A missing song tab is
`song_not_in_setlist`; malformed headers use the existing `missing_header`/`duplicate_header`.

A tab that has `Batería 2` or `Teclados 2` is read and can be shrunk to 1 when open, but never grown (a count of 2 is `invalid_count`).

Growing past the columns the tab itself has (a jam tab never widened to the eighteen-column layout)
is `instrument_not_expandable`, answered before any write; a tab missing `Guitarra 3` still lets the
admin use `+` up to the old default. The client shows it in Spanish and writes nothing locally.

`presentSlotFields_` resolves non-`-` columns in header-mapped slot order. `planSlotCount_`
removes **last open column first**, or refuses `slot_filled` before writing if names would need
removing; restore reopens **first absent column first**. Same count writes nothing. Only changed
slot cells receive `setNumberFormat('@')` then `setValue('-')` or `setValue('')`; names, key,
position, title, `Otros` and `Catalogo` are untouched. Restoring the first guitar can change a
name's ordinal without moving its cell; future assignment/clear mutations must re-resolve ordinal
on the server and check the resolved cell's expected state.

Success rereads all eighteen cells, including concurrent names, and answers
`{"schemaVersion":1,"ok":true,"slots":{"guitar1":null,"guitar2":"-","guitar3":"-","bass1":null,"bass2":"-","bass3":"-", ... ,"keyboards3":"-"}}` (all eighteen keys in the order above, then the five legacy keys `bass`, `drums`, `vocals`, `harmonica`, `keyboards` equal to their `...1` keys: 23 keys; `clearSlot` answers the same way, `assignSlot` has no `slots`).

Compatibility. The current app accepts exactly one of: the eighteen keys, the eighteen plus the five legacy keys (each equal to its `...1` key, else `Unavailable`), or the legacy seven (`guitar1`, `guitar2`, `bass`, `drums`, `vocals`, `harmonica`, `keyboards`, mapped to columns 0, 1, 3, 6, 9, 12, 15, the rest `-`); any other key set fails the read or is `Unavailable`. The app version installed before this change (HEAD 21768e5) checks a confirmed `setSlotCount` or `clearSlot` answer's `slots` for exactly its seven keys, so the new script's longer object is `Unavailable` to it, and `assignSlot` compares the answer's `column` with its own seven-column index, which differs from the new script's index for every instrument but the guitar. So with the OLD app against the NEW script: reading works; adding a song and changing the key or the order work; `setSlotCount` and `clearSlot` **are written to the Sheet** but the app reports a failure and shows the old state until the next refresh; `assignSlot` works for the two guitars and for any other instrument is written but reported as a failure. Updating the app avoids all of it.
Cells use trimmed display text: empty is `null`, absent is `"-"`, filled is a nonblank name.
The extended `checkSetlistWrite` removes marker guitar 2, removes harmonica then restores it,
using the same planner/writer and checking readback; it expects only guitar 2 and the eleven slots beyond the default absent before
cleanup. It never changes a real jam. This extension awaits deployment/live evidence.

### `assignSlot` (`admin-assign-musician`)

Request: `{"action":"assignSlot","passphrase":"?","date":"2026-10-31","songId":"crossroads","instrument":"guitar","ordinal":1,"name":" Tincho "}`.
The guarded write uses the shared lock and validates before writing in this order: calendar date
(`invalid_date`), canonical song id (`invalid_song`), instrument and positive integer ordinal
(`invalid_slot`), normalized musician name (`invalid_name`), unique editable jam, tab and headers,
unique song row, active slot by U1 ordinal (`slot_not_in_lineup`), and empty target (`slot_taken`).
Names are trimmed and whitespace runs collapse to one space; they must be at most 40 UTF-16 units,
contain a letter or digit, contain no control characters, `;`, `(` or `)`, and must not start with
`=`, `+`, `-` or `@`.

The ordinal is the 1-based position among the requested instrument's non-`-` columns, in canonical
header mapping order, not the drawn open-first order. Thus guitar ordinal 1 targets Guitarra 2 when
Guitarra 1 is absent. An occupied cell is never overwritten. Success formats and writes exactly that
one cell as plain text and answers
`{"schemaVersion":1,"ok":true,"column":1,"name":"Tincho"}`, where `column` is the zero-based
canonical eighteen-slot array index (`guitar1` = 0 … `keyboards3` = 17) and `name` is the normalized spelling. Every rejection is
write-free. It never opens `Catalogo`. The extended `checkSetlistWrite` assigns and reads back a
marker in its disposable tab before deleting the tab; live verification is deferred until the app
implementation is complete.

### `clearSlot` (`admin-clear-slot`)

Request: `{"action":"clearSlot","passphrase":"?","date":"2026-10-31","songId":"crossroads","instrument":"guitar","ordinal":1,"expectedName":"Tincho"}`.
The guarded write uses the shared lock and validates the calendar date, canonical song id,
instrument, positive default-lineup ordinal and nonblank expected name before checking the unique
editable jam, tab, headers and song row. It resolves the 1-based ordinal among active non-`-`
columns with U1. An empty target returns `slot_empty`; a cell whose trimmed display text differs
from `expectedName` returns `slot_changed`. Both rejections are write-free. Success clears exactly
that cell as plain text, rereads all eighteen slot fields and returns `{schemaVersion, ok, column,
slots}`. Existing Sheet names are compared as-is and do not pass through the new-assignment name
validator. The extended `checkSetlistWrite` assigns and clears a disposable marker musician, checks
the open-slot readback and removes the temporary tab in `finally`. Deployment/live validation is
deferred until app implementation is complete.

### `moveSong` and `checkSetlistMove` (`admin-reorder-songs`)

`moveSong` takes `{date, songId, toPosition}` and returns the moved song's actual 1-based position.
It validates the positive integer target before opening the jam, then verifies an editable jam,
required headers and a unique song row by `id_tema`. It rejects a malformed moved position or any
duplicate whole position as `unordered_setlist`. The final ordered valid rows are numbered 1..n;
contiguous changed rows are batched into one range write. When sheet row order differs from position
order, the moved row is parked at max+1, decreased positions are written low to high, increased
positions high to low, and the moved row is committed last. This avoids duplicate positions after
each write. The action never opens `Catalogo` and never moves Sheet rows. `checkSetlistMove` applies
the algorithm to a disposable `_prueba_lista` tab, verifies the resulting `buildSetlist` order, and
removes the marker in `finally`. Live verification is deferred until app implementation is done.

### Client write path (`AdminWriter`)

Every admin mutation repository writes through the internal `AdminWriter(AppsScriptPostTransport,
AdminCredentialStore)` in `:core:data` `admin/`: `suspend fun write(action, fields):
WriteOutcome`. It reads the stored passphrase (with none stored it returns `AccessRefused` and
sends nothing), builds a `JsonObject` with `action`, `passphrase` and the fields (a field named
`action` or `passphrase` is a `require` failure), encodes it with `AppsScriptEnvelope.json`, POSTs
it and decodes with `decodeOk`:

| Answer | `WriteOutcome` |
|---|---|
| `ok` | `Done` |
| `invalid_passphrase`, `passphrase_not_set` | `AccessRefused` |
| `rate_limited`, `busy`, `unknown_action`, `NotConfigured`, an HTML page, any invalid answer | `Unavailable` |
| `Offline` | `Offline` |
| any other service code | `Rejected(code)`, whose `rejection` is the typed `WriteRejection` |

`AdminWriter` never saves or clears the stored passphrase, whatever the answer (user decision
W3): a refused write leaves the device in admin mode, and the admin recovers on Info with five
taps on the logo to leave and five more to open the login. It never logs.

`AdminWriter.send(action, fields): AdminAnswer` (`admin-add-song-to-setlist`) is the same path for
an action whose answer carries a payload: `AdminAnswer.Ok(body)` with the whole answer object
(decoded by `AppsScriptEnvelope.decodeOkObject`, the same checks as `decodeOk`), or
`AdminAnswer.Refused(outcome, failure)` with the `WriteOutcome` above (never `Done`) and the
`DataFailure` behind it (null when nothing was sent). `write` is `send` with `Ok` mapped to `Done`.

### How the admin reads a draft (`admin-add-song-to-setlist`)

The admin read **is** the jams refresh. `DefaultJamsRepository.refresh()` with a passphrase stored
POSTs `readJams` through `AdminWriter.send` and stores the answer in place of the GET's, mapped
with `JamsMapper.map(rows, includeDrafts = true)`: a draft's setlist and `setlistError` are mapped
like a published jam's, and a draft with `missing_tab` is an empty available setlist (no song
added yet). A separate draft read would be wiped by the next GET, which replaces the whole cache.
Both reads send `jamStatuses=3` (`jam-status-created`): the GET as a query parameter, `readJams` as a body field. The anonymous mapping (`includeDrafts = false`) drops a valid `BORRADOR` row into `MappedJams.hiddenDrafts`, which is never stored and is logged only as `; hidden draft <date>`; the admin read stores drafts, and only `JamsSnapshot.forMusicians()` keeps them out of musician views.

| Admin read answer | Refresh |
|---|---|
| `ok` | stores it; `JamsRefreshOutcome.Updated(…, adminRead = true)`, log line ends ` (admin read)` |
| `AccessRefused` (`invalid_passphrase`, `passphrase_not_set`) | remembers the refused passphrase **in memory** for this process (compared, never persisted or logged) and falls back to the anonymous GET; the next refresh goes straight to the GET until another passphrase is stored, so a stale device spends one guess per process, not one per refresh (W2) |
| `Offline`, `Unavailable` (`busy`, `rate_limited`, an HTML page, a body with no `jams`), `Rejected` | a failed refresh (`Failed(…, adminRead = true)`, recorded in `sync_state`); the cache, draft songs included, is untouched and the GET is **not** tried, because it would wipe the draft the admin is editing |

With no passphrase stored the refresh is the anonymous GET, as before. Musician screens keep
reading `Jam.setlistForMusicians()`, which withholds every draft whatever the cache holds.

### Client setlist mutations (`SetlistRepository`)

**Current shape (after the October 2026 code review).** The per-slice paragraphs below record what
each slice added; four things changed afterwards without changing any request, answer or cache
rule:

- `SetlistRepository` is the union of thirteen narrow contracts, one per mutation, each in its own
  `setlist/` subpackage (`add`, `remove`, `key`, `lineup`, `assign`, `clear`, `move`, `extras`,
  `publish`, `jamstatus`, `jamcreate`, `jamedit`, `played`). The played mark (`song-played-state`, D-31):
  `setSongPlayed(jamDate, songId, played): SetSongPlayedOutcome` (`PlayedSet`, `NotSet(reason)`, `ScriptOutdated`),
  `observePlayedChanges()` with `PlayedChange` (`Sending`, `Failed`, `Outdated`) and `dismissPlayedChange(id)`. It sends
  through `AdminWriter.send`, requires the echoed `played` to equal the request, mirrors Room with
  `SetlistPlayedDao.updatePlayed` only then and removes the entry; `unknown_action` is `ScriptOutdated`. Each contract has its write, its `observe…` and
  a typed `dismiss<Noun>(id)`; the single `dismiss(id)` the paragraphs below mention is gone
  (`setlist-mutation-contracts`). Ids still share one counter.
- The order and write mutexes, the `DataScope` launch and the entry bookkeeping live once in
  `setlist/engine/` (`SetlistMutationQueue.enqueue` and `PendingEntries`), not in each mutation
  class (`setlist-mutation-engine`).
- `WriteOutcome.Rejected(code)` also exposes `rejection: WriteRejection`, a typed enum of the
  service codes (`Unknown` for an unlisted one); no feature compares code strings
  (`typed-write-rejections`).
- The phase 2 agent lives in `:core:assistant`, not in `:core:data` (`core-assistant-module`).

`:core:data` `setlist/` holds the public `SetlistRepository` (`addSong(jamDate, songId, key):
AddSongOutcome`, `observeAdds(): Flow<List<SetlistAdd>>`, `dismiss(id)`), `AddSongOutcome`
(`Added(position)`, `NotAdded(reason: WriteOutcome)`, never `Done`), `SetlistAdd(id, jamDate,
songId, title, artist, key, state)` with `State.Sending`/`State.Failed(reason)`, and the internal
`DefaultSetlistRepository(AdminWriter, SetlistDao, CatalogDao, DataScope)`:

1. The title and artist come from the cached catalog (`CatalogDao.song(id)`). A song not cached
   is `NotAdded(Rejected("unknown_song"))`: a `Failed` entry, no request.
2. A `Sending` entry is published, and the write is queued in `DataScope` behind a fair mutex, so
   writes go one at a time in call order and the caller's cancellation does not cancel one.
3. `ok` with a JSON-number `position` above 0 and non-blank `title`/`artist` → the song and seven
   open slots (`Lineup.DEFAULT_INSTRUMENTS` in `Lineup.DEFAULT_COLUMNS`: columns 0, 1, 3, 6, 9, 12, 15) are inserted in one transaction by
   `SetlistDao.insertSetlistSong` (IGNORE: a row a refresh already brought wins; only while the
   cached jam's setlist is `AVAILABLE`), the entry is removed, and the answer is `Added`. A
   malformed `ok` is `NotAdded(Unavailable)`.
4. Anything else → the entry becomes `Failed(reason)` and **nothing** is written to Room.
   `dismiss(id)` removes a failed entry. Entries live in memory and are lost with the process.

Removal (`admin-remove-song-from-setlist`, Part A): `removeSong(jamDate, songId):
RemoveSongOutcome` (`Removed` or `NotRemoved(reason: WriteOutcome)`, never `Done`),
`observeRemoves(): Flow<List<SetlistRemove>>` and `SetlistRemove(id, jamDate, songId, title,
state)` with `State.Sending`/`State.Failed(reason)`. The internal `SetlistRemovals` (built by the
repository, no binding of its own) holds the entries, the request and the cache mirror:

1. Under the same order mutex as the adds, the title is resolved as `jam_song_resolved` does (the
   cached catalog's, else the tab's copy from `SetlistDao.songsOf`, else the id) and a `Sending`
   entry is published; the write queues on the same write mutex, so adds and removes are sent one
   at a time in call order. Ids share one counter with the adds; `dismiss(id)` removes a failed
   entry of either kind.
2. `AdminWriter.write("removeSong", {date, songId})`. `Done` → `SetlistDao.removeSetlistSong` (one
   transaction, only while the cached setlist is `AVAILABLE` and exactly one cached song has that
   id: the song, its slots and extras are deleted explicitly, and every later song with its own
   slots and extras is reinserted one position up, since positions are part of the primary keys),
   the entry is removed, `Removed`.
3. `Rejected("song_not_in_setlist")` → the same cache mirror (the Sheet no longer has the song),
   and the entry turns `Failed`; `NotRemoved`.
4. Anything else → `Failed(reason)` and the cache is untouched. A Room `SQLException` in the
   mirror never changes the outcome; the next refresh fixes the cache.

Key change (`admin-set-key`, Part A): `setKey(jamDate, songId, key): SetKeyOutcome` (`KeySet` or
`NotSet(reason: WriteOutcome)`, never `Done`), `observeKeyChanges(): Flow<List<KeyChange>>` and
`KeyChange(id, jamDate, songId, title, key, state)` with `State.Sending`/`State.Failed(reason)`.
The internal `SetlistKeyChanges` (built by the repository like `SetlistRemovals`) holds the entries,
the request and the cache mirror:

1. Under the same order mutex, the title is resolved by the same rule as a removal's (the shared
   internal `displayedTitle`) and a `Sending` entry is published; the write queues on the same
   write mutex, after any queued add or removal. Ids share the one counter; `dismiss(id)` removes a
   failed entry of any kind.
2. `AdminWriter.write("setKey", {date, songId, key})`. `Done` → **first**
   `SetlistDao.updateKey(date, songId, key)` (one `UPDATE` statement on `jam_song.key`, only while
   the cached setlist is `AVAILABLE` and exactly one cached song of that date has the id; a Room
   `SQLException` is swallowed), **then** the entry is removed, `KeySet`. Updating first keeps the
   confirmed key in place before the pending one goes.
3. Anything else, `song_not_in_setlist` included → `Failed(reason)` and Room is untouched; the
   failed entry is the revert. `catalog_song` is never written.

A `Sending` entry's `key` is the only source of an optimistic key (user decision O1, drawn by
Part B).

Reorder (`admin-reorder-songs`): `moveSong(jamDate, songId, toPosition): MoveSongOutcome`,
`observeMoves(): Flow<List<SetlistMove>>`, with `Moved`/`NotMoved(reason)` and entries in
`Sending`/`Failed(reason)` state. It shares the repository's mutation ids and FIFO write barriers.
On a valid confirmed response, the Room mirror rekeys changed songs and their slots/extras in one
transaction before removing the entry. The admin presenter overlays Sending moves in call order and
renumbers displayed rows; failed entries leave cached order in place and create dismissible cards.
Musicians never receive the overlay. A move target is absolute, so a replay has the same result.

`addSong`, `removeSong`, `setKey` and `moveSong` are plain repository functions, usable with no UI (D-13);
`action-contract-registry` registers them later.

## Quotas

`createSong` and `deleteSong` read the `id_tema` column of every jam tab named by a `Jams` row (past ones too, to never reuse
an id; future ones to refuse a delete), so with a few years of monthly jams they open a few dozen small tabs per call.
They are rare admin actions under the script lock.

`announcePresence` (D-32): one POST per open admin song detail every 30 s plus one on leaving; with two or three admins that is
negligible next to jam-night polling. It uses CacheService only, no Sheet access beyond the guard's `Config` read.

From Google's "Quotas for Google Services" page (developers.google.com/apps-script/guides/services/quotas,
page last updated 3 September 2026, read 1 October 2026). Google states all quotas may change
without notice. Limits for a consumer (gmail.com) account:

| Limit | Value |
|---|---|
| Script runtime | 6 min per execution |
| Simultaneous executions per user | 30 |
| Simultaneous executions per script | 1,000 |
| Triggers total runtime | 90 min per day (triggers only; this web app uses no trigger) |
| URL Fetch calls | 20,000 per day (not used by this script) |

The page lists no daily runtime or request cap for web app executions. With "execute as me",
every anonymous call runs as the owner, so the binding limit for jam night is **30 simultaneous
executions for the owner's account**, shared with any other script the owner runs. A read lasts
about as long as its latency (measured at deployment, see `technical-discovery.md`), and the app
caches the catalog, so 20–60 readers stay well under it unless they all refresh in the same
second. A call over the limit fails with "There are too many scripts running simultaneously for
this Google user account" (Google's wording). It is thrown outside `doGet`, so it does not arrive
as a contract error; what an anonymous caller receives then (most likely an HTML page) is not
verified. The client should treat any non-JSON body as a transport failure and keep its cache.

**Jam-night polling** (`live-refresh-during-jam`, user approval L1, 6 October 2026). While Próxima
jam is visible and "now" is between 30 min before a jam's start and 4 h after it (Buenos Aires),
each phone reads the jams every 30 s, every 60 s after a failure, measured from when the previous
answer arrived (so one phone never overlaps itself), with a random delay of up to 30 s when the window
opens. For an admin each read is the guarded `readJams` POST; for everyone else the `jams` GET.
Estimate for 40 phones and a 3 s call: about 4 simultaneous executions on average against the 30
per user, and at most about 21,600 reads in one night if every screen stays on the whole window. A
call refused over the limit is a failed refresh: the phone keeps its cache and waits 60 s. The
interval is one constant (`LiveRefresh.INTERVAL`) if the estimate proves wrong.


Lineup change (`admin-adjust-lineup`): `setSlotCount(jamDate, songId, instrument, count)` returns
`SetSlotCountOutcome.SlotCountSet` or `NotSet(reason)`; `observeLineupChanges()` exposes
`LineupChange` entries (`Sending`/`Failed`) sharing all mutation ids and `dismiss`. It runs in
`DataScope` with the same order/write mutexes, surviving caller cancellation. Counts outside 0..3 (`Lineup.maxCount`)
fail locally with `invalid_count`, without a POST. `AdminWriter.send` supplies the guarded request.
A successful payload must contain exactly one of the valid key sets (the eighteen, the eighteen plus the five legacy mirrors, or the legacy seven; never a subset), each null, `-`, or a nonblank string;
malformed success is `Unavailable`. First `SetlistDao.replaceSlots` transactionally mirrors the
server's columns for exactly one cached (date, songId) while `AVAILABLE`, then the entry disappears.
A cache SQLException waits for refresh; failure never changes Room. Only Sending entries overlay
the admin's lineup (latest per instrument), before filters, counts, strip and panel; musicians
never see the overlay. One `saveStatus` covers key and lineup writes together.

Assignment (`admin-assign-musician`): `assignSlot(jamDate, songId, instrument, ordinal,
musicianName)` returns `AssignSlotOutcome.Assigned` or `NotAssigned(reason)`; `observeAssignments()`
exposes `Assignment` entries with `Sending`/`Failed`. The action receives the validated normalized
name and 1-based `SlotPosition`; the server resolves U1 again under the lock. A valid success body
must match `schemaVersion`, the cached canonical slot index and normalized name before
`SetlistDao.assignOpenSlot` updates one still-open slot for the uniquely cached song. Pending
assignment overlays the admin's matching slot before the strip, panel, filter and count projections;
failure reverts and produces a dismissible named card. Suggestions read cached upcoming and past jams,
including current `Otros` names, but those extras are never assignable slots. The user's deferred
shared deployment means this is local behavior and has not been live-verified yet.

### `setJamStatus` (`admin-set-jam-status`, D-26)

`setJamStatus` is a guarded, locked write with `{date, status}`; `status` is the Sheet text, exactly `BORRADOR`,
`CREADA` or `PUBLICADA` (no trimming, no case folding). Refusals, all before any write and in this order:
`invalid_date`, `invalid_status` (missing, non-string or not one of the three), then the editable-jam rules
(`missing_tab`, `unknown_jam`, `duplicate_date`, `jam_not_editable`). The editable jam is the upcoming jam the admin
snapshot shows: the earliest jam dated today or later whose `estado` is one of the three known values, **BORRADOR
included**; a later jam held back behind it, a past jam and a jam with a misspelled `estado` are `jam_not_editable`.
If the cell already holds the target the answer is `changed: false` with **no write**, for any status. For target
`PUBLICADA` the jam needs a setlist tab with at least one song, else `empty_setlist`; leaving `PUBLICADA` or moving
between `BORRADOR` and `CREADA` needs none. The write sets only that row's `estado` cell as plain text, flushes and
reads it back (a mismatch is `internal_error`). Answer: `{ok: true, date, status, previous, changed}`, `previous`
being the trimmed text that was in the cell.

The client `SetlistJamStatusRepository.setJamStatus(date, status)` maps `JamStatus` to this text in one place, treats an
echo whose `date`/`status` differ or whose `changed` is not a boolean as `NotSet(Unavailable)`, and treats
`unknown_action` (a script not yet redeployed) as `ScriptOutdated`. Room changes only after a confirmed echo:
`markPublished` for `PUBLICADA`, `updateJamStatus` otherwise. There is no optimistic badge.

### `updateJam`, `deleteJam` and `checkJamEdit` (`admin-edit-delete-jam`, D-28)

All three are guarded, locked writes and the last entries of `ACTIONS`. They act on **future** jams only: the upcoming
jam and the jams held back behind it (`requireFutureJam_`: `missing_tab`, `unknown_jam`, `duplicate_date`, then
`jam_not_editable` for an unknown `estado` or a date before today). Past jams are never edited or deleted. The setlist
mutations keep `requireEditableJam_` (upcoming only), all but `addSong` (D-29: `requireFutureJam_`, so the assistant can load a list into a jam it creates behind the upcoming one).

`updateJam` takes `{date, newDate?, time?, venue?}`; absent fields stay. Refusals, all before any write and in this order:
`invalid_date`, `invalid_new_date` (present and not a calendar day), `invalid_time` (present, not HH:MM), `invalid_venue`
(same rules as `createJam`), `invalid_update` (none of the three present), the future-jam codes, then, only when the date
changes, `past_date` (before today in the spreadsheet zone), `jam_exists` (another Jams row has the date, any `estado`)
and `tab_exists` (a tab named like the new date exists). If every given value equals the row's (venue compared after
normalization) the answer is `changed: false` with no write. Writes: a date change first renames the jam tab (when it
exists) and checks the rename; then only the changed `fecha`/`hora`/`lugar` cells are written as plain text, flushed and
read back (`estado` is never written). A mismatch restores the tab name (best effort) and is `internal_error`.
Answer: `{ok, date, previousDate, time, venue, status, changed, tabRenamed}`. The server does not care whether the new
date changes which jam is the upcoming one; the app blocks that (E9).

`deleteJam` takes `{date, expectedSongs}`. Refusals before any write: `invalid_date`, `invalid_expected_songs` (not a
non-negative integer), the future-jam codes, any error reading an unreadable jam tab, and `setlist_changed` (the tab's
song count, 0 without a tab, differs from `expectedSongs`). It deletes the jam tab (if any) and checks it is gone, then
deletes the Jams row and checks it is gone (a survivor is `internal_error`). The tab goes first so a failure in between
leaves a jam with an empty setlist, never an orphan tab (which would make `createJam` refuse the date). Answer:
`{ok, date, deletedSongs, tabDeleted}`.

`checkJamEdit` works only on tabs named `_prueba_editar_jam*`: it builds a Jams-like tab and a jam tab, renames the jam
tab, writes a row's cells, deletes a tab and a row, reads everything back, and deletes every temporary tab in `finally`.
It never opens `Jams`. Do not run `updateJam`, `deleteJam` or `setJamStatus` by hand against the real Sheet.

`setJamStatus` (U1): targets `BORRADOR` and `CREADA` now also accept a held-back future jam (`requireFutureJam_`);
`PUBLICADA` (and `publishSetlist`) stay upcoming-only, because only the upcoming jam has an app-built setlist.

### `publishSetlist` and `checkPublish` (`admin-publish-setlist`)

`publishSetlist` is a guarded, locked write with `{date}`. It rejects invalid, unknown, duplicate or non-upcoming jams before writing; a retry for an already `PUBLICADA` jam succeeds idempotently. Since `jam-status-created` (D-26) it publishes from `BORRADOR` **and** from `CREADA`; an `estado` it does not know is still `jam_not_editable`. A draft or created jam must have a valid Jams row and at least one setlist row. The server writes only that row's `estado` cell, flushes, and reads back `PUBLICADA` before returning `{ok:true, alreadyPublished:false}`; a retry returns `alreadyPublished:true` without writing. Missing tabs or no songs return `empty_setlist`. `checkPublish` exercises the same write/read-back against its temporary `_prueba_publicar` Jams tab and always removes that tab; it never changes a real jam. The action is in local source; deployment and live checks are deferred to the user's shared four-feature deployment.

Since `admin-set-jam-status` (D-26) `publishSetlist` is a thin alias of `setJamStatus` with status `PUBLICADA` and keeps its refusals and its `{ok, alreadyPublished}` answer, so installed admin builds keep working. `checkPublish` has one more step: after the publish and its read-back on the temporary row it writes `CREADA` on the same row and reads it back, expecting `[CREADA, BORRADOR]`; the temporary tab is still deleted in `finally`.

The public `SetlistRepository.publishSetlist(jamDate)` mutation returns `PublishOutcome.Published(alreadyPublished)` only when the server confirms its result. Room changes only after confirmation and only for a cached `DRAFT` or `CREATED` jam with an `AVAILABLE` setlist. It queues with other writes and exposes `SetlistPublish` Sending/Failed state for the admin status block; failure logs one safe `BluesJam` line and never optimistically marks the jam published.

### `createJam` and `checkCreateJam` (`assistant-create-jam`, D-25)

`createJam` is a guarded, locked write with `{date, time, venue}`: the one place the app appends a `Jams` row. It
refuses, before any write and in this order: `invalid_date` (not a YYYY-MM-DD calendar day), `past_date` (before
today in the spreadsheet zone, Buenos Aires; today is allowed), `invalid_time` (not exactly `HH:MM`),
`invalid_venue` (not a string, a control character, empty after trimming, over 80 characters, or starting with
`=`, `+`, `-` or `@`; trimmed with inner whitespace collapsed), `missing_tab`, `missing_header`/`duplicate_header`,
`jam_exists` (any `Jams` row with that fecha, whatever its `estado`) and `tab_exists` (a tab already named like the
date). Another future jam is **not** a refusal. It writes only the four mapped cells at `getLastRow() + 1` as plain
text (format set first), `estado` = `BORRADOR`, flushes and reads them back (a difference is `internal_error`), and
answers `{ok:true, date, time, venue, status:'BORRADOR'}` with the normalized venue. It creates **no** setlist tab:
`addSong` still creates it with the first song. `checkCreateJam` is the self-cleaning deploy check: it appends a row
on the temporary tab `_prueba_crear_jam` (a leftover is deleted first), reads it back with the Jams reader and
deletes the tab in a `finally`; it never touches the real `Jams`.

`SetlistJamCreationRepository.createJam(date, startTime, venue)` (part of `SetlistRepository`) returns
`CreateJamOutcome.Created` only when the answer echoes date, time and `BORRADOR`, and then mirrors the jam in Room
(`DRAFT`, setlist `AVAILABLE`, empty, ignored if a refresh already brought the row). `NotCreated(reason)` carries the
write outcome; `ScriptOutdated` is the answer `unknown_action` of a script that was not updated yet.

### `addExtraParticipant` and `removeExtraParticipant` (`admin-edit-extra-participants`)

Both are passphrase guarded and run under the script lock. They validate date and `songId`, require the unique editable jam and unique song row, validate the `Otros` header, parse its semicolon-separated `Nombre (instrumento)` entries, and write only that cell as plain text. `Otros` remains outside the lineup and never contributes an open slot.

`addExtraParticipant` takes `{date, songId, name, instrument}`. Both values are trimmed, whitespace is collapsed, each is at most 40 UTF-16 units, and neither may contain controls, `;`, `(` or `)`. A name also cannot start with `=`, `+`, `-` or `@` and must contain a letter or digit. The list is limited to 20 entries. Success returns `{ok:true, schemaVersion:1, extras:[{name,instrument},...]}` in canonical order; identical entries are allowed. Errors include `invalid_extra`, `invalid_name` and `extra_limit`.

`removeExtraParticipant` takes `{date, songId, ordinal, expectedName, expectedInstrument}`. The 1-based ordinal and exact normalized pair are compared with the list read under the lock. A mismatch returns `extra_changed` without a write; it never removes a different equal pair. Success returns the same canonical `extras` payload. Both actions refuse malformed current lists rather than rewriting data they cannot interpret.

The public `SetlistRepository` functions share the mutation id, FIFO order/write locks and `AdminWriter`. Only a valid success payload is mirrored by a single Room transaction into the uniquely cached available song; otherwise Room stays unchanged and refresh repairs a cache mirror failure. Sending entries optimistically alter only the admin's `Otros` projection; failures revert and remain dismissible. The local admin flag draws controls only; server authorization remains authoritative.

The self-cleaning `checkSetlistWrite` deploy check now exercises extra append/readback, stale ordinal refusal without a cell write, current ordinal removal/readback, the 20-entry limit and final `Otros` cell value on its disposable marker tab. It deletes the marker tab in `finally`; it does not touch a real jam. This check has been exercised by the local Apps Script harness, but no live deployment check was run for this implementation.

### `checkFutureSetlistWrite` (`assistant-proposal-targets`, D-29)

A guarded, locked write, the last entry of `ACTIONS`, with no fields. It works only on tabs named
`_prueba_lista_futura*`: on a Jams-shaped tab with two `BORRADOR` rows (2099-01-01 and 2099-01-02) it proves the
second passes the future-jam rule (`futureJamIn_`) and fails the upcoming-jam rule (`upcomingJamIn_`,
`jam_not_editable`), then appends a marker row to a temporary setlist tab with `appendSetlistRow_` and reads it back with
`buildSetlist`. Both tabs are deleted in `finally`; it never opens `Jams` or a real jam tab. Answer `{ok:true}`.
Do not run `addSong` by hand against the real Sheet.

### `createSong`, `updateSong`, `deleteSong` and `checkCatalogWrite` (`admin-catalog-tab`, D-30)

Four guarded, locked writes, the last entries of `ACTIONS` (`..., checkFutureSetlistWrite, createSong, updateSong,
deleteSong, checkCatalogWrite`). Every refusal happens before any write and the answer is read back from the Sheet.
Songs are written as plain text. The row layout and the id rules are in `sheet-schema.md` (**Rows the app writes in
`Catalogo`**).

| Action | Request fields | Refusals, in order | Answer |
|---|---|---|---|
| `createSong` | `title`, `artist`, `defaultKey` (other fields, an `id` included, are ignored) | `invalid_title`, `invalid_artist`, `invalid_key`, `missing_tab`, `missing_header`/`duplicate_header`, `song_exists` | `{ok, song:{id,title,artist,defaultKey}}` with the generated id and the normalized texts |
| `updateSong` | `id`, `title`, `artist`, `defaultKey` (all required) | `invalid_song`, `invalid_title`, `invalid_artist`, `invalid_key`, `missing_tab`, header codes, `unknown_song`, `duplicate_id`, `song_exists` | `{ok, song, changed}`; equal values answer `changed:false` and write nothing |
| `deleteSong` | `id` | `invalid_song`, `missing_tab`, header codes, `unknown_song`, `duplicate_id`, `song_in_future_jam` (the message lists the dates; a future jam tab that cannot be mapped refuses with its header code) | `{ok, id}` |
| `checkCatalogWrite` | none | none | `{ok:true}` |

`checkCatalogWrite` works only on the temporary tab `_prueba_catalogo` (a leftover is deleted first, and the tab is
deleted in `finally`): it writes the `Catalogo` header and a base row, appends a marker row, rewrites its key, reads it back
with `buildCatalog` and deletes it. It never opens `Catalogo`. Do not run `createSong`, `updateSong` or `deleteSong` by
hand against the real Sheet. Client side, `CatalogEditRepository` (`:core:data`, `catalog/edit`) sends them through
`AdminWriter`, mirrors Room only from a valid `song` echo and then refreshes the catalog; `unknown_action` is
`ScriptOutdated` (migration guide `docs/migrations/admin-catalog-tab-script-update.md`).

## Explicit jam completion (3 December 2026)

`POST finishJam { passphrase, date }` is an authenticated write under the same script lock as
setlist edits. It accepts a real ISO date on exactly one Jams row, and only the current (earliest
unfinished, known-status) jam. A completed jam is an idempotent success, even after another jam
becomes current. Invalid, unknown, duplicate and non-current targets are rejected before writing.
The action creates the optional `finalizada` column if absent, writes plain-text `SI`, flushes and
reads it back. Reply: `{schemaVersion:1, ok:true, date, finished:true, changed:boolean}`.
No publication status, song, key or musician assignment is changed. The app mirrors only a matching
confirmed echo, then refreshes. Unknown-action/older-script and failed responses never archive locally.
`POST restoreJam { passphrase, date }` reopens a finished jam only when no other unfinished
known-status jam exists, including hidden drafts. It uses the same authentication, script lock,
completion writer and read-back, writes `finalizada=NO`, and returns the same echo with
`finished:false`. A retry for the already-current target succeeds without another write. Invalid,
unknown or duplicate dates are refused, and a different current jam is `jam_not_editable`.
Reactivation preserves the date, publication status, list, assignments and played flags.

GET and `readJams` append `finished: boolean` to every jam. Completion never depends on today's date.
Legacy Sheet rows and responses without a marker use the fixed approved boundary: strictly before
`2026-12-03` is finished, on or after it is unfinished. An explicit `NO`/false overrides that boundary.
The December 6 jam stays current indefinitely until explicitly finished. Admin draft reads,
setlist-edit guards and catalog deletion protection use completion too, so editing remains available
after midnight. Creation/new date validation still forbids scheduling a new event in the past.
`schemaVersion=1` and `jamStatuses=3` remain: older apps ignore the new field but still partition
by date, so the Android app must also be updated to use the new behavior.
