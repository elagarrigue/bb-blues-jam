package com.bbbjam.feature.nextjam

import com.bbbjam.core.ui.filter.InstrumentFilterBarUiModel
import com.bbbjam.core.ui.filter.MusicianFilterUiModel
import com.bbbjam.core.ui.presenter.EventHandler
import com.bbbjam.core.ui.presenter.UiEvent
import com.bbbjam.core.ui.presenter.UiModel
import com.bbbjam.core.ui.state.EmptyStateUiModel
import com.bbbjam.core.ui.state.ListErrorUiModel
import com.bbbjam.core.ui.state.PullRefreshUiModel
import com.bbbjam.core.ui.state.StalenessNoticeUiModel
import com.bbbjam.core.ui.status.JamStatusBadgeUiModel
import com.bbbjam.core.ui.strip.InstrumentChipUiModel
import com.bbbjam.core.ui.text.UiText

/**
 * Everything Próxima jam draws, as plain values. A row opens the song detail
 * (`song-detail-replaces-row-expansion`; rows no longer expand) and rows can be filtered by
 * instrument (`instrument-filter-chips`). Every non-happy path is its own state
 * (`list-states`): skeleton rows while nothing was read, an error block when nothing is cached and
 * the read failed, an empty block when there is nothing to list, and a staleness notice above
 * cached data whose latest refresh failed. Every state can be pulled to refresh
 * (`live-refresh-during-jam`): [pullRefresh] is the indicator and the pull's event.
 */
internal sealed interface NextJamUiModel : UiModel {
    val pullRefresh: PullRefreshUiModel

    /**
     * Nothing to show yet: no emission, or nothing was ever fetched and a read is running (or none
     * has failed yet). Drawn as skeleton rows; [description] is what a screen reader says for them.
     */
    data class Loading(
        val description: UiText,
        override val pullRefresh: PullRefreshUiModel = PullRefreshUiModel.IDLE,
    ) : NextJamUiModel

    /** Nothing was ever fetched and the latest read failed: the error block with a retry button. */
    data class Failed(
        val error: ListErrorUiModel,
        override val pullRefresh: PullRefreshUiModel = PullRefreshUiModel.IDLE,
    ) : NextJamUiModel

    /**
     * The jams were read and none is upcoming. [staleness] is set when the latest refresh failed.
     * [adminHint] is the admin's line on how to create a jam (J1), null for musicians: adding never
     * creates a jam, so there is no add button here.
     */
    data class NoUpcomingJam(
        val empty: EmptyStateUiModel,
        val staleness: StalenessNoticeUiModel?,
        val adminHint: UiText? = null,
        override val pullRefresh: PullRefreshUiModel = PullRefreshUiModel.IDLE,
    ) : NextJamUiModel

    /**
     * [staleness] is set exactly when something is cached and the latest refresh failed. [admin] is
     * the admin's controls (`admin-add-song-to-setlist`), null for musicians, so a musician's model
     * is exactly what it was before admin controls existed.
     */
    data class Jam(
        val header: JamHeaderUiModel,
        val setlist: SetlistUiModel,
        val staleness: StalenessNoticeUiModel?,
        val admin: NextJamAdminUiModel? = null,
        override val pullRefresh: PullRefreshUiModel = PullRefreshUiModel.IDLE,
        val completion: com.bbbjam.feature.nextjam.finish.FinishJamUiModel? = null,
    ) : NextJamUiModel
}

/**
 * The admin's layer on Próxima jam (D-15: a state of the same screen). Everything here is drawn
 * after what a musician sees, so nothing above it moves (DESIGN.md "Admin controls"): publication
 * status under the header, then pending/failed row mutations and [addSong] after the rows. The
 * filter never hides pending rows or failures.
 */
internal data class NextJamAdminUiModel(
    val status: AdminStatusUiModel,
    val pending: List<PendingRowUiModel>,
    val failures: List<AddFailureUiModel>,
    val addSong: AddSongActionUiModel?,
) : UiModel

