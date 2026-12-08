package app.screeb.sdk.kmp.compose

import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import app.screeb.sdk.kmp.ScreebEmbedView

@Composable
actual fun ScreebEmbed(name: String, modifier: Modifier) {
    key(name) {
        AndroidView(factory = { ScreebEmbedView(it, name) }, modifier = modifier)
    }
}
