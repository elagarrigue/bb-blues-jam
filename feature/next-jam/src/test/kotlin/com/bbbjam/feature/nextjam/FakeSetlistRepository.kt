package com.bbbjam.feature.nextjam

import com.bbbjam.core.data.admin.AdminSession
import com.bbbjam.core.data.admin.LoginOutcome
import com.bbbjam.core.data.setlist.SetlistRepository
import com.bbbjam.core.data.setlist.add.AddSongOutcome
import com.bbbjam.core.data.setlist.add.SetlistAdd
import com.bbbjam.core.data.setlist.assign.AssignSlotOutcome
import com.bbbjam.core.data.setlist.assign.Assignment
import com.bbbjam.core.data.setlist.clear.ClearSlotOutcome
import com.bbbjam.core.data.setlist.clear.SlotClear
import com.bbbjam.core.data.setlist.extras.ExtraParticipantChange
import com.bbbjam.core.data.setlist.extras.ExtraParticipantOutcome
import com.bbbjam.core.data.setlist.key.KeyChange
import com.bbbjam.core.data.setlist.key.SetKeyOutcome
import com.bbbjam.core.data.setlist.lineup.LineupChange
import com.bbbjam.core.data.setlist.lineup.SetSlotCountOutcome
import com.bbbjam.core.data.setlist.move.MoveSongOutcome
import com.bbbjam.core.data.setlist.move.SetlistMove
import com.bbbjam.core.data.setlist.played.PlayedChange
import com.bbbjam.core.data.setlist.played.SetSongPlayedOutcome
import com.bbbjam.core.data.setlist.publish.PublishOutcome
import com.bbbjam.core.data.setlist.publish.SetlistPublish
import com.bbbjam.core.data.setlist.remove.RemoveSongOutcome
import com.bbbjam.core.data.setlist.remove.SetlistRemove
import com.bbbjam.core.model.Instrument
import com.bbbjam.core.model.Key
import com.bbbjam.core.model.MusicianName
import com.bbbjam.core.model.SlotPosition
import com.bbbjam.core.model.SongId
import com.bbbjam.feature.nextjam.admin.NextJamSetlistWrites
import com.bbbjam.feature.nextjam.overlay.SongOverlaySources
import java.time.LocalDate
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow

/**
 * Records every add, remove and dismiss; [adds] and [removes] are what `observeAdds` and
 * `observeRemoves` emit, set by the test.
 */
class FakeSetlistRepository : SetlistRepository {
    val finishCalls = mutableListOf<LocalDate>()
    var finishGate: kotlinx.coroutines.CompletableDeferred<Unit>? = null
    var finishOutcome: com.bbbjam.core.data.admin.WriteOutcome = com.bbbjam.core.data.admin.WriteOutcome.Done

    override suspend fun restoreJam(jamDate: java.time.LocalDate): com.bbbjam.core.data.admin.WriteOutcome =
        com.bbbjam.core.data.admin.WriteOutcome.Done

    override suspend fun finishJam(jamDate: LocalDate): com.bbbjam.core.data.admin.WriteOutcome {
        finishCalls += jamDate
        finishGate?.await()
        return finishOutcome
    }

    data class AddCall(val jamDate: LocalDate, val songId: SongId, val key: Key)