/**
 * The upcoming jam's status as Próxima jam shows it to the admin (read-only since `admin-jams-tab`,
 * D-27): the shared [badge], the [note] of what musicians see and the [hint] that points to the Jams
 * tab, where the status is changed and the list is published.
 */
internal data class AdminStatusUiModel(val badge: JamStatusBadgeUiModel, val note: UiText, val hint: UiText) : UiModel

/** An add in flight: [title] and [status] ("Agregando…"), at the end of the list. */
internal data class PendingRowUiModel(val id: Long, val title: String, val status: UiText) : UiModel

/**
 * A failed add, remove or key change (`admin-remove-song-from-setlist` and `admin-set-key` reuse the
 * shape; the name stays to avoid churn), kept until the admin closes it: [title] ("No se pudo
 * agregar «Crossroads»", "No se pudo quitar «Crossroads»" or "No se pudo cambiar la tonalidad de
 * «Crossroads»"), [message] by outcome (C1) and [dismissLabel] ("Cerrar").
 */
internal data class AddFailureUiModel(
    val id: Long,
    val title: UiText,
    val message: UiText,
    val dismissLabel: UiText,
    val events: EventHandler<Event>,
) : UiModel {
    sealed interface Event : UiEvent {
        /** Remove this card. Removes only the in-memory entry; nothing is written. */
        data object Dismiss : Event
    }
}

/** "Agregar tema": opens the catalog picker for the jam. Navigation only. */
internal data class AddSongActionUiModel(val label: UiText, val events: EventHandler<Event>) : UiModel {
    sealed interface Event : UiEvent {
        data object Open : Event
    }
}

/** [date] is "Sábado 31 de octubre · 21:00"; [venue] is the Sheet's `lugar` as written. */
internal data class JamHeaderUiModel(val date: UiText, val venue: String, val timeRemaining: UiText) : UiModel

internal sealed interface SetlistUiModel : UiModel {
    /**
     * The rows in position order, only those the instrument filter shows; [droppedRowsNote] says how
     * many rows could not be read, or is null. [filterBar] is the instrument filter
     * (`instrument-filter-chips`), null when the setlist has no song (the empty case is not a
     * filter's no-results case). Only the active [filterMode] has controls: [filterBar] in instrument mode,
     * [musicianFilter] in musician mode. The inactive filter is null. [orderKeys] is the `rowKey` of every
     * entry of the full displayed order, hidden rows included: plain data the drag preview reorders.
     */
    data class Songs(
        val rows: List<SongRowUiModel>,
        val droppedRowsNote: UiText?,
        val filterBar: InstrumentFilterBarUiModel?,
        val musicianFilter: MusicianFilterUiModel? = null,
        val orderKeys: List<String> = emptyList(),
        val filterMode: FilterModeUiModel = FilterModeUiModel(),
    ) : SetlistUiModel

    /** A published setlist with no song: the empty block, and no filter bar. */
    data class Empty(val empty: EmptyStateUiModel) : SetlistUiModel

    /**
     * The jam is a draft (`unpublished-setlist-state`): the draft card instead of rows, decided from
     * the jam's status, so a draft never shows a song even when its setlist reached the app.
     */
    data class Withheld(val draft: DraftSetlistUiModel) : SetlistUiModel

    /** A published setlist that could not be read: one muted line instead of rows. */
    data class Unavailable(val message: UiText) : SetlistUiModel
}

/**
 * The draft card: [label] is the badge (drawn uppercase, "EN PREPARACIÓN"), [title] the heading and
 * [message] what the musician will see once the list is published. Nothing in it is clickable.
 */
internal data class DraftSetlistUiModel(val label: UiText, val title: UiText, val message: UiText) : UiModel

