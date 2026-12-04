package com.bbbjam.feature.pastjams

import com.bbbjam.core.ui.presenter.EventHandler
import com.bbbjam.core.ui.presenter.UiEvent
import com.bbbjam.core.ui.presenter.UiModel
import com.bbbjam.core.ui.state.EmptyStateUiModel
import com.bbbjam.core.ui.state.ListErrorUiModel
import com.bbbjam.core.ui.state.PullRefreshUiModel
import com.bbbjam.core.ui.state.StalenessNoticeUiModel
import com.bbbjam.core.ui.text.UiText
import com.bbbjam.feature.pastjams.admin.JamsAdminUiModel
import java.time.LocalDate

/**
 * Everything the Jams tab (formerly Anteriores) draws, as plain values. The past jams are read-only:
 * the Sheet owns them (D-04), so their only events are the states' Retry and the pull to refresh
 * ([pullRefresh], `live-refresh-during-jam`), which are reads, and a row's Open, which navigates.
 * [title] ("Jams anteriores" for a musician, "Jams" for the admin) is screen chrome, drawn in every
 * state. For the admin the `Jams` and `Empty` states also carry [JamsAdminUiModel] (`admin-jams-tab`),
 * null for musicians, whose model is exactly what it was.
 */
internal sealed interface PastJamsUiModel : UiModel {
    val title: UiText
    val pullRefresh: PullRefreshUiModel

    /** Nothing to show yet. Drawn as skeleton rows; [description] is what a screen reader says. */
    data class Loading(
        override val title: UiText,
        val description: UiText,
        override val pullRefresh: PullRefreshUiModel = PullRefreshUiModel.IDLE,
    ) : PastJamsUiModel

    /** Nothing was ever fetched and the latest read failed: the error block with a retry button. */
    data class Failed(
        override val title: UiText,
        val error: ListErrorUiModel,
        override val pullRefresh: PullRefreshUiModel = PullRefreshUiModel.IDLE,
    ) : PastJamsUiModel

    /** The jams were read and none is past. [staleness] is set when the latest refresh failed. */
    data class Empty(
        override val title: UiText,
        val empty: EmptyStateUiModel,
        val staleness: StalenessNoticeUiModel?,
        override val pullRefresh: PullRefreshUiModel = PullRefreshUiModel.IDLE,
        val admin: JamsAdminUiModel? = null,
    ) : PastJamsUiModel

    /** The past jams, newest first. [staleness] is set exactly when the latest refresh failed. */
    data class Jams(
        override val title: UiText,
        val rows: List<PastJamRowUiModel>,
        val staleness: StalenessNoticeUiModel?,
        override val pullRefresh: PullRefreshUiModel = PullRefreshUiModel.IDLE,
        val admin: JamsAdminUiModel? = null,
    ) : PastJamsUiModel
}

/**
 * One past jam. [date] is its identity (the list key); [dateLabel] is "Sábado 25 de julio de 2026";
 * [venue] is the Sheet's `lugar` as written. A row with songs opens its jam (`past-jam-detail`):
 * [openLabel] is the click label ("ver la lista de temas"), null for a [PastJamSummary.NotShown]
 * row, which is not tappable; [events] receives [Event.Open].
 */
internal data class PastJamRowUiModel(
    val date: LocalDate,
    val dateLabel: UiText,
    val venue: String,
    val summary: PastJamSummary,
    val openLabel: UiText?,
    val events: EventHandler<Event>,
    val reactivation: com.bbbjam.feature.pastjams.restore.ReactivateJamUiModel? = null,
) : UiModel {
    sealed interface Event : UiEvent {
        /** Open this jam's song list. Navigation only, never a write. */
        data object Open : Event
    }
}

/** What a past jam row says under its date and venue. */
internal sealed interface PastJamSummary : UiModel {
    /** [countLabel] is "13 temas"; [hook] is the first titles in position order, then "y n más". */
    data class Songs(val countLabel: UiText, val hook: UiText) : PastJamSummary

    /** The setlist was never published, cannot be read, or has no songs: one line instead. */
    data class NotShown(val message: UiText) : PastJamSummary
}