    val adds = MutableStateFlow<List<SetlistAdd>>(emptyList())
    val addCalls = mutableListOf<AddCall>()
    val dismissed = mutableListOf<Long>()
    val removes = MutableStateFlow<List<SetlistRemove>>(emptyList())
    val removeCalls = mutableListOf<Pair<LocalDate, SongId>>()
    val keyChanges = MutableStateFlow<List<KeyChange>>(emptyList())
    val keyCalls = mutableListOf<AddCall>()
    val lineupChanges = MutableStateFlow<List<LineupChange>>(emptyList())
    val assignments = MutableStateFlow<List<Assignment>>(emptyList())
    val extraParticipantChanges = MutableStateFlow<List<ExtraParticipantChange>>(emptyList())
    data class ExtraAddCall(val date: LocalDate, val id: SongId, val name: String, val instrument: String)
    val extraAddCalls = mutableListOf<ExtraAddCall>()
    data class ExtraRemoveCall(
        val date: LocalDate,
        val id: SongId,
        val ordinal: Int,
        val name: String,
        val instrument: String,
    )
    val extraRemoveCalls = mutableListOf<ExtraRemoveCall>()
    val slotClears = MutableStateFlow<List<SlotClear>>(emptyList())
    val moves = MutableStateFlow<List<SetlistMove>>(emptyList())
    val publishes = MutableStateFlow<List<SetlistPublish>>(emptyList())
    val publishCalls = mutableListOf<LocalDate>()
    val statusChanges = MutableStateFlow<List<com.bbbjam.core.data.setlist.jamstatus.JamStatusChange>>(emptyList())
    val statusCalls = mutableListOf<Pair<LocalDate, com.bbbjam.core.model.JamStatus>>()
    var statusHold: kotlinx.coroutines.CompletableDeferred<Unit>? = null
    val publishResults = ArrayDeque<PublishOutcome>()
    var publishHold: kotlinx.coroutines.CompletableDeferred<Unit>? = null
    val moveCalls = mutableListOf<Triple<LocalDate, SongId, Int>>()
    val playedChanges = MutableStateFlow<List<PlayedChange>>(emptyList())
    val playedCalls = mutableListOf<Triple<LocalDate, SongId, Boolean>>()
    var playedHold: kotlinx.coroutines.CompletableDeferred<Unit>? = null
    var moveHold: kotlinx.coroutines.CompletableDeferred<Unit>? = null
    data class AssignmentCall(
        val date: LocalDate,
        val id: SongId,
        val instrument: Instrument,
        val ordinal: SlotPosition,
        val name: MusicianName,
    )
    val assignmentCalls = mutableListOf<AssignmentCall>()

    override suspend fun setSongPlayed(jamDate: LocalDate, songId: SongId, played: Boolean): SetSongPlayedOutcome {
        playedCalls += Triple(jamDate, songId, played)
        playedHold?.await()
        return SetSongPlayedOutcome.PlayedSet(played)
    }

    override fun observePlayedChanges(): Flow<List<PlayedChange>> = playedChanges

    override fun dismissPlayedChange(id: Long) {
        dismissed += id
        dismissCalls += "PlayedChange" to id
        playedChanges.value = playedChanges.value.filterNot { it.id == id && it.state !is PlayedChange.State.Sending }
    }

    override suspend fun addSong(jamDate: LocalDate, songId: SongId, key: Key): AddSongOutcome {
        addCalls += AddCall(jamDate, songId, key)
        return AddSongOutcome.Added(addCalls.size)
    }

    override fun observeAdds(): Flow<List<SetlistAdd>> = adds

    override suspend fun removeSong(jamDate: LocalDate, songId: SongId): RemoveSongOutcome {
        removeCalls += jamDate to songId
        return RemoveSongOutcome.Removed
    }

    override fun observeRemoves(): Flow<List<SetlistRemove>> = removes

    override suspend fun setKey(jamDate: LocalDate, songId: SongId, key: Key): SetKeyOutcome {
        keyCalls += AddCall(jamDate, songId, key)
        return SetKeyOutcome.KeySet
    }

    override fun observeKeyChanges(): Flow<List<KeyChange>> = keyChanges

    data class LineupCall(val date: LocalDate, val id: SongId, val instrument: Instrument, val count: Int)
    val lineupCalls = mutableListOf<LineupCall>()
    var lineupHold: kotlinx.coroutines.CompletableDeferred<Unit>? = null

