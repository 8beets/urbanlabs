package fyi.urbanlabs.catalog

// Mirrors the website's schedule display (src/i18n/schedule.ts). Source schedules name
// weekdays in Spanish (Zaragoza, Vitoria) or Catalan (Barcelona, Girona, El Prat…); each
// is shown in the interface language. Only weekday names and the Catalan "i" between
// them change: times and other source prose stay as published.

// Monday to Sunday, as the website's Intl weekday names (lower case).
private val weekdays = mapOf(
    "es" to listOf("lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"),
    "ca" to listOf("dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte", "diumenge"),
)

private fun otherLanguage(language: String) = if (language == "es") "ca" else "es"

// Plurals ("sábados", "dissabtes") add an "s" in both languages.
private val sourceWeekday = weekdays.mapValues { (_, names) ->
    Regex("(?<!\\p{L})(${names.joinToString("|")})(s?)(?!\\p{L})", RegexOption.IGNORE_CASE)
}

// "Dilluns i dimarts" → "Lunes y martes": a Catalan "i" followed by a Spanish weekday.
private val catalanAnd = Regex(
    "(?<!\\p{L})i(?=\\s+(?:${weekdays.getValue("es").joinToString("|")})s?(?!\\p{L}))",
    RegexOption.IGNORE_CASE,
)

/** Keeps the source word's capitalisation (all caps or initial capital). */
private fun matchCase(word: String, translated: String): String = when {
    word == word.uppercase() -> translated.uppercase()
    word.first().isUpperCase() -> translated.replaceFirstChar { it.uppercaseChar() }
    else -> translated
}

/**
 * [schedule] with its weekday names in [language] ("es" or "ca"), without translating
 * other source prose or inferring sessions. Other languages get the text unchanged.
 */
fun formatSchedule(schedule: String, language: String): String {
    val names = weekdays[language] ?: return schedule
    val source = otherLanguage(language)
    val sourceNames = weekdays.getValue(source)
    val translated = sourceWeekday.getValue(source).replace(schedule) { match ->
        val (day, plural) = match.destructured
        matchCase(match.value, names[sourceNames.indexOf(day.lowercase())] + plural.lowercase())
    }
    if (language == "ca") return translated
    return catalanAnd.replace(translated) { if (it.value == "I") "Y" else "y" }
}
