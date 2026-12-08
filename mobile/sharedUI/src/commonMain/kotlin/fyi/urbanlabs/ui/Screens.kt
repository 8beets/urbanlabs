package fyi.urbanlabs.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import fyi.urbanlabs.api.CityList
import fyi.urbanlabs.catalog.Centre
import fyi.urbanlabs.catalog.City
import fyi.urbanlabs.catalog.Course
import fyi.urbanlabs.catalog.CourseFilters
import fyi.urbanlabs.catalog.DataCredit
import fyi.urbanlabs.catalog.Topics
import fyi.urbanlabs.catalog.formatSchedule
import org.jetbrains.compose.resources.stringResource
import urbanlabs.sharedui.generated.resources.Res
import urbanlabs.sharedui.generated.resources.all_categories
import urbanlabs.sharedui.generated.resources.app_name
import urbanlabs.sharedui.generated.resources.back
import urbanlabs.sharedui.generated.resources.cancelled
import urbanlabs.sharedui.generated.resources.centre_website
import urbanlabs.sharedui.generated.resources.cities_intro
import urbanlabs.sharedui.generated.resources.city_course_count
import urbanlabs.sharedui.generated.resources.city_courses_title
import urbanlabs.sharedui.generated.resources.clear_filters
import urbanlabs.sharedui.generated.resources.clear_search
import urbanlabs.sharedui.generated.resources.course_results
import urbanlabs.sharedui.generated.resources.data_credit
import urbanlabs.sharedui.generated.resources.empty
import urbanlabs.sharedui.generated.resources.free_price
import urbanlabs.sharedui.generated.resources.hide_sold_out
import urbanlabs.sharedui.generated.resources.load_failed
import urbanlabs.sharedui.generated.resources.loading_courses
import urbanlabs.sharedui.generated.resources.no_cities
import urbanlabs.sharedui.generated.resources.price_from_organizer
import urbanlabs.sharedui.generated.resources.retry
import urbanlabs.sharedui.generated.resources.search
import urbanlabs.sharedui.generated.resources.search_example
import urbanlabs.sharedui.generated.resources.sold_out
import urbanlabs.sharedui.generated.resources.source
import urbanlabs.sharedui.generated.resources.temporarily_closed
import urbanlabs.sharedui.generated.resources.unknown_dates
import urbanlabs.sharedui.generated.resources.unknown_price
import urbanlabs.sharedui.generated.resources.verified

// ---- Shared pieces ----

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ScreenScaffold(
    title: String,
    onBack: (() -> Unit)?,
    content: @Composable (PaddingValues) -> Unit,
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text(title, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                navigationIcon = {
                    if (onBack != null) {
                        IconButton(onClick = onBack) {
                            Icon(Icons.back, contentDescription = stringResource(Res.string.back))
                        }
                    }
                },
            )
        },
        content = content,
    )
}

@Composable
private fun Loading(padding: PaddingValues) {
    Column(
        Modifier.fillMaxSize().padding(padding).padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        CircularProgressIndicator()
        Spacer(Modifier.height(16.dp))
        Text(stringResource(Res.string.loading_courses))
    }
}

@Composable
private fun LoadFailed(padding: PaddingValues, onRetry: () -> Unit) {
    Column(
        Modifier.fillMaxSize().padding(padding).padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(
            stringResource(Res.string.load_failed),
            modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
        )
        Spacer(Modifier.height(16.dp))
        Button(onClick = onRetry) { Text(stringResource(Res.string.retry)) }
    }
}

/** Opens only web links: other schemes in source data are never followed. */
private fun isWebUrl(url: String) = url.startsWith("https://") || url.startsWith("http://")

@Composable
private fun DataCreditLink(credit: DataCredit, modifier: Modifier = Modifier) {
    val uriHandler = LocalUriHandler.current
    val text = stringResource(Res.string.data_credit, credit.name)
    if (isWebUrl(credit.url)) {
        TextButton(onClick = { uriHandler.openUri(credit.url) }, modifier = modifier) { Text(text) }
    } else {
        Text(text, modifier.padding(horizontal = 12.dp), style = MaterialTheme.typography.bodySmall)
    }
}

/** Status shown as words, not only colour. */
@Composable
private fun StatusLabels(course: Course) {
    if (course.cancelled) StatusLabel(stringResource(Res.string.cancelled))
    if (course.soldOut) StatusLabel(stringResource(Res.string.sold_out))
}

