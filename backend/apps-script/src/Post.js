/**
 * POST entry point (docs/apps-script-api.md, POST actions). The admin passphrase only ever travels
 * in a POST body, never in a URL.
 *
 * Every action in ACTIONS passes one passphrase guard, requirePassphrase_, in the router and before
 * the action runs (apps-script-write-auth). No action calls the guard itself, so an action added
 * later cannot forget it. The guard reads Config on every request and caches nothing, so rotating
 * the passphrase in the Sheet rejects every device at once. Failed guesses are rate limited with a
 * global counter in CacheService, and write actions run under the script lock.
 *
 * admin-add-song-to-setlist adds the admin read `readJams` (the GET's jams plus the songs of every
 * current or future BORRADOR jam), the first setlist write `addSong` and its self-cleaning deploy
 * check `checkSetlistWrite`. They reuse the read path's builders unchanged: a jam tab is read with
 * buildSetlist, so what addSong appends is exactly what the reads return.
 *
 * admin-remove-song-from-setlist adds `removeSong` and its self-cleaning deploy check
 * `checkSetlistRemove`. A setlist mutation locates its row by `id_tema` (user decision R1), never by
 * `posicion`: removeSong deletes that row and moves every later `posicion` up by one, so the tab
 * stays numbered 1..n and a renumber by one admin can never make another admin's write hit the
 * wrong song. (`fecha`, `posicion`) remains the read identity.
 *
 * admin-set-key adds `setKey`, which writes only the `tono` cell of the row found by `id_tema`
 * (findSongRow_, shared with removeSong) and never opens Catalogo (D-08). Its deploy proof is one
 * more step in `checkSetlistWrite`: the marker row's key is changed with the same finder and cell
 * writer and read back.
 * admin-adjust-lineup adds `setSlotCount`: only empty slots can be removed (`-`), and removed
 * columns reopen in place. Names never move. Invalid instruments/counts and filled slots are
 * rejected before writing. lineup-grow-any-instrument raises the ceiling to three slots for every
 * instrument (fixed columns); growing past the columns a tab has is `instrument_not_expandable`.
 * The deploy check removes guitar 2 and removes/restores harmonica.
 * admin-assign-musician adds `assignSlot`: it resolves an instrument ordinal among active U1
 * columns and writes one normalized name to one empty slot cell.
 * admin-reorder-songs adds `moveSong` and `checkSetlistMove`; positions are rewritten in safe
 * batches without moving Sheet rows or ever exposing duplicate positions.
 * admin-publish-setlist adds `publishSetlist` and `checkPublish`; publication writes and reads back
 * only the `estado` cell of the upcoming jam's Jams row.
 * assistant-create-jam adds `createJam` and `checkCreateJam` (D-25): the one place the app appends a
 * Jams row, as BORRADOR, with no setlist tab (addSong still creates it with the first song). Every
 * refusal happens before any write; another future jam does not block it.
 *
 * admin-set-jam-status adds `setJamStatus` (D-26): the upcoming jam's `estado` goes to BORRADOR, CREADA or
 * PUBLICADA in any direction; same status = `changed: false`, no write. `publishSetlist` stays as a thin
 * alias of it (PUBLICADA, older answer shape) for installed admin builds. `checkPublish` also writes
 * CREADA on its temporary row and reads it back.
 *
 * admin-edit-delete-jam adds `updateJam`, `deleteJam` and `checkJamEdit` (D-28): the fecha, hora and lugar
 * of a future jam (upcoming or held back) change, and a jam is deleted with its tab; a date change
 * renames the tab with the row. Every refusal happens before any write. `setJamStatus` also accepts
 * BORRADOR and CREADA on held-back jams (requireFutureJam_); PUBLICADA and every setlist mutation
 * stay upcoming-only.
 *
 * assistant-proposal-targets (D-29) amends that: `addSong` alone accepts any future jam (requireFutureJam_), so
 * the assistant can create a jam and load its list even when another jam is next. Every other setlist
 * mutation (removeSong, moveSong, setKey, setSlotCount, assignSlot, clearSlot, the extras) and PUBLICADA stay
 * upcoming-only (requireEditableJam_). `checkFutureSetlistWrite` proves the two guards on temporary tabs.
 *
 * admin-catalog-tab (D-30, amends D-04) adds `createSong`, `updateSong`, `deleteSong` and `checkCatalogWrite`: the
 * admin adds, edits (titulo, artista, tono_default) and deletes Catalogo rows. The server generates the slug id
 * under the script lock and never reuses one found in Catalogo or in any jam tab; the id, tempo, etiquetas,
 * dificultad and songsterr_id are never written after creation. deleteSong is refused while the song is in the
 * list of the upcoming or a held-back jam. Every refusal happens before any write.
 *
 * song-played-state (D-31) adds `setSongPlayed` and the optional `tocado` column: a played row (`sí`) is refused by
 * setKey, setSlotCount, assignSlot, clearSlot, both extras actions and removeSong with `song_played`
 * (requireNotPlayed_); moveSong, addSong and the jam actions are not guarded.
 *
 * admin-presence-notice (D-32) adds `announcePresence`: advisory presence of an admin on one song detail, kept only in
 * CacheService (never the Sheet), `write: false` so it takes no lock. It refuses nothing and authorizes nothing.
 *
 * Uses SCHEMA_VERSION and ROUTES from Code.js, readAllJams_ (Code.js), PUBLISHED_STATUS, DRAFT_STATUS,
 * CREATED_STATUS, requireJamStatuses_, presentStatuses_, JAMS_TAB, SETLIST_FIELDS,
 * NOT_IN_LINEUP_, withLegacySlotKeys_, SLOT_FIELDS, EXTRA_FIELD, buildJams and buildSetlist from Jams.js, CATALOG_TAB and catalogColumns_
 * from Catalog.js, and ContractError, mapColumns and textCell from Normalize.js (shared global scope
 * in Apps Script). This file is the only one that opens the Config tab, and no response, message or
 * cache entry ever contains the stored or the submitted passphrase.
 */

var CONFIG_TAB = 'Config';
var PASSPHRASE_KEY = 'passphrase';

var CONFIG_COLUMNS = [
  { header: 'clave', field: 'key', required: true },
  { header: 'valor', field: 'value', required: true },
];

/** Rate limit (user approval W2): at most 10 failed guesses per fixed 10-minute window, globally. */
var RATE_LIMIT_MAX_FAILURES = 10;
var RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
var RATE_LIMIT_TTL_SECONDS = 20 * 60;
var RATE_LIMIT_KEY_PREFIX = 'auth_failures_';

/** How long a write waits for another write to finish before answering `busy`. */
var WRITE_LOCK_TIMEOUT_MS = 10000;

/** The transient tab checkWriteAccess creates and deletes within one request. Never read. */
var WRITE_CHECK_TAB = '_prueba_escritura';

/** The transient jam tab checkSetlistWrite creates and deletes within one request. Never served. */
var SETLIST_CHECK_TAB = '_prueba_lista';

/** The transient Jams tab checkPublish creates and deletes within one request. Never served. */
var PUBLISH_CHECK_TAB = '_prueba_publicar';

/** The transient Jams tab checkCreateJam creates and deletes within one request. Never served. */
var CREATE_JAM_CHECK_TAB = '_prueba_crear_jam';

/** The transient tabs checkJamEdit creates and deletes (this name and `_a`, `_b` suffixes). Never served. */
var JAM_EDIT_CHECK_TAB = '_prueba_editar_jam';

/** The transient tabs checkFutureSetlistWrite creates and deletes (this name and a `_lista` suffix). Never served. */
var FUTURE_SETLIST_CHECK_TAB = '_prueba_lista_futura';

/** Request formats for addSong (docs/sheet-schema.md, Identifiers and Keys). */
var POST_ISO_DATE_ = /^\d{4}-\d{2}-\d{2}$/;
/** Temporary tab of the catalog write check (admin-catalog-tab); never Catalogo. */
var CATALOG_CHECK_TAB = '_prueba_catalogo';

/** Longest title or artist createSong and updateSong accept (UTF-16 units). */
var MAX_SONG_TEXT_LENGTH_ = 100;

