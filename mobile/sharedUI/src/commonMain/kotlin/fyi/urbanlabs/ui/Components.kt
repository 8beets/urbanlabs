package fyi.urbanlabs.ui

import androidx.compose.foundation.clickable
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import org.jetbrains.compose.resources.StringResource
import org.jetbrains.compose.resources.stringResource
import urbanlabs.sharedui.generated.resources.Res
import urbanlabs.sharedui.generated.resources.topic_arts
import urbanlabs.sharedui.generated.resources.topic_cooking
import urbanlabs.sharedui.generated.resources.topic_dance
import urbanlabs.sharedui.generated.resources.topic_fitness
import urbanlabs.sharedui.generated.resources.topic_humanities
import urbanlabs.sharedui.generated.resources.topic_languages
import urbanlabs.sharedui.generated.resources.topic_music
import urbanlabs.sharedui.generated.resources.topic_nature
import urbanlabs.sharedui.generated.resources.topic_other
import urbanlabs.sharedui.generated.resources.topic_photography
import urbanlabs.sharedui.generated.resources.topic_technology
import urbanlabs.sharedui.generated.resources.topic_theatre
import urbanlabs.sharedui.generated.resources.topic_wellbeing

/** Labels of the website's topics, from its messages files (keys starting with "topic"). */
internal val topicLabels: Map<String, StringResource> = mapOf(
    "arts-i-manualitats" to Res.string.topic_arts,
    "fotografia-i-audiovisual" to Res.string.topic_photography,
    "musica" to Res.string.topic_music,
    "dansa" to Res.string.topic_dance,
    "teatre" to Res.string.topic_theatre,
    "activitat-fisica" to Res.string.topic_fitness,
    "benestar" to Res.string.topic_wellbeing,
    "cuina" to Res.string.topic_cooking,
    "idiomes" to Res.string.topic_languages,
    "humanitats-i-ciencia" to Res.string.topic_humanities,
    "tecnologia" to Res.string.topic_technology,
    "natura" to Res.string.topic_nature,
    "altres" to Res.string.topic_other,
)

/** A topic the app does not know yet (added to the API later) shows as "other". */
@Composable
internal fun topicLabel(topic: String): String =
    stringResource(topicLabels[topic] ?: Res.string.topic_other)

internal fun Modifier.clickableRow(onClick: () -> Unit) =
    clickable(role = Role.Button, onClick = onClick)

// Two Material Symbols paths, drawn here instead of pulling in an icon library for them.
internal object Icons {
    val back: ImageVector = icon("back", "M20,11H7.83l5.59,-5.59L12,4l-8,8 8,8 1.41,-1.41L7.83,13H20v-2z", mirror = true)
    val clear: ImageVector = icon(
        "clear",
        "M19,6.41L17.59,5 12,10.59 6.41,5 5,6.41 10.59,12 5,17.59 6.41,19 12,13.41 17.59,19 19,17.59 13.41,12z",
    )

    private fun icon(name: String, path: String, mirror: Boolean = false) =
        ImageVector.Builder(name, 24.dp, 24.dp, 24f, 24f, autoMirror = mirror)
            .addPath(PathParser().parsePathString(path).toNodes(), fill = SolidColor(androidx.compose.ui.graphics.Color.Black))
            .build()
}
