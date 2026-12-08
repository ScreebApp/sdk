@file:OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)

package app.screeb.sdk.kmp.compose

import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.UIKitView
import app.screeb.sdk.kmp.ScreebEmbedView
import kotlinx.cinterop.readValue
import kotlinx.cinterop.useContents
import platform.CoreGraphics.CGRectZero
import platform.UIKit.NSLayoutConstraint
import platform.UIKit.UILayoutPriorityDefaultLow
import platform.UIKit.UIView

@Composable
actual fun ScreebEmbed(name: String, modifier: Modifier) {
    var height by remember { mutableStateOf(0.0) }
    key(name) {
        UIKitView(
            factory = { ScreebEmbedHost(ScreebEmbedView(name)) { height = it } },
            modifier = modifier.height(height.dp),
        )
    }
}

/** Holds the native slot and reports its height, which Compose does not read from UIKit. */
private class ScreebEmbedHost(
    private val slot: UIView,
    private val onHeightChange: (Double) -> Unit,
) : UIView(frame = CGRectZero.readValue()) {
    private var reportedHeight = -1.0

    init {
        slot.translatesAutoresizingMaskIntoConstraints = false
        addSubview(slot)
        // The slot's intrinsic height wins over this view's, which follows the reported height.
        val bottom = slot.bottomAnchor.constraintEqualToAnchor(bottomAnchor)
        bottom.priority = UILayoutPriorityDefaultLow
        NSLayoutConstraint.activateConstraints(
            listOf(
                slot.topAnchor.constraintEqualToAnchor(topAnchor),
                slot.leadingAnchor.constraintEqualToAnchor(leadingAnchor),
                slot.trailingAnchor.constraintEqualToAnchor(trailingAnchor),
                bottom,
            ),
        )
    }

    // The slot invalidates its intrinsic height when its widget resizes, which lays this view out again.
    override fun layoutSubviews() {
        super.layoutSubviews()
        val height = slot.intrinsicContentSize.useContents { this.height }.coerceAtLeast(0.0)
        if (height == reportedHeight) return
        reportedHeight = height
        onHeightChange(height)
    }
}
