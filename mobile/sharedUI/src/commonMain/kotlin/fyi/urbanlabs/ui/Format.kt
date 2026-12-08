package fyi.urbanlabs.ui

import fyi.urbanlabs.catalog.Course

// Dates and amounts are formatted in the interface language, which is Catalan or the
// default Spanish: string resources fall back to Spanish for any other system language,
// so formats follow them instead of the system locale.

/** "ca" when the system language is Catalan, otherwise "es". */
internal expect fun interfaceLanguage(): String

/** An ISO local date (yyyy-MM-dd) in the medium style, as on the website. */
internal expect fun formatLocalDate(isoDate: String, language: String): String

internal expect fun formatAmount(cents: Long, currency: String, language: String): String

/** What the price line says. Unknown stays unknown: a null price is never "free". */
sealed interface PriceText {
    data object Unknown : PriceText
    data class AskOrganizer(val organizer: String) : PriceText
    data object Free : PriceText
    data class Amount(val cents: Long, val currency: String) : PriceText
}

fun priceText(course: Course): PriceText {
    val cents = course.priceCents
        ?: return course.organizer?.let(PriceText::AskOrganizer) ?: PriceText.Unknown
    return if (cents == 0L) PriceText.Free
    // The API states a currency with every price; EUR is the website's assumption too.
    else PriceText.Amount(cents, course.currency ?: "EUR")
}

/** A cancelled free course shows no price, as on the website. */
fun showsPrice(course: Course): Boolean = !(course.cancelled && course.priceCents == 0L)

/** "start – end", "start" for a single day, or null when the source gives no dates. */
fun dateRange(course: Course, format: (String) -> String): String? {
    val start = course.startDate ?: return null
    val end = course.endDate
    return if (end != null && end != start) "${format(start)} – ${format(end)}" else format(start)
}
