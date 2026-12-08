package fyi.urbanlabs.ui

import fyi.urbanlabs.catalog.Topics
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertNull
import kotlin.test.assertTrue

class FormatTest {
    @Test
    fun anUnknownPriceIsNeverShownAsFree() {
        assertEquals(PriceText.Unknown, priceText(course("1")))
        assertEquals(PriceText.AskOrganizer("Ateneu"), priceText(course("1", organizer = "Ateneu")))
        assertEquals(PriceText.Free, priceText(course("1", priceCents = 0)))
        assertEquals(PriceText.Amount(4500, "EUR"), priceText(course("1", priceCents = 4500)))
    }

    @Test
    fun aCancelledFreeCourseShowsNoPrice() {
        assertFalse(showsPrice(course("1", priceCents = 0, cancelled = true)))
        assertTrue(showsPrice(course("1", priceCents = 1000, cancelled = true)))
        assertTrue(showsPrice(course("1", cancelled = true)))
    }

    @Test
    fun dateRanges() {
        val format = { date: String -> "<$date>" }
        assertNull(dateRange(course("1"), format))
        assertEquals("<2027-01-10>", dateRange(course("1", startDate = "2027-01-10"), format))
        assertEquals(
            "<2027-01-10>",
            dateRange(course("1", startDate = "2027-01-10", endDate = "2027-01-10"), format),
        )
        assertEquals(
            "<2027-01-10> – <2027-03-28>",
            dateRange(course("1", startDate = "2027-01-10", endDate = "2027-03-28"), format),
        )
    }

    @Test
    fun everyTopicHasALabel() {
        assertEquals(Topics.ALL.toSet(), topicLabels.keys)
    }
}