var SONG_ID_ = /^[a-z0-9]+(-[a-z0-9]+)*$/;
var KEY_ = /^[A-G][#b]?m?$/;

/** The key checkSetlistWrite gives its marker row with setKey's cell writer (the marker starts in Bbm). */
var CHECK_KEY_ = 'F#m';

/** Sheets' plain-text number format: a value such as 7/4 or 007 stays the text it was sent as. */
var PLAIN_TEXT_FORMAT = '@';

/** Slot fields of each instrument in Sheet column order: three per instrument (D-18, amended). */
var SLOT_COLUMNS_ = {
  guitar: ['guitar1', 'guitar2', 'guitar3'], bass: ['bass1', 'bass2', 'bass3'],
  drums: ['drums1', 'drums2', 'drums3'], vocals: ['vocals1', 'vocals2', 'vocals3'],
  harmonica: ['harmonica1', 'harmonica2', 'harmonica3'], keyboards: ['keyboards1', 'keyboards2', 'keyboards3'],
};

/**
 * The most slots setSlotCount lets each instrument hold (D-18, amended 12 October 2026): Batería and
 * Teclados stay at one. A ceiling limits growth only; a tab that has a wider column is still read.
 */
var SLOT_CEILINGS_ = { guitar: 3, bass: 3, vocals: 3, harmonica: 3, drums: 1, keyboards: 1 };

/** Slot columns a new jam tab does not get (beyond the ceilings); a tab that has them still reads them. */
var NOT_CREATED_SLOT_FIELDS_ = ['drums2', 'drums3', 'keyboards2', 'keyboards3'];

/**
 * The slot columns beyond the default lineup (2 guitars, 1 of the rest). A new song's row writes
 * them as `-`, so they are not mistaken for open slots until the admin grows that instrument.
 */
var BEYOND_DEFAULT_SLOT_FIELDS_ = [
  'guitar3', 'bass2', 'bass3', 'drums2', 'drums3', 'vocals2', 'vocals3',
  'harmonica2', 'harmonica3', 'keyboards2', 'keyboards3',
];

/**
 * The only POST actions. An action not listed here is `unknown_action`. Every one of them passes
 * the passphrase guard first; `write: true` also runs it under the script lock.
 */
var ACTIONS = {
  checkPassphrase: { write: false, run: checkPassphrase_ },
  checkWriteAccess: { write: true, run: checkWriteAccess_ },
  readJams: { write: false, run: readJamsAsAdmin_ },
  addSong: { write: true, run: addSong_ },
  checkSetlistWrite: { write: true, run: checkSetlistWrite_ },
  removeSong: { write: true, run: removeSong_ },
  checkSetlistRemove: { write: true, run: checkSetlistRemove_ },
  setKey: { write: true, run: setKey_ },
  setSlotCount: { write: true, run: setSlotCount_ },
  assignSlot: { write: true, run: assignSlot_ },
  clearSlot: { write: true, run: clearSlot_ },
  addExtraParticipant: { write: true, run: addExtraParticipant_ },
  removeExtraParticipant: { write: true, run: removeExtraParticipant_ },
  moveSong: { write: true, run: moveSong_ },
  checkSetlistMove: { write: true, run: checkSetlistMove_ },
  publishSetlist: { write: true, run: publishSetlist_ },
  checkPublish: { write: true, run: checkPublish_ },
  createJam: { write: true, run: createJam_ },
  checkCreateJam: { write: true, run: checkCreateJam_ },
  setJamStatus: { write: true, run: setJamStatus_ },
  finishJam: { write: true, run: finishJam_ },
  restoreJam: { write: true, run: restoreJam_ },
  updateJam: { write: true, run: updateJam_ },
  deleteJam: { write: true, run: deleteJam_ },
  checkJamEdit: { write: true, run: checkJamEdit_ },
  checkFutureSetlistWrite: { write: true, run: checkFutureSetlistWrite_ },
  createSong: { write: true, run: createSong_ },
  updateSong: { write: true, run: updateSong_ },
  deleteSong: { write: true, run: deleteSong_ },
  checkCatalogWrite: { write: true, run: checkCatalogWrite_ },
  setSongPlayed: { write: true, run: setSongPlayed_ },
  announcePresence: { write: false, run: announcePresence_ },
};

/**
 * Apps Script calls this for POST requests. The body is JSON, `{"action": "...", ...}`. As with
 * doGet, every response is HTTP 200 and errors travel in the body.
 */
function doPost(e) {
  let body;
  try {
    const services = {
      cache: CacheService.getScriptCache(),
      lock: LockService.getScriptLock(),
      now: Date.now(),
      flush: function () { SpreadsheetApp.flush(); },
    };
    body = handlePost(parsePostBody_(e), SpreadsheetApp.getActiveSpreadsheet(), services);
  } catch (err) {
    body = postErrorBody_('internal_error', postErrorMessage_(err));
  }
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

/** The parsed JSON object of the POST body, or null when there is none or it is not an object. */
function parsePostBody_(e) {
  const contents = e && e.postData ? e.postData.contents : undefined;
  if (typeof contents !== 'string') {
    return null;
  }
  try {
    return JSON.parse(contents);
  } catch (ignored) {
    return null;
  }
}

/**
 * Routes a POST request. `request` is the parsed body, `spreadsheet` the active spreadsheet, and
 * `services` is `{ cache, lock, now }` (a script cache, the script lock, the time in ms). In order:
 * invalid_request, unknown_action, the passphrase guard, the lock for a write action, the action.
 * Returns the response body as a plain object; never throws.
 */
function handlePost(request, spreadsheet, services) {
  if (request === null || typeof request !== 'object' || Array.isArray(request)) {
    return postErrorBody_('invalid_request', 'The body must be a JSON object');
  }
  const action = request.action;
  if (typeof action !== 'string' || !Object.prototype.hasOwnProperty.call(ACTIONS, action)) {
    return postErrorBody_('unknown_action', 'Unknown or missing action. Known: ' + Object.keys(ACTIONS).join(', '));
  }
  try {
    const entry = ACTIONS[action];
    requirePassphrase_(request, spreadsheet, services);
    const run = function () {
      return entry.run(request, spreadsheet, services);
    };
    const result = entry.write ? withWriteLock_(services.lock, run) : run();
    const body = { schemaVersion: SCHEMA_VERSION };
    Object.keys(result).forEach(function (key) {
      body[key] = result[key];
    });
    return body;
  } catch (err) {
    if (err instanceof ContractError) {
      return postErrorBody_(err.code, err.message);
    }
    return postErrorBody_('internal_error', postErrorMessage_(err));
  }
}

/**
 * The guard every action passes, called only by handlePost. Throws `rate_limited` when the current
 * window already holds the maximum of failed guesses (Config is then not read), `passphrase_not_set`
 * when Config has no usable passphrase, and `invalid_passphrase` (counting one failure) when the
 * request does not carry it. The cache only ever holds a count under a key made of the window
 * number; a cache that throws is ignored (fails open), and the passphrase check still runs.
 */
function requirePassphrase_(request, spreadsheet, services) {
  const key = RATE_LIMIT_KEY_PREFIX + Math.floor(services.now / RATE_LIMIT_WINDOW_MS);
  const failures = failureCount_(services.cache, key);
  if (failures >= RATE_LIMIT_MAX_FAILURES) {
    throw new ContractError('rate_limited', 'Too many failed passphrase attempts. Try again later');
  }
  if (!passphraseMatches_(spreadsheet, request.passphrase)) {
    recordFailure_(services.cache, key, failures + 1);
    throw new ContractError('invalid_passphrase', 'The passphrase is not correct');
  }
}

/** The failed guesses counted under `key`; 0 when absent, unreadable or the cache throws. */
function failureCount_(cache, key) {
  try {
    const count = parseInt(cache.get(key), 10);
    return isNaN(count) ? 0 : count;
  } catch (ignored) {
    return 0;
  }
}

/**
 * Stores the new count. Not atomic: two failures at the same moment may count once, which only
 * loosens the limit slightly. A cache that throws is ignored.
 */
function recordFailure_(cache, key, count) {
  try {
    cache.put(key, String(count), RATE_LIMIT_TTL_SECONDS);
  } catch (ignored) {
    // Fail open: the passphrase check already ran.
  }
}

/** Runs `fn` holding the script lock; `busy` when another write holds it for too long. */
function withWriteLock_(lock, fn) {
  if (!lock.tryLock(WRITE_LOCK_TIMEOUT_MS)) {
    throw new ContractError('busy', 'Another write is in progress. Try again');
  }
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

/** The guard already accepted the passphrase; checking it is all this action does. */
function checkPassphrase_() {
  return { ok: true };
}

/**
 * A self-cleaning deploy check: creates the tab WRITE_CHECK_TAB (deleting a leftover first), writes
 * a marker to A1, reads it back and deletes the tab. Touches no other tab. A read-back that differs
 * is an Error, so `internal_error`, after the tab is deleted.
 */
function checkWriteAccess_(request, spreadsheet, services) {
  const leftover = spreadsheet.getSheetByName(WRITE_CHECK_TAB);
  if (leftover) {
    spreadsheet.deleteSheet(leftover);
  }
  const sheet = spreadsheet.insertSheet(WRITE_CHECK_TAB);
  const marker = 'write check ' + new Date(services.now).toISOString();
  let readBack;
  try {
    const cell = sheet.getRange('A1');
    cell.setValue(marker);
    readBack = cell.getDisplayValue();
  } finally {
    spreadsheet.deleteSheet(sheet);
  }
  if (readBack !== marker) {
    throw new Error('The write check read back a different value');
  }
  return { ok: true };
}

/**
 * The admin read (`readJams`, a read action: no lock), answering `{ ok, jams }`: every Jams row,
 * unfiltered (`readAllJams_`), plus the setlist of every jam whose status is exactly BORRADOR or CREADA
 * and which is unfinished, with the GET's per-jam guards
 * (`duplicate_date`, `missing_tab`, and buildSetlist's header errors). Every other jam is left
 * exactly as the GET built it: a finished draft's songs are never served, and a draft whose date is not
 * YYYY-MM-DD is untouched.
 */
function readJamsAsAdmin_(request, spreadsheet, services) {
  requireJamStatuses_(request.jamStatuses);
  const result = readAllJams_(spreadsheet);
  const dateCount = {};
  result.jams.forEach(function (jam) {
    if (jam.date !== null) {
      dateCount[jam.date] = (dateCount[jam.date] || 0) + 1;
    }
  });
  result.jams.forEach(function (jam) {
    if ((jam.status !== DRAFT_STATUS && jam.status !== CREATED_STATUS) || jam.date === null || !POST_ISO_DATE_.test(jam.date) || jamFinished_(jam)) {
      return;
    }
    if (dateCount[jam.date] > 1) {
      jam.setlistError = adminSetlistError_('duplicate_date', 'Jams has the fecha ' + jam.date + ' on more than one row');
      return;
    }
    const tab = spreadsheet.getSheetByName(jam.date);
    if (!tab) {
      jam.setlistError = adminSetlistError_('missing_tab', 'The tab ' + jam.date + ' does not exist');
      return;
    }
    try {
      const range = tab.getDataRange();
      jam.setlist = buildSetlist(range.getDisplayValues(), range.getValues(), jam.date);
    } catch (err) {
      if (!(err instanceof ContractError)) {
        throw err;
      }
      jam.setlistError = adminSetlistError_(err.code, err.message);
    }
  });
  return { ok: true, jams: presentStatuses_(result.jams, request.jamStatuses) };
}

/**
 * Appends one catalog song to a future jam's tab (`addSong`, a write action: under the lock). The jam is
 * the upcoming one or a held-back one (D-29): `requireFutureJam_`.
 * Request `{ date, songId, key }`. Every check runs before anything is written, in this order:
 * `invalid_date`, `invalid_song`, `invalid_key`, `unknown_jam` / `duplicate_date`,
 * `jam_not_editable` (not a future jam), `unknown_song`, `missing_header` / `duplicate_header`,
 * `song_already_in_setlist`. Then the tab is created when missing (header row in documented order)
 * and the row is appended at `posicion` = 1 + the largest valid one, with the catalog's title and
 * artist, the key from the request (never `tono_default`, D-08) and seven open slots (D-18).
 * Answers `{ ok, position, title, artist }`.
 */
function addSong_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) {
    throw new ContractError('invalid_song', 'songId must be a lowercase slug such as sweet-little-angel');
  }
  const key = request.key;
  if (typeof key !== 'string' || !KEY_.test(key)) {
    throw new ContractError('invalid_key', 'key must be A-G, an optional # or b, and an optional m');
  }

  requireFutureJam_(spreadsheet, services, date);
  const song = catalogSong_(spreadsheet, songId);

  const existing = spreadsheet.getSheetByName(date);
  let rows = [];
  if (existing) {
    const range = existing.getDataRange();
    rows = buildSetlist(range.getDisplayValues(), range.getValues(), date);
    const listed = rows.some(function (row) {
      return row.songId === songId;
    });
    if (listed) {
      throw new ContractError('song_already_in_setlist', songId + ' is already in the setlist of ' + date);
    }
  }

  const position = nextPosition_(rows);
  const sheet = existing || createSetlistTab_(spreadsheet, date);
  appendSetlistRow_(sheet, { position: position, songId: songId, title: song.title, artist: song.artist, key: key });
  return { ok: true, position: position, title: song.title, artist: song.artist };
}

/**
 * A self-cleaning deploy check for addSong, setKey, setSlotCount and assignSlot write paths: creates the tab
 * SETLIST_CHECK_TAB (deleting a leftover first) with the jam tab header, appends a marker row with
 * the same function as addSong, changes its key to CHECK_KEY_ with setKey's finder and cell writer,
 * reads it back with buildSetlist and deletes the tab. The marker title `7/4` proves the plain-text
 * format: without it Sheets turns it into a date. A read-back that differs (the marker with key
 * CHECK_KEY_) is an Error, so `internal_error`, after the tab is deleted. Touches no other tab and is
 * never listed by a read.
 */
function checkSetlistWrite_(request, spreadsheet, services) {
  const leftover = spreadsheet.getSheetByName(SETLIST_CHECK_TAB);
  if (leftover) {
    spreadsheet.deleteSheet(leftover);
  }
  const marker = {
    position: 1,
    songId: 'zz-prueba-lista',
    title: '7/4',
    artist: 'Prueba ' + new Date(services.now).toISOString(),
    key: 'Bbm',
  };
  const sheet = createSetlistTab_(spreadsheet, SETLIST_CHECK_TAB);
  let rows;
  try {
    appendSetlistRow_(sheet, marker);
    const written = sheet.getDataRange().getDisplayValues();
    const columns = mapColumns(SETLIST_CHECK_TAB, setlistSpecs_(), written[0]);
    writeKeyCell_(sheet, findSongRow_(sheet, columns, written, marker.songId), columns, CHECK_KEY_);
    const markerRow = findSongRow_(sheet, columns, written, marker.songId);
    checkPlayedGuard_(sheet, markerRow, columns, marker.songId);
    [['guitar', 1], ['harmonica', 0], ['harmonica', 1]].forEach(function (step) {
      const cells = readSlotCells_(sheet, markerRow, columns);
      writeSlotCells_(sheet, markerRow, columns, planSlotCount_(cells, SLOT_COLUMNS_[step[0]], step[1]));
      const expected = Object.assign({}, cells);
      Object.assign(expected, planSlotCount_(cells, SLOT_COLUMNS_[step[0]], step[1]));
      Object.keys(expected).forEach(function (field) { expected[field] = textCell(expected[field]); });
      const actual = readSlotCells_(sheet, markerRow, columns);
      if (!Object.keys(expected).every(function (field) { return expected[field] === actual[field]; })) {
        throw new Error('The setlist slot check read back different cells');
      }
    });
    assignSlotToRow_(sheet, markerRow, columns, 'guitar', 1, normalizeMusicianName_(' Prueba   Musico '));
    try {
      clearSlotFromRow_(sheet, markerRow, columns, 'guitar', 1, 'Prueba Musico');
    } catch (ignored) {
      throw new Error('The setlist clear check could not clear its marker slot');
    }
    const checkExtras = [
      { name: 'Prueba Uno', instrument: 'saxo' },
      { name: 'Prueba Dos', instrument: 'percusion' },
    ];
    writeExtras_(sheet, markerRow, columns, checkExtras);
    const extrasCell = sheet.getRange(markerRow, columns.extraParticipants + 1);
    const addedExtras = parseExtraList_(extrasCell.getDisplayValues()[0][0]);
    if (JSON.stringify(addedExtras) !== JSON.stringify(checkExtras)) {
      throw new Error('The extra participant check could not read back its additions');
    }
    const beforeStaleCheck = extrasCell.getDisplayValues()[0][0];
    if (removeExtraAt_(addedExtras, 2, 'Stale Name', 'saxo')) {
      throw new Error('The extra participant stale check changed its cell');
    }
    if (extrasCell.getDisplayValues()[0][0] !== beforeStaleCheck) {
      throw new Error('The extra participant stale check wrote to its cell');
    }
    if (!removeExtraAt_(addedExtras, 2, 'Prueba Dos', 'percusion')) {
      throw new Error('The extra participant check refused the current marker');
    }
    writeExtras_(sheet, markerRow, columns, addedExtras);
    const remainingExtras = parseExtraList_(extrasCell.getDisplayValues()[0][0]);
    if (JSON.stringify(remainingExtras) !== JSON.stringify([checkExtras[0]])) {
      throw new Error('The extra participant check could not read back its removal');
    }
    const bounded = [];
    for (let index = 0; index < 20; index++) appendExtra_(bounded, 'Prueba ' + index, 'saxo');
    let refusedExtraLimit = false;
    try {
      appendExtra_(bounded, 'Exceso', 'saxo');
    } catch (error) {
      refusedExtraLimit = error.code === 'extra_limit';
    }
    if (bounded.length !== 20 || !refusedExtraLimit) {
      throw new Error('The extra participant limit check did not reach its boundary');
    }
    writeExtras_(sheet, markerRow, columns, remainingExtras);
    const range = sheet.getDataRange();
    rows = buildSetlist(range.getDisplayValues(), range.getValues(), SETLIST_CHECK_TAB);
  } finally {
    spreadsheet.deleteSheet(sheet);
  }
  const expectedSlots = {};
  SLOT_FIELDS.forEach(function (spec) {
    expectedSlots[spec.field] = spec.field === 'guitar2' || BEYOND_DEFAULT_SLOT_FIELDS_.indexOf(spec.field) >= 0 ? '-' : null;
  });
  if (!isMarkerRow_(rows, Object.assign({}, marker, { key: CHECK_KEY_ }), withLegacySlotKeys_(expectedSlots), 'Prueba Uno (saxo)')) {
    throw new Error('The setlist write check read back a different row');
  }
  return { ok: true };
}

/** True when `rows` is exactly the marker, with the expected slots, no Otros and not played. */
function isMarkerRow_(rows, marker, expectedSlots, expectedExtras) {
  if (rows.length !== 1) {
    return false;
  }
  const row = rows[0];
  const slotsOpen = Object.keys(row.slots).every(function (field) {
    return row.slots[field] === expectedSlots[field];
  });
  return row.position === String(marker.position) && row.songId === marker.songId && row.title === marker.title &&
    row.artist === marker.artist && row.key === marker.key && row.played === null && slotsOpen &&
    row.extraParticipants === (expectedExtras === undefined ? null : expectedExtras);
}

/**
 * Removes one song from the upcoming jam's tab (`removeSong`, a write action: under the lock).
 * Request `{ date, songId }`. Every check runs before anything is written, in this order:
 * `invalid_date`, `invalid_song`, `unknown_jam` / `duplicate_date`, `jam_not_editable` (the same
 * rule as addSong), `missing_header` / `duplicate_header`, `song_not_in_setlist` (no row with that
 * trimmed `id_tema`, or no tab at all), `duplicate_song`. Then removeSetlistRow_ deletes the row and
 * renumbers the later ones. The catalog is never opened. Answers `{ ok, position }`, the removed
 * row's `posicion` as a number, or null when it was not a whole number.
 */
function removeSong_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) {
    throw new ContractError('invalid_song', 'songId must be a lowercase slug such as sweet-little-angel');
  }

  requireEditableJam_(spreadsheet, services, date);

  const sheet = spreadsheet.getSheetByName(date);
  if (!sheet) {
    throw notInSetlist_(songId, date);
  }
  return { ok: true, position: removeSetlistRow_(sheet, songId) };
}