@Composable
private fun StatusLabel(text: String) {
    Text(
        text.uppercase(),
        color = MaterialTheme.colorScheme.error,
        style = MaterialTheme.typography.labelMedium,
        fontWeight = FontWeight.Bold,
    )
}

@Composable
private fun priceLabel(course: Course): String {
    val language = remember { interfaceLanguage() }
    return when (val price = priceText(course)) {
        PriceText.Unknown -> stringResource(Res.string.unknown_price)
        is PriceText.AskOrganizer -> stringResource(Res.string.price_from_organizer, price.organizer)
        PriceText.Free -> stringResource(Res.string.free_price)
        is PriceText.Amount -> formatAmount(price.cents, price.currency, language)
    }
}

@Composable
private fun datesLabel(course: Course): String {
    val language = remember { interfaceLanguage() }
    return dateRange(course) { formatLocalDate(it, language) }
        ?: stringResource(Res.string.unknown_dates)
}

@Composable
private fun scheduleLabel(schedule: String): String {
    val language = remember { interfaceLanguage() }
    return remember(schedule, language) { formatSchedule(schedule, language) }
}

// ---- City list ----

@Composable
fun CitiesScreen(cities: Load<CityList>, onRetry: () -> Unit, onOpen: (City) -> Unit) {
    ScreenScaffold(stringResource(Res.string.app_name), onBack = null) { padding ->
        when (cities) {
            Load.Loading -> Loading(padding)
            Load.Failed -> LoadFailed(padding, onRetry)
            is Load.Ready -> LazyColumn(contentPadding = padding) {
                item {
                    Text(
                        stringResource(Res.string.cities_intro),
                        Modifier.padding(16.dp),
                        style = MaterialTheme.typography.bodyLarge,
                    )
                }
                if (cities.value.cities.isEmpty()) {
                    item { Text(stringResource(Res.string.no_cities), Modifier.padding(16.dp)) }
                }
                items(cities.value.cities, key = { it.id }) { city ->
                    ListItem(
                        supportingContent = city.regionName?.let { { Text(it) } },
                        trailingContent = {
                            Text(stringResource(Res.string.city_course_count, city.liveCourses))
                        },
                        modifier = Modifier.clickableRow { onOpen(city) },
                    ) { Text(city.name) }
                    HorizontalDivider()
                }
            }
        }
    }
}

// ---- City courses ----

@Composable
fun CityCoursesScreen(
    city: City,
    state: CityState,
    onFilters: (CourseFilters) -> Unit,
    onRetry: () -> Unit,
    onOpen: (Course) -> Unit,
    onBack: () -> Unit,
) {
    ScreenScaffold(stringResource(Res.string.city_courses_title, city.name), onBack) { padding ->
        when (val catalog = state.catalog) {
            Load.Loading -> Loading(padding)
            Load.Failed -> LoadFailed(padding, onRetry)
            is Load.Ready -> {
                val filters = state.filters
                // Only topics with courses in this city, in the website's order.
                val topics = remember(catalog.value) {
                    val present = catalog.value.courses.mapNotNullTo(HashSet()) { it.topic }
                    Topics.ALL.filter { it in present }
                }
                LazyColumn(
                    contentPadding = padding,
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    item { SearchField(filters, onFilters) }
                    item { FilterChips(topics, filters, onFilters) }
                    item {
                        Text(
                            stringResource(Res.string.course_results, state.results.size),
                            Modifier.padding(horizontal = 16.dp)
                                .semantics { liveRegion = LiveRegionMode.Polite },
                            style = MaterialTheme.typography.titleSmall,
                        )
                    }
                    if (state.results.isEmpty()) {
                        item {
                            Column(Modifier.padding(16.dp)) {
                                Text(stringResource(Res.string.empty))
                                if (filters.isActive) {
                                    TextButton(onClick = { onFilters(CourseFilters()) }) {
                                        Text(stringResource(Res.string.clear_filters))
                                    }
                                }
                            }
                        }
                    }
                    items(state.results, key = { it.id }) { course ->
                        CourseCard(course, course.centreId?.let { catalog.value.centres[it] }, onOpen)
                    }
                    city.dataCredit?.let { credit ->
                        item { DataCreditLink(credit, Modifier.padding(horizontal = 4.dp)) }
                    }
                }
            }
        }
    }
}

