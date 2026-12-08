package fyi.urbanlabs.ui

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class FormatAndroidTest {
    @Test
    fun localDatesDoNotShiftWithTheDeviceTimeZone() {
        val saved = java.util.TimeZone.getDefault()
        try {
            java.util.TimeZone.setDefault(java.util.TimeZone.getTimeZone("Pacific/Honolulu"))
            assertTrue(formatLocalDate("2027-01-10", "es").startsWith("10 "))
            assertTrue(formatLocalDate("2027-01-10", "ca").startsWith("10 "))
        } finally {
            java.util.TimeZone.setDefault(saved)
        }
    }

    @Test
    fun anInvalidDateIsShownAsPublished() {
        assertEquals("2027-13-45", formatLocalDate("2027-13-45", "es"))
    }

    @Test
    fun amountsUseTheInterfaceLanguage() {
        // Non-breaking spaces vary between JDK and Android locale data.
        val normalise = { s: String -> s.replace(' ', ' ').replace(' ', ' ') }
        assertEquals("45,00 €", normalise(formatAmount(4500, "EUR", "es")))
        assertEquals("45,00 €", normalise(formatAmount(4500, "EUR", "ca")))
    }
}
