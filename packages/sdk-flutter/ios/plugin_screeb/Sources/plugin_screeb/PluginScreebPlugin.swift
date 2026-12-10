import Flutter
import Screeb
import SwiftUI

public class PluginScreebPlugin: NSObject, FlutterPlugin {
  static var channel: FlutterMethodChannel? = nil
  static let instance = PluginScreebPlugin()

  public static func register(with registrar: FlutterPluginRegistrar) {
    Screeb.setSecondarySDK(name: "flutter", version: "5.1.0")
    PluginScreebPlugin.channel = FlutterMethodChannel(name: "plugin_screeb", binaryMessenger: registrar.messenger())
    registrar.addMethodCallDelegate(instance, channel: PluginScreebPlugin.channel!)
    registrar.addApplicationDelegate(instance)
    registrar.register(ScreebEmbedViewFactory(messenger: registrar.messenger()), withId: ScreebEmbedViewFactory.viewType)
  }

  public func handle(_ call: FlutterMethodCall, result: @escaping FlutterResult) {
    // Out-of-range positions read as nil: a Dart caller sending fewer arguments gets an error, not a crash.
    let args = call.arguments as? [Any] ?? []
    func arg(_ index: Int) -> Any? { index < args.count ? args[index] : nil }
    switch call.method {
        case "initSdk":
            if let channelId = arg(0) as? String {
                let userId: String? = arg(1) as? String
                let property: [String: Any?]? = arg(2) as? [String: Any?]
                let initOptions: [String: Any?]? = arg(3) as? [String: Any?]
                let hooks: [String: Any?]? = arg(4) as? [String: Any?]
                let language: String? = arg(5) as? String
                let mapHooks = buildHooks(hooks)
                let initOptionsDict: NSDictionary = NSDictionary(dictionary: (initOptions ?? [:]).compactMapValues { $0 })
                let initOptionsFinal = InitOptions(dict: initOptionsDict)
                Screeb.initSdk(context: nil, channelId: channelId, identity: userId, visitorProperty: property ?? [:], initOptions: initOptionsFinal, hooks: mapHooks as GlobalHooks?, language: language)
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "setIdentity":
            if let userId = arg(0) as? String{
                let property: [String: Any?]? = arg(1) as? [String: Any?]
                Screeb.setIdentity(uniqueVisitorId: userId, visitorProperty: property ?? [:])
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "setProperty":
            if let property = arg(0) as? [String: Any] {
                Screeb.visitorProperty(visitorProperty: property ?? [:])
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "assignGroup":
            if let groupName = arg(1) as? String {
                let groupType: String? = arg(0) as? String;
                let property: [String: Any?]? = arg(2) as? [String: Any?]
                Screeb.assignGroup(type: groupType, name: groupName, properties: property ?? [:])
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "unassignGroup":
            if let groupName = arg(1) as? String {
                let groupType: String? = arg(0) as? String;
                let property: [String: Any?]? = arg(2) as? [String: Any?]
                Screeb.unassignGroup(type: groupType, name: groupName, properties: property ?? [:])
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "trackEvent":
            if let eventId = arg(0) as? String {
                let property: [String: Any?]? = arg(1) as? [String: Any?]
                Screeb.trackEvent(name: eventId, trackingEventProperties: property ?? [:])
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "trackScreen":
            if let screen = arg(0) as? String {
                let property: [String: Any?]? = arg(1) as? [String: Any?]
                Screeb.trackScreen(name: screen, trackingEventProperties: property ?? [:])
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "startSurvey":
            if let surveyId = arg(0) as? String {
                let allowMultipleResponses: Bool = (arg(1) as? Bool) ?? true
                let hiddenFields: [String: Any?]? = arg(2) as? [String: Any?]
                let ignoreSurveyStatus: Bool = (arg(3) as? Bool) ?? true
                let hooks: [String: Any?]? = arg(4) as? [String: Any?]
                let language: String? = arg(5) as? String
                let distributionId: String? = arg(6) as? String
                let mapHooks = buildHooks(hooks)
                Screeb.startSurvey(
                    surveyId: surveyId,
                    allowMultipleResponses: allowMultipleResponses,
                    hiddenFields: hiddenFields ?? [:],
                    ignoreSurveyStatus: ignoreSurveyStatus,
                    hooks: mapHooks as SurveyHooks?,
                    language: language,
                    distributionId: distributionId
                )
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "startMessage":
            if let messageId = arg(0) as? String {
                let allowMultipleResponses: Bool = (arg(1) as? Bool) ?? true
                let hiddenFields: [String: Any?]? = arg(2) as? [String: Any?]
                let ignoreMessageStatus: Bool = (arg(3) as? Bool) ?? true
                let hooks: [String: Any?]? = arg(4) as? [String: Any?]
                let language: String? = arg(5) as? String
                let distributionId: String? = arg(6) as? String
                let mapHooks = buildHooks(hooks)
                Screeb.startMessage(
                    messageId: messageId,
                    allowMultipleResponses: allowMultipleResponses,
                    hiddenFields: hiddenFields ?? [:],
                    ignoreMessageStatus: ignoreMessageStatus,
                    hooks: mapHooks as SurveyHooks?,
                    language: language,
                    distributionId: distributionId
                )
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "closeSdk":
            Screeb.closeSdk()
            result(true)
        case "pauseSdk":
            Screeb.pauseSdk()
            result(true)
        case "resumeSdk":
            Screeb.resumeSdk()
            result(true)
        case "closeSurvey":
            let surveyId: String? = arg(0) as? String
            Screeb.closeSurvey(surveyId: surveyId)
            result(true)
        case "closeMessage":
            let messageId: String? = arg(0) as? String
            Screeb.closeMessage(messageId: messageId)
            result(true)
        case "sessionReplayStart":
            Screeb.sessionReplayStart()
            result(true)
        case "sessionReplayStop":
            Screeb.sessionReplayStop()
            result(true)
        case "resetIdentity":
            Screeb.resetIdentity()
            result(true)
        case "setAnonymousId":
            if let anonymousId = arg(0) as? String {
                Screeb.setAnonymousId(anonymousId: anonymousId)
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "setColorScheme":
            if let scheme = args[0] as? String {
                Screeb.setColorScheme(scheme)
                result(true)
            } else {
                result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            }
        case "getIdentity":
            // The SDK answers on a background queue; Flutter replies belong to the platform thread.
            Screeb.getIdentity { identity, error in
                DispatchQueue.main.async {
                    if let error = error {
                        result(FlutterError(code: "GET_IDENTITY_ERROR", message: error.localizedDescription, details: nil))
                    } else {
                        result(identity)
                    }
                }
            }
        case "debug":
            Screeb.debug { debugInfo, error in
                DispatchQueue.main.async {
                    if let error = error {
                        result(FlutterError(code: "DEBUG_ERROR", message: error.localizedDescription, details: nil))
                    } else {
                        result(debugInfo)
                    }
                }
            }
        case "debugTargeting":
            Screeb.debugTargeting { debugInfo, error in
                DispatchQueue.main.async {
                    if let error = error {
                        result(FlutterError(code: "DEBUG_TARGETING_ERROR", message: error.localizedDescription, details: nil))
                    } else {
                        result(debugInfo)
                    }
                }
            }
        default:
            result(FlutterError(code: "-1", message: "iOS could not extract flutter arguments in method: \(call.method)", details: nil))
            break
        }
  }

  private func buildHooks(_ hooks: [String: Any?]?) -> [String: Any?]? {
    guard let hooks else { return nil }

    var hookIds: [String: String] = [:]
    hooks.forEach { hook in
      if let value = hook.value as? String {
        hookIds[hook.key] = value
      }
    }

    guard !hookIds.isEmpty else { return nil }

    let mapHooks = Screeb.makeHooks(hookIds) { hookId, nativeHookId, payload in
      PluginScreebPlugin.dispatchHook(hookId: hookId, nativeHookId: nativeHookId, payload: payload)
    }
    return mapHooks.mapValues { $0 as Any? }
  }

  private static func dispatchHook(hookId: String, nativeHookId: String, payload: String) {
    guard let channel else { return }
    DispatchQueue.main.async {
      channel.invokeMethod("handleHooks", arguments: ["hookId": hookId, "payload": payload]) { callbackResult in
        if !nativeHookId.isEmpty {
          Screeb.onHookResult(nativeHookId, callbackResult)
        }
      }
    }
  }
}
