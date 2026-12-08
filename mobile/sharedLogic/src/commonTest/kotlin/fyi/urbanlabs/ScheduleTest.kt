package fyi.urbanlabs

import fyi.urbanlabs.catalog.formatSchedule
import kotlin.test.Test
import kotlin.test.assertEquals

// The website's cases (tests/unit/schedule.test.ts), plus accented capitals.
class ScheduleTest {
    @Test
    fun catalanWeekdaysInSpanishWithoutChangingTimesOrUnknownText() {
        listOf(
            "Dilluns" to "Lunes",
            "Dimarts" to "Martes",
            "Dimecres" to "Miércoles",
            "Dijous" to "Jueves",
            "Divendres" to "Viernes",
            "Dissabte" to "Sábado",
            "Diumenge" to "Domingo",
            "Dissabtes i diumenges" to "Sábados y domingos",
            "DILLUNS I DIMARTS" to "LUNES Y MARTES",
            "Dilluns, dimecres i divendres de 9.30 a 11 h" to
                "Lunes, miércoles y viernes de 9.30 a 11 h",
            "Dijous 18:00 h a 19:30 h" to "Jueves 18:00 h a 19:30 h",
            "A determinar" to "A determinar",
            "Martes 17.30 a 19 h" to "Martes 17.30 a 19 h",
            "dillunsada" to "dillunsada",
            "DIMECRES I DISSABTES" to "MIÉRCOLES Y SÁBADOS",
        ).forEach { (source, expected) -> assertEquals(expected, formatSchedule(source, "es")) }
    }

    @Test
    fun spanishWeekdaysInCatalan() {
        listOf(
            "Sábado 11:30–13:00. 2º sábado de mes" to "Dissabte 11:30–13:00. 2º dissabte de mes",
            "Lunes 09:30–10:30 · Miércoles 15:30–16:30" to
                "Dilluns 09:30–10:30 · Dimecres 15:30–16:30",
            "DOMINGOS" to "DIUMENGES",
            "Martesana" to "Martesana",
            "MIÉRCOLES Y SÁBADOS" to "DIMECRES Y DISSABTES",
        ).forEach { (source, expected) -> assertEquals(expected, formatSchedule(source, "ca")) }
    }

    @Test
    fun keepsSchedulesAlreadyInTheInterfaceLanguage() {
        val source = "Dilluns i dimecres de 9.30 a 11 h"
        assertEquals(source, formatSchedule(source, "ca"))
        assertEquals("Lunes y miércoles", formatSchedule("Lunes y miércoles", "es"))
    }
}
