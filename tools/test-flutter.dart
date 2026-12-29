// Run with sh tools/test-flutter.sh.
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:skelecho_check/skelecho.dart';

void main() {
  testWidgets('fraction, row height, start edge and theme track the host', (
    tester,
  ) async {
    for (final rtl in [false, true]) {
      for (final dark in [false, true]) {
        for (final width in [160.0, 320.0]) {
          for (final scale in [1.0, 2.0]) {
            await tester.pumpWidget(
              Theme(
                data: dark ? ThemeData.dark() : ThemeData.light(),
                child: MediaQuery(
                  data: MediaQueryData(textScaler: TextScaler.linear(scale)),
                  child: Directionality(
                    textDirection: rtl ? TextDirection.rtl : TextDirection.ltr,
                    child: Center(
                      child: SizedBox(
                        width: width,
                        child: const SkelEchoLine(
                          fraction: .6,
                          style: TextStyle(fontSize: 20, height: 1),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            );
            final slot = tester.getRect(find.byType(SkelEchoLine));
            final bar = tester.getRect(find.byType(DecoratedBox));
            expect(slot.height, closeTo(20 * scale, .01));
            expect(bar.width, closeTo(width * .6, .01));
            expect(bar.height, closeTo(slot.height * .72, .01));
            expect(bar.center.dy, closeTo(slot.center.dy, .01));
            expect(rtl ? bar.right : bar.left, rtl ? slot.right : slot.left);
            final box = tester.widget<DecoratedBox>(find.byType(DecoratedBox));
            expect(
              (box.decoration as BoxDecoration).color,
              dark ? const Color(0x26FFFFFF) : const Color(0x1C000000),
            );
          }
        }
      }
    }
  });

  testWidgets('shimmer preserves the shape and sweeps from the start edge', (
    tester,
  ) async {
    for (final rtl in [false, true]) {
      final key = GlobalKey();
      await tester.pumpWidget(
        Directionality(
          textDirection: rtl ? TextDirection.rtl : TextDirection.ltr,
          child: Center(
            child: RepaintBoundary(
              key: key,
              child: const SizedBox(
                width: 100,
                height: 20,
                child: SkelEchoLoading(
                  label: 'Loading',
                  child: Center(
                    child: SizedBox(
                      width: 80,
                      height: 10,
                      child: ColoredBox(color: Colors.black),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      );
      Future<Uint8List> pixels() async {
        final layer =
            key.currentContext!.findRenderObject()! as RenderRepaintBoundary;
        final bytes = await tester.runAsync(() async {
          final image = await layer.toImage();
          final data = await image.toByteData(
            format: ui.ImageByteFormat.rawRgba,
          );
          image.dispose();
          return data!.buffer.asUint8List();
        });
        return bytes!;
      }

      final initial = await pixels();
      await tester.pump(const Duration(milliseconds: 550));
      final swept = await pixels();
      for (int i = 3; i < swept.length; i += 4) {
        expect(swept[i], initial[i]);
      }
      final start = (10 * 100 + (rtl ? 75 : 25)) * 4;
      final end = (10 * 100 + (rtl ? 25 : 75)) * 4;
      expect(swept[start], greaterThan(initial[start]));
      expect(swept[end], initial[end]);
      await tester.pumpWidget(const SizedBox.shrink());
    }
  });

  testWidgets(
    'motion settings, ticker lifecycle and one loading announcement',
    (tester) async {
      Widget frame({bool reduced = false, bool visible = true}) =>
          Directionality(
            textDirection: TextDirection.ltr,
            child: MediaQuery(
              data: MediaQueryData(disableAnimations: reduced),
              child: TickerMode(
                enabled: visible,
                child: const SkelEchoLoading(
                  label: 'Loading profile',
                  child: Text('hidden details'),
                ),
              ),
            ),
          );
      await tester.pumpWidget(frame());
      expect(find.bySemanticsLabel('Loading profile'), findsOneWidget);
      expect(find.bySemanticsLabel('hidden details'), findsNothing);
      expect(find.byType(ShaderMask), findsOneWidget);
      expect(tester.binding.transientCallbackCount, greaterThan(0));
      for (final child in [frame(reduced: true), frame(visible: false)]) {
        await tester.pumpWidget(child);
        expect(find.byType(ShaderMask), findsNothing);
        expect(tester.binding.transientCallbackCount, 0);
        await tester.pumpWidget(frame());
        expect(find.byType(ShaderMask), findsOneWidget);
      }
      await tester.pumpWidget(const SizedBox.shrink());
      expect(tester.binding.transientCallbackCount, 0);
    },
  );

  testWidgets('only the selected branch builds and Still stops the sweep', (
    tester,
  ) async {
    var originals = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: SkelEchoPreview(
            original: (_) {
              originals++;
              return const Text('Ready');
            },
            skeleton: (_, shimmer) => SkelEchoLoading(
              label: 'Loading',
              shimmer: shimmer,
              child: const Center(child: SkelEchoLine(fraction: .4)),
            ),
          ),
        ),
      ),
    );
    expect(originals, 0);
    expect(find.byType(ShaderMask), findsOneWidget);
    await tester.tap(find.text('Still'));
    await tester.pumpAndSettle();
    expect(originals, 0);
    expect(find.byType(ShaderMask), findsNothing);
    await tester.tap(find.text('Original'));
    await tester.pumpAndSettle();
    expect(find.text('Ready'), findsOneWidget);
    expect(find.byType(SkelEchoLoading), findsNothing);
    await tester.tap(find.text('Shimmer'));
    await tester.pump();
    expect(find.text('Ready'), findsNothing);
    expect(find.byType(ShaderMask), findsOneWidget);
    await tester.pumpWidget(const SizedBox.shrink());
  });
}
