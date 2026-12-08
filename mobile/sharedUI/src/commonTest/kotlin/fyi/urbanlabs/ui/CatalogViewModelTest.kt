package fyi.urbanlabs.ui

import fyi.urbanlabs.api.CityList
import fyi.urbanlabs.catalog.City
import fyi.urbanlabs.catalog.CityCatalog
import fyi.urbanlabs.catalog.Course
import fyi.urbanlabs.catalog.CourseFilters
import kotlin.test.AfterTest
import kotlin.test.BeforeTest
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertIs
import kotlin.test.assertTrue
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.setMain

// Test data only: not real courses.
private fun city(id: String) = City(
    id = id, name = "City $id", regionName = null, liveCourses = 2, dataCredit = null,
    centresLink = "/api/v1/cities/$id/centres", coursesLink = "/api/v1/cities/$id/courses",
)

internal fun course(
    id: String,
    title: String = "Course $id",
    priceCents: Long? = null,
    organizer: String? = null,
    soldOut: Boolean = false,
    cancelled: Boolean = false,
    startDate: String? = null,
    endDate: String? = null,
) = Course(
    id = id, title = title, topic = null, startDate = startDate, endDate = endDate,
    schedule = null, priceCents = priceCents, currency = priceCents?.let { "EUR" },
    cancelled = cancelled, soldOut = soldOut, organizer = organizer, municipality = null,
    officialUrl = "https://example.org/$id", lastVerifiedAt = "2026-12-08T06:00:00Z",
    centreId = null,
)

@OptIn(ExperimentalCoroutinesApi::class)
class CatalogViewModelTest {
    @BeforeTest fun setUp() = Dispatchers.setMain(UnconfinedTestDispatcher())
    @AfterTest fun tearDown() = Dispatchers.resetMain()

    private val catalog = CityCatalog(
        courses = listOf(course("1", "Yoga suave", soldOut = true), course("2", "Fotografía")),
        centres = emptyMap(), generatedAt = null, invalidRecords = 0,
    )

    @Test
    fun loadsCitiesAndRetriesAfterAFailure() {
        var fail = true
        val viewModel = CatalogViewModel(
            loadCities = {
                if (fail) throw RuntimeException("offline")
                CityList(listOf(city("anoia")), null)
            },
            loadCatalog = { catalog },
        )
        assertEquals(Load.Failed, viewModel.cities.value)
        fail = false
        viewModel.retryCities()
        val ready = assertIs<Load.Ready<CityList>>(viewModel.cities.value)
        assertEquals(listOf("anoia"), ready.value.cities.map { it.id })
    }

    @Test
    fun filtersTheOpenCityAndKeepsThemWhenComingBackFromACourse() {
        val viewModel = CatalogViewModel({ CityList(emptyList(), null) }, { catalog })
        val anoia = city("anoia")
        viewModel.openCity(anoia)
        assertEquals(listOf("1", "2"), viewModel.city.value.results.map { it.id })

        viewModel.setFilters(CourseFilters(hideSoldOut = true))
        assertEquals(listOf("2"), viewModel.city.value.results.map { it.id })

        viewModel.openCourse(viewModel.city.value.results.single())
        assertIs<Screen.CourseDetail>(viewModel.screen.value)
        assertTrue(viewModel.back())
        assertEquals(Screen.CityCourses(anoia), viewModel.screen.value)
        assertEquals(listOf("2"), viewModel.city.value.results.map { it.id })

        assertTrue(viewModel.back())
        assertEquals(Screen.Cities, viewModel.screen.value)
        assertFalse(viewModel.back())
    }

    @Test
    fun aSlowCatalogueOfACityLeftBehindDoesNotReplaceTheNextOne() {
        val slow = CompletableDeferred<CityCatalog>()
        val other = catalog.copy(courses = listOf(course("3")))
        val viewModel = CatalogViewModel(
            loadCities = { CityList(emptyList(), null) },
            loadCatalog = { if (it.id == "slow") slow.await() else other },
        )
        viewModel.openCity(city("slow"))
        assertEquals(Load.Loading, viewModel.city.value.catalog)
        viewModel.back()
        viewModel.openCity(city("other"))
        slow.complete(catalog)
        assertEquals(listOf("3"), viewModel.city.value.results.map { it.id })
    }

    @Test
    fun aFailedCatalogueCanBeRetried() {
        var fail = true
        val viewModel = CatalogViewModel(
            loadCities = { CityList(emptyList(), null) },
            loadCatalog = { if (fail) throw RuntimeException("HTTP 503") else catalog },
        )
        viewModel.openCity(city("anoia"))
        assertEquals(Load.Failed, viewModel.city.value.catalog)
        fail = false
        viewModel.retryCatalog()
        assertEquals(2, viewModel.city.value.results.size)
    }
}