/**
 * Deletes the one row of `sheet` whose trimmed `id_tema` is `songId` and moves every row whose
 * `posicion` is a whole number above the removed one's up by one, so the tab stays 1..n. Returns
 * the removed `posicion` as a number, or null when it was not a whole number (then nothing is
 * renumbered). Header errors (as the reads), `song_not_in_setlist` and `duplicate_song` are thrown
 * before anything is written.
 *
 * Renumbering writes in ascending `posicion` order with as few range calls as possible: consecutive
 * positions on consecutive rows are one `@` format call plus one setValues. Ascending order means a
 * failure midway can leave a gap (which the reads tolerate) but never two rows with one position.
 * The grid's last row is never deleted directly: a row is inserted after it first, because Sheets
 * refuses to delete the only non-frozen row of a trimmed tab.
 */
function removeSetlistRow_(sheet, songId) {
  const range = sheet.getDataRange();
  const display = range.getDisplayValues();
  const raw = range.getValues();
  const columns = mapColumns(sheet.getName(), setlistSpecs_(), display.length > 0 ? display[0] : []);
  const sheetRow = findSongRow_(sheet, columns, display, songId);
  requireNotPlayed_(sheet, sheetRow, columns, songId);
  const index = sheetRow - 1;
  const removed = wholePosition_((raw[index] || [])[columns.position]);
  const later = [];
  if (removed !== null) {
    for (let r = 1; r < raw.length; r++) {
      const position = r === index ? null : wholePosition_((raw[r] || [])[columns.position]);
      if (position !== null && position > removed) {
        later.push({ row: r + 1, position: position });
      }
    }
  }

  const rowNumber = index + 1;
  if (rowNumber >= sheet.getMaxRows()) {
    sheet.insertRowAfter(rowNumber);
  }
  sheet.deleteRow(rowNumber);

  later.sort(function (a, b) {
    return a.position - b.position;
  });
  positionRuns_(later, rowNumber).forEach(function (run) {
    const cells = sheet.getRange(run.row, columns.position + 1, run.values.length, 1);
    cells.setNumberFormat(PLAIN_TEXT_FORMAT);
    cells.setValues(run.values);
  });
  return removed;
}

/**
 * Moves one row by id to an absolute 1-based position. All data rows must have unique whole
 * positions before any write; otherwise the move would guess which rows the read intentionally
 * dropped. A contiguous changed block is written atomically. For scattered rows, park the moved
 * row above the current maximum, then fill vacancies from the nearest safe direction: targets that
 * decrease in ascending order, then targets that increase in descending order, then the moved row.
 * Thus each individual write preserves unique whole positions.
 */
function moveSetlistRow_(sheet, songId, toPosition) {
  const range = sheet.getDataRange();
  const display = range.getDisplayValues();
  const raw = range.getValues();
  const columns = mapColumns(sheet.getName(), setlistSpecs_(), display.length > 0 ? display[0] : []);
  const movedRow = findSongRow_(sheet, columns, display, songId);
  const movedIndex = movedRow - 2;
  const rows = [];
  const seen = new Set();
  for (let r = 1; r < raw.length; r++) {
    const position = wholePosition_((raw[r] || [])[columns.position]);
    if (position === null) {
      if (r + 1 === movedRow) {
        throw new ContractError('unordered_setlist', 'the moved song must have a whole position');
      }
      continue;
    }
    if (seen.has(position)) {
      throw new ContractError('unordered_setlist', 'setlist positions must be whole and unique before moving a song');
    }
    seen.add(position);
    rows.push({ row: r + 1, position: position, songId: textCell((display[r] || [])[columns.songId]) });
  }
  const ordered = rows.slice().sort(function (a, b) { return a.position - b.position; });
  const moved = ordered.find(function (item) { return item.row === movedRow; });
  const from = ordered.indexOf(moved);
  ordered.splice(from, 1);
  const targetIndex = Math.min(toPosition, ordered.length + 1) - 1;
  ordered.splice(targetIndex, 0, moved);
  const changed = ordered.map(function (item, index) {
    return { row: item.row, oldPosition: item.position, target: index + 1, moved: item === moved };
  }).filter(function (item) { return item.oldPosition !== item.target; });
  if (changed.length === 0) {
    return moved.position;
  }
  const minRow = Math.min.apply(null, changed.map(function (item) { return item.row; }));
  const maxRow = Math.max.apply(null, changed.map(function (item) { return item.row; }));
  if (maxRow - minRow + 1 === changed.length) {
    writePositionRun_(sheet, columns.position, minRow, changed.sort(function (a, b) { return a.row - b.row; }));
    return targetIndex + 1;
  }

  const maxPosition = Math.max.apply(null, rows.map(function (item) { return item.position; }));
  writePositionValues_(sheet, columns.position, [{ row: moved.row, target: maxPosition + 1 }]);
  const decreasing = changed.filter(function (item) { return !item.moved && item.target < item.oldPosition; })
    .sort(function (a, b) { return a.target - b.target; });
  const increasing = changed.filter(function (item) { return !item.moved && item.target > item.oldPosition; })
    .sort(function (a, b) { return b.target - a.target; });
  writePositionRuns_(sheet, columns.position, decreasing);
  writePositionRuns_(sheet, columns.position, increasing);
  writePositionValues_(sheet, columns.position, [{ row: moved.row, target: targetIndex + 1 }]);
  return targetIndex + 1;
}

/** Writes a sorted sequence of rows in maximal sheet-row runs, allowing either row direction. */
function writePositionRuns_(sheet, positionColumn, ordered) {
  let run = [];
  let direction = 0;
  function flush() {
    if (run.length > 0) {
      writePositionRun_(sheet, positionColumn, Math.min.apply(null, run.map(function (item) { return item.row; })), run);
      run = [];
      direction = 0;
    }
  }
  ordered.forEach(function (item) {
    if (run.length > 0) {
      const delta = item.row - run[run.length - 1].row;
      if (Math.abs(delta) !== 1 || (direction !== 0 && delta !== direction)) {
        flush();
      } else {
        direction = delta;
      }
    }
    run.push(item);
  });
  flush();
}

function writePositionRun_(sheet, positionColumn, firstRow, ordered) {
  const sorted = ordered.slice().sort(function (a, b) { return a.row - b.row; });
  writePositionValues_(sheet, positionColumn, sorted);
}

function writePositionValues_(sheet, positionColumn, values) {
  if (values.length === 0) return;
  const sorted = values.slice().sort(function (a, b) { return a.row - b.row; });
  const firstRow = sorted[0].row;
  const cells = sheet.getRange(firstRow, positionColumn + 1, sorted.length, 1);
  cells.setNumberFormat(PLAIN_TEXT_FORMAT);
  cells.setValues(sorted.map(function (item) { return [String(item.target)]; }));
}

function moveSong_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) {
    throw new ContractError('invalid_song', 'songId must be a lowercase slug such as sweet-little-angel');
  }
  const toPosition = request.toPosition;
  if (typeof toPosition !== 'number' || !Number.isInteger(toPosition) || toPosition < 1) {
    throw new ContractError('invalid_position', 'toPosition must be a JSON integer of at least 1');
  }
  requireEditableJam_(spreadsheet, services, date);
  const sheet = spreadsheet.getSheetByName(date);
  if (!sheet) throw notInSetlist_(songId, date);
  return { ok: true, position: moveSetlistRow_(sheet, songId, toPosition) };
}

/** Self-cleaning check of contiguous and park-path moves; never reads or writes a real jam tab. */
function checkSetlistMove_(request, spreadsheet, services) {
  const leftover = spreadsheet.getSheetByName(SETLIST_CHECK_TAB);
  if (leftover) spreadsheet.deleteSheet(leftover);
  const sheet = createSetlistTab_(spreadsheet, SETLIST_CHECK_TAB);
  const markerIds = ['uno', 'dos', 'tres', 'cuatro'].map(function (name) { return 'zz-prueba-' + name; });
  let rows;
  try {
    markerIds.forEach(function (songId, index) {
      appendSetlistRow_(sheet, { position: index + 1, songId: songId, title: songId, artist: 'Prueba', key: 'A' });
    });
    moveSetlistRow_(sheet, markerIds[3], 1);
    moveSetlistRow_(sheet, markerIds[1], 1);
    const range = sheet.getDataRange();
    rows = buildSetlist(range.getDisplayValues(), range.getValues(), SETLIST_CHECK_TAB);
  } finally {
    spreadsheet.deleteSheet(sheet);
  }
  const expected = [markerIds[1], markerIds[3], markerIds[0], markerIds[2]];
  rows.sort(function (a, b) { return Number(a.position) - Number(b.position); });
  if (rows.length !== expected.length || !rows.every(function (row, index) {
    return row.songId === expected[index] && row.position === String(index + 1);
  })) throw new Error('The setlist move check read back a different order');
  return { ok: true };
}

/**
 * Sets the upcoming jam's `estado` to BORRADOR, CREADA or PUBLICADA (admin-set-jam-status, D-26).
 * Validation order, all before any write: invalid_date, invalid_status, the editable-jam rules
 * (requireEditableJam_), then the row. The same status answers `changed: false` with no write.
 */
function setJamStatus_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const status = request.status;
  if (typeof status !== 'string' || JAM_STATUSES_WRITABLE_.indexOf(status) === -1) {
    throw new ContractError('invalid_status', 'status must be BORRADOR, CREADA or PUBLICADA');
  }
  const result = setJamStatusCore_(spreadsheet, services, date, status);
  return { ok: true, date: date, status: status, previous: result.previous, changed: result.changed };
}

/** The shared body of setJamStatus and publishSetlist; `date` and `status` are already valid. */
function setJamStatusCore_(spreadsheet, services, date, status) {
  // Publishing stays upcoming-only (only that jam has an app-built setlist); BORRADOR and CREADA also
  // reach held-back jams (D-28).
  if (status === PUBLISHED_STATUS) requireEditableJam_(spreadsheet, services, date);
  else requireFutureJam_(spreadsheet, services, date);
  const sheet = spreadsheet.getSheetByName(JAMS_TAB);
  const columns = mapColumns(JAMS_TAB, JAMS_FIELDS, sheet.getDataRange().getDisplayValues()[0] || []);
  const jam = findJamRow_(sheet, columns, date, spreadsheet);
  if (jam.status === status) return { previous: jam.status, changed: false };

  if (status === PUBLISHED_STATUS) {
    const tab = spreadsheet.getSheetByName(date);
    if (!tab) throw new ContractError('empty_setlist', 'The jam has no setlist tab');
    const range = tab.getDataRange();
    const rows = buildSetlist(range.getDisplayValues(), range.getValues(), date);
    if (rows.length === 0) throw new ContractError('empty_setlist', 'The jam has no songs');
  }
  writeJamStatus_(sheet, jam.row, columns, services, status);
  return { previous: jam.status, changed: true };
}

/** Publishes the upcoming setlist: setJamStatus to PUBLICADA with the older answer shape. */
function publishSetlist_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const result = setJamStatusCore_(spreadsheet, services, date, PUBLISHED_STATUS);
  return { ok: true, alreadyPublished: !result.changed };
}

/** Self-cleaning proof that a draft Jams row can be published and read back. */
function checkPublish_(request, spreadsheet, services) {
  const leftover = spreadsheet.getSheetByName(PUBLISH_CHECK_TAB);
  if (leftover) spreadsheet.deleteSheet(leftover);
  const sheet = spreadsheet.insertSheet(PUBLISH_CHECK_TAB);
  sheet.getRange(1, 1, 3, 4).setValues([
    ['fecha', 'hora', 'lugar', 'estado'],
    ['2099-01-01', '21:00', 'Prueba', DRAFT_STATUS],
    ['2099-01-02', '21:00', 'Prueba', DRAFT_STATUS],
  ]);
  const columns = mapColumns(PUBLISH_CHECK_TAB, JAMS_FIELDS, ['fecha', 'hora', 'lugar', 'estado']);
  let published;
  let reverted;
  try {
    const jam = findJamRow_(sheet, columns, '2099-01-01', spreadsheet);
    writeJamStatus_(sheet, jam.row, columns, services, PUBLISHED_STATUS);
    const range = sheet.getDataRange();
    const jams = buildJams(range.getDisplayValues(), range.getValues(), function () { return null; }, function (value, pattern) {
      return Utilities.formatDate(value, spreadsheet.getSpreadsheetTimeZone(), pattern);
    }).jams;
    published = jams;
    writeJamStatus_(sheet, jam.row, columns, services, CREATED_STATUS);
    const second = sheet.getDataRange();
    reverted = buildJams(second.getDisplayValues(), second.getValues(), function () { return null; }, function (value, pattern) {
      return Utilities.formatDate(value, spreadsheet.getSpreadsheetTimeZone(), pattern);
    }).jams;
  } finally {
    spreadsheet.deleteSheet(sheet);
  }
  if (!published || published.length !== 2 || published[0].status !== PUBLISHED_STATUS || published[1].status !== DRAFT_STATUS) {
    throw new Error('The publish check read back a different status');
  }
  if (!reverted || reverted.length !== 2 || reverted[0].status !== CREATED_STATUS || reverted[1].status !== DRAFT_STATUS) {
    throw new Error('The publish check read back a different status after CREADA');
  }
  return { ok: true };
}

/** A time of day as HH:MM, 24 hours. */
var POST_TIME_ = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Longest venue name createJam accepts (UTF-16 units). */
var MAX_VENUE_LENGTH_ = 80;

/** Validates and normalizes a venue: plain text, trimmed, inner whitespace collapsed. */
function normalizeVenue_(value) {
  if (typeof value !== 'string' || /[\u0000-\u001f\u007f-\u009f]/.test(value)) {
    throw new ContractError('invalid_venue', 'venue must be plain text');
  }
  const venue = value.trim().replace(/\s+/g, ' ');
  if (venue.length === 0 || venue.length > MAX_VENUE_LENGTH_ || /^[=+\-@]/.test(venue)) {
    throw new ContractError('invalid_venue', 'venue must be a plain name of at most ' + MAX_VENUE_LENGTH_ + ' characters');
  }
  return venue;
}