/**
 * One song row, always collapsed (`song-detail-replaces-row-expansion`; D-07). [position] is the
 * Sheet's `posicion`, never renumbered by the read path (a removal renumbers the Sheet itself,
 * `admin-remove-song-from-setlist`); [positionLabel] is it zero-padded ("01"). [keyDescription] is
 * what a screen reader says for [key]. [instruments] is the instrument strip (slots in Sheet column
 * order, then the extra participants). Tapping the header opens the song detail
 * ([Event.OpenDetail]); [openDetailLabel] ("ver el detalle del tema") is that action for screen
 * readers. [admin] is the admin's part of the row, the compact bar under the header; null for
 * musicians, so a musician's row is exactly what it was before admin controls existed. A played song
 * (`song-played-state`, D-31) has [played] true and a [playedLabel] ("Ya tocado") under its title: the
 * row is drawn muted, so colour is never the only signal.
 */
internal data class SongRowUiModel(
    val position: Int,
    val positionLabel: String,
    val rowKey: String = "p$position",
    val title: String,
    val key: String,
    val keyDescription: UiText,
    val instruments: List<InstrumentChipUiModel>,
    val openDetailLabel: UiText,
    val events: EventHandler<Event>,
    val admin: SongRowAdminUiModel? = null,
    val played: Boolean = false,
    val playedLabel: UiText? = null,
) : UiModel {
    sealed interface Event : UiEvent {
        /** Open this song's detail. Navigation only, never a write. */
        data object OpenDetail : Event
    }
}

/**
 * The admin's part of one row (D-15): the list-level actions only, drawn as a compact bar under the
 * header (`song-detail-replaces-row-expansion`, P3). [move] ("Subir"/"Bajar", `admin-reorder-songs`;
 * null while the removal is sent) and [removal] (the remove action, its inline confirmation, or the
 * status while the removal is sent, `admin-remove-song-from-setlist`, U1), which replaces the bar
 * while it confirms; null while the song is played, which cannot be removed (`song-played-state`).
 * [played] is the "ya tocado" switch, in the bar of every admin row. [saveStatus] is "Guardando…" while a write
 * of the song is sending (its key, lineup, slots, extras or position), else null; it is drawn under the title
 * line. Song-level controls live in the song detail.
 */
internal data class SongRowAdminUiModel(
    val removal: RemovalUiModel?,
    val move: MoveUiModel? = null,
    val saveStatus: UiText? = null,
    val played: PlayedToggleUiModel? = null,
) : UiModel

/**
 * The "ya tocado" switch (`song-played-state`, D-31): [checked] is the effective value (a sending change
 * included), [description] the action ("Marcar como tocado" / "Desmarcar como tocado") and [stateDescription]
 * what a screen reader says for the state ("Tocado" / "Sin tocar"). It is the same switch in the list's bar and
 * in the song detail, and sends one `setSongPlayed` with the opposite of [checked]. [enabled] is false while
 * a change of the song is sending.
 */
internal data class PlayedToggleUiModel(
    val checked: Boolean,
    val enabled: Boolean,
    val description: UiText,
    val stateDescription: UiText,
    val events: EventHandler<Event>,
) : UiModel {
    sealed interface Event : UiEvent {
        data object Toggle : Event
    }
}

/**
 * The admin's "Otros" editor (`admin-edit-extra-participants`): the "+ Otro" row at the end of the
 * open slots ([rowLabel] "Otro", drawn as "+ Otro"; its button [actionLabel] "Agregar" with
 * [actionDescription] "Agregar a Otros" for screen readers), and the dialog it opens while
 * [formVisible]: two fields, "Agregar" (enabled only when [submitEnabled]: both trimmed values
 * non-blank) and "Cancelar". The extras themselves, each with its "Quitar", are lines of the song detail's
 * lineup panel (`ui-polish-pass`, U4), which sends [Event.Remove] here.
 */
