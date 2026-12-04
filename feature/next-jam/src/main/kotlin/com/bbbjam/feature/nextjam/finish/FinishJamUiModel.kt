package com.bbbjam.feature.nextjam.finish

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import com.bbbjam.core.data.admin.WriteOutcome
import com.bbbjam.core.data.jams.JamsRepository
import com.bbbjam.core.data.setlist.jamstatus.SetlistJamStatusRepository
import com.bbbjam.core.ui.presenter.EventHandler
import com.bbbjam.core.ui.presenter.UiEvent
import com.bbbjam.core.ui.presenter.UiModel
import java.time.LocalDate
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.launch

internal data class FinishJamUiModel(
    val confirming: Boolean,
    val sending: Boolean,
    val failed: Boolean,
    val events: EventHandler<Event>,
) : UiModel {
    enum class Event : UiEvent { Request, Cancel, Confirm }
}

/** Completion has no optimistic projection: failure keeps the jam current and offers another attempt. */
@Composable
internal fun rememberFinishJam(
    isAdmin: Boolean,
    date: LocalDate?,
    statuses: SetlistJamStatusRepository,
    jams: JamsRepository,
): FinishJamUiModel? {
    var state by remember(date, isAdmin) { mutableStateOf(FinishJamState()) }
    val scope = rememberCoroutineScope()
    val currentAdmin by rememberUpdatedState(isAdmin)
    val currentDate by rememberUpdatedState(date)
    if (!isAdmin || date == null) return null
    return FinishJamUiModel(
        state.confirming,
        state.sending,
        state.failed,
        EventHandler(key = "$date|$isAdmin|$state") { event ->
            if (currentAdmin && currentDate == date && !state.sending) {
                when (event) {
                    FinishJamUiModel.Event.Request -> state = state.copy(confirming = true)

                    FinishJamUiModel.Event.Cancel -> state = state.copy(confirming = false)

                    FinishJamUiModel.Event.Confirm -> if (state.confirming) {
                        state = FinishJamState(sending = true)
                        scope.launch(start = CoroutineStart.UNDISPATCHED) {
                            val outcome = statuses.finishJam(date)
                            state = FinishJamState(failed = outcome != WriteOutcome.Done)
                            if (outcome == WriteOutcome.Done) jams.refresh()
                        }
                    }
                }
            }
        },
    )
}

private data class FinishJamState(
    val confirming: Boolean = false,
    val sending: Boolean = false,
    val failed: Boolean = false,
)
