package com.bbbjam.feature.nextjam.finish

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import app.cash.molecule.RecompositionMode
import app.cash.molecule.moleculeFlow
import app.cash.turbine.test
import com.bbbjam.core.data.admin.WriteOutcome
import com.bbbjam.core.data.testing.FakeJamsRepository
import com.bbbjam.feature.nextjam.FakeSetlistRepository
import java.time.LocalDate
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class FinishJamTest {
    private val date = LocalDate.of(2026, 12, 6)
    private val statuses = FakeSetlistRepository()
    private val jams = FakeJamsRepository()

    @Test
    fun `only a confirmed request sends once and refreshes after success`() = runTest {
        statuses.finishGate = CompletableDeferred()
        moleculeFlow(RecompositionMode.Immediate) { rememberFinishJam(true, date, statuses, jams) }.test {
            val idle = checkNotNull(awaitItem())
            idle.events(FinishJamUiModel.Event.Confirm)
            assertTrue(statuses.finishCalls.isEmpty())
            idle.events(FinishJamUiModel.Event.Request)
            val dialog = checkNotNull(awaitItem())
            assertTrue(dialog.confirming)
            dialog.events(FinishJamUiModel.Event.Cancel)
            assertFalse(checkNotNull(awaitItem()).confirming)
            idle.events(FinishJamUiModel.Event.Request)
            val confirmation = checkNotNull(awaitItem())
            confirmation.events(FinishJamUiModel.Event.Confirm)
            confirmation.events(FinishJamUiModel.Event.Confirm)
            assertTrue(checkNotNull(awaitItem()).sending)
            assertEquals(listOf(date), statuses.finishCalls)
            assertEquals(0, jams.refreshCalls)
            statuses.finishGate?.complete(Unit)
            assertFalse(checkNotNull(awaitItem()).sending)
            assertEquals(1, jams.refreshCalls)
        }
    }

    @Test
    fun `failure keeps a retry available and never refreshes as success`() = runTest {
        statuses.finishOutcome = WriteOutcome.Offline
        statuses.finishGate = CompletableDeferred()
        moleculeFlow(RecompositionMode.Immediate) { rememberFinishJam(true, date, statuses, jams) }.test {
            checkNotNull(awaitItem()).events(FinishJamUiModel.Event.Request)
            checkNotNull(awaitItem()).events(FinishJamUiModel.Event.Confirm)
            assertTrue(checkNotNull(awaitItem()).sending)
            statuses.finishGate?.complete(Unit)
            val failure = checkNotNull(awaitItem())
            assertTrue(failure.failed)
            assertFalse(failure.sending)
            assertEquals(0, jams.refreshCalls)
            failure.events(FinishJamUiModel.Event.Request)
            assertTrue(checkNotNull(awaitItem()).confirming)
        }
    }

    @Test
    fun `musicians and missing jams have no control and stale confirmations cannot finish another jam`() = runTest {
        var admin by mutableStateOf(false)
        var currentDate by mutableStateOf<LocalDate?>(date)
        moleculeFlow(RecompositionMode.Immediate) { rememberFinishJam(admin, currentDate, statuses, jams) }.test {
            assertNull(awaitItem())
            admin = true
            checkNotNull(awaitItem()).events(FinishJamUiModel.Event.Request)
            val oldDialog = checkNotNull(awaitItem())
            currentDate = date.plusDays(30)
            assertFalse(checkNotNull(awaitItem()).confirming)
            oldDialog.events(FinishJamUiModel.Event.Confirm)
            assertTrue(statuses.finishCalls.isEmpty())
            currentDate = null
            assertNull(awaitItem())
            admin = false
            assertNull(awaitItem())
            oldDialog.events(FinishJamUiModel.Event.Confirm)
            assertTrue(statuses.finishCalls.isEmpty())
        }
    }
}
