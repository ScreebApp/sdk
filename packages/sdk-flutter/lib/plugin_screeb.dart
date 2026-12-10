import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

class PluginScreeb {
  static const MethodChannel _channel = MethodChannel('plugin_screeb');

  static Map<String, Function> hooksRegistry = <String, Function>{};

  // Screeb's native session-replay mirror reads the widget tree through Flutter's accessibility
  // bridge. Flutter only builds that semantics tree when a screen reader is active, so we force it
  // on (and keep the handle alive) — otherwise the mirror sees an opaque surface and captures
  // nothing. The handle lives exactly while the SDK runs: the tree is rebuilt on every frame.
  static SemanticsHandle? _semanticsHandle;
  static bool _initialized = false;
  static bool _paused = false;
  static void _syncSemantics() {
    if (!_initialized || _paused) {
      _semanticsHandle?.dispose();
      _semanticsHandle = null;
      return;
    }
    try {
      WidgetsFlutterBinding.ensureInitialized();
      _semanticsHandle ??= SemanticsBinding.instance.ensureSemantics();
    } catch (_) {
      // Semantics are best-effort; never block SDK init on them.
    }
  }

  static Map<String, String>? _buildHooksMap(Map<String, dynamic>? hooks) {
    if (hooks == null) {
      return null;
    }

    final mapHooksId = <String, String>{};
    hooks.forEach((key, value) {
      if (key == "version") {
        mapHooksId[key] = value.toString();
      } else {
        final uuid = UniqueKey().toString() + key;
        hooksRegistry[uuid] = value;
        mapHooksId[key] = uuid;
      }
    });
    return mapHooksId;
  }

  /// Provides a way to initialize the SDK with a specific channel ID
  ///
  /// Call this method first elsewhere subsequent calls will fail
  /// Providing a [channelId] is mandatory, please visit your account to find
  /// the identifiers
  static Future<bool?> initSdk(String channelId,
      {String? userId,
      Map<String, dynamic>? properties,
      Map<String, dynamic>? initOptions,
      Map<String, dynamic>? hooks,
      String? language}) {
    _channel.setMethodCallHandler(channelHandler);
    _initialized = true;
    _syncSemantics();

    final mapHooksId = _buildHooksMap(hooks);

    return _channel.invokeMethod('initSdk', [
      channelId,
      userId,
      _formatDates(properties),
      initOptions,
      mapHooksId,
      language,
    ]);
  }

  /// Provides an id for the user of the app with optional [properties]
  ///
  /// Providing a [userId] is important to sharpen the Screeb targeting engine
  /// and avoid survey triggering more than necessary.
  static Future<bool?> setIdentity(String userId,
          {Map<String, dynamic>? properties}) =>
      _channel.invokeMethod('setIdentity', [userId, _formatDates(properties)]);

  /// Send to Screeb backend the user's custom [properties]
  ///
  /// This api call is important to trigger a survey where the targeting is
  /// configured using visitor properties parameters.
  static Future<bool?> setProperties(Map<String, dynamic>? properties) =>
      _channel.invokeMethod('setProperty', [_formatDates(properties)]);

  /// Deprecated alias for [setProperties].
  @Deprecated('Use setProperties instead.')
  static Future<bool?> setProperty(Map<String, dynamic>? properties) =>
      setProperties(properties);

  /// Send to Screeb backend a group assignation for current user [properties]
  ///
  /// This api call is important to improve analysis.
  static Future<bool?> assignGroup(String? groupType, String groupName,
          {Map<String, dynamic>? properties}) =>
      _channel.invokeMethod(
          'assignGroup', [groupType, groupName, _formatDates(properties)]);

  /// Send to Screeb backend a group unassignation for current user [properties]
  ///
  /// This api call is important to improve analysis.
  static Future<bool?> unassignGroup(String? groupType, String groupName,
          Map<String, dynamic>? properties) =>
      _channel.invokeMethod(
          'unassignGroup', [groupType, groupName, _formatDates(properties)]);

