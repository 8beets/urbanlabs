package fyi.urbanlabs.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import fyi.urbanlabs.api.CityList
import fyi.urbanlabs.catalog.City
import fyi.urbanlabs.catalog.CityCatalog
import fyi.urbanlabs.catalog.Course
import fyi.urbanlabs.catalog.CourseFilters
import fyi.urbanlabs.catalog.filterCourses
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

/** A value being fetched from the API. */
sealed interface Load<out T> {
    data object Loading : Load<Nothing>
    data object Failed : Load<Nothing>
    data class Ready<T>(val value: T) : Load<T>
}

sealed interface Screen {
    data object Cities : Screen
    data class CityCourses(val city: City) : Screen
    data class CourseDetail(val city: City, val course: Course) : Screen
}

/** The open city's catalogue, the filters applied to it and the courses they leave. */
data class CityState(
    val catalog: Load<CityCatalog> = Load.Loading,
    val filters: CourseFilters = CourseFilters(),
    val results: List<Course> = emptyList(),
)

/**
 * Navigation and data for the app's three screens. Loading goes through plain functions
 * so tests can supply them without a network.
 */
class CatalogViewModel(
    private val loadCities: suspend () -> CityList,
    private val loadCatalog: suspend (City) -> CityCatalog,
) : ViewModel() {
    private val _screen = MutableStateFlow<Screen>(Screen.Cities)
    val screen: StateFlow<Screen> = _screen.asStateFlow()

    private val _cities = MutableStateFlow<Load<CityList>>(Load.Loading)
    val cities: StateFlow<Load<CityList>> = _cities.asStateFlow()

    private val _city = MutableStateFlow(CityState())
    val city: StateFlow<CityState> = _city.asStateFlow()

    private var catalogJob: Job? = null

    init {
        retryCities()
    }

    fun retryCities() {
        viewModelScope.launch {
            _cities.value = Load.Loading
            _cities.value = attempt("cities") { loadCities() }
        }
    }

    fun openCity(city: City) {
        _screen.value = Screen.CityCourses(city)
        _city.value = CityState()
        fetchCatalog(city)
    }

    fun retryCatalog() {
        val city = (_screen.value as? Screen.CityCourses)?.city ?: return
        _city.update { it.copy(catalog = Load.Loading) }
        fetchCatalog(city)
    }

    fun openCourse(course: Course) {
        val city = (_screen.value as? Screen.CityCourses)?.city ?: return
        _screen.value = Screen.CourseDetail(city, course)
    }

    fun setFilters(filters: CourseFilters) {
        _city.update { it.copy(filters = filters, results = it.filtered(filters)) }
    }

    /** Goes up one screen; returns false on the city list, where the app should close. */
    fun back(): Boolean {
        _screen.value = when (val current = _screen.value) {
            Screen.Cities -> return false
            is Screen.CityCourses -> {
                catalogJob?.cancel()
                Screen.Cities
            }
            // Back from a course keeps the city's catalogue and filters as they were.
            is Screen.CourseDetail -> Screen.CityCourses(current.city)
        }
        return true
    }

    private fun fetchCatalog(city: City) {
        catalogJob?.cancel()
        catalogJob = viewModelScope.launch {
            val catalog = attempt("catalogue of ${city.id}") { loadCatalog(city) }
            _city.update { it.copy(catalog = catalog, results = it.filtered(it.filters, catalog)) }
        }
    }

    private fun CityState.filtered(
        filters: CourseFilters,
        catalog: Load<CityCatalog> = this.catalog,
    ): List<Course> =
        (catalog as? Load.Ready)?.value?.courses?.let { filterCourses(it, filters) }.orEmpty()

    private suspend fun <T> attempt(what: String, block: suspend () -> T): Load<T> =
        try {
            Load.Ready(block())
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            // The screen offers a retry; the cause is only useful to developers.
            println("UrbanLabs: could not load the $what: $e")
            Load.Failed
        }
}
