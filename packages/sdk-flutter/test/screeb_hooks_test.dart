import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:plugin_screeb/plugin_screeb.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  const channel = MethodChannel('plugin_screeb');
  final calls = <String>[];

  setUp(() {
    PluginScreeb.hooksRegistry.clear();
    calls.clear();
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(channel, (call) async {
      calls.add(call.method);
      return true;
    });
  });

  tearDown(() {
    PluginScreeb.hooksRegistry.clear();
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(channel, null);
  });

  test('closeSdk clears the hooks registry', () async {
    PluginScreeb.hooksRegistry['wrapper-hook'] = (String payload) => true;

    await PluginScreeb.closeSdk();

    expect(PluginScreeb.hooksRegistry, isEmpty);
    expect(calls, ['closeSdk']);
  });

  test('pauseSdk and resumeSdk forward to native and keep hooks', () async {
    PluginScreeb.hooksRegistry['wrapper-hook'] = (String payload) => true;

    await PluginScreeb.pauseSdk();
    await PluginScreeb.resumeSdk();

    expect(PluginScreeb.hooksRegistry.keys, ['wrapper-hook']);
    expect(calls, ['pauseSdk', 'resumeSdk']);
  });

  test('semantics are built only while the SDK runs', () async {
    bool enabled() => SemanticsBinding.instance.semanticsEnabled;

    await PluginScreeb.initSdk('channel-id');
    expect(enabled(), isTrue);
    await PluginScreeb.pauseSdk();
    expect(enabled(), isFalse);
    await PluginScreeb.resumeSdk();
    expect(enabled(), isTrue);
    await PluginScreeb.closeSdk();
    expect(enabled(), isFalse);
    await PluginScreeb.resumeSdk();
    expect(enabled(), isFalse);
  });

  test('handleHooks forwards payload to the registered hook', () async {
    String? receivedPayload;
    PluginScreeb.hooksRegistry['wrapper-hook'] = (String payload) {
      receivedPayload = payload;
      return true;
    };

    final result = await PluginScreeb.handleHooks(
      'wrapper-hook',
      '{"hook_id":"native-hook"}',
    );

    expect(receivedPayload, '{"hook_id":"native-hook"}');
    expect(result, isTrue);
  });

  test('handleHooks awaits async hook results', () async {
    PluginScreeb.hooksRegistry['wrapper-hook'] = (String payload) async {
      await Future<void>.delayed(Duration.zero);
      return payload.contains('native-hook');
    };

    final result = await PluginScreeb.handleHooks(
      'wrapper-hook',
      '{"hook_id":"native-hook"}',
    );

    expect(result, isTrue);
  });

  test('handleHooks returns null when hook is not registered', () async {
    final result = await PluginScreeb.handleHooks(
      'missing-hook',
      '{"hook_id":"native-hook"}',
    );

    expect(result, isNull);
  });
}