  /// Send to Screeb backend a tracking [eventId] with optional [properties]
  static Future<bool?> trackEvent(String eventId,
          {Map<String, dynamic>? properties}) =>
      _channel.invokeMethod('trackEvent', [eventId, _formatDates(properties)]);

  /// Send to Screeb backend a tracking [screen] name with optional [properties]
  ///
  /// This api call is important to trigger a survey where the targeting is
  /// configured using screens parameters.
  static Future<bool?> trackScreen(String screen,
          {Map<String, dynamic>? properties}) =>
      _channel.invokeMethod('trackScreen', [screen, _formatDates(properties)]);

  /// Provide a way to start a survey with a specific [surveyId]
  ///
  /// You can provide optional [properties] to sharpen targeting rules
  /// You can also provide [hooks] to handle survey events
  static Future<bool?> startSurvey(
    String surveyId, {
    bool allowMultipleResponses = true,
    Map<String, dynamic>? properties,
    bool ignoreSurveyStatus = true,
    Map<String, dynamic>? hooks,
    String? language,
    String? distributionId,
  }) {
    final mapHooksId = _buildHooksMap(hooks);

    return _channel.invokeMethod('startSurvey', [
      surveyId,
      allowMultipleResponses,
      _formatDates(properties),
      ignoreSurveyStatus,
      mapHooksId,
      language,
      distributionId
    ]);
  }

  /// Provide a way to start a message with a specific [messageId]
  ///
  /// You can provide optional [properties] to sharpen targeting rules
  /// You can also provide [hooks] to handle message events
  static Future<bool?> startMessage(
    String messageId, {
    bool allowMultipleResponses = true,
    Map<String, dynamic>? properties,
    bool ignoreMessageStatus = true,
    Map<String, dynamic>? hooks,
    String? language,
    String? distributionId,
  }) {
    final mapHooksId = _buildHooksMap(hooks);

    return _channel.invokeMethod('startMessage', [
      messageId,
      allowMultipleResponses,
      _formatDates(properties),
      ignoreMessageStatus,
      mapHooksId,
      language,
      distributionId
    ]);
  }

  ///Provide a way to stop the SDK
  ///
  ///Its the opposite of initSdk
  static Future<bool?> closeSdk() {
    hooksRegistry.clear();
    _initialized = false;
    _paused = false;
    _syncSemantics();
    return _channel.invokeMethod('closeSdk', []);
  }

  /// Suspend the SDK (hide what is on screen, stop targeting and session replay) until
  /// [resumeSdk], without ending surveys in progress. Starting a survey or message fails meanwhile.
  static Future<bool?> pauseSdk() {
    _paused = true;
    _syncSemantics();
    return _channel.invokeMethod('pauseSdk', []);
  }

  /// Resume the SDK after [pauseSdk]: surveys hidden by the pause show again if their targeting
  /// still passes.
  static Future<bool?> resumeSdk() {
    _paused = false;
    _syncSemantics();
    return _channel.invokeMethod('resumeSdk', []);
  }

  ///Provide a way to close the survey
  ///
  ///Its the opposite of startSurvey
  static Future<bool?> closeSurvey({String? surveyId}) =>
      _channel.invokeMethod('closeSurvey', [surveyId]);

  ///Provide a way to close the message
  ///
  ///Its the opposite of startMessage
  static Future<bool?> closeMessage({String? messageId}) =>
      _channel.invokeMethod('closeMessage', [messageId]);

  ///Provide a way to start session replay recording
  static Future<bool?> sessionReplayStart() =>
      _channel.invokeMethod('sessionReplayStart', []);

  ///Provide a way to stop session replay recording
  ///
  ///Its the opposite of sessionReplayStart
  static Future<bool?> sessionReplayStop() =>
      _channel.invokeMethod('sessionReplayStop', []);

