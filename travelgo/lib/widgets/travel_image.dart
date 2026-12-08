import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

import '../services/api_service.dart';

class TravelImage extends StatefulWidget {
  const TravelImage(
    this.url, {
    super.key,
    this.height,
    this.width = double.infinity,
    this.placeholder,
  });

  final String url;
  final double? height;
  final double? width;
  final Widget? placeholder;

  @override
  State<TravelImage> createState() => _TravelImageState();
}

class _TravelImageState extends State<TravelImage> {
  Uint8List? _dataImage;
  bool _invalidDataImage = false;

  @override
  void initState() {
    super.initState();
    _decodeDataImage();
  }

  @override
  void didUpdateWidget(covariant TravelImage oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.url != widget.url) _decodeDataImage();
  }

  void _decodeDataImage() {
    _dataImage = null;
    _invalidDataImage = false;

    final value = widget.url.trim();
    if (value.isEmpty) return;

    if (value.toLowerCase().startsWith('data:')) {
      final comma = value.indexOf(',');
      if (comma < 0) {
        _invalidDataImage = true;
        return;
      }

      final metadata = value.substring(5, comma).toLowerCase();
      final payload = value.substring(comma + 1);
      try {
        _dataImage = metadata.split(';').contains('base64')
            ? base64Decode(payload.replaceAll(RegExp(r'\s+'), ''))
            : Uint8List.fromList(utf8.encode(Uri.decodeComponent(payload)));
      } catch (_) {
        _invalidDataImage = true;
      }
      if (_dataImage?.isEmpty == true) _invalidDataImage = true;
      return;
    }

    // Handle raw base64 strings without data: prefix
    if (!value.startsWith('http://') &&
        !value.startsWith('https://') &&
        value.length > 50) {
      try {
        final cleaned = value.replaceAll(RegExp(r'\s+'), '');
        final decoded = base64Decode(cleaned);
        if (decoded.isNotEmpty) {
          _dataImage = decoded;
          return;
        }
      } catch (_) {
        // Not a valid base64 payload, treat as regular URL
      }
    }
  }

  String _resolveUrl(String rawUrl) {
    var resolved = rawUrl.trim();
    if (kIsWeb) return resolved;

    // Fix localhost for Android emulator
    if (defaultTargetPlatform == TargetPlatform.android &&
        resolved.contains('localhost:5000')) {
      resolved = resolved.replaceFirst('localhost:5000', '10.0.2.2:5000');
    }

    // For Android emulator where public DNS resolution often fails,
    // route external images through backend image proxy
    if (defaultTargetPlatform == TargetPlatform.android &&
        (resolved.startsWith('http://') || resolved.startsWith('https://')) &&
        !resolved.contains('10.0.2.2') &&
        !resolved.contains('127.0.0.1')) {
      return '${ApiService.baseUrl}/proxy-image?url=${Uri.encodeComponent(resolved)}';
    }

    return resolved;
  }

  Widget _placeholder() => SizedBox(
    width: widget.width,
    height: widget.height,
    child:
        widget.placeholder ??
        const ColoredBox(
          color: Color(0xFFE8EFF5),
          child: Center(
            child: Icon(
              Icons.landscape_outlined,
              size: 34,
              color: Color(0xFF8A9BAB),
            ),
          ),
        ),
  );

  @override
  Widget build(BuildContext context) {
    final url = widget.url.trim();
    if (url.isEmpty || _invalidDataImage) return _placeholder();

    final image = _dataImage;
    if (image != null) {
      return Image.memory(
        image,
        width: widget.width,
        height: widget.height,
        fit: BoxFit.cover,
        errorBuilder: (_, error, stack) => _placeholder(),
      );
    }

    final resolvedUrl = _resolveUrl(url);

    return Image.network(
      resolvedUrl,
      width: widget.width,
      height: widget.height,
      fit: BoxFit.cover,
      errorBuilder: (_, error, stack) {
        if (resolvedUrl != url) {
          return Image.network(
            url,
            width: widget.width,
            height: widget.height,
            fit: BoxFit.cover,
            errorBuilder: (_, error2, stack2) => _placeholder(),
          );
        }
        return _placeholder();
      },
      loadingBuilder: (_, child, progress) =>
          progress == null ? child : _placeholder(),
    );
  }
}

