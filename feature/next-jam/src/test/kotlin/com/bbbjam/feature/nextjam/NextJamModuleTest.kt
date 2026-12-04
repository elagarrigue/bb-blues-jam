package com.bbbjam.feature.nextjam

import com.bbbjam.core.data.admin.AdminSession
import com.bbbjam.core.data.catalog.CatalogRepository
import com.bbbjam.core.data.catalog.CatalogSnapshot
import com.bbbjam.core.data.catalog.RefreshOutcome
import com.bbbjam.core.data.jams.JamCalendar
import com.bbbjam.core.data.jams.JamsRepository
import com.bbbjam.core.data.musician.MusicianFilterPreference
import com.bbbjam.core.data.presence.SongPresence
import com.bbbjam.core.data.setlist.SetlistRepository
import com.bbbjam.core.data.setlist.add.SetlistSongAddRepository
import com.bbbjam.core.data.setlist.assign.SetlistAssignmentRepository
import com.bbbjam.core.data.setlist.clear.SetlistSlotClearRepository
import com.bbbjam.core.data.setlist.extras.SetlistExtraParticipantRepository
import com.bbbjam.core.data.setlist.key.SetlistKeyChangeRepository
import com.bbbjam.core.data.setlist.lineup.SetlistLineupRepository
import com.bbbjam.core.data.setlist.move.SetlistMoveRepository
import com.bbbjam.core.data.setlist.played.SetlistPlayedRepository
import com.bbbjam.core.data.setlist.remove.SetlistSongRemoveRepository
import com.bbbjam.core.data.testing.FakeAdminSession
import com.bbbjam.core.data.testing.FakeJamsRepository
import com.bbbjam.feature.nextjam.addsong.AddSongPresenter
import com.bbbjam.feature.nextjam.assign.AssignMusicianPresenter
import com.bbbjam.feature.nextjam.di.nextJamModule
import com.bbbjam.feature.nextjam.setkey.SetKeyPresenter
import com.bbbjam.feature.nextjam.songdetail.SongDetailPresenter
import java.time.Clock
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.emptyFlow
import org.junit.Assert.assertNotSame
import org.junit.Test
import org.koin.dsl.koinApplication
import org.koin.dsl.module

class NextJamModuleTest {
    @Test
    fun `nextJamModule resolves new presenters each time once the data bindings exist`() {
        val dataBindings = module {
            single<JamsRepository> { FakeJamsRepository() }
            single { JamCalendar(Clock.systemUTC(), JamCalendar.BUENOS_AIRES) }
            single<AdminSession> { FakeAdminSession() }
            single<MusicianFilterPreference> { FakeMusicianFilterPreference() }
            single<SongPresence> { FakeSongPresence() }
            // `:app` binds each narrow contract to the one SetlistRepository instance; so does this test.
            single<SetlistRepository> { FakeSetlistRepository() }
            single<com.bbbjam.core.data.setlist.jamstatus.SetlistJamStatusRepository> { get<SetlistRepository>() }
            single<SetlistAssignmentRepository> { get<SetlistRepository>() }
            single<SetlistExtraParticipantRepository> { get<SetlistRepository>() }
            single<SetlistKeyChangeRepository> { get<SetlistRepository>() }
            single<SetlistLineupRepository> { get<SetlistRepository>() }
            single<SetlistMoveRepository> { get<SetlistRepository>() }
            single<SetlistSlotClearRepository> { get<SetlistRepository>() }
            single<SetlistSongAddRepository> { get<SetlistRepository>() }
            single<SetlistSongRemoveRepository> { get<SetlistRepository>() }
            single<SetlistPlayedRepository> { get<SetlistRepository>() }
            single<CatalogRepository> { NoCatalog }
        }
        val app = koinApplication { modules(nextJamModule, dataBindings) }
        try {
            val first = app.koin.get<NextJamPresenter>()
            val second = app.koin.get<NextJamPresenter>()
            // factory, not single: presenters hold no state; the composition does.
            assertNotSame(first, second)
            assertNotSame(app.koin.get<AssignMusicianPresenter>(), app.koin.get<AssignMusicianPresenter>())
            assertNotSame(app.koin.get<AddSongPresenter>(), app.koin.get<AddSongPresenter>())
            assertNotSame(app.koin.get<SetKeyPresenter>(), app.koin.get<SetKeyPresenter>())
            assertNotSame(app.koin.get<SongDetailPresenter>(), app.koin.get<SongDetailPresenter>())
        } finally {
            app.close()
        }
    }
}

private object NoCatalog : CatalogRepository {
    override fun observeCatalog(): Flow<CatalogSnapshot> = emptyFlow()

    override suspend fun refresh(): RefreshOutcome = error("not called")
}
