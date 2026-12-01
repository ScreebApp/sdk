package app.screeb.reactnative

import android.content.Context
import android.widget.FrameLayout
import app.screeb.sdk.ScreebEmbedView
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.PixelUtil
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.uimanager.events.Event
import com.facebook.react.viewmanagers.RNScreebEmbedViewManagerDelegate
import com.facebook.react.viewmanagers.RNScreebEmbedViewManagerInterface

@ReactModule(name = ScreebEmbedViewManager.NAME)
class ScreebEmbedViewManager :
  SimpleViewManager<ScreebEmbedHost>(),
  RNScreebEmbedViewManagerInterface<ScreebEmbedHost> {
  private val delegate = RNScreebEmbedViewManagerDelegate(this)

  override fun getDelegate() = delegate

  override fun getName() = NAME

  override fun createViewInstance(context: ThemedReactContext) = ScreebEmbedHost(context)

  @ReactProp(name = "name")
  override fun setName(view: ScreebEmbedHost, value: String?) {
    view.setName(value ?: "")
  }

  override fun getExportedCustomDirectEventTypeConstants(): Map<String, Any> =
    mapOf(HeightChangeEvent.NAME to mapOf("registrationName" to "onHeightChange"))

  companion object {
    const val NAME = "RNScreebEmbedView"
  }
}

/** Holds the native slot and reports its content height to JS, which sizes this view. */
class ScreebEmbedHost(context: Context) : FrameLayout(context) {
  private var slot: ScreebEmbedView? = null
  private var reportedHeight = 0
  private var layoutPosted = false

  fun setName(name: String) {
    slot?.let {
      it.name = name
      return
    }
    slot = ScreebEmbedView(context, name).also {
      addView(it, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
    }
  }

  // React Native drops requestLayout from native children: the slot's new height is measured here.
  override fun requestLayout() {
    super.requestLayout()
    if (slot == null || layoutPosted) return
    layoutPosted = true
    post {
      layoutPosted = false
      measure(MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY), MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY))
      layout(left, top, right, bottom)
      val contentHeight = slot?.measuredHeight ?: return@post
      if (contentHeight == reportedHeight) return@post
      reportedHeight = contentHeight
      val reactContext = context as ReactContext
      UIManagerHelper.getEventDispatcherForReactTag(reactContext, id)?.dispatchEvent(
        HeightChangeEvent(UIManagerHelper.getSurfaceId(reactContext), id, PixelUtil.toDIPFromPixel(contentHeight.toFloat())),
      )
    }
  }
}

private class HeightChangeEvent(surfaceId: Int, viewId: Int, private val height: Float) :
  Event<HeightChangeEvent>(surfaceId, viewId) {
  override fun getEventName() = NAME

  override fun getEventData(): WritableMap = Arguments.createMap().apply { putDouble("height", height.toDouble()) }

  companion object {
    const val NAME = "topHeightChange"
  }
}
