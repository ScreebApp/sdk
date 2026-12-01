@file:OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)

package app.screeb.sdk.kmp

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
