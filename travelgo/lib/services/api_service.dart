import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiService {
  static http.Client client = http.Client();
  static String get baseUrl {
    const configured = String.fromEnvironment('API_BASE_URL');
    if (configured.isNotEmpty) {
      return configured.replaceFirst(RegExp(r'/+$'), '');
    }
    if (kIsWeb) return 'http://localhost:5000/api';
    if (defaultTargetPlatform == TargetPlatform.android) {
      return 'http://10.0.2.2:5000/api';
    }
    return 'http://localhost:5000/api';
  }

  static Future<dynamic> request(
    String path, {
    String method = 'GET',
    Map<String, dynamic>? body,
    Map<String, String>? query,
  }) async {
    final uri = Uri.parse('$baseUrl/$path')
        .replace(queryParameters: query?.isEmpty == true ? null : query);
    final headers = await _getHeaders();
    final response =
        await (method == 'POST'
                ? client.post(uri, headers: headers, body: json.encode(body))
                : method == 'PUT'
                ? client.put(uri, headers: headers, body: json.encode(body))
                : client.get(uri, headers: headers))
            .timeout(const Duration(seconds: 20));
    dynamic data;
    try {
      data = json.decode(response.body);
    } catch (_) {
      throw Exception(
        'The server returned an invalid response. Please try again.',
      );
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      if (response.statusCode == 401) await logout();
      throw Exception(
        data is Map ? data['message'] ?? 'Request failed' : 'Request failed',
      );
    }
    return data;
  }

  static final Map<String, (DateTime, List<dynamic>)> _catalogCache = {};

  static Future<List<dynamic>> catalog(
    String kind, [
    Map<String, String>? query,
    bool forceRefresh = false,
  ]) async {
    final cacheKey = '$kind:${query ?? {}}';
    if (!forceRefresh && _catalogCache.containsKey(cacheKey)) {
      final entry = _catalogCache[cacheKey]!;
      // Cache valid for 5 minutes
      if (DateTime.now().difference(entry.$1).inMinutes < 5) {
        return entry.$2;
      }
    }

    final data = List<dynamic>.from(await request(kind, query: query));
    _catalogCache[cacheKey] = (DateTime.now(), data);
    return data;
  }

  static void invalidateCatalogCache([String? kind]) {
    if (kind != null) {
      _catalogCache.removeWhere((k, _) => k.startsWith('$kind:'));
    } else {
      _catalogCache.clear();
    }
  }

  // Token Management
  static Future<void> saveToken(String token, Map<String, dynamic> user) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('jwt_token', token);
    await prefs.setString('user_data', json.encode(user));
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('jwt_token');
    await prefs.remove('user_data');
  }

  static Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('jwt_token');
  }

  static Future<Map<String, dynamic>?> getUser() async {
    final prefs = await SharedPreferences.getInstance();
    final userStr = prefs.getString('user_data');
    if (userStr != null) {
      return json.decode(userStr);
    }
    return null;
  }

  static Future<bool> isLoggedIn() async {
    final token = await getToken();
    return token != null;
  }

  static Future<Map<String, dynamic>> login(
    String email,
    String password,
  ) async {
    final data = Map<String, dynamic>.from(
      await request(
        'auth/login',
        method: 'POST',
        body: {'email': email.trim(), 'password': password},
      ),
    );
    await saveToken(data['token'], data);
    return data;
  }

  static Future<Map<String, dynamic>> register(
    String name,
    String email,
    String password,
  ) async {
    final data = Map<String, dynamic>.from(
      await request(
        'auth/register',
        method: 'POST',
        body: {
          'name': name.trim(),
          'email': email.trim(),
          'password': password,
        },
      ),
    );
    await saveToken(data['token'], data);
    return data;
  }

  static Future<Map<String, String>> _getHeaders() async {
    final token = await getToken();
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  static Future<List<dynamic>> getLocations() => catalog('locations');
  static Future<List<dynamic>> getTours() => catalog('tours');
  static Future<List<dynamic>> getMyBookings() => catalog('bookings/my');
  static Future<Map<String, dynamic>> createBooking(
    Map<String, dynamic> data,
  ) async => Map<String, dynamic>.from(
    await request('bookings', method: 'POST', body: data),
  );

  static Future<Map<String, dynamic>> updateProfile({
    String? name,
    String? email,
    String? profileImage,
  }) async {
    final updated = Map<String, dynamic>.from(
      await request(
        'users/profile',
        method: 'PUT',
        body: {
          if (name != null) 'name': name.trim(),
          if (email != null) 'email': email.trim(),
          if (profileImage != null) 'profileImage': profileImage.trim(),
        },
      ),
    );
    final token = await getToken();
    if (token != null) {
      await saveToken(token, updated);
    }
    return updated;
  }

  static Future<Map<String, dynamic>> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    return Map<String, dynamic>.from(
      await request(
        'users/profile/password',
        method: 'PUT',
        body: {
          'currentPassword': currentPassword,
          'newPassword': newPassword,
        },
      ),
    );
  }

  static Future<void> savePaymentMethod(Map<String, dynamic> method) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('user_payment_method', json.encode(method));
  }

  static Future<Map<String, dynamic>?> getPaymentMethod() async {
    final prefs = await SharedPreferences.getInstance();
    final str = prefs.getString('user_payment_method');
    if (str != null) {
      return Map<String, dynamic>.from(json.decode(str));
    }
    return null;
  }
}

