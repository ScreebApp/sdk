@file:OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)

package app.screeb.sdk.kmp

import app.screeb.sdk.ios.cinterop.ScreebEmbedView as NativeScreebEmbedView
import app.screeb.sdk.ios.cinterop.ScreebView as NativeScreebView
import platform.UIKit.UIView

fun UIView.screebId(id: String): UIView {
    NativeScreebView.screebId(this, id = id)
    return this
}

fun UIView.screebMaskText(): UIView {
    NativeScreebView.screebMaskText(this)
    return this
}

fun UIView.screebNoCapture(): UIView {
    NativeScreebView.screebNoCapture(this)
    return this
}

/**
 * A slot where Screeb shows in-page surveys and embedded messages, inside your layout.
 * It takes the width its container gives it and the height of the widget, 0 when nothing shows.
 * [name]: letters, digits, `-` and `_`. Target it in Screeb with `#screeb-embed-<name>`.
 */
fun ScreebEmbedView(name: String): UIView = NativeScreebEmbedView(name = name)
