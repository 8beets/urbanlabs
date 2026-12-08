package fyi.urbanlabs

import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import fyi.urbanlabs.ui.CatalogViewModel
import fyi.urbanlabs.ui.CitiesScreen
import fyi.urbanlabs.ui.CityCoursesScreen
import fyi.urbanlabs.ui.CourseDetailScreen
import fyi.urbanlabs.ui.Load
import fyi.urbanlabs.ui.Screen

@Composable
fun App(viewModel: CatalogViewModel) {
    MaterialTheme {
        val screen by viewModel.screen.collectAsState()
        when (val current = screen) {
            Screen.Cities -> CitiesScreen(
                cities = viewModel.cities.collectAsState().value,
                onRetry = viewModel::retryCities,
                onOpen = viewModel::openCity,
            )
            is Screen.CityCourses -> CityCoursesScreen(
                city = current.city,
                state = viewModel.city.collectAsState().value,
                onFilters = viewModel::setFilters,
                onRetry = viewModel::retryCatalog,
                onOpen = viewModel::openCourse,
                onBack = { viewModel.back() },
            )
            is Screen.CourseDetail -> CourseDetailScreen(
                city = current.city,
                course = current.course,
                centre = current.course.centreId?.let { id ->
                    (viewModel.city.value.catalog as? Load.Ready)?.value?.centres?.get(id)
                },
                onBack = { viewModel.back() },
            )
        }
    }
}