  ///Provide a way to reset the identity of the user
  ///
  ///You can use it on the disconnection of a user for example to make it anonymous
  static Future<bool?> resetIdentity() =>
      _channel.invokeMethod('resetIdentity', []);

  /// Adopts the anonymous id your CDP already uses (Amplitude device id, Segment
  /// or RudderStack anonymous id) on the current respondent, which stays
  /// anonymous. Call it right after [initSdk]: the call is resolved during init.
  /// [anonymousId] must be 5 to 128 characters.
  static Future<bool?> setAnonymousId(String anonymousId) =>
      _channel.invokeMethod('setAnonymousId', [anonymousId]);

  /// Sets the color scheme of the surveys and messages: `"light"`, `"dark"` or
  /// `"auto"` (follow the app's appearance). Overrides the `colorScheme` key of
  /// [initSdk]'s `initOptions`.
  static Future<bool?> setColorScheme(String scheme) =>
      _channel.invokeMethod('setColorScheme', [scheme]);

  /// Provides a way to get the current visitor identity
  static Future<Map<String, dynamic>?> getIdentity() async {
    final result = await _channel.invokeMethod('getIdentity', []);
    if (result is Map) {
      return Map<String, dynamic>.from(result);
    }
    return null;
  }

  ///Provide a way to get various debug informations
  static Future<String?> debug() async {
    final result = await _channel.invokeMethod('debug', []);
    return result as String?;
  }

  ///Provide a way to debug targeting rules
  ///
  ///If you don't know why your survey isn't showing you can use this command to print debug log
  static Future<String?> debugTargeting() async {
    final result = await _channel.invokeMethod('debugTargeting', []);
    return result as String?;
  }

  // Channel handler
  static Future<dynamic> channelHandler(MethodCall methodCall) async {
    switch (methodCall.method) {
      case "handleHooks":
        return handleHooks(
            methodCall.arguments["hookId"], methodCall.arguments["payload"]);
      default:
        throw Exception("Method not implemented");
    }
  }

  // Handle hooks callback
  static Future<dynamic> handleHooks(dynamic hookId, dynamic payload) async {
    if (hooksRegistry.containsKey(hookId)) {
      Function? hook = hooksRegistry[hookId];
      if (hook != null) {
        final result = hook(payload);
        return result;
      }
    }
  }

  /// Format payloads so DateTime properties are correctly interpreted by the SDK
  static Map<String, dynamic>? _formatDates(Map<String, dynamic>? properties) {
    final formatted = _formatValue(properties);
    return formatted is Map<String, dynamic> ? formatted : null;
  }

  static dynamic _formatValue(dynamic value) {
    if (value is DateTime) {
      return _formatDateTime(value);
    }
    if (value is Map) {
      return value.map((key, nestedValue) =>
          MapEntry(key.toString(), _formatValue(nestedValue)));
    }
    if (value is Iterable) {
      return value.map(_formatValue).toList();
    }
    return value;
  }

  static String _formatDateTime(DateTime value) {
    final offset = value.timeZoneOffset;
    final sign = offset.isNegative ? '-' : '+';
    final absOffset = offset.abs();
    final offsetHours = absOffset.inHours.toString().padLeft(2, '0');
    final offsetMinutes = (absOffset.inMinutes % 60).toString().padLeft(2, '0');
    final localValue = value.isUtc ? value : value.toLocal();
    String two(int number) => number.toString().padLeft(2, '0');
    String three(int number) => number.toString().padLeft(3, '0');

    return '${localValue.year.toString().padLeft(4, '0')}-'
        '${two(localValue.month)}-'
        '${two(localValue.day)}T'
        '${two(localValue.hour)}:'
        '${two(localValue.minute)}:'
        '${two(localValue.second)}.'
        '${three(localValue.millisecond)}'
        '$sign$offsetHours:$offsetMinutes';
  }
}