internal data class ExtraParticipantEditorUiModel(
    val formVisible: Boolean,
    val name: String,
    val instrument: String,
    val submitEnabled: Boolean,
    val saving: Boolean,
    val rowLabel: UiText,
    val actionLabel: UiText,
    val actionDescription: UiText,
    val events: EventHandler<Event>,
) : UiModel {
    sealed interface Event : UiEvent {
        data object Open : Event
        data class NameChanged(val value: String) : Event
        data class InstrumentChanged(val value: String) : Event
        data object Submit : Event
        data object Cancel : Event
        data class Remove(val ordinal: Int, val name: String, val instrument: String) : Event
    }
}

/**
 * The move actions of an admin row. Edges count the full setlist, not filtered rows. [reorder] is the
 * long-press drag: present exactly where the arrows are.
 */
internal data class MoveUiModel(
    val up: MoveActionUiModel,
    val down: MoveActionUiModel,
    val reorder: ReorderActionUiModel,
) : UiModel

/**
 * Dropping the dragged row at [Event.Drop.toPosition], the 1-based full-setlist position the drag preview
 * showed. The presenter turns it into one `moveSong`, or nothing when it is the current position or unknown.
 */
internal data class ReorderActionUiModel(val events: EventHandler<Event>) : UiModel {
    sealed interface Event : UiEvent {
        data class Drop(val toPosition: Int) : Event
    }
}

/** One visible one-place reorder action. Disabled actions remain drawn to keep the layout stable. */
internal data class MoveActionUiModel(
    val label: UiText,
    val clickLabel: UiText,
    val enabled: Boolean,
    val events: EventHandler<Event>,
) : UiModel {
    sealed interface Event : UiEvent {
        data object Move : Event
    }
}

/** "Cambiar tonalidad": opens the key picker for the detail's song. Navigation only. */
internal data class SetKeyActionUiModel(val label: UiText, val events: EventHandler<Event>) : UiModel {
    sealed interface Event : UiEvent {
        data object Open : Event
    }
}

/**
 * Removing one song from the setlist, in three steps. Nothing is written until [Confirming]'s
 * [RemovalUiModel.Event.Confirm]; there is no undo, and the row disappears only when the server
 * confirms (no optimistic hide).
 */
internal sealed interface RemovalUiModel : UiModel {
    sealed interface Event : UiEvent {
        /** Show the confirmation instead of the action. Changes nothing anywhere. */
        data object RequestRemove : Event

        /** Send the removal. Acts only while this row is still confirming, so a double tap removes once. */
        data object Confirm : Event

        /** Back to the action. Changes nothing anywhere. */
        data object Cancel : Event
    }

    /** "Quitar de la lista". */
    data class Idle(val label: UiText, val events: EventHandler<Event>) : RemovalUiModel

    /**
     * [prompt] ("¿Quitar «Crossroads» de la lista?"), then [details]: how many assigned musicians go
     * with the row, and whether the list is published (each line only when it applies), then
     * [confirmLabel] ("Quitar") and [cancelLabel] ("Cancelar").
     */
    data class Confirming(
        val prompt: UiText,
        val details: List<UiText>,
        val confirmLabel: UiText,
        val cancelLabel: UiText,
        val events: EventHandler<Event>,
    ) : RemovalUiModel

    /** "Quitando…" while the removal is sent; no control. */
    data class Removing(val status: UiText) : RemovalUiModel
}

/** The song detail's always-visible admin lineup controls. */
internal data class LineupEditorUiModel(val heading: UiText, val lines: List<LineupEditorLineUiModel>) : UiModel

internal data class LineupEditorLineUiModel(
    val instrument: com.bbbjam.core.model.Instrument,
    val countLabel: UiText,
    val removeDescription: UiText,
    val addDescription: UiText,
    val canRemove: Boolean,
    val canAdd: Boolean,
    val blockedNote: UiText?,
    val events: EventHandler<Event>,
) : UiModel {
    sealed interface Event : UiEvent {
        data object Remove : Event
        data object Add : Event
    }
}
