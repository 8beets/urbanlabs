package fyi.urbanlabs.catalog

// Mirrors the website's title search (src/lib/catalog/title-match.ts), so a query finds
// the same courses in the app as on the web: case and accents are ignored, and every
// typed word must match the start of a title word.

/** Canonical decomposition (NFD), from the platform's Unicode tables. */
internal expect fun decompose(text: String): String

private fun Char.isMark() = category == CharCategory.NON_SPACING_MARK ||
    category == CharCategory.COMBINING_SPACING_MARK ||
    category == CharCategory.ENCLOSING_MARK

/** Folds case and strips diacritics from composed and decomposed text alike. */
fun foldText(text: String): String =
    decompose(text).filterNot { it.isMark() }.lowercase()

// unicode61 token characters: letters, numbers and private-use characters. Surrogate
// halves count too, so letters outside the BMP are not split apart.
private fun Char.isTokenChar() = isLetterOrDigit() ||
    category == CharCategory.PRIVATE_USE || isSurrogate() ||
    category == CharCategory.LETTER_NUMBER || category == CharCategory.OTHER_NUMBER

fun tokenize(text: String): List<String> {
    val tokens = mutableListOf<String>()
    val current = StringBuilder()
    for (c in foldText(text)) {
        if (c.isTokenChar()) current.append(c)
        else if (current.isNotEmpty()) {
            tokens += current.toString()
            current.clear()
        }
    }
    if (current.isNotEmpty()) tokens += current.toString()
    return tokens
}

/**
 * Parses a search box value into phrases: one per whitespace-separated word with a letter
 * or digit, whose last token is a prefix. Returns null when nothing can match.
 */
fun parseTitleQuery(query: String): List<List<String>>? {
    val phrases = query.split(Regex("\\s+"))
        .filter { word -> word.any { it.isLetterOrDigit() } }
        .map(::tokenize)
        .filter { it.isNotEmpty() }
    return phrases.ifEmpty { null }
}

private fun containsPhrase(tokens: List<String>, phrase: List<String>): Boolean {
    val last = phrase.lastIndex
    for (start in 0..tokens.size - phrase.size) {
        val matches = phrase.indices.all { offset ->
            val token = tokens[start + offset]
            if (offset == last) token.startsWith(phrase[offset]) else token == phrase[offset]
        }
        if (matches) return true
    }
    return false
}

/** True when every phrase occurs in the title tokens. */
fun titleMatches(titleTokens: List<String>, phrases: List<List<String>>): Boolean =
    phrases.all { containsPhrase(titleTokens, it) }

data class CourseFilters(
    val query: String = "",
    val topic: String? = null,
    /** Courses with an unknown price never match a price limit, as on the website. */
    val maxPriceCents: Long? = null,
    val hideSoldOut: Boolean = false,
) {
    val isActive get() = query.isNotBlank() || topic != null || maxPriceCents != null || hideSoldOut
}

/** Applies [filters] keeping the API's order, which is the website's listing order. */
fun filterCourses(courses: List<Course>, filters: CourseFilters): List<Course> {
    val phrases = parseTitleQuery(filters.query)
    // A query with no letters or digits cannot match anything, as on the website.
    if (filters.query.isNotBlank() && phrases == null) return emptyList()
    return courses.filter { course ->
        (filters.topic == null || course.topic == filters.topic) &&
            (filters.maxPriceCents == null ||
                (course.priceCents != null && course.priceCents <= filters.maxPriceCents)) &&
            (!filters.hideSoldOut || !course.soldOut) &&
            (phrases == null || titleMatches(course.titleTokens, phrases))
    }
}
