package fyi.urbanlabs.ui

import java.text.DateFormat
import java.text.NumberFormat
import java.text.ParseException
import java.text.SimpleDateFormat
import java.util.Currency
import java.util.Locale
import java.util.TimeZone

internal actual fun interfaceLanguage(): String =
    if (Locale.getDefault().language == "ca") "ca" else "es"

private fun locale(language: String) = Locale.forLanguageTag("$language-ES")

private val utc = TimeZone.getTimeZone("UTC")

// java.time needs API 26 or desugaring; minSdk is 24. Both sides use UTC so a local
// date never shifts by a day with the device's time zone.
internal actual fun formatLocalDate(isoDate: String, language: String): String {
    val parser = SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).apply {
        timeZone = utc
        isLenient = false
    }
    val date = try {
        parser.parse(isoDate)
    } catch (_: ParseException) {
        null
    } ?: return isoDate
    return DateFormat.getDateInstance(DateFormat.MEDIUM, locale(language))
        .apply { timeZone = utc }
        .format(date)
}

internal actual fun formatAmount(cents: Long, currency: String, language: String): String {
    val format = NumberFormat.getCurrencyInstance(locale(language))
    try {
        format.currency = Currency.getInstance(currency)
    } catch (_: IllegalArgumentException) {
        // Not an ISO 4217 code: show the number with the code rather than a wrong symbol.
        return "${NumberFormat.getNumberInstance(locale(language)).apply {
            minimumFractionDigits = 2
            maximumFractionDigits = 2
        }.format(cents / 100.0)} $currency"
    }
    return format.format(cents / 100.0)
}
