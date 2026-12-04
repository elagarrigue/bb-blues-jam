package com.bbbjam.core.data.jams

import java.time.Clock
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/**
 * The Buenos Aires clock for date labels, refresh windows and scheduling validation (P7).
 * Completion is explicit and does not depend on this clock.
 */
class JamCalendar(private val clock: Clock, val zone: ZoneId) {
    /** The current instant. */
    fun now(): Instant = clock.instant()

    /** Today's date in [zone]. */
    fun today(): LocalDate = clock.instant().atZone(zone).toLocalDate()

    companion object {
        /** The jam's own time zone. */
        val BUENOS_AIRES: ZoneId = ZoneId.of("America/Argentina/Buenos_Aires")
    }
}