/**
 * Appends the next jam to Jams as BORRADOR (D-25). Refuses, before any write and in this order: a
 * date that is not a calendar day, a past date (spreadsheet zone), a time that is not HH:MM, a bad
 * venue, a missing Jams tab or header, a Jams row that already has the date (any estado) and a tab
 * already named like the date. Creates no tab.
 */
function createJam_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  if (date < todayIso_(spreadsheet, services)) {
    throw new ContractError('past_date', 'The date ' + date + ' is in the past');
  }
  if (typeof request.time !== 'string' || !POST_TIME_.test(request.time)) {
    throw new ContractError('invalid_time', 'time must be HH:MM');
  }
  const venue = normalizeVenue_(request.venue);
  const sheet = spreadsheet.getSheetByName(JAMS_TAB);
  if (!sheet) {
    throw new ContractError('missing_tab', 'The tab ' + JAMS_TAB + ' does not exist');
  }
  const range = sheet.getDataRange();
  const display = range.getDisplayValues();
  const columns = mapColumns(JAMS_TAB, JAMS_FIELDS, display[0] || []);
  const timeZone = spreadsheet.getSpreadsheetTimeZone();
  const jams = buildJams(display, range.getValues(), function () { return null; }, function (value, pattern) {
    return Utilities.formatDate(value, timeZone, pattern);
  }).jams;
  if (jams.some(function (jam) { return jam.date === date; })) {
    throw new ContractError('jam_exists', 'Jams already has a row with the fecha ' + date);
  }
  if (spreadsheet.getSheetByName(date)) {
    throw new ContractError('tab_exists', 'A tab named ' + date + ' already exists');
  }
  const jam = { date: date, time: request.time, venue: venue };
  appendJamRow_(sheet, columns, jam, services);
  return { ok: true, date: date, time: jam.time, venue: venue, status: DRAFT_STATUS };
}

/**
 * Writes one BORRADOR row after the last row: the four mapped cells only, plain text set first, then
 * read back; a difference is an Error (internal_error).
 */
function appendJamRow_(sheet, columns, jam, services) {
  const row = sheet.getLastRow() + 1;
  const wanted = [
    [columns.date, jam.date],
    [columns.startTime, jam.time],
    [columns.venue, jam.venue],
    [columns.status, DRAFT_STATUS],
  ];
  if (columns.finished !== undefined) wanted.push([columns.finished, 'NO']);
  wanted.forEach(function (item) { sheet.getRange(row, item[0] + 1).setNumberFormat(PLAIN_TEXT_FORMAT); });
  wanted.forEach(function (item) { sheet.getRange(row, item[0] + 1).setValue(item[1]); });
  services.flush();
  wanted.forEach(function (item) {
    if (sheet.getRange(row, item[0] + 1).getDisplayValues()[0][0] !== item[1]) {
      throw new Error('The new Jams row did not read back');
    }
  });
}

/** Self-cleaning proof that a Jams row can be appended and read back, on a temporary tab only. */
function checkCreateJam_(request, spreadsheet, services) {
  const leftover = spreadsheet.getSheetByName(CREATE_JAM_CHECK_TAB);
  if (leftover) spreadsheet.deleteSheet(leftover);
  const sheet = spreadsheet.insertSheet(CREATE_JAM_CHECK_TAB);
  const header = ['fecha', 'hora', 'lugar', 'estado'];
  sheet.getRange(1, 1, 2, 4).setValues([header, ['2099-01-01', '21:00', 'Prueba', DRAFT_STATUS]]);
  const columns = mapColumns(CREATE_JAM_CHECK_TAB, JAMS_FIELDS, header);
  let jams;
  try {
    appendJamRow_(sheet, columns, { date: '2099-01-02', time: '20:30', venue: 'Prueba' }, services);
    const range = sheet.getDataRange();
    jams = buildJams(range.getDisplayValues(), range.getValues(), function () { return null; }, function (value, pattern) {
      return Utilities.formatDate(value, spreadsheet.getSpreadsheetTimeZone(), pattern);
    }).jams;
  } finally {
    spreadsheet.deleteSheet(sheet);
  }
  const added = jams && jams.length === 2 ? jams[1] : null;
  if (!added || added.date !== '2099-01-02' || added.startTime !== '20:30' || added.venue !== 'Prueba' || added.status !== DRAFT_STATUS) {
    throw new Error('The create jam check read back a different row');
  }
  return { ok: true };
}

/**
 * Edits the date, time or venue of a future jam (admin-edit-delete-jam, D-28). `date` names the jam;
 * `newDate`, `time` and `venue` are optional and absent ones stay. Refusals, all before any write and
 * in this order: invalid_date, invalid_new_date, invalid_time, invalid_venue, invalid_update (nothing
 * to change), requireFutureJam_ (missing_tab, unknown_jam, duplicate_date, jam_not_editable), then for
 * a different date past_date, jam_exists (any estado) and tab_exists. Values equal to the row's answer
 * `changed: false` with no write. A date change renames the jam tab first, then writes only the
 * changed cells (never `estado`) and reads each back; a mismatch restores the tab name and is an Error.
 */
function updateJam_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const hasDate = request.newDate !== undefined;
  const hasTime = request.time !== undefined;
  const hasVenue = request.venue !== undefined;
  if (hasDate && (typeof request.newDate !== 'string' || !isCalendarDate_(request.newDate))) {
    throw new ContractError('invalid_new_date', 'newDate must be a YYYY-MM-DD calendar date');
  }
  if (hasTime && (typeof request.time !== 'string' || !POST_TIME_.test(request.time))) {
    throw new ContractError('invalid_time', 'time must be HH:MM');
  }
  const venue = hasVenue ? normalizeVenue_(request.venue) : null;
  if (!hasDate && !hasTime && !hasVenue) {
    throw new ContractError('invalid_update', 'newDate, time or venue is required');
  }
  const context = requireFutureJam_(spreadsheet, services, date);
  const jam = context.jam;
  const newDate = hasDate ? request.newDate : date;
  const dateChanges = newDate !== date;
  if (dateChanges) {
    if (newDate < context.today) {
      throw new ContractError('past_date', 'The date ' + newDate + ' is in the past');
    }
    if (context.jams.some(function (other) { return other.date === newDate; })) {
      throw new ContractError('jam_exists', 'Jams already has a row with the fecha ' + newDate);
    }
    if (spreadsheet.getSheetByName(newDate)) {
      throw new ContractError('tab_exists', 'A tab named ' + newDate + ' already exists');
    }
  }
  const time = hasTime ? request.time : jam.startTime;
  const timeChanges = hasTime && request.time !== jam.startTime;
  const venueChanges = hasVenue && venue !== jam.venue;
  const answer = function (changed, tabRenamed) {
    return {
      ok: true, date: newDate, previousDate: date, time: time, venue: hasVenue ? venue : jam.venue,
      status: jam.status, changed: changed, tabRenamed: tabRenamed,
    };
  };
  if (!dateChanges && !timeChanges && !venueChanges) return answer(false, false);

  const sheet = spreadsheet.getSheetByName(JAMS_TAB);
  const columns = mapColumns(JAMS_TAB, JAMS_FIELDS, sheet.getDataRange().getDisplayValues()[0] || []);
  const row = findJamRow_(sheet, columns, date, spreadsheet).row;
  const changes = [];
  if (dateChanges) changes.push({ column: columns.date, value: newDate });
  if (timeChanges) changes.push({ column: columns.startTime, value: request.time });
  if (venueChanges) changes.push({ column: columns.venue, value: venue });
  const tabRenamed = dateChanges && renameJamTab_(spreadsheet, date, newDate);
  try {
    writeJamCells_(sheet, row, services, changes);
  } catch (err) {
    if (tabRenamed) {
      try { renameJamTab_(spreadsheet, newDate, date); } catch (ignored) { /* best effort */ }
    }
    throw err;
  }
  return answer(true, tabRenamed);
}

/** Renames the tab `from` to `to` when it exists and checks the rename; false when there is no such tab. */
function renameJamTab_(spreadsheet, from, to) {
  const tab = spreadsheet.getSheetByName(from);
  if (!tab) return false;
  tab.setName(to);
  if (!spreadsheet.getSheetByName(to) || spreadsheet.getSheetByName(from)) {
    try { tab.setName(from); } catch (ignored) { /* best effort */ }
    throw new Error('The tab ' + from + ' did not rename to ' + to);
  }
  return true;
}

/** Writes the cells `[{column, value}]` of one Jams row as text, flushes, and reads each back. */
function writeJamCells_(sheet, row, services, changes) {
  changes.forEach(function (change) { sheet.getRange(row, change.column + 1).setNumberFormat(PLAIN_TEXT_FORMAT); });
  changes.forEach(function (change) { sheet.getRange(row, change.column + 1).setValue(change.value); });
  services.flush();
  changes.forEach(function (change) {
    if (sheet.getRange(row, change.column + 1).getDisplayValues()[0][0] !== change.value) {
      throw new Error('The Jams cell did not read back');
    }
  });
}

/**
 * Deletes a future jam: its Jams row and its tab (admin-edit-delete-jam, D-28). `expectedSongs` is
 * the song count the admin confirmed; a different count is `setlist_changed`. Refusals before any
 * write: invalid_date, invalid_expected_songs, requireFutureJam_ codes, an unreadable tab, setlist_changed.
 * The tab goes first, so a failure in between leaves a jam with an empty setlist, never an orphan tab.
 */
function deleteJam_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const expected = request.expectedSongs;
  if (typeof expected !== 'number' || !Number.isInteger(expected) || expected < 0) {
    throw new ContractError('invalid_expected_songs', 'expectedSongs must be a non-negative integer');
  }
  requireFutureJam_(spreadsheet, services, date);
  const tab = spreadsheet.getSheetByName(date);
  let songs = 0;
  if (tab) {
    const range = tab.getDataRange();
    songs = buildSetlist(range.getDisplayValues(), range.getValues(), date).length;
  }
  if (songs !== expected) {
    throw new ContractError('setlist_changed', 'The setlist has ' + songs + ' songs, not ' + expected);
  }
  const sheet = spreadsheet.getSheetByName(JAMS_TAB);
  const columns = mapColumns(JAMS_TAB, JAMS_FIELDS, sheet.getDataRange().getDisplayValues()[0] || []);
  deleteJamTabAndRow_(spreadsheet, sheet, columns, services, date, date);
  return { ok: true, date: date, deletedSongs: songs, tabDeleted: tab !== null };
}

/** Deletes the tab `tabName` (when present, checked) and then the row of `date` in `sheet` (checked). */
function deleteJamTabAndRow_(spreadsheet, sheet, columns, services, date, tabName) {
  const tab = spreadsheet.getSheetByName(tabName);
  if (tab) {
    spreadsheet.deleteSheet(tab);
    if (spreadsheet.getSheetByName(tabName)) throw new Error('The tab ' + tabName + ' was not deleted');
  }
  const row = findJamRow_(sheet, columns, date, spreadsheet).row;
  sheet.deleteRow(row);
  services.flush();
  let stillThere = true;
  try {
    findJamRow_(sheet, columns, date, spreadsheet);
  } catch (err) {
    if (err instanceof ContractError && err.code === 'unknown_jam') stillThere = false;
    else throw err;
  }
  if (stillThere) throw new Error('The Jams row of ' + date + ' was not deleted');
}

/**
 * Self-cleaning proof that a tab can be renamed and deleted and a Jams row written and deleted, on
 * temporary tabs named `_prueba_editar_jam*` only. It never opens Jams.
 */
function checkJamEdit_(request, spreadsheet, services) {
  const names = [JAM_EDIT_CHECK_TAB, JAM_EDIT_CHECK_TAB + '_a', JAM_EDIT_CHECK_TAB + '_b'];
  const clean = function () {
    names.forEach(function (name) {
      const tab = spreadsheet.getSheetByName(name);
      if (tab) spreadsheet.deleteSheet(tab);
    });
  };
  clean();
  const header = ['fecha', 'hora', 'lugar', 'estado'];
  const sheet = spreadsheet.insertSheet(JAM_EDIT_CHECK_TAB);
  let jams;
  try {
    sheet.getRange(1, 1, 3, 4).setValues([
      header,
      ['2099-01-01', '21:00', 'Prueba', DRAFT_STATUS],
      ['2099-01-02', '21:00', 'Prueba', DRAFT_STATUS],
    ]);
    const columns = mapColumns(JAM_EDIT_CHECK_TAB, JAMS_FIELDS, header);
    spreadsheet.insertSheet(names[1]);
    if (!renameJamTab_(spreadsheet, names[1], names[2])) throw new Error('The edit check tab did not rename');
    const jam = findJamRow_(sheet, columns, '2099-01-01', spreadsheet);
    writeJamCells_(sheet, jam.row, services, [
      { column: columns.date, value: '2099-01-03' },
      { column: columns.startTime, value: '20:30' },
      { column: columns.venue, value: 'Prueba 2' },
    ]);
    const range = sheet.getDataRange();
    const timeZone = spreadsheet.getSpreadsheetTimeZone();
    jams = buildJams(range.getDisplayValues(), range.getValues(), function () { return null; }, function (value, pattern) {
      return Utilities.formatDate(value, timeZone, pattern);
    }).jams;
    deleteJamTabAndRow_(spreadsheet, sheet, columns, services, '2099-01-03', names[2]);
    const after = sheet.getDataRange().getDisplayValues();
    if (after.length !== 2 || after[1][0] !== '2099-01-02') throw new Error('The edit check row was not deleted');
  } finally {
    clean();
  }
  const edited = jams && jams.length === 2 ? jams[0] : null;
  if (!edited || edited.date !== '2099-01-03' || edited.startTime !== '20:30' || edited.venue !== 'Prueba 2' || edited.status !== DRAFT_STATUS) {
    throw new Error('The edit check read back a different row');
  }
  return { ok: true };
}

