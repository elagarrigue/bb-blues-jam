package com.bbbjam.feature.pastjams

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import com.bbbjam.core.data.DataFailure
import com.bbbjam.core.data.admin.AdminSession
import com.bbbjam.core.data.jams.JamCalendar
import com.bbbjam.core.data.jams.JamsRepository
import com.bbbjam.core.data.jams.JamsSnapshot
import com.bbbjam.core.model.Jam
import com.bbbjam.core.model.JamStatus
import com.bbbjam.core.model.Setlist
import com.bbbjam.core.ui.presenter.EventHandler
import com.bbbjam.core.ui.presenter.Presenter
import com.bbbjam.core.ui.state.EmptyStateUiModel
import com.bbbjam.core.ui.state.PullRefreshUiModel
import com.bbbjam.core.ui.state.listError
import com.bbbjam.core.ui.state.stalenessNotice
import com.bbbjam.core.ui.text.UiText
import com.bbbjam.feature.pastjams.admin.JamsAdminState
import com.bbbjam.feature.pastjams.admin.JamsAdminUiModel
import com.bbbjam.feature.pastjams.admin.JamsAdminWrites
import com.bbbjam.feature.pastjams.admin.rememberJamsAdminState
import com.bbbjam.feature.pastjams.admin.toJamsAdmin
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import kotlinx.coroutines.launch

/**
 * Presents the Jams tab (formerly Anteriores): the past jams of [JamsRepository.observeJams], newest first.
 * The past jams are read-only (D-04). For the admin (flag from [adminSession], which only decides what is
 * drawn) the model also carries [JamsAdminUiModel] (`admin-jams-tab`, D-27): the upcoming and held-back
 * jams with the status actions, the publication, "Nueva jam" and the edit and delete of a future jam, which go
 * through [writes] (D-13, D-03: narrow contracts, never `SetlistRepository`). It never starts network work
 * on its own
 * (collecting the flow may start the repository's own background refresh), and has no periodic refresh
 * (`live-refresh-during-jam` polls only Próxima jam). The exceptions are the musician's Retry
 * (`list-states`) and the pull to refresh (`live-refresh-during-jam`, one read per pull; a pull while one
 * runs is ignored). Retry re-subscribes to the flow, which recovers from a failed local read, and calls
 * [JamsRepository.refresh], a read. The subscription counter is created once, so an earlier model's Retry
 * handler still works. "Now" comes only from [calendar], read once per snapshot, to age the cached data for
 * the staleness notice. [Params.onOpenJam] is read through `rememberUpdatedState`, so an earlier model's
 * Open handler calls the current callback.
 */
internal class PastJamsPresenter(
    private val jams: JamsRepository,
    private val calendar: JamCalendar,
    private val adminSession: AdminSession,
    private val writes: JamsAdminWrites,
) : Presenter<PastJamsUiModel, PastJamsPresenter.Params> {

    /** [onOpenJam] opens a past jam's detail (bound by `:app`). */
    data class Params(val onOpenJam: (jamDate: LocalDate) -> Unit = {})

    @Composable
    override fun present(params: Params): PastJamsUiModel {
        val scope = rememberCoroutineScope()
        val isAdmin by remember { adminSession.observeIsAdmin() }.collectAsState(initial = false)
        val currentOnOpenJam by rememberUpdatedState(params.onOpenJam)
        val onOpenJam: (LocalDate) -> Unit = { date -> currentOnOpenJam(date) }
        var subscription by remember { mutableIntStateOf(0) }
        val snapshot by remember(subscription) { jams.observeJams() }.collectAsState(initial = null)
        val now = remember(snapshot) { calendar.now() }
        val today = remember(snapshot) { calendar.today() }
        val futureDates = remember(snapshot) {
            snapshot?.let { (listOfNotNull(it.upcoming) + it.heldBack).map { jam -> jam.date }.toSet() }
        }
        val publishDates = remember(snapshot) {
            snapshot?.let { current ->
                current.upcoming?.takeIf { jam ->
                    jam.status != JamStatus.PUBLISHED &&
                        (jam.setlist as? Setlist.Available)?.songs?.isNotEmpty() == true
                }?.let { setOf(it.date) } ?: emptySet()
            }
        }
        val admin = rememberJamsAdminState(writes, today, isAdmin, futureDates, publishDates)
        val onRetry: () -> Unit = {
            subscription++
            scope.launch { jams.refresh() }
        }
        var pulling by remember { mutableStateOf(false) }
        val onPull: () -> Unit = {
            // One pull is one read: a pull while one runs is ignored.
            if (!pulling) {
                pulling = true
                subscription++
                scope.launch {
                    try {
                        jams.refresh()
                    } finally {
                        pulling = false
                    }
                }
            }
        }
        val pullRefresh = PullRefreshUiModel(isRefreshing = pulling, events = EventHandler { onPull() })
        val title = UiText.res(if (isAdmin) R.string.past_jams_title_admin else R.string.past_jams_title)
        val model = snapshot?.toUiModel(now, onRetry, onOpenJam, admin)
            ?: PastJamsUiModel.Loading(title, UiText.res(R.string.past_jams_loading))
        val reactivation = com.bbbjam.feature.pastjams.restore.rememberJamReactivation(
            isAdmin,
            snapshot,
            writes.statuses,
            jams,
        )
        val decorated = if (model is PastJamsUiModel.Jams) {
            model.copy(rows = model.rows.map { it.copy(reactivation = reactivation?.invoke(it.date)) })
        } else {
            model
        }
        return decorated.withPullRefresh(pullRefresh)
    }
}