/// A slot where Screeb shows in-page surveys and embedded messages, inside your layout.
///
/// It takes the width its parent gives it and the height of the widget, 0 when nothing shows.
/// A parent that forces a height (a fit-to-parent widget) wins over the widget's height.
class ScreebEmbedView extends StatefulWidget {
  const ScreebEmbedView({super.key, required this.name});

  /// Slot name: letters, digits, `-` and `_`. Target it in Screeb with `#screeb-embed-<name>`.
  final String name;

  @override
  State<ScreebEmbedView> createState() => _ScreebEmbedViewState();
}

class _ScreebEmbedViewState extends State<ScreebEmbedView> {
  static const _viewType = 'plugin_screeb/embed';

  double _height = 0;
  MethodChannel? _channel;

  void _onPlatformViewCreated(int id) {
    _channel = MethodChannel('plugin_screeb/embed_$id')
      ..setMethodCallHandler((call) async {
        if (call.method == 'height' && mounted) {
          setState(() => _height = (call.arguments as num).toDouble());
        }
      });
  }

  @override
  void dispose() {
    _channel?.setMethodCallHandler(null);
    super.dispose();
  }

  @override
  void didUpdateWidget(covariant ScreebEmbedView oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.name != widget.name) {
      _channel?.setMethodCallHandler(null);
      _channel = null;
      _height = 0;
    }
  }

  @override
  Widget build(BuildContext context) {
    final Widget view;
    switch (defaultTargetPlatform) {
      case TargetPlatform.android:
        view = AndroidView(
          key: ValueKey(widget.name),
          viewType: _viewType,
          creationParams: widget.name,
          creationParamsCodec: const StandardMessageCodec(),
          onPlatformViewCreated: _onPlatformViewCreated,
        );
      case TargetPlatform.iOS:
        view = UiKitView(
          key: ValueKey(widget.name),
          viewType: _viewType,
          creationParams: widget.name,
          creationParamsCodec: const StandardMessageCodec(),
          onPlatformViewCreated: _onPlatformViewCreated,
        );
      case TargetPlatform.fuchsia:
      case TargetPlatform.linux:
      case TargetPlatform.macOS:
      case TargetPlatform.windows:
        return const SizedBox.shrink();
    }
    // Android creates a platform view only once it has a non-empty size: until the slot reports a
    // height, the view gets 1 pixel that overflows a 0-height box.
    return ConstrainedBox(
      constraints: BoxConstraints.tightFor(height: _height),
      child: OverflowBox(
        alignment: Alignment.topCenter,
        minHeight: _height == 0 ? 1 : null,
        maxHeight: _height == 0 ? 1 : null,
        child: view,
      ),
    );
  }
}

/// Marks [child] as sensitive in Screeb session replay.
///
/// The underlying native SDK masks the view instead of recording its content.
class ScreebMaskText extends StatelessWidget {
  const ScreebMaskText({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      identifier: _screebPlatformMarker(
        android: 'screeb-mask-text',
        ios: 'screebMaskText',
      ),
      container: true,
      child: child,
    );
  }
}

/// Excludes [child] from Screeb session replay capture.
class ScreebNoCapture extends StatelessWidget {
  const ScreebNoCapture({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      identifier: _screebPlatformMarker(
        android: 'screeb-no-capture',
        ios: 'screebNoCapture',
      ),
      container: true,
      child: child,
    );
  }
}

/// Sets a stable Screeb element ID on [child] for IAM targeting.
class ScreebId extends StatelessWidget {
  const ScreebId(this.id, {super.key, required this.child});

  final String id;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      identifier: 'screebId:$id',
      container: true,
      child: child,
    );
  }
}

String _screebPlatformMarker({
  required String android,
  required String ios,
}) {
  switch (defaultTargetPlatform) {
    case TargetPlatform.android:
      return android;
    case TargetPlatform.iOS:
      return ios;
    case TargetPlatform.fuchsia:
    case TargetPlatform.linux:
    case TargetPlatform.macOS:
    case TargetPlatform.windows:
      return ios;
  }
}
