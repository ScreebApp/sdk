package app.screeb.sdk.kmp

import android.content.Context
import android.view.View
import app.screeb.sdk.R

/**
 * A slot where Screeb shows in-page surveys and embedded messages, inside your layout.
 * It takes the width its parent gives it and the height of the widget, 0 when nothing shows.
 * [name]: letters, digits, `-` and `_`. Target it in Screeb with `#screeb-embed-<name>`.
 */
fun ScreebEmbedView(context: Context, name: String): View = app.screeb.sdk.ScreebEmbedView(context, name)

fun View.screebId(id: String): View {
    setTag(R.id.screeb_id, id)
    return this
}

fun View.screebMaskText(): View {
    setTag(R.id.screeb_sensitive_tag, true)
    return this
}

fun View.screebNoCapture(): View {
    setTag(R.id.screeb_no_capture_tag, true)
    return this
}
