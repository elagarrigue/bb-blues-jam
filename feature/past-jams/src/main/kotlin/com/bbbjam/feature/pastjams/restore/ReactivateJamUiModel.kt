package com.bbbjam.feature.pastjams.restore

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import com.bbbjam.core.data.admin.WriteOutcome
import com.bbbjam.core.data.jams.JamsRepository
import com.bbbjam.core.data.jams.JamsSnapshot
import com.bbbjam.core.data.setlist.jamstatus.SetlistJamStatusRepository
import com.bbbjam.core.ui.presenter.EventHandler
import com.bbbjam.core.ui.presenter.UiEvent
import com.bbbjam.core.ui.presenter.UiModel
import java.time.LocalDate
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.launch

internal data class ReactivateJamUiModel(
    val confirming: Boolean,
    val sending: Boolean,
    val enabled: Boolean,
    val failed: Boolean,
    val events: EventHandler<Event>,
) : UiModel {
    enum class Event : UiEvent { Request, Cancel, Confirm }
}

private data class ReactivationState(
    val target: LocalDate? = null,
    val sending: Boolean = false,
    val failed: LocalDate? = null,
)

/** A single pending reactivation across all rows, gated against the raw admin snapshot. */
@Composable
internal fun rememberJamReactivation(
    isAdmin: Boolean,
    snapshot: JamsSnapshot?,
    statuses: SetlistJamStatusRepository,
    jams: JamsRepository,
): ((LocalDate) -> ReactivateJamUiModel)? {
    val eligible = canReactivate(isAdmin, snapshot)
    val allowed by rememberUpdatedState(eligible)
    val dates by rememberUpdatedState(snapshot?.past.orEmpty().map { it.date }.toSet())
    var state by remember(isAdmin, eligible) { mutableStateOf(ReactivationState()) }
    val scope = rememberCoroutineScope()
    if (!eligible) return null
    return { date ->
        ReactivateJamUiModel(
            confirming = state.target == date && !state.sending,
            sending = state.target == date && state.sending,
            enabled = !state.sending,
            failed = state.failed == date,
            events = EventHandler(key = "$date|$state") { event ->
                if (allowed && date in dates && !state.sending) {
                    when (event) {
                        ReactivateJamUiModel.Event.Request -> state = ReactivationState(target = date)

                        ReactivateJamUiModel.Event.Cancel -> state = ReactivationState()

                        ReactivateJamUiModel.Event.Confirm -> if (state.target == date) {
                            state = ReactivationState(target = date, sending = true)
                            scope.launch(start = CoroutineStart.UNDISPATCHED) {
                                val outcome = statuses.restoreJam(date)
                                state = ReactivationState(failed = date.takeIf { outcome != WriteOutcome.Done })
                                if (outcome == WriteOutcome.Done) jams.refresh()
                            }
                        }
                    }
                }
            },
        )
    }
}

private fun canReactivate(isAdmin: Boolean, snapshot: JamsSnapshot?): Boolean =
    isAdmin && snapshot != null && snapshot.upcoming == null && snapshot.heldBack.isEmpty()
