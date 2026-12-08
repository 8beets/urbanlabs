package fyi.urbanlabs.catalog

// The catalogue as the public API publishes it (docs/api.md). Unknown values stay null,
// never guessed: a null price means the source does not publish one, not that it is free.

data class DataCredit(val name: String, val url: String)

data class City(
    val id: String,
    val name: String,
    val regionName: String?,
    val liveCourses: Int,
    /** Who publishes the city's data and its reuse terms: credit it wherever it is shown. */
    val dataCredit: DataCredit?,
    val centresLink: String,
    val coursesLink: String,
)

data class Centre(
    val id: String,
    val name: String,
    val address: String?,
    val officialUrl: String?,
    val latitude: Double?,
    val longitude: Double?,
    val temporarilyClosed: Boolean,
)

data class Course(
    val id: String,
    val title: String,
    /** The website's topic id (see [Topics]), or null. */
    val topic: String?,
    /** ISO local dates (yyyy-MM-dd), not instants. */
    val startDate: String?,
    val endDate: String?,
    /** Schedule text as published by the source. */
    val schedule: String?,
    val priceCents: Long?,
    val currency: String?,
    val cancelled: Boolean,
    val soldOut: Boolean,
    val organizer: String?,
    /** Set only in area sections, where the section name alone does not say where. */
    val municipality: String?,
    /** Where to read more and register. */
    val officialUrl: String,
    /** UTC timestamp (ISO 8601) of the last successful check against the source. */
    val lastVerifiedAt: String,
    val centreId: String?,
) {
    /** Folded title tokens, computed once since every keystroke matches against them. */
    internal val titleTokens: List<String> by lazy { tokenize(title) }
}

/** Everything the app shows for one city. */
data class CityCatalog(
    val courses: List<Course>,
    val centres: Map<String, Centre>,
    /** When the catalogue was exported from the database (UTC, ISO 8601). */
    val generatedAt: String?,
    /** Records dropped because they failed validation. */
    val invalidRecords: Int,
)

object Topics {
    /** The website's fixed topics, in its display order (src/lib/courses/categories.ts). */
    val ALL = listOf(
        "arts-i-manualitats",
        "fotografia-i-audiovisual",
        "musica",
        "dansa",
        "teatre",
        "activitat-fisica",
        "benestar",
        "cuina",
        "idiomes",
        "humanitats-i-ciencia",
        "tecnologia",
        "natura",
        "altres",
    )
}
