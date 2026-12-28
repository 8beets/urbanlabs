package fyi.urbanlabs.api

import com.eightbeets.jsonapi.Document
import com.eightbeets.jsonapi.Linkage
import com.eightbeets.jsonapi.Resource
import com.eightbeets.jsonapi.decode
import com.eightbeets.jsonapi.linkage
import com.eightbeets.jsonapi.resourceType
import fyi.urbanlabs.catalog.Centre
import fyi.urbanlabs.catalog.City
import fyi.urbanlabs.catalog.Course
import fyi.urbanlabs.catalog.DataCredit
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonPrimitive

// Mapping of the static JSON:API documents (docs/api.md) to the catalogue. Each resource is
// validated on its own: a malformed record is dropped and counted rather than failing the
// whole city, which is why these read `data` instead of the library's all-or-nothing
// `Document.resources`.

// The API may add members to v1 at any time, so unknown ones are ignored.
private val json = Json { ignoreUnknownKeys = true }

internal val Document.generatedAt: String?
    get() = meta["generatedAt"]?.jsonPrimitive?.contentOrNull

@Serializable
private class Named(val id: String? = null, val name: String)

@Serializable
private class Credit(val name: String, val url: String)

@Serializable
private class CityAttributes(
    val name: String,
    val region: Named? = null,
    val liveCourses: Int = 0,
    val dataCredit: Credit? = null,
)

@Serializable
private class CentreAttributes(
    val name: String,
    val address: String? = null,
    val officialUrl: String? = null,
    val latitude: Double? = null,
    val longitude: Double? = null,
    val notice: String? = null,
)

@Serializable
private class CourseAttributes(
    val title: String,
    val topic: String? = null,
    val startDate: String? = null,
    val endDate: String? = null,
    val schedule: String? = null,
    val priceCents: Long? = null,
    val currency: String? = null,
    val cancelled: Boolean = false,
    val soldOut: Boolean = false,
    val organizer: String? = null,
    val municipality: String? = null,
    val officialUrl: String,
    val lastVerifiedAt: String,
)

private val cities = resourceType<CityAttributes>("cities")
private val centres = resourceType<CentreAttributes>("centres")
private val courses = resourceType<CourseAttributes>("courses")

internal class Decoded<T>(val items: List<T>, val invalid: Int)

private val isoDate = Regex("""\d{4}-\d{2}-\d{2}""")

private fun isHttpUrl(value: String) =
    value.startsWith("https://") || value.startsWith("http://")

private inline fun <T> decodeEach(pages: List<Document>, decode: (Resource) -> T?): Decoded<T> {
    var invalid = 0
    val items = pages.flatMap { it.data as? JsonArray ?: emptyList() }.mapNotNull { element ->
        // Not catching everything: only a record that does not fit the schema is skipped.
        val item = try {
            decode(json.decodeFromJsonElement(Resource.serializer(), element))
        } catch (_: IllegalArgumentException) {
            null
        }
        if (item == null) invalid++
        item
    }
    return Decoded(items, invalid)
}

private fun Resource.relatedLink(name: String): String? =
    relationships[name]?.links?.get("related")?.href

internal fun decodeCities(pages: List<Document>): Decoded<City> =
    decodeEach(pages) { resource ->
        val a = resource.decode(cities).attributes
        City(
            id = resource.requiredId,
            name = a.name,
            regionName = a.region?.name,
            liveCourses = a.liveCourses,
            dataCredit = a.dataCredit
                ?.takeIf { isHttpUrl(it.url) }
                ?.let { DataCredit(it.name, it.url) },
            centresLink = resource.relatedLink("centres") ?: return@decodeEach null,
            coursesLink = resource.relatedLink("courses") ?: return@decodeEach null,
        )
    }

internal fun decodeCentres(pages: List<Document>): Decoded<Centre> =
    decodeEach(pages) { resource ->
        val a = resource.decode(centres).attributes
        Centre(
            id = resource.requiredId,
            name = a.name,
            address = a.address,
            officialUrl = a.officialUrl?.takeIf(::isHttpUrl),
            latitude = a.latitude,
            longitude = a.longitude,
            temporarilyClosed = a.notice == "temporary_closure",
        )
    }

internal fun decodeCourses(pages: List<Document>): Decoded<Course> =
    decodeEach(pages) { resource ->
        val a = resource.decode(courses).attributes
        // The link is how people register, so a course without a usable one is not shown.
        if (!isHttpUrl(a.officialUrl)) return@decodeEach null
        if (listOfNotNull(a.startDate, a.endDate).any { !isoDate.matches(it) }) return@decodeEach null
        val centre = (resource.linkage("centre") as? Linkage.One)?.value
        Course(
            id = resource.requiredId,
            title = a.title,
            topic = a.topic,
            startDate = a.startDate,
            endDate = a.endDate,
            schedule = a.schedule?.takeIf { it.isNotBlank() },
            priceCents = a.priceCents?.takeIf { it >= 0 },
            currency = a.currency,
            cancelled = a.cancelled,
            soldOut = a.soldOut,
            organizer = a.organizer,
            municipality = a.municipality,
            officialUrl = a.officialUrl,
            lastVerifiedAt = a.lastVerifiedAt,
            centreId = centre?.takeIf { it.type == centres.name }?.id,
        )
    }