@Composable
private fun SearchField(filters: CourseFilters, onFilters: (CourseFilters) -> Unit) {
    val focus = LocalFocusManager.current
    OutlinedTextField(
        value = filters.query,
        onValueChange = { onFilters(filters.copy(query = it)) },
        label = { Text(stringResource(Res.string.search)) },
        placeholder = { Text(stringResource(Res.string.search_example)) },
        singleLine = true,
        trailingIcon = if (filters.query.isNotEmpty()) {
            {
                IconButton(onClick = { onFilters(filters.copy(query = "")) }) {
                    Icon(Icons.clear, contentDescription = stringResource(Res.string.clear_search))
                }
            }
        } else null,
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
        keyboardActions = KeyboardActions(onSearch = { focus.clearFocus() }),
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp),
    )
}

@Composable
private fun FilterChips(
    topics: List<String>,
    filters: CourseFilters,
    onFilters: (CourseFilters) -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            item {
                FilterChip(
                    selected = filters.topic == null,
                    onClick = { onFilters(filters.copy(topic = null)) },
                    label = { Text(stringResource(Res.string.all_categories)) },
                )
            }
            items(topics) { topic ->
                FilterChip(
                    selected = filters.topic == topic,
                    // Tapping the selected topic again clears it.
                    onClick = {
                        onFilters(filters.copy(topic = topic.takeUnless { it == filters.topic }))
                    },
                    label = { Text(topicLabel(topic)) },
                )
            }
        }
        Row(
            Modifier.padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            val free = filters.maxPriceCents == 0L
            FilterChip(
                selected = free,
                onClick = { onFilters(filters.copy(maxPriceCents = if (free) null else 0L)) },
                label = { Text(stringResource(Res.string.free_price)) },
            )
            FilterChip(
                selected = filters.hideSoldOut,
                onClick = { onFilters(filters.copy(hideSoldOut = !filters.hideSoldOut)) },
                label = { Text(stringResource(Res.string.hide_sold_out)) },
            )
        }
    }
}

@Composable
private fun CourseCard(course: Course, centre: Centre?, onOpen: (Course) -> Unit) {
    Card(
        onClick = { onOpen(course) },
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            StatusLabels(course)
            course.topic?.let {
                Text(
                    topicLabel(it),
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.primary,
                )
            }
            Text(course.title, style = MaterialTheme.typography.titleMedium)
            Place(course, centre)
            Text(datesLabel(course), style = MaterialTheme.typography.bodyMedium)
            course.schedule?.let { Text(scheduleLabel(it), style = MaterialTheme.typography.bodyMedium) }
            if (showsPrice(course)) {
                Text(priceLabel(course), fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

/** The centre, or the organizer when the course has no centre, and the municipality. */
@Composable
private fun Place(course: Course, centre: Centre?) {
    val where = listOfNotNull(centre?.name ?: course.organizer, course.municipality)
        .distinct()
        .joinToString(" · ")
    if (where.isNotEmpty()) Text(where, style = MaterialTheme.typography.bodyMedium)
}

// ---- Course detail ----

@Composable
fun CourseDetailScreen(city: City, course: Course, centre: Centre?, onBack: () -> Unit) {
    val uriHandler = LocalUriHandler.current
    val language = remember { interfaceLanguage() }
    ScreenScaffold(city.name, onBack) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            StatusLabels(course)
            course.topic?.let {
                Text(topicLabel(it), color = MaterialTheme.colorScheme.primary)
            }
            Text(
                course.title,
                style = MaterialTheme.typography.headlineSmall,
                modifier = Modifier.semantics { heading() },
            )
            Place(course, centre)
            centre?.address?.let { Text(it, style = MaterialTheme.typography.bodyMedium) }
            if (centre?.temporarilyClosed == true) {
                StatusLabel(stringResource(Res.string.temporarily_closed))
            }
            Text(datesLabel(course))
            course.schedule?.let { Text(scheduleLabel(it)) }
            if (showsPrice(course)) Text(priceLabel(course), fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(8.dp))
            // The app only lists courses; registration happens on the official page.
            Button(
                onClick = { uriHandler.openUri(course.officialUrl) },
                modifier = Modifier.fillMaxWidth(),
            ) { Text(stringResource(Res.string.source)) }
            centre?.officialUrl?.takeIf(::isWebUrl)?.let { url ->
                TextButton(onClick = { uriHandler.openUri(url) }) {
                    Text(stringResource(Res.string.centre_website))
                }
            }
            Text(
                stringResource(
                    Res.string.verified,
                    formatLocalDate(course.lastVerifiedAt.take(10), language),
                ),
                style = MaterialTheme.typography.bodySmall,
            )
            city.dataCredit?.let { Box(Modifier.fillMaxWidth()) { DataCreditLink(it) } }
        }
    }
}
