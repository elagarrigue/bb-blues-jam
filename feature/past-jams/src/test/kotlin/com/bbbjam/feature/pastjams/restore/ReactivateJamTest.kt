package com.bbbjam.feature.pastjams.restore

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import app.cash.molecule.RecompositionMode
import app.cash.molecule.moleculeFlow
import app.cash.turbine.test
import com.bbbjam.core.data.Freshness
import com.bbbjam.core.data.admin.WriteOutcome
import com.bbbjam.core.data.jams.JamsSnapshot
import com.bbbjam.core.data.testing.FakeJamsRepository
import com.bbbjam.core.model.Jam
import com.bbbjam.core.model.JamStatus
import com.bbbjam.core.model.Setlist
import com.bbbjam.feature.pastjams.FakeJamStatusRepository
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ReactivateJamTest {
    private val date = LocalDate.of(2026, 7, 25)
    private val past = Jam(date, LocalTime.of(21, 0), "Bar", JamStatus.PUBLISHED, Setlist.Available(emptyList()), true)
    private val snapshot = JamsSnapshot(null, listOf(past), Freshness(Instant.EPOCH, null, false))
    private val statuses = FakeJamStatusRepository()
    private val jams = FakeJamsRepository()

    @Test
    fun `a confirmation reactivates once and disables all other rows until the response`() = runTest {
        statuses.hold = CompletableDeferred()
        moleculeFlow(RecompositionMode.Immediate) {
            rememberJamReactivation(true, snapshot, statuses, jams)?.invoke(date)
        }.test {
            checkNotNull(awaitItem()).events(ReactivateJamUiModel.Event.Request)
            val dialog = checkNotNull(awaitItem())
            assertTrue(dialog.confirming)
            dialog.events(ReactivateJamUiModel.Event.Cancel)
            val cancelled = checkNotNull(awaitItem())
            assertTrue(statuses.restores.isEmpty())
            cancelled.events(ReactivateJamUiModel.Event.Request)
            val confirmed = checkNotNull(awaitItem())
            confirmed.events(ReactivateJamUiModel.Event.Confirm)
            confirmed.events(ReactivateJamUiModel.Event.Confirm)
            val sending = checkNotNull(awaitItem())
            assertTrue(sending.sending)
            assertFalse(sending.enabled)
            assertEquals(listOf(date), statuses.restores)
            statuses.hold?.complete(Unit)
            assertFalse(checkNotNull(awaitItem()).sending)
            assertEquals(1, jams.refreshCalls)
        }
    }

    @Test
    fun `musicians and existing current jams hide the action and invalidate old confirmations`() = runTest {
        var admin by mutableStateOf(false)
        var current by mutableStateOf(snapshot)
        moleculeFlow(RecompositionMode.Immediate) {
            rememberJamReactivation(admin, current, statuses, jams)?.invoke(date)
        }.test {
            assertNull(awaitItem())
            admin = true
            checkNotNull(awaitItem()).events(ReactivateJamUiModel.Event.Request)
            val old = checkNotNull(awaitItem())
            current =
                snapshot.copy(
                    upcoming = past.copy(date = date.plusMonths(1), status = JamStatus.DRAFT, finished = false),
                )
            assertNull(awaitItem())
            old.events(ReactivateJamUiModel.Event.Confirm)
            assertTrue(statuses.restores.isEmpty())
        }
    }

    @Test
    fun `a rejected restoration stays retryable and never refreshes as success`() = runTest {
        statuses.hold = CompletableDeferred()
        statuses.restoreOutcome = WriteOutcome.Rejected("jam_not_editable")
        moleculeFlow(RecompositionMode.Immediate) {
            rememberJamReactivation(true, snapshot, statuses, jams)?.invoke(date)
        }.test {
            checkNotNull(awaitItem()).events(ReactivateJamUiModel.Event.Request)
            checkNotNull(awaitItem()).events(ReactivateJamUiModel.Event.Confirm)
            assertTrue(checkNotNull(awaitItem()).sending)
            statuses.hold?.complete(Unit)
            val failure = checkNotNull(awaitItem())
            assertTrue(failure.failed)
            assertTrue(failure.enabled)
            assertEquals(0, jams.refreshCalls)
        }
    }
}
