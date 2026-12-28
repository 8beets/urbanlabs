package fyi.urbanlabs.api

import com.eightbeets.jsonapi.Document
import com.eightbeets.jsonapi.JsonApiClient
import com.eightbeets.jsonapi.JsonApiProtocolException
import fyi.urbanlabs.catalog.City
import fyi.urbanlabs.catalog.CityCatalog
import io.ktor.client.engine.HttpClientEngine
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope

/** Cities and the generation time of the document that listed them. */
data class CityList(val cities: List<City>, val generatedAt: String?)

/**
 * Read-only client of the UrbanLabs public API (docs/api.md). It starts at the entry point
 * and follows links instead of building URLs, as the documentation asks. [JsonApiClient]
 * refuses links outside [baseUrl] and retries network errors and 502 to 504 responses.
 */
class UrbanLabsApi(engine: HttpClientEngine, baseUrl: String = DEFAULT_BASE_URL) {
    private val client = JsonApiClient(baseUrl) {
        this.engine = engine
        timeouts {
            connect = 15.seconds
            request = 60.seconds
        }
    }

    suspend fun cities(): CityList {
        val entry = client.get("")
        val citiesLink = entry.links["cities"]?.href
            ?: throw JsonApiProtocolException("The entry point has no cities link")
        val pages = fetchAll(citiesLink)
        return CityList(decodeCities(pages).items, pages.first().generatedAt)
    }

    /** All live courses of [city] with its centres, fetched in parallel. */
    suspend fun cityCatalog(city: City): CityCatalog = coroutineScope {
        val coursePages = async { fetchAll(city.coursesLink) }
        val centrePages = async { fetchAll(city.centresLink) }
        val courses = decodeCourses(coursePages.await())
        val centres = decodeCentres(centrePages.await())
        CityCatalog(
            courses = courses.items,
            centres = centres.items.associateBy { it.id },
            generatedAt = coursePages.await().first().generatedAt,
            invalidRecords = courses.invalid + centres.invalid,
        )
    }

    // Collections are one document today; if one grows too large it gets JSON:API
    // pagination, and a missing `next` link marks the end. The library's `pages` takes a
    // path below the base URL, not a link from the server, so it does not fit here.
    private suspend fun fetchAll(link: String): List<Document> {
        val pages = mutableListOf<Document>()
        var next: String? = link
        while (next != null) {
            if (pages.size >= MAX_PAGES) throw JsonApiProtocolException("Too many pages at $link")
            val page = client.page(next) ?: break
            pages += page
            next = page.links["next"]?.href
        }
        return pages
    }

    companion object {
        const val DEFAULT_BASE_URL = "https://urbanlabs.fyi/api/v1"
        private const val MAX_PAGES = 100
    }
}
