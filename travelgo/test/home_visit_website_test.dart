import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:travelgo/screens/home_screen.dart';
import 'package:travelgo/services/api_service.dart';

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
    final originalClient = ApiService.client;
    ApiService.client = MockClient((request) async {
      return http.Response(jsonEncode([]), 200);
    });
    addTearDown(() {
      ApiService.client.close();
      ApiService.client = originalClient;
    });
  });

  testWidgets('HomeScreen renders Visit Our Website section at bottom with search and mobile images', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(400, 1200);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(
      const MaterialApp(
        home: HomeScreen(),
      ),
    );
    await tester.pumpAndSettle();

    // Scroll down to the bottom
    await tester.scrollUntilVisible(
      find.text('Visit Our Website'),
      500,
      scrollable: find.byType(Scrollable).first,
    );
    await tester.pumpAndSettle();

    expect(find.text('ONLINE EXPERIENCE'), findsOneWidget);
    expect(find.text('Visit Our Website'), findsOneWidget);
    expect(
      find.text(
        'Experience our full collection of tours, hotel stays, destination guides, and seamless booking on the web.',
      ),
      findsOneWidget,
    );

    // Verify search.png asset image is present
    expect(
      find.byWidgetPredicate(
        (widget) =>
            widget is Image &&
            widget.image is AssetImage &&
            (widget.image as AssetImage).assetName == 'assets/search.png',
      ),
      findsOneWidget,
    );

    // Verify mobile.png asset image is present
    expect(
      find.byWidgetPredicate(
        (widget) =>
            widget is Image &&
            widget.image is AssetImage &&
            (widget.image as AssetImage).assetName == 'assets/mobile.png',
      ),
      findsOneWidget,
    );
  });
}
