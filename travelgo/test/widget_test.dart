import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:travelgo/screens/place_details_screen.dart';
import 'package:travelgo/screens/profile_screen.dart';
import 'package:travelgo/services/api_service.dart';
import 'package:travelgo/widgets/travel_image.dart';
import 'package:travelgo/widgets/travel_ui.dart';

void main() {
  const user = {'name': 'Traveler', 'email': 'traveler@example.com'};
  const place = {'_id': 'place-1', 'name': 'Test destination'};
  var profileUser = <String, dynamic>{};

  setUp(() {
    profileUser = Map<String, dynamic>.from(user);
    SharedPreferences.setMockInitialValues({
      'jwt_token': 'test-token',
      'user_data': jsonEncode(user),
    });
    final originalClient = ApiService.client;
    ApiService.client = MockClient((request) async {
      final Object data = switch (request.url.path) {
        '/api/users/profile' => profileUser,
        '/api/users/favorites' => {'locations': [], 'tours': []},
        '/api/bookings/my' || '/api/hotel-bookings/my' => [],
        _ => place,
      };
      return http.Response(jsonEncode(data), 200);
    });
    addTearDown(() {
      ApiService.client.close();
      ApiService.client = originalClient;
    });
  });

  for (final width in [360.0, 800.0]) {
    testWidgets('Review dialog can select rating and cancel at width $width', (
      tester,
    ) async {
      tester.view.physicalSize = Size(width, 800);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      await tester.pumpWidget(
        const MaterialApp(
          home: PlaceDetailsScreen(kind: 'locations', item: place),
        ),
      );
      await tester.pumpAndSettle();
      await tester.scrollUntilVisible(find.text('Write a review'), 400);
      await tester.pumpAndSettle();
      await tester.tap(find.text('Write a review'));
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
      expect(find.byType(AlertDialog), findsOneWidget);
      await tester.tap(find.byType(TravelDropdown<int>));
      await tester.pumpAndSettle();
      await tester.tap(find.text('4 stars'));
      await tester.pumpAndSettle();
      expect(find.text('4 stars'), findsOneWidget);
      await tester.tap(find.byType(TextField));
      await tester.pumpAndSettle();
      final decoration = tester
          .widget<TextField>(find.byType(TextField))
          .decoration!;
      expect(decoration.hintText, 'Your review');
      expect(decoration.labelText, isNull);
      expect(decoration.focusedBorder, decoration.enabledBorder);
      expect(tester.takeException(), isNull);
      await tester.enterText(find.byType(TextField), 'A lovely visit');
      await tester.tap(find.text('Cancel'));
      await tester.pumpAndSettle();
      expect(find.byType(AlertDialog), findsNothing);
      expect(tester.takeException(), isNull);
    });
  }

  testWidgets('Profile account tiles render and open bookings', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: ProfileScreen()));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    expect(find.byType(ListTile), findsNWidgets(2));
    await tester.tap(find.text('My bookings'));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    expect(find.byType(ProfileScreen), findsNothing);
  });

  testWidgets('Profile displays the saved photo and red logout button', (
    tester,
  ) async {
    profileUser['profileImage'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aJQAAAABJRU5ErkJggg==';
    await tester.pumpWidget(const MaterialApp(home: ProfileScreen()));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    expect(find.byType(TravelImage), findsOneWidget);
    expect(find.byType(Image), findsOneWidget);
    final logout = tester.widget<ElevatedButton>(
      find.widgetWithText(ElevatedButton, 'Log out'),
    );
    expect(logout.style!.backgroundColor!.resolve({}), const Color(0xFFD92D20));
  });
}
