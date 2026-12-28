package fyi.urbanlabs

import com.eightbeets.jsonapi.ApiException
import com.eightbeets.jsonapi.JsonApiProtocolException
import fyi.urbanlabs.api.UrbanLabsApi
import io.ktor.client.engine.mock.MockEngine
import io.ktor.client.engine.mock.respond
import io.ktor.http.HttpHeaders
import io.ktor.http.HttpStatusCode
import io.ktor.http.headersOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNull
import kotlin.test.assertTrue
import kotlinx.coroutines.test.runTest

class UrbanLabsApiTest {
    private val base = "https://urbanlabs.fyi"

    private fun api(routes: Map<String, Pair<HttpStatusCode, String>>, requested: MutableList<String> = mutableListOf()) =
        UrbanLabsApi(
            MockEngine { request ->
                val url = request.url.toString()
                requested += url
                val (status, body) = routes[url] ?: (HttpStatusCode.NotFound to
                    """{"type":"about:blank","title":"Not Found","status":404,"detail":"No API document exists at this path."}""")
                respond(body, status, headersOf(HttpHeaders.ContentType, "application/vnd.api+json"))
            },
            "$base/api/v1",
        )

    private val live = mapOf(
        "$base/api/v1/" to (HttpStatusCode.OK to ENTRY),
        "$base/api/v1/cities" to (HttpStatusCode.OK to CITIES),
        "$base/api/v1/cities/anoia/courses" to (HttpStatusCode.OK to ANOIA_COURSES),
        "$base/api/v1/cities/anoia/centres" to (HttpStatusCode.OK to ANOIA_CENTRES),
    )

    @Test
    fun followsLinksFromTheEntryPointToCities() = runTest {
        val list = api(live).cities()
        assertEquals(listOf("anoia", "barcelona"), list.cities.map { it.id })
        val anoia = list.cities.first()
        assertEquals("Anoia", anoia.name)
        assertEquals("Catalunya", anoia.regionName)
        assertEquals("/api/v1/cities/anoia/courses", anoia.coursesLink)
        assertTrue(anoia.dataCredit!!.url.startsWith("https://"))
        assertEquals("2026-12-08T08:14:50.356Z", list.generatedAt)
    }

    @Test
    fun loadsCoursesWithTheirCentresAndKeepsUnknownsNull() = runTest {
        val api = api(live)
        val anoia = api.cities().cities.first()
        val catalog = api.cityCatalog(anoia)

        assertEquals(4, catalog.courses.size)
        assertEquals(0, catalog.invalidRecords)
        val free = catalog.courses.first()
        assertEquals("Taller per a adults 'Corona de Nadal'", free.title)
        assertEquals(0L, free.priceCents)
        assertEquals("2026-12-10", free.startDate)
        assertEquals("Santa Margarida de Montbui", free.municipality)
        // An unpublished price is null, never zero.
        val unknown = catalog.courses[1]
        assertNull(unknown.priceCents)
        assertNull(unknown.currency)
        // Every course points at a centre of the same city.
        assertTrue(catalog.courses.all { catalog.centres.containsKey(it.centreId) })
    }

    @Test
    fun followsPaginationLinksUntilThereIsNoNext() = runTest {
        val page1 = ANOIA_COURSES.replace(
            "\"self\": \"/api/v1/cities/anoia/courses\"",
            "\"self\": \"/api/v1/cities/anoia/courses\", \"next\": \"/api/v1/cities/anoia/courses?page=2\"",
        )
        val routes = live + ("$base/api/v1/cities/anoia/courses" to (HttpStatusCode.OK to page1)) +
            ("$base/api/v1/cities/anoia/courses?page=2" to (HttpStatusCode.OK to ANOIA_COURSES))
        val api = api(routes)
        val catalog = api.cityCatalog(api.cities().cities.first())
        assertEquals(8, catalog.courses.size)
    }

    @Test
    fun dropsInvalidRecordsWithoutLosingTheRest() = runTest {
        val broken = ANOIA_COURSES
            .replaceFirst("\"officialUrl\": \"https://", "\"officialUrl\": \"javascript://")
            .replaceFirst("\"startDate\": \"2026-12-12\"", "\"startDate\": \"12/12/2026\"")
        val api = api(live + ("$base/api/v1/cities/anoia/courses" to (HttpStatusCode.OK to broken)))
        val catalog = api.cityCatalog(api.cities().cities.first())
        assertEquals(2, catalog.courses.size)
        assertEquals(2, catalog.invalidRecords)
    }

    @Test
    fun dropsRecordsThatAreNotResourcesWithoutLosingTheRest() = runTest {
        val broken = ANOIA_COURSES
            .replaceFirst("\"id\": \"7b50963c", "\"key\": \"7b50963c")
            .replaceFirst("\"type\": \"courses\",\n   \"id\": \"3922bc10", "\"type\": \"events\",\n   \"id\": \"3922bc10")
        val api = api(live + ("$base/api/v1/cities/anoia/courses" to (HttpStatusCode.OK to broken)))
        val catalog = api.cityCatalog(api.cities().cities.first())
        assertEquals(2, catalog.courses.size)
        assertEquals(2, catalog.invalidRecords)
    }

    @Test
    fun reportsHttpErrors() = runTest {
        val error = assertFailsWith<ApiException> { api(emptyMap()).cities() }
        assertEquals(404, error.status)
    }

    @Test
    fun refusesLinksOffTheApiOrigin() = runTest {
        val requested = mutableListOf<String>()
        val hostile = CITIES.replace("\"/api/v1/cities/anoia/courses\"", "\"https://evil.example/courses\"")
        val api = api(live + ("$base/api/v1/cities" to (HttpStatusCode.OK to hostile)), requested)
        val anoia = api.cities().cities.first()
        assertFailsWith<IllegalArgumentException> { api.cityCatalog(anoia) }
        assertTrue(requested.none { it.contains("evil") })
    }

    @Test
    fun rejectsSomethingThatIsNotAnApiDocument() = runTest {
        val api = api(live + ("$base/api/v1/" to (HttpStatusCode.OK to "<html>maintenance</html>")))
        assertFailsWith<JsonApiProtocolException> { api.cities() }
    }
}