    override suspend fun setSlotCount(
        jamDate: LocalDate,
        songId: SongId,
        instrument: Instrument,
        count: Int,
    ): SetSlotCountOutcome {
        lineupCalls += LineupCall(jamDate, songId, instrument, count)
        lineupHold?.await()
        return SetSlotCountOutcome.SlotCountSet
    }

    override fun observeLineupChanges(): Flow<List<LineupChange>> = lineupChanges

    override suspend fun assignSlot(
        jamDate: LocalDate,
        songId: SongId,
        instrument: Instrument,
        ordinal: SlotPosition,
        musicianName: MusicianName,
    ): AssignSlotOutcome {
        assignmentCalls += AssignmentCall(jamDate, songId, instrument, ordinal, musicianName)
        return AssignSlotOutcome.Assigned
    }

    override fun observeAssignments(): Flow<List<Assignment>> = assignments

    override suspend fun addExtraParticipant(
        jamDate: LocalDate,
        songId: SongId,
        name: String,
        instrument: String,
    ): ExtraParticipantOutcome {
        extraAddCalls += ExtraAddCall(jamDate, songId, name, instrument)
        return ExtraParticipantOutcome.Changed
    }

    override suspend fun removeExtraParticipant(
        jamDate: LocalDate,
        songId: SongId,
        ordinal: Int,
        expectedName: String,
        expectedInstrument: String,
    ): ExtraParticipantOutcome {
        extraRemoveCalls += ExtraRemoveCall(jamDate, songId, ordinal, expectedName, expectedInstrument)
        return ExtraParticipantOutcome.Changed
    }

    override fun observeExtraParticipantChanges(): Flow<List<ExtraParticipantChange>> = extraParticipantChanges

    override suspend fun clearSlot(
        jamDate: LocalDate,
        songId: SongId,
        instrument: Instrument,
        ordinal: SlotPosition,
        expectedName: String,
    ): ClearSlotOutcome {
        clearCalls += ClearCall(jamDate, songId, instrument, ordinal, expectedName)
        return ClearSlotOutcome.Cleared
    }

    data class ClearCall(
        val date: LocalDate,
        val id: SongId,
        val instrument: Instrument,
        val ordinal: SlotPosition,
        val expectedName: String,
    )
    val clearCalls = mutableListOf<ClearCall>()

    override fun observeSlotClears(): Flow<List<SlotClear>> = slotClears

    override suspend fun moveSong(jamDate: LocalDate, songId: SongId, toPosition: Int): MoveSongOutcome {
        moveCalls += Triple(jamDate, songId, toPosition)
        moveHold?.await()
        return MoveSongOutcome.Moved
    }

    override fun observeMoves(): Flow<List<SetlistMove>> = moves

    // Creating a jam belongs to the assistant (assistant-create-jam); this screen never calls it.
    override suspend fun createJam(date: LocalDate, startTime: java.time.LocalTime, venue: String) =
        com.bbbjam.core.data.setlist.jamcreate.CreateJamOutcome.NotCreated(
            com.bbbjam.core.data.admin.WriteOutcome.Unavailable,
        )

    override suspend fun publishSetlist(jamDate: LocalDate): PublishOutcome {
        publishCalls += jamDate
        publishes.value = publishes.value + SetlistPublish(900, jamDate, SetlistPublish.State.Sending)
        publishHold?.await()
        publishes.value = publishes.value.filterNot { it.id == 900L }
        return publishResults.removeFirstOrNull() ?: PublishOutcome.Published(alreadyPublished = false)
    }

    override fun observePublishes(): Flow<List<SetlistPublish>> = publishes

    override fun dismissPublish(id: Long) {
        dismissed += id
        publishes.value = publishes.value.filterNot { it.id == id && it.state is SetlistPublish.State.Failed }
    }

    override suspend fun setJamStatus(
        jamDate: LocalDate,
        status: com.bbbjam.core.model.JamStatus,
    ): com.bbbjam.core.data.setlist.jamstatus.SetJamStatusOutcome {
        statusCalls += jamDate to status
        statusHold?.await()
        return com.bbbjam.core.data.setlist.jamstatus.SetJamStatusOutcome.StatusSet(status, changed = true)
    }

