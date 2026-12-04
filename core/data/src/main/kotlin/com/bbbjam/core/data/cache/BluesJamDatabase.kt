package com.bbbjam.core.data.cache

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase

/**
 * The on-device cache. Every table is a re-fetchable copy of Sheet data, so a schema change simply
 * normally drops the tables and refetches; the schema is not exported. Version 2 added the jam
 * tables and the `jam_song_resolved` view (`jams-repository-cache`); upgrading from 1 drops the
 * cached catalog too, which the next start refetches. [SetlistDao] (`admin-add-song-to-setlist`)
 * writes to the same tables, so it changed nothing in the schema. Version 3 added `jam_song.played`
 * (`song-played-state`, D-31); the destructive upgrade drops the cache and the next start refetches.
 * Version 4 preserves the version 3 cache and adds explicit completion, using the fixed migration
 * boundary of 3 December 2026 so the current jam survives offline and never rolls over with the clock.
 */
@Database(
    entities = [
        CatalogSongEntity::class,
        SyncStateEntity::class,
        JamEntity::class,
        JamSongEntity::class,
        JamSlotEntity::class,
        JamExtraEntity::class,
    ],
    views = [JamSongResolved::class],
    version = 4,
    exportSchema = false,
)
@TypeConverters(Converters::class)
internal abstract class BluesJamDatabase : RoomDatabase() {
    abstract fun catalogDao(): CatalogDao

    abstract fun catalogEditDao(): CatalogEditDao

    abstract fun jamsDao(): JamsDao

    abstract fun setlistDao(): SetlistDao

    companion object {
        const val FILE_NAME = "bluesjam-cache.db"

        fun create(context: Context): BluesJamDatabase =
            Room.databaseBuilder(context, BluesJamDatabase::class.java, FILE_NAME)
                .fallbackToDestructiveMigration(dropAllTables = true)
                .addMigrations(COMPLETION_MIGRATION)
                .build()

        internal val COMPLETION_MIGRATION = object : Migration(3, 4) {
            override fun migrate(db: SupportSQLiteDatabase) {
                db.execSQL("ALTER TABLE jam ADD COLUMN finished INTEGER NOT NULL DEFAULT 0")
                db.execSQL("UPDATE jam SET finished = 1 WHERE date < '2026-12-03'")
            }
        }
    }
}
