package app.screeb.sdk.kmp.compose

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

/**
 * Compose slot where Screeb shows in-page surveys and embedded messages, inside your layout.
 * It takes the width its container gives it and the height of the widget, 0 when nothing shows.
 * [name]: letters, digits, `-` and `_`. Target it in Screeb with `#screeb-embed-<name>`.
 */
@Composable
expect fun ScreebEmbed(name: String, modifier: Modifier = Modifier)
