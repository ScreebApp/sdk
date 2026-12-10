package app.screeb.plugin_screeb

import android.content.Context
import androidx.annotation.NonNull
import app.screeb.sdk.Screeb

import io.flutter.embedding.engine.plugins.FlutterPlugin
import io.flutter.plugin.common.MethodCall
import io.flutter.plugin.common.MethodChannel
import io.flutter.plugin.common.MethodChannel.MethodCallHandler
import io.flutter.plugin.common.MethodChannel.Result
import java.util.HashMap

class PluginScreebPlugin : FlutterPlugin, MethodCallHandler {
    private lateinit var channel: MethodChannel
    private lateinit var context: Context

    override fun onAttachedToEngine(@NonNull flutterPluginBinding: FlutterPlugin.FlutterPluginBinding) {
        channel = MethodChannel(flutterPluginBinding.binaryMessenger, "plugin_screeb")
        channel.setMethodCallHandler(this)
        context = flutterPluginBinding.applicationContext
        flutterPluginBinding.platformViewRegistry.registerViewFactory(
            ScreebEmbedViewFactory.VIEW_TYPE,
            ScreebEmbedViewFactory(flutterPluginBinding.binaryMessenger),
        )
        Screeb.setSecondarySDK("flutter", "5.1.0")
    }

    override fun onMethodCall(@NonNull call: MethodCall, @NonNull result: Result) {
        val arguments = call.arguments as ArrayList<*>

        when (call.method) {
            CALL_INIT_SDK -> {
                val channelId = arguments[0] as String
                val userId: String? = arguments[1] as? String
                val properties = (arguments[2] as? Map<*, *>)?.toProperty()
                val initOptions = (arguments[3] as? Map<*, *>)?.toProperty()
                val hooks = (arguments[4] as? Map<*, *>)?.toProperty()
                val language: String? = arguments[5] as? String
                val mapHooks = buildHooks(hooks)

                Screeb.pluginInit(channelId, userId, properties, initOptions, mapHooks, language)
                return result.success(true)
            }
            CALL_SET_IDENTITY -> {
                val userId = arguments[0] as String
                val properties = (arguments[1] as? Map<*, *>)?.toProperty()
                Screeb.setIdentity(userId, properties)
                result.success(true)
            }
            CALL_VISITOR_PROPERTY -> {
                val map = (arguments[0] as Map<*, *>).toProperty()
                Screeb.setVisitorProperties(map)
                result.success(true)
            }
            CALL_SEND_ASSIGN_GROUP -> {
                val groupType = arguments[0] as? String
                val groupName = arguments[1] as String
                val map = (arguments[2] as? Map<*, *>)?.toProperty()
                Screeb.assignGroup(groupType, groupName, map)
                result.success(true)
            }
            CALL_SEND_UNASSIGN_GROUP -> {
                val groupType = arguments[0] as? String
                val groupName = arguments[1] as String
                val map = (arguments[2] as? Map<*, *>)?.toProperty()
                Screeb.unassignGroup(groupType, groupName, map)
                result.success(true)
            }
            CALL_SEND_TRACKING_EVENT -> {
                val eventId = arguments[0] as String
                val properties = (arguments[1] as? Map<*, *>)?.toProperty()
                Screeb.trackEvent(eventId, properties)
                result.success(true)
            }
            CALL_SEND_TRACKING_SCREEN -> {
                val screen = arguments[0] as String
                val properties = (arguments[1] as? Map<*, *>)?.toProperty()
                Screeb.trackScreen(screen, properties)
                result.success(true)
            }
            CALL_START_SURVEY -> {
                val surveyId = arguments[0] as String
                val allowMultipleResponses = arguments[1] as Boolean
                val hiddenFields = (arguments[2] as? Map<*, *>)?.toProperty()
                val ignoreSurveyStatus = arguments[3] as Boolean
                val hooks = (arguments[4] as? Map<*, *>)?.toProperty()
                val language = arguments[5] as? String
                val distributionId = arguments[6] as? String
                val mapHooks = buildHooks(hooks)

                Screeb.startSurvey(
                    surveyId = surveyId,
                    allowMultipleResponses,
                    (hiddenFields?.filterValues { it != null }) as HashMap<String, Any?>?,
                    ignoreSurveyStatus,
                    mapHooks,
                    language,
                    distributionId
                )
                result.success(true)
            }
            CALL_START_MESSAGE -> {
                val messageId = arguments[0] as String
                val allowMultipleResponses = arguments[1] as Boolean
                val hiddenFields = (arguments[2] as? Map<*, *>)?.toProperty()
                val ignoreMessageStatus = arguments[3] as Boolean
                val hooks = (arguments[4] as? Map<*, *>)?.toProperty()
                val language = arguments[5] as? String
                val distributionId = arguments[6] as? String
                val mapHooks = buildHooks(hooks)

                Screeb.startMessage(
                    messageId = messageId,
                    allowMultipleResponses,
                    (hiddenFields?.filterValues { it != null }) as HashMap<String, Any?>?,
                    ignoreMessageStatus,
                    mapHooks,
                    language,
                    distributionId
                )
                result.success(true)
            }
            CALL_CLOSE_SDK -> {
                Screeb.closeSdk()
                result.success(true)
            }
            CALL_PAUSE_SDK -> {
                Screeb.pauseSdk()
                result.success(true)
            }
            CALL_RESUME_SDK -> {
                Screeb.resumeSdk()
                result.success(true)
            }
            CALL_CLOSE_SURVEY -> {
                val surveyId: String? = arguments[0] as? String
                Screeb.closeSurvey(surveyId = surveyId)
                result.success(true)
            }
            CALL_CLOSE_MESSAGE -> {
                val messageId: String? = arguments[0] as? String
                Screeb.closeMessage(messageId = messageId)
                result.success(true)
            }
            CALL_SESSION_REPLAY_START -> {
                Screeb.sessionReplayStart()
                result.success(true)
            }
            CALL_SESSION_REPLAY_STOP -> {
                Screeb.sessionReplayStop()
                result.success(true)
            }
            CALL_RESET_IDENTITY -> {
                Screeb.resetIdentity()
                result.success(true)
            }
            CALL_SET_ANONYMOUS_ID -> {
                Screeb.setAnonymousId(arguments[0] as String)
                result.success(true)
            }
            CALL_SET_COLOR_SCHEME -> {
                Screeb.setColorScheme(arguments[0] as String)
                result.success(true)
            }
            CALL_GET_IDENTITY -> {
                Screeb.getIdentity { identity, error ->
                    if (error != null) {
                        result.error("GET_IDENTITY_ERROR", error.message, null)
                    } else {
                        result.success(identity)
                    }
                }
            }
            CALL_DEBUG -> {
                Screeb.debug { debugInfo, error ->
                    if (error != null) {
                        result.error("DEBUG_ERROR", error.message, null)
                    } else {
                        result.success(debugInfo)
                    }
                }
            }
            CALL_DEBUG_TARGETING -> {
                Screeb.debugTargeting { debugInfo, error ->
                    if (error != null) {
                        result.error("DEBUG_TARGETING_ERROR", error.message, null)
                    } else {
                        result.success(debugInfo)
                    }
                }
            }
            else -> {
                result.notImplemented()
            }
        }
    }