/** This model with [pullRefresh]; every state can be pulled. */
private fun PastJamsUiModel.withPullRefresh(pullRefresh: PullRefreshUiModel): PastJamsUiModel = when (this) {
    is PastJamsUiModel.Loading -> copy(pullRefresh = pullRefresh)
    is PastJamsUiModel.Failed -> copy(pullRefresh = pullRefresh)
    is PastJamsUiModel.Empty -> copy(pullRefresh = pullRefresh)
    is PastJamsUiModel.Jams -> copy(pullRefresh = pullRefresh)
}

/**
 * The state table of `docs/specs/past-jams-list.md` (Technical Approach 3), checked in order: rows
 * when there is a past jam; the empty block once something was fetched; the error block once a read
 * failed with nothing fetched and no retry running; the skeleton otherwise. The upcoming jam is
 * never listed. The notice is drawn exactly when something is cached and the latest refresh failed,
 * never on age alone. Rows are sorted here, newest first, not trusted to the repository's order.
 * [now] ages the cached data (by default the fetch time); [onRetry] is what both retries call;
 * [onOpenJam] is what a row with songs calls on Open.
 */
internal fun JamsSnapshot.toUiModel(
    now: Instant = freshness.fetchedAt ?: Instant.EPOCH,
    onRetry: () -> Unit = {},
    onOpenJam: (LocalDate) -> Unit = {},
    admin: JamsAdminState? = null,
): PastJamsUiModel {
    val fetchedAt = freshness.fetchedAt
    val failure = freshness.lastFailure
    // The kind of failure never reaches the musician: only offline or not.
    val isOffline = failure is DataFailure.Offline
    val staleness = if (fetchedAt != null && failure != null) {
        stalenessNotice(isOffline, Duration.between(fetchedAt, now), freshness.isRefreshing, onRetry)
    } else {
        null
    }
    val title = UiText.res(if (admin == null) R.string.past_jams_title else R.string.past_jams_title_admin)
    // A past BORRADOR jam is hidden for everyone (D-26); the admin's extra section lists only the
    // jams to come (`admin-jams-tab`), from the raw snapshot.
    val visiblePast = forMusicians().past
    val adminSection = admin?.let { toJamsAdmin(it) }
    return when {
        visiblePast.isNotEmpty() -> PastJamsUiModel.Jams(
            title = title,
            rows = visiblePast.sortedByDescending { it.date }.map { it.toRow(onOpenJam) },
            staleness = staleness,
            admin = adminSection,
        )

        fetchedAt != null -> PastJamsUiModel.Empty(
            title = title,
            empty = EmptyStateUiModel(
                UiText.res(R.string.past_jams_empty_title),
                UiText.res(R.string.past_jams_empty_message),
            ),
            staleness = staleness,
            admin = adminSection,
        )

        // Nothing was ever read: never claim there is no history. An error only once a read has
        // failed and no retry is running; while one runs, the skeleton again.
        failure != null && !freshness.isRefreshing ->
            PastJamsUiModel.Failed(title, listError(UiText.res(R.string.past_jams_load_failed), isOffline, onRetry))

        else -> PastJamsUiModel.Loading(title, UiText.res(R.string.past_jams_loading))
    }
}

/** How many titles the hook shows before "y n más" (C1). */
internal const val HOOK_TITLES = 3

/** A draft's songs are never shown to a musician: the summary reads `setlistForMusicians()`. */
private fun Jam.toRow(onOpenJam: (LocalDate) -> Unit): PastJamRowUiModel {
    val summary = setlistForMusicians().toSummary()
    return PastJamRowUiModel(
        date = date,
        dateLabel = pastJamDateLabel(date),
        venue = venue,
        summary = summary,
        // Only a row with songs opens: a NotShown row would open on the same line.
        openLabel = UiText.res(R.string.past_jams_open_jam).takeIf { summary is PastJamSummary.Songs },
        events = EventHandler { event ->
            when (event) {
                PastJamRowUiModel.Event.Open -> onOpenJam(date)
            }
        },
    )
}

/**
 * The count is the readable songs: dropped rows are not counted, matching the rows `past-jam-detail`
 * draws. A list with no song is a line, never "0 temas" (C1).
 */
private fun Setlist.toSummary(): PastJamSummary = when (this) {
    is Setlist.Available -> if (songs.isEmpty()) {
        PastJamSummary.NotShown(UiText.res(R.string.past_jams_empty_setlist))
    } else {
        // Songs are already in position order (a Setlist invariant).
        val titles = songs.map { it.title }
        val shown = titles.take(HOOK_TITLES).joinToString(", ")
        val rest = titles.size - HOOK_TITLES
        PastJamSummary.Songs(
            countLabel = UiText.plural(R.plurals.past_jams_song_count, titles.size),
            hook = if (rest > 0) UiText.res(R.string.past_jams_hook_more, shown, rest) else UiText.raw(shown),
        )
    }

    // A past created jam (P1, D-26): the jam happened, so it is listed with its line.
    Setlist.Withheld -> PastJamSummary.NotShown(UiText.res(R.string.past_jams_setlist_not_published))

    // The problem is for logs and the admin, not for musicians.
    is Setlist.Unavailable -> PastJamSummary.NotShown(UiText.res(R.string.past_jams_setlist_unavailable))
}
