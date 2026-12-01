package app.screeb.plugin_screeb

import android.content.Context
import android.view.View
import android.widget.FrameLayout
import app.screeb.sdk.ScreebEmbedView
import io.flutter.plugin.common.BinaryMessenger
import io.flutter.plugin.common.MethodChannel
import io.flutter.plugin.common.StandardMessageCodec
import io.flutter.plugin.platform.PlatformView
import io.flutter.plugin.platform.PlatformViewFactory

class ScreebEmbedViewFactory(private val messenger: BinaryMessenger) :
    PlatformViewFactory(StandardMessageCodec.INSTANCE) {
    override fun create(context: Context, viewId: Int, args: Any?): PlatformView =
        ScreebEmbedPlatformView(context, args as String, MethodChannel(messenger, "plugin_screeb/embed_$viewId"))

    companion object {
        const val VIEW_TYPE = "plugin_screeb/embed"
    }
}

/** Holds the native slot and sends its content height to Dart, which sizes the widget. */
private class ScreebEmbedPlatformView(context: Context, name: String, private val channel: MethodChannel) :
    FrameLayout(context), PlatformView {
    private val slot = ScreebEmbedView(context, name)
    private var reportedHeight = -1

    init {
        addView(slot, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
    }

    // The slot measures to its widget's height whatever height Flutter gives this view.
    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        super.onMeasure(widthMeasureSpec, heightMeasureSpec)
        val height = slot.measuredHeight
        if (height == reportedHeight) return
        reportedHeight = height
        channel.invokeMethod("height", height / resources.displayMetrics.density.toDouble())
    }

    override fun getView(): View = this

    override fun dispose() {}
}
