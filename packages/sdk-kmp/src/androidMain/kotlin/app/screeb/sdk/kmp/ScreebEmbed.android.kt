package app.screeb.sdk.kmp

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView

@Composable
actual fun ScreebEmbed(name: String, modifier: Modifier) {
    AndroidView(
        factory = { app.screeb.sdk.ScreebEmbedView(it, name) },
        modifier = modifier,
        update = { if (it.name != name) it.name = name },
    )
}