/**
 * Self-cleaning proof of the two guards of D-29 on temporary tabs named `_prueba_lista_futura*` only (never
 * Jams or a real jam tab): on a Jams-shaped tab with two BORRADOR rows dated 2099-01-01 and 2099-01-02 the second
 * passes futureJamIn_ and fails upcomingJamIn_ (`jam_not_editable`), then a marker row is appended to a
 * temporary setlist tab with appendSetlistRow_ and read back with buildSetlist. Both tabs are deleted in
 * `finally`. A read-back that differs is an Error, so `internal_error`.
 */
function checkFutureSetlistWrite_(request, spreadsheet, services) {
  const names = [FUTURE_SETLIST_CHECK_TAB, FUTURE_SETLIST_CHECK_TAB + '_lista'];
  const clean = function () {
    names.forEach(function (name) {
      const tab = spreadsheet.getSheetByName(name);
      if (tab) spreadsheet.deleteSheet(tab);
    });
  };
  clean();
  const header = ['fecha', 'hora', 'lugar', 'estado'];
  const marker = { position: 1, songId: 'zz-prueba-lista-futura', title: '7/4', artist: 'Prueba', key: 'Bbm' };
  let rows;
  try {
    const jamsTab = spreadsheet.insertSheet(names[0]);
    jamsTab.getRange(1, 1, 3, 4).setValues([
      header,
      ['2099-01-01', '21:00', 'Prueba', DRAFT_STATUS],
      ['2099-01-02', '21:00', 'Prueba', DRAFT_STATUS],
    ]);
    const range = jamsTab.getDataRange();
    const timeZone = spreadsheet.getSpreadsheetTimeZone();
    const jams = buildJams(range.getDisplayValues(), range.getValues(), function () { return null; }, function (value, pattern) {
      return Utilities.formatDate(value, timeZone, pattern);
    }).jams;
    const today = todayIso_(spreadsheet, services);
    futureJamIn_(jams, '2099-01-02', today);
    let refused = false;
    try {
      upcomingJamIn_(jams, '2099-01-02', today);
    } catch (err) {
      if (err instanceof ContractError && err.code === 'jam_not_editable') refused = true;
      else throw err;
    }
    if (!refused) throw new Error('The upcoming guard accepted a held-back jam');
    const list = createSetlistTab_(spreadsheet, names[1]);
    appendSetlistRow_(list, marker);
    const written = list.getDataRange();
    rows = buildSetlist(written.getDisplayValues(), written.getValues(), names[1]);
  } finally {
    clean();
  }
  const first = rows && rows.length === 1 ? rows[0] : null;
  if (!first || first.songId !== marker.songId || first.title !== marker.title || first.key !== marker.key) {
    throw new Error('The future setlist check read back a different row');
  }
  return { ok: true };
}

/**
 * Throws unless `date` is on exactly one Jams row with a known estado and is unfinished (the
 * upcoming or a held-back jam). Unlike requireEditableJam_ it does not mind earlier future jams.
 * Returns `{ jam, jams, today }` (dates normalized through buildJams).
 */
function requireFutureJam_(spreadsheet, services, date) {
  const sheet = spreadsheet.getSheetByName(JAMS_TAB);
  if (!sheet) {
    throw new ContractError('missing_tab', 'The tab ' + JAMS_TAB + ' does not exist');
  }
  const timeZone = spreadsheet.getSpreadsheetTimeZone();
  const range = sheet.getDataRange();
  const jams = buildJams(range.getDisplayValues(), range.getValues(), function () { return null; }, function (value, pattern) {
    return Utilities.formatDate(value, timeZone, pattern);
  }).jams;
  return futureJamIn_(jams, date, todayIso_(spreadsheet, services));
}

/**
 * The decision of requireFutureJam_ over built jams: `date` is on exactly one row with a known estado and is
 * `today` or later. Pure, so checkFutureSetlistWrite can prove it on a temporary tab. Returns
 * `{ jam, jams, today }`.
 */
function futureJamIn_(jams, date, today) {
  const matches = jams.filter(function (jam) { return jam.date === date; });
  if (matches.length === 0) {
    throw new ContractError('unknown_jam', 'Jams has no row with the fecha ' + date);
  }
  if (matches.length > 1) {
    throw new ContractError('duplicate_date', 'Jams has the fecha ' + date + ' on more than one row');
  }
  const status = matches[0].status;
  const known = status === DRAFT_STATUS || status === CREATED_STATUS || status === PUBLISHED_STATUS;
  if (!known || jamFinished_(matches[0])) {
    throw new ContractError('jam_not_editable', 'The jam ' + date + ' is not a future jam');
  }
  return { jam: matches[0], jams: jams, today: today };
}

/** Finds the unique Jams row by normalized date without relying on a blank-row-skipping row index. */
function findJamRow_(sheet, columns, date, spreadsheet) {
  const range = sheet.getDataRange();
  const display = range.getDisplayValues();
  const raw = range.getValues();
  const formatDate = function (value, pattern) {
    return Utilities.formatDate(value, spreadsheet.getSpreadsheetTimeZone(), pattern);
  };
  const matches = [];
  for (let index = 1; index < display.length; index++) {
    const row = display[index] || [];
    if (isoDateCell((raw[index] || [])[columns.date], row[columns.date], formatDate) === date) {
      matches.push({ row: index + 1, status: textCell(row[columns.status]) });
    }
  }
  if (matches.length === 0) throw new ContractError('unknown_jam', 'Jams has no row with the fecha ' + date);
  if (matches.length > 1) throw new ContractError('duplicate_date', 'Jams has the fecha ' + date + ' on more than one row');
  return matches[0];
}

/** The statuses setJamStatus accepts, exactly as the Sheet spells them (no trimming, no case folding). */
var JAM_STATUSES_WRITABLE_ = [DRAFT_STATUS, CREATED_STATUS, PUBLISHED_STATUS];

/** Writes the one `estado` cell as text, flushes, and refuses success unless its value reads back. */
function writeJamStatus_(sheet, row, columns, services, status) {
  const cell = sheet.getRange(row, columns.status + 1);
  cell.setNumberFormat(PLAIN_TEXT_FORMAT);
  cell.setValue(status);
  services.flush();
  if (cell.getDisplayValues()[0][0] !== status) throw new Error('The ' + status + ' status did not read back');
}

/**
 * Groups the rows to renumber (sorted by position) into runs of consecutive sheet rows, keeping the
 * ascending order across runs. Rows below `deletedRow` have moved up by one. Each run is
 * `{ row, values }`, `values` the new `posicion` texts as a one-column grid.
 */
function positionRuns_(sorted, deletedRow) {
  const runs = [];
  let run = null;
  sorted.forEach(function (item) {
    const row = item.row > deletedRow ? item.row - 1 : item.row;
    if (run === null || row !== run.row + run.values.length) {
      run = { row: row, values: [] };
      runs.push(run);
    }
    run.values.push([String(item.position - 1)]);
  });
  return runs;
}

/** A `posicion` cell as a whole number of at least 1, read as the reads read it; null otherwise. */
function wholePosition_(raw) {
  const text = integerTextCell(raw);
  if (text === null || !/^\d+$/.test(text) || Number(text) < 1) {
    return null;
  }
  return Number(text);
}

/**
 * The 1-based sheet row of the one data row of `sheet` whose trimmed `id_tema` is `songId`, scanned
 * in `values` (the tab's display values, header first, mapped by `columns`). Throws
 * `song_not_in_setlist` when no row has it and `duplicate_song` when more than one does. Reads only;
 * shared by removeSong and setKey (user decision R1: a mutation finds its row by id, never by
 * position).
 */
function findSongRow_(sheet, columns, values, songId) {
  const matches = [];
  for (let r = 1; r < values.length; r++) {
    if (textCell((values[r] || [])[columns.songId]) === songId) {
      matches.push(r);
    }
  }
  if (matches.length === 0) {
    throw notInSetlist_(songId, sheet.getName());
  }
  if (matches.length > 1) {
    throw new ContractError('duplicate_song', songId + ' is on more than one row of ' + sheet.getName());
  }
  return matches[0] + 1;
}

function notInSetlist_(songId, tabName) {
  return new ContractError('song_not_in_setlist', songId + ' is not in the setlist of ' + tabName);
}

/**
 * A self-cleaning deploy check for removeSong's write path: creates the tab SETLIST_CHECK_TAB
 * (deleting a leftover first) with the jam tab header, appends three marker rows at 1, 2 and 3 with
 * addSong's function, removes the second with removeSong's function, reads the tab back with
 * buildSetlist and deletes it. Anything but the first marker at "1" and the third at "2" is an
 * Error, so `internal_error`, after the tab is deleted. Touches no other tab and is never listed by
 * a read.
 */
function checkSetlistRemove_(request, spreadsheet, services) {
  const leftover = spreadsheet.getSheetByName(SETLIST_CHECK_TAB);
  if (leftover) {
    spreadsheet.deleteSheet(leftover);
  }
  const stamp = new Date(services.now).toISOString();
  const markers = ['uno', 'dos', 'tres'].map(function (name, i) {
    return { position: i + 1, songId: 'zz-prueba-' + name, title: 'Prueba ' + name, artist: 'Prueba ' + stamp, key: 'A' };
  });
  const sheet = createSetlistTab_(spreadsheet, SETLIST_CHECK_TAB);
  let rows;
  try {
    markers.forEach(function (marker) {
      appendSetlistRow_(sheet, marker);
    });
    removeSetlistRow_(sheet, markers[1].songId);
    const range = sheet.getDataRange();
    rows = buildSetlist(range.getDisplayValues(), range.getValues(), SETLIST_CHECK_TAB);
  } finally {
    spreadsheet.deleteSheet(sheet);
  }
  const ok = rows.length === 2 &&
    rows[0].songId === markers[0].songId && rows[0].position === '1' &&
    rows[1].songId === markers[2].songId && rows[1].position === '2';
  if (!ok) {
    throw new Error('The setlist remove check read back different rows');
  }
  return { ok: true };
}

/**
 * Sets the key of one song of the upcoming jam's tab (`setKey`, a write action: under the lock).
 * Request `{ date, songId, key }`. Every check runs before anything is written, in this order (the
 * same codes and order as removeSong, plus `invalid_key`): `invalid_date`, `invalid_song`,
 * `invalid_key`, `unknown_jam` / `duplicate_date`, `jam_not_editable`, `song_not_in_setlist` (no
 * tab), `missing_header` / `duplicate_header`, `song_not_in_setlist` (no row with that trimmed
 * `id_tema`), `duplicate_song`. Then only that row's `tono` cell is written, as plain text, in the
 * spelling the admin picked. Catalogo, and so `tono_default`, is never opened (D-08). Answers
 * `{ ok }`.
 */
function setKey_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) {
    throw new ContractError('invalid_song', 'songId must be a lowercase slug such as sweet-little-angel');
  }
  const key = request.key;
  if (typeof key !== 'string' || !KEY_.test(key)) {
    throw new ContractError('invalid_key', 'key must be A-G, an optional # or b, and an optional m');
  }

  requireEditableJam_(spreadsheet, services, date);
  const sheet = spreadsheet.getSheetByName(date);
  if (!sheet) {
    throw notInSetlist_(songId, date);
  }
  const display = sheet.getDataRange().getDisplayValues();
  const columns = mapColumns(date, setlistSpecs_(), display.length > 0 ? display[0] : []);
  const row = findSongRow_(sheet, columns, display, songId);
  requireNotPlayed_(sheet, row, columns, songId);
  writeKeyCell_(sheet, row, columns, key);
  return { ok: true };
}

/** Writes `key` to the `tono` cell of sheet row `row` (1-based), plain text first, then the value. */
function writeKeyCell_(sheet, row, columns, key) {
  const cell = sheet.getRange(row, columns.key + 1);
  cell.setNumberFormat(PLAIN_TEXT_FORMAT);
  cell.setValue(key);
}

/** Adjusts only open slots, found by song id; validates every input before writing. */
function setSlotCount_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) {
    throw new ContractError('invalid_song', 'songId must be a lowercase slug');
  }
  const instrument = request.instrument;
  if (typeof instrument !== 'string' || !Object.prototype.hasOwnProperty.call(SLOT_COLUMNS_, instrument)) {
    throw new ContractError('invalid_instrument', 'instrument must be a default instrument');
  }
  const fields = SLOT_COLUMNS_[instrument];
  const count = request.count;
  if (typeof count !== 'number' || !Number.isInteger(count) || count < 0 || count > SLOT_CEILINGS_[instrument]) {
    throw new ContractError('invalid_count', 'count must be an integer from 0 to ' + SLOT_CEILINGS_[instrument]);
  }
  requireEditableJam_(spreadsheet, services, date);
  const sheet = spreadsheet.getSheetByName(date);
  if (!sheet) { throw notInSetlist_(songId, date); }
  const display = sheet.getDataRange().getDisplayValues();
  const columns = mapColumns(date, setlistSpecs_(), display.length > 0 ? display[0] : []);
  const row = findSongRow_(sheet, columns, display, songId);
  requireNotPlayed_(sheet, row, columns, songId);
  const changes = planSlotCount_(readSlotCells_(sheet, row, columns), fields, count);
  if (Object.keys(changes).some(function (field) { return columns[field] === undefined; })) {
    throw new ContractError('instrument_not_expandable', 'This jam tab has no column for that slot yet');
  }
  writeSlotCells_(sheet, row, columns, changes);
  return { ok: true, slots: withLegacySlotKeys_(readSlotCells_(sheet, row, columns)) };
}

/** Present column identities, in column order; shared with later assignment mutations. */
function presentSlotFields_(cells, fields) {
  return fields.filter(function (field) { return textCell(cells[field]) !== '-'; });
}

/** Pure plan: remove the last open columns, restore the first absent ones; never move a name. */
function planSlotCount_(cells, fields, count) {
  const present = presentSlotFields_(cells, fields);
  const changes = {};
  if (count < present.length) {
    const open = present.filter(function (field) { return textCell(cells[field]) === null; }).reverse();
    const needed = present.length - count;
    if (open.length < needed) {
      throw new ContractError('slot_filled', 'A slot has a musician; clear it before removing it');
    }
    open.slice(0, needed).forEach(function (field) { changes[field] = '-'; });
  } else if (count > present.length) {
    fields.filter(function (field) { return textCell(cells[field]) === '-'; })
      .slice(0, count - present.length).forEach(function (field) { changes[field] = ''; });
  }
  return changes;
}

