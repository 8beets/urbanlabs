package fyi.urbanlabs.api

import fyi.urbanlabs.catalog.Centre
import fyi.urbanlabs.catalog.City
import fyi.urbanlabs.catalog.Course
import fyi.urbanlabs.catalog.DataCredit
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.jsonPrimitive

// Decoding of the static JSON:API documents (docs/api.md). Each resource is validated on
// its own: a malformed record is dropped and counted rather than failing the whole city.
// The API may add members to v1 at any time, so unknown ones are ignored.

internal val json = Json {
    ignoreUnknownKeys = true
    explicitNulls = false
}

@Serializable
internal class ApiDocument(
    val data: JsonElement = JsonNull,
    val links: Map<String, String?> = emptyMap(),
    val meta: JsonObject = JsonObject(emptyMap()),
) {
    val generatedAt: String? get() = meta["generatedAt"]?.jsonPrimitive?.contentOrNull
    val resources: List<JsonElement>
        get() = when (val d = data) {
            is JsonArray -> d
            is JsonNull -> emptyList()
            else -> listOf(d)
        }
}

@Serializable
private class Identifier(val type: String, val id: String)

@Serializable
private class Relationship(
    val links: Map<String, String?> = emptyMap(),
    val data: Identifier? = null,
)

@Serializable
private class Resource<A>(
    val type: String,
    val id: String,
    val attributes: A,
    val relationships: Map<String, Relationship> = emptyMap(),
)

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

internal class Decoded<T>(val items: List<T>, val invalid: Int)

private val isoDate = Regex("""\d{4}-\d{2}-\d{2}""")

private fun isHttpUrl(value: String) =
    value.startsWith("https://") || value.startsWith("http://")

private inline fun <T> decodeEach(
    resources: List<JsonElement>,
    decode: (JsonElement) -> T?,
): Decoded<T> {
    var invalid = 0
    val items = resources.mapNotNull { element ->
        // Not catching everything: only a record that does not fit the schema is skipped.
        val item = try {
            decode(element)
        } catch (_: IllegalArgumentException) {
            null
        }
        if (item == null) invalid++
        item
    }
    return Decoded(items, invalid)
}

internal fun decodeCities(document: ApiDocument): Decoded<City> =
    decodeEach(document.resources) { element ->
        val r = json.decodeFromJsonElement(Resource.serializer(CityAttributes.serializer()), element)
        val centres = r.relationships["centres"]?.links?.get("related")
        val courses = r.relationships["courses"]?.links?.get("related")
        if (r.type != "cities" || centres == null || courses == null) return@decodeEach null
        City(
            id = r.id,
            name = r.attributes.name,
            regionName = r.attributes.region?.name,
            liveCourses = r.attributes.liveCourses,
            dataCredit = r.attributes.dataCredit
                ?.takeIf { isHttpUrl(it.url) }
                ?.let { DataCredit(it.name, it.url) },
            centresLink = centres,
            coursesLink = courses,
        )
    }

internal fun decodeCentres(document: ApiDocument): Decoded<Centre> =
    decodeEach(document.resources) { element ->
        val r = json.decodeFromJsonElement(Resource.serializer(CentreAttributes.serializer()), element)
        if (r.type != "centres") return@decodeEach null
        val a = r.attributes
        Centre(
            id = r.id,
            name = a.name,
            address = a.address,
            officialUrl = a.officialUrl?.takeIf(::isHttpUrl),
            latitude = a.latitude,
            longitude = a.longitude,
            temporarilyClosed = a.notice == "temporary_closure",
        )
    }

internal fun decodeCourses(document: ApiDocument): Decoded<Course> =
    decodeEach(document.resources) { element ->
        val r = json.decodeFromJsonElement(Resource.serializer(CourseAttributes.serializer()), element)
        val a = r.attributes
        // The link is how people register, so a course without a usable one is not shown.
        if (r.type != "courses" || !isHttpUrl(a.officialUrl)) return@decodeEach null
        if (listOfNotNull(a.startDate, a.endDate).any { !isoDate.matches(it) }) return@decodeEach null
        Course(
            id = r.id,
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
            centreId = r.relationships["centre"]?.data?.takeIf { it.type == "centres" }?.id,
        )
    }
