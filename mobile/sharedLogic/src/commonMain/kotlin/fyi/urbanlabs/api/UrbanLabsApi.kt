package fyi.urbanlabs.api

import fyi.urbanlabs.catalog.City
import fyi.urbanlabs.catalog.CityCatalog
import io.ktor.client.HttpClient
import io.ktor.client.HttpClientConfig
import io.ktor.client.plugins.HttpRequestRetry
import io.ktor.client.plugins.HttpTimeout
import io.ktor.client.request.accept
import io.ktor.client.request.get
import io.ktor.client.statement.bodyAsText
import io.ktor.http.ContentType
import io.ktor.http.isSuccess
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.JsonArray

/** The API answered with an error, or with something that is not an API document. */
class ApiException(message: String, val status: Int? = null) : Exception(message)

/** Cities and the generation time of the document that listed them. */
data class CityList(val cities: List<City>, val generatedAt: String?)

/**
 * Read-only client of the UrbanLabs public API (docs/api.md). It starts at the entry point
 * and follows links instead of building URLs, as the documentation asks, and only follows
 * links on [baseUrl]'s origin.
 */
class UrbanLabsApi(
    private val client: HttpClient,
    private val baseUrl: String = DEFAULT_BASE_URL,
) {
    suspend fun cities(): CityList {
        val entry = fetch("$baseUrl/api/v1/")
        val citiesLink = entry.links["cities"] ?: throw ApiException("The entry point has no cities link")
        val pages = fetchAll(citiesLink)
        val decoded = decodeCities(pages.merged())
        return CityList(decoded.items, pages.first().generatedAt)
    }

    /** All live courses of [city] with its centres, fetched in parallel. */
    suspend fun cityCatalog(city: City): CityCatalog = coroutineScope {
        val coursePages = async { fetchAll(city.coursesLink) }
        val centrePages = async { fetchAll(city.centresLink) }
        val courses = decodeCourses(coursePages.await().merged())
        val centres = decodeCentres(centrePages.await().merged())
        CityCatalog(
            courses = courses.items,
            centres = centres.items.associateBy { it.id },
            generatedAt = coursePages.await().first().generatedAt,
            invalidRecords = courses.invalid + centres.invalid,
        )
    }

    // Collections are one document today; if one grows too large it gets JSON:API
    // pagination, and a missing `next` link marks the end.
    private suspend fun fetchAll(link: String): List<ApiDocument> {
        val pages = mutableListOf(fetch(resolve(link)))
        while (true) {
            val next = pages.last().links["next"] ?: break
            if (pages.size >= MAX_PAGES) throw ApiException("Too many pages at $link")
            pages += fetch(resolve(next))
        }
        return pages
    }

    private fun List<ApiDocument>.merged(): ApiDocument =
        if (size == 1) single()
        else ApiDocument(
            data = JsonArray(flatMap { it.resources }),
            links = first().links,
            meta = first().meta,
        )

    private fun resolve(link: String): String = when {
        link.startsWith("/") && !link.startsWith("//") -> baseUrl + link
        link.startsWith("$baseUrl/") -> link
        else -> throw ApiException("Refusing to follow a link off the API origin: $link")
    }

    private suspend fun fetch(url: String): ApiDocument {
        val response = client.get(url) { accept(JSON_API) }
        val body = response.bodyAsText()
        if (!response.status.isSuccess()) {
            val problem = try {
                json.decodeFromString(Problem.serializer(), body)
            } catch (_: SerializationException) {
                null
            }
            throw ApiException(
                problem?.detail ?: problem?.title ?: "HTTP ${response.status.value}",
                response.status.value,
            )
        }
        return try {
            json.decodeFromString(ApiDocument.serializer(), body)
        } catch (e: SerializationException) {
            throw ApiException("Not an API document at $url: ${e.message}")
        }
    }

    @Serializable
    private class Problem(val title: String? = null, val detail: String? = null)

    companion object {
        const val DEFAULT_BASE_URL = "https://urbanlabs.fyi"
        private const val MAX_PAGES = 100
        private val JSON_API = ContentType("application", "vnd.api+json")
    }
}

/** Timeouts and retries every client of the API should use. */
fun HttpClientConfig<*>.apiDefaults() {
    expectSuccess = false
    install(HttpTimeout) {
        connectTimeoutMillis = 15_000
        requestTimeoutMillis = 60_000
    }
    // Transient failures only: server errors, 429 (honouring Retry-After) and I/O errors.
    install(HttpRequestRetry) {
        maxRetries = 2
        retryIf { _, response ->
            response.status.value == 429 || response.status.value in 500..599
        }
        retryOnException(retryOnTimeout = true)
        exponentialDelay(respectRetryAfterHeader = true)
    }
}