    override fun onDetachedFromEngine(@NonNull binding: FlutterPlugin.FlutterPluginBinding) {
        channel.setMethodCallHandler(null)
    }

    private fun buildHooks(hooks: Map<String, Any?>?): HashMap<String, Any>? {
        if (hooks == null) return null

        val hookIds = hashMapOf<String, String>()
        hooks.forEach { (key, value) ->
            if (value is String) {
                hookIds[key] = value
            }
        }

        if (hookIds.isEmpty()) return null

        return Screeb.makeHooks(hookIds) { hookId, nativeHookId, payload ->
            channel.invokeMethod(
                "handleHooks",
                hashMapOf("hookId" to hookId, "payload" to payload),
                hookResultCallback(nativeHookId)
            )
        }
    }

    private fun hookResultCallback(nativeHookId: String): MethodChannel.Result =
        object : MethodChannel.Result {
            override fun success(result: Any?) {
                if (nativeHookId.isNotEmpty()) {
                    Screeb.onHookResult(nativeHookId, result)
                }
            }

            override fun error(errorCode: String, errorMessage: String?, errorDetails: Any?) {
                println("error: $errorCode, $errorMessage, $errorDetails")
            }

            override fun notImplemented() {}
        }

    companion object {
        const val CALL_INIT_SDK = "initSdk"
        const val CALL_SET_IDENTITY = "setIdentity"
        const val CALL_VISITOR_PROPERTY = "setProperty"
        const val CALL_SEND_ASSIGN_GROUP = "assignGroup"
        const val CALL_SEND_UNASSIGN_GROUP = "unassignGroup"
        const val CALL_SEND_TRACKING_EVENT = "trackEvent"
        const val CALL_SEND_TRACKING_SCREEN = "trackScreen"
        const val CALL_START_SURVEY = "startSurvey"
        const val CALL_START_MESSAGE = "startMessage"
        const val CALL_CLOSE_SDK = "closeSdk"
        const val CALL_PAUSE_SDK = "pauseSdk"
        const val CALL_RESUME_SDK = "resumeSdk"
        const val CALL_CLOSE_SURVEY = "closeSurvey"
        const val CALL_CLOSE_MESSAGE = "closeMessage"
        const val CALL_SESSION_REPLAY_START = "sessionReplayStart"
        const val CALL_SESSION_REPLAY_STOP = "sessionReplayStop"
        const val CALL_RESET_IDENTITY = "resetIdentity"
        const val CALL_SET_ANONYMOUS_ID = "setAnonymousId"
        const val CALL_SET_COLOR_SCHEME = "setColorScheme"
        const val CALL_GET_IDENTITY = "getIdentity"
        const val CALL_DEBUG = "debug"
        const val CALL_DEBUG_TARGETING = "debugTargeting"

        fun setAppContext(context: Context){
            Screeb.initSdkWithContextOnly(context)
        }
    }
}

private fun <K, V> Map<K, V>.toProperty(): HashMap<String, Any?> {
    return HashMap<String, Any?>().apply {
        this@toProperty.forEach {
            this[it.key as String] = it.value
        }
    }
}
