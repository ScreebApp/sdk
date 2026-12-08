import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:plugin_screeb/plugin_screeb.dart';

void main() {
  final created = <Map<Object?, Object?>>[];

  setUp(() {
    created.clear();
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(SystemChannels.platform_views, (call) async {
      if (call.method == 'create') {
        created.add(call.arguments as Map<Object?, Object?>);
      }
      return null;
    });
  });

  tearDown(() {
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(SystemChannels.platform_views, null);
  });

  Future<void> reportHeight(WidgetTester tester, double height) async {
    final id = created.single['id'] as int;
    await tester.binding.defaultBinaryMessenger.handlePlatformMessage(
      'plugin_screeb/embed_$id',
      const StandardMethodCodec()
          .encodeMethodCall(MethodCall('height', height)),
      (_) {},
    );
    await tester.pump();
  }

  Widget slotIn(
    Widget Function(Widget slot) wrap, {
    String name = 'home',
  }) =>
      Directionality(
        textDirection: TextDirection.ltr,
        child: Align(
          alignment: Alignment.topCenter,
          child: wrap(ScreebEmbedView(name: name)),
        ),
      );

  testWidgets('creates the native slot with its name, at height 0',
      (tester) async {
    await tester.pumpWidget(slotIn((slot) => slot));

    final params = created.single['params'] as Uint8List;
    expect(created.single['viewType'], 'plugin_screeb/embed');
    expect(
        const StandardMessageCodec()
            .decodeMessage(ByteData.sublistView(params)),
        'home');
    expect(tester.getSize(find.byType(ScreebEmbedView)).height, 0);
  }, variant: TargetPlatformVariant.only(TargetPlatform.iOS));

  testWidgets('creates the Android slot before it has a height',
      (tester) async {
    await tester.pumpWidget(slotIn((slot) => slot));

    expect(created, hasLength(1));
    expect(tester.getSize(find.byType(ScreebEmbedView)).height, 0);
  }, variant: TargetPlatformVariant.only(TargetPlatform.android));

  testWidgets('takes the height the native slot reports', (tester) async {
    await tester.pumpWidget(slotIn((slot) => slot));

    await reportHeight(tester, 120);

    expect(tester.getSize(find.byType(ScreebEmbedView)).height, 120);
    expect(tester.getSize(find.byType(UiKitView)).height, 120);
  }, variant: TargetPlatformVariant.only(TargetPlatform.iOS));

  testWidgets('keeps the height its parent forces', (tester) async {
    await tester
        .pumpWidget(slotIn((slot) => SizedBox(height: 300, child: slot)));

    await reportHeight(tester, 120);

    expect(tester.getSize(find.byType(UiKitView)).height, 300);
  }, variant: TargetPlatformVariant.only(TargetPlatform.iOS));

  for (final platform in [TargetPlatform.android, TargetPlatform.iOS]) {
    testWidgets('recreates the native slot when its name changes',
        (tester) async {
      await tester.pumpWidget(slotIn((slot) => slot, name: 'home'));
      await reportHeight(tester, 120);

      await tester.pumpWidget(slotIn((slot) => slot, name: 'checkout'));

      expect(created, hasLength(2));
      final params = created.last['params'] as Uint8List;
      expect(
          const StandardMessageCodec()
              .decodeMessage(ByteData.sublistView(params)),
          'checkout');
      expect(tester.getSize(find.byType(ScreebEmbedView)).height, 0);
    }, variant: TargetPlatformVariant.only(platform));
  }
}
