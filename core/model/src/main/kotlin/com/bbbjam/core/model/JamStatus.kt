package com.bbbjam.core.model

/**
 * Publication status of a [Jam] (D-26). Completion is independent: [Jam.finished] archives a jam
 * only after the admin explicitly finishes it.
 */
enum class JamStatus {
    /** The admin is preparing the jam; for musicians it does not exist (no date, no list). */
    DRAFT,

    /** Musicians see the date, time and venue and that the list is being assembled, not the list. */
    CREATED,

    /** The setlist is visible to musicians. */
    PUBLISHED,
}