/** Write only planned cells, plain text first. */
function writeSlotCells_(sheet, row, columns, changes) {
  Object.keys(changes).forEach(function (field) {
    const cell = sheet.getRange(row, columns[field] + 1);
    cell.setNumberFormat(PLAIN_TEXT_FORMAT);
    cell.setValue(changes[field]);
  });
}

/** Same trimmed display text / empty-to-null rule as the read path. */
function readSlotCells_(sheet, row, columns) {
  const display = sheet.getRange(row, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const cells = {};
  SLOT_FIELDS.forEach(function (spec) {
    cells[spec.field] = columns[spec.field] === undefined ? NOT_IN_LINEUP_ : textCell(display[columns[spec.field]]);
  });
  return cells;
}

/** Assigns a normalized name to a 1-based ordinal among active columns, never replacing a value. */
function assignSlotToRow_(sheet, row, columns, instrument, ordinal, name) {
  const fields = SLOT_COLUMNS_[instrument];
  const cells = readSlotCells_(sheet, row, columns);
  const active = presentSlotFields_(cells, fields);
  if (ordinal > active.length) {
    throw new ContractError('slot_not_in_lineup', 'The requested slot is not in this lineup');
  }
  const field = active[ordinal - 1];
  if (cells[field] !== null) {
    throw new ContractError('slot_taken', 'The requested slot already has a musician');
  }
  const cell = sheet.getRange(row, columns[field] + 1);
  cell.setNumberFormat(PLAIN_TEXT_FORMAT);
  cell.setValue(name);
  return { field: field };
}

/** Validates and normalizes a musician display name without changing existing read parsing. */
function normalizeMusicianName_(value) {
  if (typeof value !== 'string' || /[\u0000-\u001f\u007f-\u009f]/.test(value)) {
    throw new ContractError('invalid_name', 'name must be text');
  }
  const name = value.trim().replace(/\s+/g, ' ');
  if (name.length === 0 || name.length > 40 || /[;()]/.test(name) ||
      /^[=+\-@]/.test(name) || !/[\p{L}\p{N}]/u.test(name)) {
    throw new ContractError('invalid_name', 'name must be a plain musician name of at most 40 characters');
  }
  return name;
}

function normalizeExtraInstrument_(value) {
  if (typeof value !== 'string' || /[\u0000-\u001f\u007f-\u009f]/.test(value)) {
    throw new ContractError('invalid_extra', 'instrument must be text');
  }
  const instrument = value.trim().replace(/\s+/g, ' ');
  if (!instrument || instrument.length > 40 || /[;()]/.test(instrument) ||
      !/[\p{L}\p{N}]/u.test(instrument)) {
    throw new ContractError('invalid_extra', 'instrument must be at most 40 characters');
  }
  return instrument;
}

function parseExtraList_(cell) {
  return textCell(cell) === null ? [] : textCell(cell).split(';').map(function (raw) {
    const match = /^\s*(.*?)\s*\((.*?)\)\s*$/.exec(raw);
    if (!match || !match[1].trim() || !match[2].trim()) {
      throw new ContractError('invalid_extra', 'Otros contains a malformed entry');
    }
    return { name: match[1].trim(), instrument: match[2].trim() };
  });
}

function writeExtras_(sheet, row, columns, extras) {
  const value = extras.map(function (extra) { return extra.name + ' (' + extra.instrument + ')'; }).join('; ');
  const cell = sheet.getRange(row, columns.extraParticipants + 1);
  cell.setNumberFormat(PLAIN_TEXT_FORMAT);
  cell.setValue(value);
}

function removeExtraAt_(extras, ordinal, name, instrument) {
  const target = extras[ordinal - 1];
  if (!target || target.name !== name || target.instrument !== instrument) return false;
  extras.splice(ordinal - 1, 1);
  return true;
}

function appendExtra_(extras, name, instrument) {
  if (extras.length >= 20) throw new ContractError('extra_limit', 'Otros allows at most 20 entries');
  extras.push({ name: name, instrument: instrument });
}

function extraWriteContext_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) throw new ContractError('invalid_song', 'songId must be a lowercase slug');
  requireEditableJam_(spreadsheet, services, date);
  const sheet = spreadsheet.getSheetByName(date);
  if (!sheet) throw notInSetlist_(songId, date);
  const display = sheet.getDataRange().getDisplayValues();
  const columns = mapColumns(date, setlistSpecs_(), display.length > 0 ? display[0] : []);
  if (columns.extraParticipants === undefined || columns.extraParticipants === null) {
    throw new ContractError('missing_header', 'Otros header is required for extra participant edits');
  }
  const row = findSongRow_(sheet, columns, display, songId);
  requireNotPlayed_(sheet, row, columns, songId);
  return { date: date, songId: songId, sheet: sheet, columns: columns, row: row };
}

function addExtraParticipant_(request, spreadsheet, services) {
  const name = normalizeMusicianName_(request.name);
  const instrument = normalizeExtraInstrument_(request.instrument);
  const context = extraWriteContext_(request, spreadsheet, services);
  const display = context.sheet.getRange(context.row, context.columns.extraParticipants + 1).getDisplayValues()[0][0];
  const extras = parseExtraList_(display);
  appendExtra_(extras, name, instrument);
  writeExtras_(context.sheet, context.row, context.columns, extras);
  return { ok: true, schemaVersion: SCHEMA_VERSION, extras: extras };
}

function removeExtraParticipant_(request, spreadsheet, services) {
  const ordinal = request.ordinal;
  if (typeof ordinal !== 'number' || !Number.isInteger(ordinal) || ordinal < 1 || ordinal > 20) {
    throw new ContractError('invalid_extra', 'ordinal must be between 1 and 20');
  }
  const name = normalizeMusicianName_(request.expectedName);
  const instrument = normalizeExtraInstrument_(request.expectedInstrument);
  const context = extraWriteContext_(request, spreadsheet, services);
  const display = context.sheet.getRange(context.row, context.columns.extraParticipants + 1).getDisplayValues()[0][0];
  const extras = parseExtraList_(display);
  if (!removeExtraAt_(extras, ordinal, name, instrument)) {
    throw new ContractError('extra_changed', 'Otros changed; refresh before removing this entry');
  }
  writeExtras_(context.sheet, context.row, context.columns, extras);
  return { ok: true, schemaVersion: SCHEMA_VERSION, extras: extras };
}

/** Assigns one musician to an active slot in the upcoming jam. All rejection checks precede writes. */
function assignSlot_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) {
    throw new ContractError('invalid_song', 'songId must be a lowercase slug');
  }
  const instrument = request.instrument;
  if (typeof instrument !== 'string' || !Object.prototype.hasOwnProperty.call(SLOT_COLUMNS_, instrument)) {
    throw new ContractError('invalid_slot', 'instrument must identify a default instrument');
  }
  const ordinal = request.ordinal;
  if (typeof ordinal !== 'number' || !Number.isInteger(ordinal) || ordinal < 1 || ordinal > SLOT_COLUMNS_[instrument].length) {
    throw new ContractError('invalid_slot', 'ordinal must identify a default lineup slot');
  }
  const name = normalizeMusicianName_(request.name);
  requireEditableJam_(spreadsheet, services, date);
  const sheet = spreadsheet.getSheetByName(date);
  if (!sheet) { throw notInSetlist_(songId, date); }
  const display = sheet.getDataRange().getDisplayValues();
  const columns = mapColumns(date, setlistSpecs_(), display.length > 0 ? display[0] : []);
  const row = findSongRow_(sheet, columns, display, songId);
  requireNotPlayed_(sheet, row, columns, songId);
  const assigned = assignSlotToRow_(sheet, row, columns, instrument, ordinal, name);
  return { ok: true, column: SLOT_FIELDS.findIndex(function (spec) { return spec.field === assigned.field; }), name: name };
}

/** Clears one occupied active slot only when it still contains the caller's expected cached name. */
function clearSlot_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) {
    throw new ContractError('invalid_song', 'songId must be a lowercase slug');
  }
  const instrument = request.instrument;
  if (typeof instrument !== 'string' || !Object.prototype.hasOwnProperty.call(SLOT_COLUMNS_, instrument)) {
    throw new ContractError('invalid_slot', 'instrument must identify a default instrument');
  }
  const ordinal = request.ordinal;
  if (typeof ordinal !== 'number' || !Number.isInteger(ordinal) || ordinal < 1 || ordinal > SLOT_COLUMNS_[instrument].length) {
    throw new ContractError('invalid_slot', 'ordinal must identify a default lineup slot');
  }
  const expectedName = request.expectedName;
  if (typeof expectedName !== 'string' || expectedName.trim().length === 0 || /[\u0000-\u001f\u007f-\u009f]/.test(expectedName)) {
    throw new ContractError('invalid_name', 'expectedName must be non-blank text');
  }
  requireEditableJam_(spreadsheet, services, date);
  const sheet = spreadsheet.getSheetByName(date);
  if (!sheet) { throw notInSetlist_(songId, date); }
  const display = sheet.getDataRange().getDisplayValues();
  const columns = mapColumns(date, setlistSpecs_(), display.length > 0 ? display[0] : []);
  const row = findSongRow_(sheet, columns, display, songId);
  requireNotPlayed_(sheet, row, columns, songId);
  const cleared = clearSlotFromRow_(sheet, row, columns, instrument, ordinal, expectedName);
  return { ok: true, column: SLOT_FIELDS.findIndex(function (spec) { return spec.field === cleared.field; }), slots: withLegacySlotKeys_(readSlotCells_(sheet, row, columns)) };
}

/** Compare-and-clear by active U1 ordinal. Rejections never write to the Sheet. */
function clearSlotFromRow_(sheet, row, columns, instrument, ordinal, expectedName) {
  const fields = SLOT_COLUMNS_[instrument];
  const cells = readSlotCells_(sheet, row, columns);
  const active = presentSlotFields_(cells, fields);
  if (ordinal > active.length) {
    throw new ContractError('slot_not_in_lineup', 'The requested slot is not in this lineup');
  }
  const field = active[ordinal - 1];
  if (cells[field] === null) {
    throw new ContractError('slot_empty', 'The requested slot is already open');
  }
  if (cells[field] !== expectedName.trim()) {
    throw new ContractError('slot_changed', 'The requested slot has a different musician');
  }
  const cell = sheet.getRange(row, columns[field] + 1);
  cell.setNumberFormat(PLAIN_TEXT_FORMAT);
  cell.setValue('');
  return { field: field };
}

/**
 * Validates and normalizes a song title or artist: plain text, trimmed, whitespace runs collapsed,
 * 1 to MAX_SONG_TEXT_LENGTH_ characters, not starting like a formula, with at least one letter or
 * digit (a non-empty slug). Throws ContractError `code` otherwise.
 */
function normalizeSongText_(value, code) {
  const label = code.replace('invalid_', '');
  if (typeof value !== 'string' || /[\u0000-\u001f\u007f-\u009f]/.test(value)) {
    throw new ContractError(code, label + ' must be plain text');
  }
  const text = value.trim().replace(/\s+/g, ' ');
  if (text.length === 0 || text.length > MAX_SONG_TEXT_LENGTH_ || /^[=+\-@]/.test(text) || songSlug_(text) === '') {
    throw new ContractError(code, label + ' must be a plain name of at most ' + MAX_SONG_TEXT_LENGTH_ + ' characters with a letter or digit');
  }
  return text;
}

