package fyi.urbanlabs

import fyi.urbanlabs.catalog.Course
import fyi.urbanlabs.catalog.CourseFilters
import fyi.urbanlabs.catalog.filterCourses
import fyi.urbanlabs.catalog.foldText
import fyi.urbanlabs.catalog.parseTitleQuery
import fyi.urbanlabs.catalog.titleMatches
import fyi.urbanlabs.catalog.tokenize
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

// The same cases as the website's tests/unit/title-match.test.ts, so both searches agree.
class SearchTest {
    private val nfdAngles = "Anglès" // "Anglès" decomposed
    private val nfdFotografia = "FOTOGRAFÍA" // "FOTOGRAFÍA" decomposed

    private fun matches(title: String, query: String): Boolean {
        val phrases = parseTitleQuery(query) ?: return false
        return titleMatches(tokenize(title), phrases)
    }

    @Test
    fun foldsCaseAccentsAndUnicodeComposition() {
        assertEquals("angles", foldText("ANGLÈS"))
        assertEquals("angles", foldText(nfdAngles))
        assertTrue(matches("Fotografía digital", "fotografia"))
        assertTrue(matches(nfdFotografia, "fotografía"))
    }

    @Test
    fun matchesEveryTypedWordAsTheStartOfATitleWord() {
        assertTrue(matches("Conversa en anglès", "conversa anglès"))
        assertTrue(matches("Conversa en anglès", "conv ang"))
        assertFalse(matches("Conversa en anglès", "conversa francès"))
        assertFalse(matches("Fotografia", "graf"))
    }

    @Test
    fun treatsPunctuationInsideAWordAsAPhraseOfTokens() {
        assertEquals(listOf("l", "art", "del", "comic"), tokenize("L'art del còmic"))
        assertTrue(matches("L'art del còmic", "l'ar"))
        assertFalse(matches("L'art del còmic", "l'comic"))
    }

    @Test
    fun ignoresQueryOperatorsAndReturnsNullWhenNothingCanMatch() {
        assertFalse(matches("Yoga i pilates", "yoga OR \"pilates\""))
        assertTrue(matches("Yoga or pilates", "yoga OR \"pilates\""))
        for (query in listOf("", "   ", "***", "\" -")) assertNull(parseTitleQuery(query))
    }

    private fun course(id: String, title: String, topic: String?, price: Long?, soldOut: Boolean = false) = Course(
        id = id, title = title, topic = topic, startDate = null, endDate = null, schedule = null,
        priceCents = price, currency = price?.let { "EUR" }, cancelled = false, soldOut = soldOut,
        organizer = null, municipality = null, officialUrl = "https://example.org/$id",
        lastVerifiedAt = "2026-12-08T00:00:00Z", centreId = null,
    )

    private val courses = listOf(
        course("a", "Ioga suau", "activitat-fisica", 0),
        course("b", "Ioga dinàmic", "activitat-fisica", 4500, soldOut = true),
        course("c", "Taller de ceràmica", "arts-i-manualitats", null),
        course("d", "Anglès B1", "idiomes", 12000),
    )

    private fun ids(filters: CourseFilters) = filterCourses(courses, filters).map { it.id }

    @Test
    fun composesFiltersAndKeepsTheApiOrder() {
        assertEquals(listOf("a", "b", "c", "d"), ids(CourseFilters()))
        assertEquals(listOf("a", "b"), ids(CourseFilters(query = "ioga")))
        assertEquals(listOf("a"), ids(CourseFilters(query = "ioga", maxPriceCents = 0)))
        assertEquals(listOf("a"), ids(CourseFilters(topic = "activitat-fisica", hideSoldOut = true)))
        assertEquals(listOf("d"), ids(CourseFilters(query = "angles")))
    }

    @Test
    fun anUnknownPriceNeverMatchesAPriceLimit() {
        assertEquals(listOf("a", "b"), ids(CourseFilters(maxPriceCents = 5000)))
    }

    @Test
    fun aQueryWithoutLettersOrDigitsMatchesNothing() {
        assertEquals(emptyList(), ids(CourseFilters(query = "***")))
    }
}