    override fun observeJamStatusChanges(): Flow<List<com.bbbjam.core.data.setlist.jamstatus.JamStatusChange>> =
        statusChanges

    override fun dismissJamStatusChange(id: Long) {
        dismissed += id
        statusChanges.value = statusChanges.value.filterNot {
            it.id == id && it.state !is com.bbbjam.core.data.setlist.jamstatus.JamStatusChange.State.Sending
        }
    }

    // Editing and deleting jams belongs to the Jams tab (admin-edit-delete-jam); this screen never calls it.
    override suspend fun updateJam(
        jamDate: LocalDate,
        newDate: LocalDate,
        startTime: java.time.LocalTime,
        venue: String,
    ) = com.bbbjam.core.data.setlist.jamedit.UpdateJamOutcome.NotUpdated(
        com.bbbjam.core.data.admin.WriteOutcome.Unavailable,
    )

    override suspend fun deleteJam(jamDate: LocalDate, expectedSongs: Int) =
        com.bbbjam.core.data.setlist.jamedit.DeleteJamOutcome.NotDeleted(
            com.bbbjam.core.data.admin.WriteOutcome.Unavailable,
        )

    override fun observeJamEdits(): Flow<List<com.bbbjam.core.data.setlist.jamedit.JamEdit>> =
        kotlinx.coroutines.flow.emptyFlow()

    override fun dismissJamEdit(id: Long) = Unit

    /** Every typed dismiss, as (contract noun, id): which contract a card's "Cerrar" went through. */
    val dismissCalls = mutableListOf<Pair<String, Long>>()

    override fun dismissAdd(id: Long) {
        dismissed += id
        dismissCalls += "Add" to id
        adds.value = adds.value.filterNot { it.id == id && it.state is SetlistAdd.State.Failed }
    }

    override fun dismissRemove(id: Long) {
        dismissed += id
        dismissCalls += "Remove" to id
        removes.value = removes.value.filterNot { it.id == id && it.state is SetlistRemove.State.Failed }
    }

    override fun dismissKeyChange(id: Long) {
        dismissed += id
        dismissCalls += "KeyChange" to id
        keyChanges.value = keyChanges.value.filterNot { it.id == id && it.state is KeyChange.State.Failed }
    }

    override fun dismissLineupChange(id: Long) {
        dismissed += id
        dismissCalls += "LineupChange" to id
        lineupChanges.value = lineupChanges.value.filterNot { it.id == id && it.state is LineupChange.State.Failed }
    }

    override fun dismissAssignment(id: Long) {
        dismissed += id
        dismissCalls += "Assignment" to id
        assignments.value = assignments.value.filterNot { it.id == id && it.state is Assignment.State.Failed }
    }

    override fun dismissSlotClear(id: Long) {
        dismissed += id
        dismissCalls += "SlotClear" to id
        slotClears.value = slotClears.value.filterNot { it.id == id && it.state is SlotClear.State.Failed }
    }

    override fun dismissMove(id: Long) {
        dismissed += id
        dismissCalls += "Move" to id
        moves.value = moves.value.filterNot { it.id == id && it.state is SetlistMove.State.Failed }
    }

    override fun dismissExtraParticipantChange(id: Long) {
        dismissed += id
        dismissCalls += "ExtraParticipantChange" to id
        extraParticipantChanges.value =
            extraParticipantChanges.value.filterNot { it.id == id && it.state is ExtraParticipantChange.State.Failed }
    }
}

/** The list's add, remove and move contracts, all this one fake (as `:app` binds them). */
internal fun FakeSetlistRepository.writes() = NextJamSetlistWrites(this, this, this, this)

/** The six song-level contracts, all this one fake. */
internal fun FakeSetlistRepository.sources() = SongOverlaySources(this, this, this, this, this, this)