/** The slug of a text: NFD, accents dropped, lowercase, runs outside [a-z0-9] become one `-`, trimmed. */
function songSlug_(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The song fields of a request, validated in the order title, artist, key. */
function songFieldsFromRequest_(request) {
  const title = normalizeSongText_(request.title, 'invalid_title');
  const artist = normalizeSongText_(request.artist, 'invalid_artist');
  if (typeof request.defaultKey !== 'string' || !KEY_.test(request.defaultKey)) {
    throw new ContractError('invalid_key', 'defaultKey must be a key such as A, Bm or F#');
  }
  return { title: title, artist: artist, defaultKey: request.defaultKey };
}

/** The Catalogo tab, its mapped columns and its display rows; missing_tab and the header codes otherwise. */
function openCatalog_(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(CATALOG_TAB);
  if (!sheet) {
    throw new ContractError('missing_tab', 'The tab ' + CATALOG_TAB + ' does not exist');
  }
  const rows = sheet.getDataRange().getDisplayValues();
  return { sheet: sheet, rows: rows, columns: catalogColumns_(rows.length > 0 ? rows[0] : []) };
}

/** The unique Catalogo row of `id` (trimmed match): `{ row, cells }`; unknown_song or duplicate_id otherwise. */
function findCatalogRow_(rows, columns, id) {
  const matches = [];
  for (let index = 1; index < rows.length; index++) {
    if (textCell((rows[index] || [])[columns.id]) === id) matches.push({ row: index + 1, cells: rows[index] });
  }
  if (matches.length === 0) throw new ContractError('unknown_song', id + ' is not on a Catalogo row');
  if (matches.length > 1) throw new ContractError('duplicate_id', id + ' is on more than one Catalogo row');
  return matches[0];
}

/** Throws song_exists when another row (not `exceptRow`) has the same title slug and artist slug. */
function requireNewSong_(rows, columns, fields, exceptRow) {
  const title = songSlug_(fields.title);
  const artist = songSlug_(fields.artist);
  for (let index = 1; index < rows.length; index++) {
    if (index + 1 === exceptRow) continue;
    const cells = rows[index] || [];
    const otherTitle = textCell(cells[columns.title]);
    const otherArtist = textCell(cells[columns.artist]);
    if (otherTitle !== null && otherArtist !== null && songSlug_(otherTitle) === title && songSlug_(otherArtist) === artist) {
      throw new ContractError('song_exists', 'Catalogo already has ' + fields.title + ' by ' + fields.artist);
    }
  }
}

/** Every id a new song may not take: all Catalogo id cells and every id_tema of the tab of each Jams date. */
function takenSongIds_(spreadsheet, catalogRows, columns) {
  const taken = {};
  for (let index = 1; index < catalogRows.length; index++) {
    const id = textCell((catalogRows[index] || [])[columns.id]);
    if (id !== null) taken[id] = true;
  }
  const jamsSheet = spreadsheet.getSheetByName(JAMS_TAB);
  if (!jamsSheet) return taken;
  const timeZone = spreadsheet.getSpreadsheetTimeZone();
  const range = jamsSheet.getDataRange();
  const jams = buildJams(range.getDisplayValues(), range.getValues(), function () { return null; }, function (value, pattern) {
    return Utilities.formatDate(value, timeZone, pattern);
  }).jams;
  jams.forEach(function (jam) {
    const tab = jam.date === null ? null : spreadsheet.getSheetByName(jam.date);
    if (!tab) return;
    const display = tab.getDataRange().getDisplayValues();
    const header = display.length > 0 ? display[0].map(function (cell) { return String(cell).trim(); }) : [];
    const column = header.indexOf('id_tema');
    if (column < 0) return;
    for (let index = 1; index < display.length; index++) {
      const id = textCell((display[index] || [])[column]);
      if (id !== null) taken[id] = true;
    }
  });
  return taken;
}

/** The first free id: slug(title), then slug(title)-slug(artist), then that plus -2, -3, ... */
function newSongId_(fields, taken) {
  const base = songSlug_(fields.title);
  if (!taken[base]) return base;
  const withArtist = base + '-' + songSlug_(fields.artist);
  if (!taken[withArtist]) return withArtist;
  let n = 2;
  while (taken[withArtist + '-' + n]) n++;
  return withArtist + '-' + n;
}

/** Throws unless the Catalogo row `row` reads back as `song` (display values). */
function verifyCatalogSong_(sheet, row, columns, song) {
  const width = sheet.getDataRange().getDisplayValues()[0].length;
  const cells = sheet.getRange(row, 1, 1, width).getDisplayValues()[0];
  if (textCell(cells[columns.id]) !== song.id || textCell(cells[columns.title]) !== song.title ||
      textCell(cells[columns.artist]) !== song.artist || textCell(cells[columns.defaultKey]) !== song.defaultKey) {
    throw new Error('The Catalogo row did not read back');
  }
}

/** Writes one Catalogo row after the last row: id, titulo, artista and tono_default only, as text, then reads it back. */
function appendCatalogRow_(sheet, columns, song, services) {
  const row = sheet.getLastRow() + 1;
  const wanted = [
    [columns.id, song.id],
    [columns.title, song.title],
    [columns.artist, song.artist],
    [columns.defaultKey, song.defaultKey],
  ];
  wanted.forEach(function (item) { sheet.getRange(row, item[0] + 1).setNumberFormat(PLAIN_TEXT_FORMAT); });
  wanted.forEach(function (item) { sheet.getRange(row, item[0] + 1).setValue(item[1]); });
  services.flush();
  verifyCatalogSong_(sheet, row, columns, song);
  return row;
}

/** Writes `[{column, value}]` into one Catalogo row as text and reads each cell back (same writer as Jams cells). */
function writeCatalogCells_(sheet, row, services, changes) {
  writeJamCells_(sheet, row, services, changes);
}

/** Deletes the Catalogo row `row` of `id`, flushes, and throws unless the id is gone. */
function deleteCatalogRow_(sheet, columns, services, row, id) {
  sheet.deleteRow(row);
  services.flush();
  const rows = sheet.getDataRange().getDisplayValues();
  for (let index = 1; index < rows.length; index++) {
    if (textCell((rows[index] || [])[columns.id]) === id) throw new Error('The Catalogo row of ' + id + ' was not deleted');
  }
}

/**
 * Adds a song (admin-catalog-tab, D-30). Refusals before any write, in order: invalid_title, invalid_artist,
 * invalid_key, missing_tab, header codes, song_exists. The id is generated here (never taken from the request).
 */
function createSong_(request, spreadsheet, services) {
  const fields = songFieldsFromRequest_(request);
  const catalog = openCatalog_(spreadsheet);
  requireNewSong_(catalog.rows, catalog.columns, fields, -1);
  const id = newSongId_(fields, takenSongIds_(spreadsheet, catalog.rows, catalog.columns));
  const song = { id: id, title: fields.title, artist: fields.artist, defaultKey: fields.defaultKey };
  appendCatalogRow_(catalog.sheet, catalog.columns, song, services);
  return { ok: true, song: song };
}

/**
 * Edits the title, artist and default key of a song (all required). Refusals before any write: invalid_song,
 * the three field codes, missing_tab, header codes, unknown_song, duplicate_id, song_exists. Equal values answer
 * `changed: false` with no write; otherwise only the changed cells are written and read back.
 */
function updateSong_(request, spreadsheet, services) {
  if (typeof request.id !== 'string' || !SONG_ID_.test(request.id)) {
    throw new ContractError('invalid_song', 'id must be a song id');
  }
  const fields = songFieldsFromRequest_(request);
  const catalog = openCatalog_(spreadsheet);
  const found = findCatalogRow_(catalog.rows, catalog.columns, request.id);
  requireNewSong_(catalog.rows, catalog.columns, fields, found.row);
  const columns = catalog.columns;
  const changes = [];
  if (textCell(found.cells[columns.title]) !== fields.title) changes.push({ column: columns.title, value: fields.title });
  if (textCell(found.cells[columns.artist]) !== fields.artist) changes.push({ column: columns.artist, value: fields.artist });
  if (textCell(found.cells[columns.defaultKey]) !== fields.defaultKey) changes.push({ column: columns.defaultKey, value: fields.defaultKey });
  const song = { id: request.id, title: fields.title, artist: fields.artist, defaultKey: fields.defaultKey };
  if (changes.length === 0) return { ok: true, song: song, changed: false };
  writeCatalogCells_(catalog.sheet, found.row, services, changes);
  return { ok: true, song: song, changed: true };
}

/**
 * Deletes a song. Refusals before any write: invalid_song, missing_tab, header codes, unknown_song,
 * duplicate_id, then song_in_future_jam (the message lists the dates; an unreadable future tab refuses with its
 * header code). The row is deleted and verified gone.
 */
function deleteSong_(request, spreadsheet, services) {
  if (typeof request.id !== 'string' || !SONG_ID_.test(request.id)) {
    throw new ContractError('invalid_song', 'id must be a song id');
  }
  const catalog = openCatalog_(spreadsheet);
  const found = findCatalogRow_(catalog.rows, catalog.columns, request.id);
  const dates = futureJamsWithSong_(spreadsheet, services, request.id);
  if (dates.length > 0) {
    throw new ContractError('song_in_future_jam', request.id + ' is in the setlist of ' + dates.join(', '));
  }
  deleteCatalogRow_(catalog.sheet, catalog.columns, services, found.row, request.id);
  return { ok: true, id: request.id };
}

/** The dates of every future jam (known estado, today or later) whose tab has a row with `id_tema` = `id`. */
function futureJamsWithSong_(spreadsheet, services, id) {
  const sheet = spreadsheet.getSheetByName(JAMS_TAB);
  if (!sheet) {
    throw new ContractError('missing_tab', 'The tab ' + JAMS_TAB + ' does not exist');
  }
  const timeZone = spreadsheet.getSpreadsheetTimeZone();
  const range = sheet.getDataRange();
  const jams = buildJams(range.getDisplayValues(), range.getValues(), function () { return null; }, function (value, pattern) {
    return Utilities.formatDate(value, timeZone, pattern);
  }).jams;
  const dates = [];
  jams.forEach(function (jam) {
    const known = jam.status === DRAFT_STATUS || jam.status === CREATED_STATUS || jam.status === PUBLISHED_STATUS;
    if (!known || jam.date === null || !POST_ISO_DATE_.test(jam.date) || jamFinished_(jam)) return;
    const tab = spreadsheet.getSheetByName(jam.date);
    if (!tab) return;
    const tabRange = tab.getDataRange();
    const rows = buildSetlist(tabRange.getDisplayValues(), tabRange.getValues(), jam.date);
    if (rows.some(function (row) { return row.songId === id; })) dates.push(jam.date);
  });
  return dates;
}

/** Self-cleaning proof that a Catalogo row can be appended, edited, read and deleted, on `_prueba_catalogo` only. */
function checkCatalogWrite_(request, spreadsheet, services) {
  const leftover = spreadsheet.getSheetByName(CATALOG_CHECK_TAB);
  if (leftover) spreadsheet.deleteSheet(leftover);
  const sheet = spreadsheet.insertSheet(CATALOG_CHECK_TAB);
  const header = CATALOG_FIELDS.map(function (spec) { return spec.header; });
  sheet.getRange(1, 1, 2, header.length).setValues([header, ['zz-prueba-base', 'Base', 'Prueba', 'A', '', '', '', '']]);
  const columns = catalogColumns_(header);
  let songs;
  try {
    const marker = { id: 'zz-prueba-catalogo', title: '7/4', artist: 'Prueba', defaultKey: 'Bbm' };
    const row = appendCatalogRow_(sheet, columns, marker, services);
    writeCatalogCells_(sheet, row, services, [{ column: columns.defaultKey, value: CHECK_KEY_ }]);
    const range = sheet.getDataRange();
    songs = buildCatalog(range.getDisplayValues(), range.getValues()).songs;
    deleteCatalogRow_(sheet, columns, services, row, marker.id);
  } finally {
    spreadsheet.deleteSheet(sheet);
  }
  const added = songs && songs.length === 2 ? songs[1] : null;
  if (!added || added.id !== 'zz-prueba-catalogo' || added.title !== '7/4' || added.defaultKey !== CHECK_KEY_) {
    throw new Error('The catalog write check read back a different row');
  }
  return { ok: true };
}

/** Today in the spreadsheet's time zone, as YYYY-MM-DD: the zone the admin's dates are typed in. */
function todayIso_(spreadsheet, services) {
  return Utilities.formatDate(new Date(services.now), spreadsheet.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
}

/** True for YYYY-MM-DD naming a real calendar day (2026-02-30 is not). */
function isCalendarDate_(text) {
  if (!POST_ISO_DATE_.test(text)) {
    return false;
  }
  const parts = text.split('-').map(Number);
  const day = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return day.getUTCFullYear() === parts[0] && day.getUTCMonth() === parts[1] - 1 && day.getUTCDate() === parts[2];
}

/**
 * Throws unless `date` is on exactly one Jams row and that jam is the upcoming one: a known status,
 * unfinished, and no earlier unfinished jam with a known status.
 * Dates go through buildJams, so they are normalized as the reads normalize them; no jam tab is
 * opened here.
 */
function requireEditableJam_(spreadsheet, services, date) {
  const sheet = spreadsheet.getSheetByName(JAMS_TAB);
  if (!sheet) {
    throw new ContractError('missing_tab', 'The tab ' + JAMS_TAB + ' does not exist');
  }
  const timeZone = spreadsheet.getSpreadsheetTimeZone();
  const formatDate = function (value, pattern) {
    return Utilities.formatDate(value, timeZone, pattern);
  };
  const noTab = function () {
    return null;
  };
  const range = sheet.getDataRange();
  const jams = buildJams(range.getDisplayValues(), range.getValues(), noTab, formatDate).jams;
  upcomingJamIn_(jams, date, todayIso_(spreadsheet, services));
}

/**
 * The decision of requireEditableJam_ over built jams: `date` is on exactly one row and that jam is the
 * upcoming one (a known estado, unfinished, no earlier unfinished known-estado jam). Pure.
 */
function upcomingJamIn_(jams, date, today) {
  const matches = jams.filter(function (jam) {
    return jam.date === date;
  });
  if (matches.length === 0) {
    throw new ContractError('unknown_jam', 'Jams has no row with the fecha ' + date);
  }
  if (matches.length > 1) {
    throw new ContractError('duplicate_date', 'Jams has the fecha ' + date + ' on more than one row');
  }
  const known = function (jam) {
    return jam.status === DRAFT_STATUS || jam.status === CREATED_STATUS || jam.status === PUBLISHED_STATUS;
  };
  const earlier = jams.some(function (jam) {
    return known(jam) && jam.date !== null && POST_ISO_DATE_.test(jam.date) && !jamFinished_(jam) && jam.date < date;
  });
  if (!known(matches[0]) || jamFinished_(matches[0]) || earlier) {
    throw new ContractError('jam_not_editable', 'The jam ' + date + ' is not the upcoming jam');
  }
}

/** Explicit, idempotent completion of the current jam, guarded and locked by handlePost. */
function finishJam_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a real YYYY-MM-DD date');
  }
  const jams = readAllJams_(spreadsheet).jams;
  const matches = jams.filter(function (jam) { return jam.date === date; });
  if (matches.length !== 1) {
    throw new ContractError(matches.length ? 'duplicate_date' : 'unknown_jam', 'Expected one jam');
  }
  if (jamFinished_(matches[0])) return { ok: true, date: date, finished: true, changed: false };
  requireEditableJam_(spreadsheet, services, date);
  return writeJamCompletion_(spreadsheet, services, date, true);
}

/** Restore a finished jam only when there is no other current jam, including a hidden draft. */
function restoreJam_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a real YYYY-MM-DD date');
  }
  const jams = readAllJams_(spreadsheet).jams;
  const matches = jams.filter(function (jam) { return jam.date === date; });
  if (matches.length !== 1) {
    throw new ContractError(matches.length ? 'duplicate_date' : 'unknown_jam', 'Expected one jam');
  }
  const known = function (jam) { return JAM_STATUSES_WRITABLE_.indexOf(jam.status) !== -1; };
  if (!known(matches[0]) || jams.some(function (jam) { return jam.date !== date && known(jam) && !jamFinished_(jam); })) {
    throw new ContractError('jam_not_editable', 'Another current jam exists or the target status is invalid');
  }
  if (!jamFinished_(matches[0])) return { ok: true, date: date, finished: false, changed: false };
  return writeJamCompletion_(spreadsheet, services, date, false);
}

