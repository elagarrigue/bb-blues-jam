package com.bbbjam.core.data.cache

import androidx.sqlite.SQLiteConnection
import androidx.sqlite.db.SupportSQLiteDatabase
import androidx.sqlite.driver.bundled.BundledSQLiteDriver
import java.lang.reflect.Proxy
import org.junit.Assert.assertEquals
import org.junit.Test

class JamCompletionMigrationTest {
    @Test
    fun `v3 cache migration keeps all rows and archives only dates before December 3`() {
        BundledSQLiteDriver().open(":memory:").use { connection ->
            connection.execute("CREATE TABLE jam (date TEXT NOT NULL PRIMARY KEY, status TEXT NOT NULL)")
            connection.execute(
                "INSERT INTO jam VALUES ('2026-12-02', 'PUBLISHED'), " +
                    "('2026-12-03', 'CREATED'), ('2026-12-06', 'PUBLISHED')",
            )
            // Execute the production SupportSQLite migration against real bundled SQLite.
            val database = Proxy.newProxyInstance(
                SupportSQLiteDatabase::class.java.classLoader,
                arrayOf(SupportSQLiteDatabase::class.java),
            ) { _, method, args ->
                check(method.name == "execSQL")
                connection.execute(args!![0] as String)
                null
            } as SupportSQLiteDatabase
            BluesJamDatabase.COMPLETION_MIGRATION.migrate(database)
            connection.prepare("SELECT date, finished, status FROM jam ORDER BY date").use { rows ->
                val actual = mutableListOf<Triple<String, Long, String>>()
                while (rows.step()) actual += Triple(rows.getText(0), rows.getLong(1), rows.getText(2))
                assertEquals(
                    listOf(
                        Triple("2026-12-02", 1L, "PUBLISHED"),
                        Triple("2026-12-03", 0L, "CREATED"),
                        Triple("2026-12-06", 0L, "PUBLISHED"),
                    ),
                    actual,
                )
            }
        }
    }
}

private fun SQLiteConnection.execute(sql: String) {
    prepare(sql).use { it.step() }
}