function writeJamCompletion_(spreadsheet, services, date, finished) {
  const sheet = spreadsheet.getSheetByName(JAMS_TAB);
  const rows = sheet.getDataRange().getDisplayValues();
  const columns = mapColumns(JAMS_TAB, JAMS_FIELDS, rows[0]);
  const target = findJamRow_(sheet, columns, date, spreadsheet);
  let column = columns.finished;
  if (column === undefined) {
    column = rows[0].length;
    sheet.insertColumnAfter(column);
    const header = sheet.getRange(1, column + 1);
    header.setNumberFormat('@');
    header.setValue('finalizada');
    services.flush();
    if (header.getDisplayValues()[0][0] !== 'finalizada') throw new Error('Completion header did not read back');
  }
  const cell = sheet.getRange(target.row, column + 1);
  cell.setNumberFormat('@');
  const marker = finished ? 'SI' : 'NO';
  cell.setValue(marker);
  services.flush();
  if (cell.getDisplayValues()[0][0] !== marker) throw new Error('Completion did not read back');
  return { ok: true, date: date, finished: finished, changed: true };
}

/**
 * The catalog row of `songId`: it must be on exactly one row (matched by trimmed id) with a title
 * and an artist, or `unknown_song`. Only the id, title and artist are used; `tono_default` is never
 * read for the setlist (D-08).
 */
function catalogSong_(spreadsheet, songId) {
  const sheet = spreadsheet.getSheetByName(CATALOG_TAB);
  if (!sheet) {
    throw new ContractError('missing_tab', 'The tab ' + CATALOG_TAB + ' does not exist');
  }
  const rows = sheet.getDataRange().getDisplayValues();
  const columns = catalogColumns_(rows.length > 0 ? rows[0] : []);
  const matches = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r] || [];
    if (textCell(row[columns.id]) === songId) {
      matches.push({ title: textCell(row[columns.title]), artist: textCell(row[columns.artist]) });
    }
  }
  if (matches.length !== 1 || matches[0].title === null || matches[0].artist === null) {
    throw new ContractError('unknown_song', songId + ' is not on exactly one Catalogo row with a titulo and an artista');
  }
  return matches[0];
}

/** 1 + the largest posicion that is a whole number; invalid cells are ignored. */
function nextPosition_(rows) {
  let max = 0;
  rows.forEach(function (row) {
    if (row.position !== null && /^\d+$/.test(row.position)) {
      max = Math.max(max, Number(row.position));
    }
  });
  return max + 1;
}

/** The jam tab specs in documented order: the five setlist columns, the eighteen slots, Otros, tocado. */
function setlistSpecs_() {
  return SETLIST_FIELDS.concat(SLOT_FIELDS, [EXTRA_FIELD, PLAYED_FIELD]);
}

/** Inserts the tab `name` with the jam tab header row: 21 columns, the 14 slot columns the ceilings allow. */
function createSetlistTab_(spreadsheet, name) {
  const headers = setlistSpecs_().filter(function (spec) {
    return NOT_CREATED_SLOT_FIELDS_.indexOf(spec.field) < 0;
  }).map(function (spec) {
    return spec.header;
  });
  const sheet = spreadsheet.insertSheet(name);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  return sheet;
}

/** A new song's starting cell: `-` for a slot beyond the default lineup, empty (open) otherwise. */
function newSongCell_(field) {
  return BEYOND_DEFAULT_SLOT_FIELDS_.indexOf(field) >= 0 ? NOT_IN_LINEUP_ : '';
}

/**
 * Appends `song` on the row after the last one, in the mapped columns only (the tab's own column
 * order, found by header as the reads find it). Each cell is set to plain text before its value is
 * written, so Sheets keeps a title such as 7/4 as text. Default slots and Otros are written empty: open; slots beyond the default are written `-`. A column the tab lacks (a 14-column tab has no Batería 2) is skipped.
 */
function appendSetlistRow_(sheet, song) {
  const specs = setlistSpecs_();
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const columns = mapColumns(sheet.getName(), specs, header);
  const values = { position: String(song.position), songId: song.songId, title: song.title, artist: song.artist, key: song.key };
  const row = sheet.getLastRow() + 1;
  const cells = [];
  specs.forEach(function (spec) {
    const col = columns[spec.field];
    if (col === undefined) {
      return;
    }
    cells.push({ column: col + 1, value: Object.prototype.hasOwnProperty.call(values, spec.field) ? values[spec.field] : newSongCell_(spec.field) });
  });
  cells.sort(function (a, b) { return a.column - b.column; });
  let run = [];
  function flush() {
    if (run.length === 0) return;
    const range = sheet.getRange(row, run[0].column, 1, run.length);
    range.setNumberFormat(PLAIN_TEXT_FORMAT);
    range.setValues([run.map(function (cell) { return cell.value; })]);
    run = [];
  }
  cells.forEach(function (cell) {
    if (run.length > 0 && cell.column !== run[run.length - 1].column + 1) flush();
    run.push(cell);
  });
  flush();
}

/**
 * Throws `song_played` when the `tocado` cell of sheet row `row` (1-based) says the song was played
 * (isPlayedText_). A tab without the column has nothing played. Called after findSongRow_ and before the
 * first write of every action that edits or removes a row; moveSong and addSong never call it
 * (song-played-state, D-31).
 */
function requireNotPlayed_(sheet, row, columns, songId) {
  if (columns.played === undefined) {
    return;
  }
  if (isPlayedText_(sheet.getRange(row, columns.played + 1).getDisplayValues()[0][0])) {
    throw new ContractError('song_played', songId + ' was already played; unmark it to change it');
  }
}

/**
 * Writes the `tocado` cell of sheet row `row`: `sí` when played, empty otherwise, plain text first. A tab
 * without the column gets the header `tocado` in the first column after the last one when marking (played
 * true) and nothing is written when unmarking. Returns the 0-based column of the cell, or undefined when
 * nothing was written.
 */
function writePlayedCell_(sheet, row, columns, played) {
  let column = columns.played;
  if (column === undefined) {
    if (!played) {
      return undefined;
    }
    column = sheet.getLastColumn();
    const header = sheet.getRange(1, column + 1);
    header.setNumberFormat(PLAIN_TEXT_FORMAT);
    header.setValue(PLAYED_FIELD.header);
  }
  const cell = sheet.getRange(row, column + 1);
  cell.setNumberFormat(PLAIN_TEXT_FORMAT);
  cell.setValue(played ? 'sí' : '');
  return column;
}

/**
 * Marks or unmarks one song of the upcoming jam as played (`setSongPlayed`, D-31). Request
 * `{ date, songId, played }`. Checks before any write, in order: `invalid_date`, `invalid_song`,
 * `invalid_played` (not a JSON boolean), `unknown_jam` / `duplicate_date`, `jam_not_editable`,
 * `song_not_in_setlist` (no tab), `missing_header` / `duplicate_header`, `song_not_in_setlist` /
 * `duplicate_song`. The value already stored answers `changed: false` with no write. Otherwise it writes,
 * reads the cell back and answers `{ schemaVersion, ok, played, changed: true }`.
 */
function setSongPlayed_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a YYYY-MM-DD calendar date');
  }
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) {
    throw new ContractError('invalid_song', 'songId must be a lowercase slug such as sweet-little-angel');
  }
  const played = request.played;
  if (typeof played !== 'boolean') {
    throw new ContractError('invalid_played', 'played must be true or false');
  }
  requireEditableJam_(spreadsheet, services, date);
  const sheet = spreadsheet.getSheetByName(date);
  if (!sheet) {
    throw notInSetlist_(songId, date);
  }
  const display = sheet.getDataRange().getDisplayValues();
  const columns = mapColumns(date, setlistSpecs_(), display.length > 0 ? display[0] : []);
  const row = findSongRow_(sheet, columns, display, songId);
  const current = columns.played !== undefined && isPlayedText_(textCell((display[row - 1] || [])[columns.played]));
  if (current === played) {
    return { schemaVersion: SCHEMA_VERSION, ok: true, played: played, changed: false };
  }
  const column = writePlayedCell_(sheet, row, columns, played);
  const stored = isPlayedText_(sheet.getRange(row, column + 1).getDisplayValues()[0][0]);
  if (stored !== played) {
    throw new Error('The played cell read back a different value');
  }
  return { schemaVersion: SCHEMA_VERSION, ok: true, played: played, changed: true };
}

/**
 * The deploy proof of the played guard, one step of checkSetlistWrite on its temporary tab: marks the
 * marker played with writePlayedCell_, requires requireNotPlayed_ to throw `song_played`, unmarks it and
 * requires the guard to pass.
 */
function checkPlayedGuard_(sheet, row, columns, songId) {
  writePlayedCell_(sheet, row, columns, true);
  let refused = false;
  try {
    requireNotPlayed_(sheet, row, columns, songId);
  } catch (err) {
    refused = err instanceof ContractError && err.code === 'song_played';
  }
  if (!refused) {
    throw new Error('The played check did not refuse a played marker');
  }
  writePlayedCell_(sheet, row, columns, false);
  requireNotPlayed_(sheet, row, columns, songId);
}

function adminSetlistError_(code, message) {
  return { code: code, message: message };
}

/**
 * True when `submitted` is a string exactly equal (case-sensitive) to the trimmed passphrase in
 * Config. The stored value is read first, so an unset passphrase rejects every attempt with
 * `passphrase_not_set` and a blank submission can never match a blank cell.
 */
function passphraseMatches_(spreadsheet, submitted) {
  const stored = readPassphrase_(spreadsheet);
  return typeof submitted === 'string' && submitted === stored;
}

/**
 * The trimmed passphrase from the Config tab. Fails closed: a missing tab, missing headers, a
 * missing row or a blank value is `passphrase_not_set`. Messages never include the value.
 */
function readPassphrase_(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(CONFIG_TAB);
  if (!sheet) {
    throw notSet_();
  }
  const rows = sheet.getDataRange().getDisplayValues();
  if (rows.length === 0) {
    throw notSet_();
  }
  let columns;
  try {
    columns = mapColumns(CONFIG_TAB, CONFIG_COLUMNS, rows[0]);
  } catch (err) {
    if (err instanceof ContractError) {
      throw notSet_();
    }
    throw err;
  }
  for (let i = 1; i < rows.length; i++) {
    const key = String(rows[i][columns.key] === undefined ? '' : rows[i][columns.key]).trim();
    if (key === PASSPHRASE_KEY) {
      const value = String(rows[i][columns.value] === undefined ? '' : rows[i][columns.value]).trim();
      if (value === '') {
        throw notSet_();
      }
      return value;
    }
  }
  throw notSet_();
}

/**
 * The error envelope, as Code.js builds it. Kept here because Code.js does not export its own
 * helpers to the Node tests and this file must not need Code.js to change.
 */
function postErrorBody_(code, message) {
  return { schemaVersion: SCHEMA_VERSION, error: { code: code, message: message } };
}

function postErrorMessage_(err) {
  if (err && typeof err.message === 'string') {
    return err.message;
  }
  return String(err);
}

function notSet_() {
  return new ContractError('passphrase_not_set', 'No admin passphrase is set');
}

if (typeof module !== 'undefined') {
  module.exports = {
    ACTIONS,
    CATALOG_CHECK_TAB,
    CREATE_JAM_CHECK_TAB,
    FUTURE_SETLIST_CHECK_TAB,
    JAM_EDIT_CHECK_TAB,
    PUBLISH_CHECK_TAB,
    SETLIST_CHECK_TAB,
    WRITE_CHECK_TAB,
    doPost,
    handlePost,
    passphraseMatches_,
    readPassphrase_,
    requirePassphrase_,
    songSlug_,
  };
}

/** Cache key prefix, TTL and holder ceiling of the advisory presence (D-32). */
var PRESENCE_KEY_PREFIX_ = 'presence_';
var PRESENCE_TTL_MS_ = 120000;
var PRESENCE_TTL_SECONDS_ = 120;
var PRESENCE_MAX_HOLDERS_ = 10;
var PRESENCE_HOLDER_ = /^[A-Za-z0-9-]{16,64}$/;

/** The live holders of a cache value: unparseable or non-object reads as empty, expired entries are dropped. */
function readPresence_(raw, now) {
  let parsed = {};
  try {
    parsed = raw === null || raw === undefined ? {} : JSON.parse(raw);
  } catch (ignored) {
    parsed = {};
  }
  const live = {};
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return live;
  }
  Object.keys(parsed).forEach(function (holder) {
    const expiresAt = parsed[holder];
    if (typeof expiresAt === 'number' && isFinite(expiresAt) && expiresAt > now) {
      live[holder] = expiresAt;
    }
  });
  return live;
}

/**
 * Announces (or, with `leaving: true`, releases) the presence of one admin on one song (`announcePresence`, D-32).
 * Request `{ date, songId, holder, leaving? }`. Validates in order `invalid_date`, `invalid_song`, `invalid_holder`
 * before touching the cache. Answers `{ ok: true, others }`, the count of other live holders. Advisory only: no
 * lock (so two announces in the same instant may lose one entry; the next heartbeat restores it), no Sheet
 * access, nothing refused because of it.
 */
function announcePresence_(request, spreadsheet, services) {
  const date = request.date;
  if (typeof date !== 'string' || !isCalendarDate_(date)) {
    throw new ContractError('invalid_date', 'date must be a real calendar day, YYYY-MM-DD');
  }
  const songId = request.songId;
  if (typeof songId !== 'string' || !SONG_ID_.test(songId)) {
    throw new ContractError('invalid_song', 'songId must be a lowercase slug');
  }
  const holder = request.holder;
  if (typeof holder !== 'string' || !PRESENCE_HOLDER_.test(holder)) {
    throw new ContractError('invalid_holder', 'holder must be 16 to 64 letters, digits or hyphens');
  }
  const now = services.now;
  const key = PRESENCE_KEY_PREFIX_ + date + '_' + songId;
  const live = readPresence_(services.cache.get(key), now);
  const others = Object.keys(live).filter(function (id) {
    return id !== holder;
  }).length;
  if (request.leaving === true) {
    delete live[holder];
  } else {
    live[holder] = now + PRESENCE_TTL_MS_;
  }
  const kept = Object.keys(live).sort(function (a, b) {
    return live[b] - live[a];
  }).slice(0, PRESENCE_MAX_HOLDERS_);
  if (kept.length === 0) {
    services.cache.remove(key);
  } else {
    const next = {};
    kept.forEach(function (id) {
      next[id] = live[id];
    });
    services.cache.put(key, JSON.stringify(next), PRESENCE_TTL_SECONDS_);
  }
  return { ok: true, others: others };
}
