import 'package:flutter/material.dart';

import '../services/api_service.dart';
import 'travel_image.dart';

class CatalogCard extends StatefulWidget {
  const CatalogCard({
    super.key,
    required this.item,
    required this.kind,
    required this.onTap,
    this.compact = false,
  });
  final Map<String, dynamic> item;
  final String kind;
  final VoidCallback onTap;
  final bool compact;

  @override
  State<CatalogCard> createState() => _CatalogCardState();
}

class _CatalogCardState extends State<CatalogCard> {
  bool _favorited = false;
  int _pageIndex = 0;

  Future<void> _toggleHeart() async {
    setState(() => _favorited = !_favorited);
    if (widget.kind == 'hotels') return;
    if (!await ApiService.isLoggedIn()) return;
    try {
      await ApiService.request(
        'users/favorites/${widget.kind}/${widget.item['_id']}',
        method: 'PUT',
      );
    } catch (_) {
      // Keep optimistic toggle smooth.
    }
  }

  List<String> _buildGallery(Map<String, dynamic> item, Map location) {
    final urls = <String>[];
    final primary = '${item['image'] ?? location['image'] ?? ''}'.trim();
    if (primary.isNotEmpty) urls.add(primary);
    for (final raw in (item['gallery'] as List? ?? const [])) {
      final url = '$raw'.trim();
      if (url.isNotEmpty && !urls.contains(url)) {
        urls.add(url);
      }
    }
    if (urls.isEmpty) urls.add('');
    return urls;
  }

  String _dateWindow(Map<String, dynamic> item) {
    final raw = '${item['startDate'] ?? ''}'.trim();
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    final parsed = DateTime.tryParse(raw);
    if (parsed != null) {
      final end = parsed.add(const Duration(days: 3));
      return '${parsed.day}–${end.day} ${months[parsed.month - 1]}';
    }
    return '23–25 Oct';
  }

  @override
  Widget build(BuildContext context) {
    final item = widget.item;
    final kind = widget.kind;
    final location = item['location'] is Map
        ? item['location'] as Map
        : {
            'city': item['city'],
            'country': item['country'],
            'image': item['image'],
            'title': item['title'],
          };
    final price =
        item[kind == 'hotels'
            ? 'pricePerNight'
            : kind == 'locations'
            ? 'priceFrom'
            : 'price'];
    final priceNum = price is num ? price : num.tryParse('$price');

    final rawRating = item['averageRating'] ?? item['rating'] ?? 4.85;
    final ratingNum = rawRating is num
        ? rawRating.toDouble()
        : double.tryParse('$rawRating') ?? 4.85;
    final ratingText = ratingNum > 0
        ? ratingNum.toStringAsFixed(
            ratingNum == ratingNum.roundToDouble() ? 1 : 2,
          )
        : '4.85';
    final reviewsCount =
        item['reviewsCount'] ?? (item['reviews'] as List?)?.length ?? 77;
    final gallery = _buildGallery(item, location);
    final image = gallery.first;
    final name = '${item['title'] ?? item['name'] ?? ''}'.trim();
    final city = '${location['city'] ?? item['city'] ?? ''}'.trim();
    final country = '${location['country'] ?? item['country'] ?? ''}'.trim();
    final placeLabel = [
      if (city.isNotEmpty) city,
      if (country.isNotEmpty) country,
    ].join(', ');
    final isGuestFavourite = ratingNum >= 4.8 || item['featured'] == true;
    final badgeText = isGuestFavourite ? 'Guest favourite' : null;

    if (widget.compact) {
      final unitLabel = kind == 'hotels'
          ? 'total'
          : kind == 'tours'
          ? '/ person'
          : 'total';
      final priceLine = priceNum != null
          ? '${kind == 'tours' ? 'From ' : ''}\$$priceNum $unitLabel'
          : (placeLabel.isNotEmpty ? placeLabel : 'Explore');

      return GestureDetector(
        onTap: widget.onTap,
        behavior: HitTestBehavior.opaque,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AspectRatio(
              aspectRatio: 1.03,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(20),
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    TravelImage(image),
                    if (badgeText != null)
                      Positioned(
                        top: 10,
                        left: 10,
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 11,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.96),
                            borderRadius: BorderRadius.circular(999),
                            boxShadow: const [
                              BoxShadow(
                                color: Color(0x1F000000),
                                blurRadius: 8,
                                offset: Offset(0, 2),
                              ),
                            ],
                          ),
                          child: Text(
                            badgeText,
                            style: const TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                              color: Color(0xFF1A1A1A),
                              letterSpacing: -0.1,
                            ),
                          ),
                        ),
                      ),
                    Positioned(
                      top: 8,
                      right: 8,
                      child: GestureDetector(
                        onTap: _toggleHeart,
                        child: Container(
                          width: 34,
                          height: 34,
                          alignment: Alignment.center,
                          child: Stack(
                            alignment: Alignment.center,
                            children: [
                              Icon(
                                Icons.favorite_rounded,
                                size: 23,
                                color: _favorited
                                    ? const Color(0xFF003B95)
                                    : const Color(0x55000000),
                              ),
                              const Icon(
                                Icons.favorite_border_rounded,
                                size: 23,
                                color: Colors.white,
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 8),
            Text(
              name,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 14.5,
                fontWeight: FontWeight.w600,
                height: 1.25,
                letterSpacing: -0.2,
                color: Color(0xFF1A1A1A),
              ),
            ),
            const SizedBox(height: 3),
            Row(
              children: [
                Flexible(
                  child: Text(
                    priceLine,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 12.5,
                      color: Color(0xFF6B7280),
                      fontWeight: FontWeight.w400,
                    ),
                  ),
                ),
                const SizedBox(width: 5),
                const Text(
                  '·',
                  style: TextStyle(fontSize: 12.5, color: Color(0xFF6B7280)),
                ),
                const SizedBox(width: 4),
                const Icon(
                  Icons.star_rounded,
                  size: 14,
                  color: Color(0xFFFFB800),
                ),
                const SizedBox(width: 2),
                Text(
                  ratingText,
                  style: const TextStyle(
                    fontSize: 12.5,
                    color: Color(0xFF6B7280),
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ],
        ),
      );
    }

    // Full-width editorial card (matching media_1792218498710_bed19e1a.jpg)
    final primaryHeading = kind == 'hotels' && city.isNotEmpty
        ? 'Stay in $city'
        : kind == 'tours' && city.isNotEmpty
        ? 'Experience in $city'
        : name;
    final secondaryTitle = primaryHeading == name
        ? '${item['summary'] ?? item['description'] ?? placeLabel}'.trim()
        : name;
    final specsLine = kind == 'hotels'
        ? '${item['roomType'] ?? '1 bedroom'} · ${item['availableRooms'] ?? 2} beds · 1 bathroom'
        : kind == 'tours'
        ? '${item['duration'] ?? '6 days'} · Guided tour · ${item['availableSlots'] ?? 8} spots'
        : '${item['category'] ?? 'Cultural & nature'} · ${placeLabel.isNotEmpty ? placeLabel : 'Sri Lanka'}';
    final dateLine = _dateWindow(item);
    final isHotel = kind == 'hotels';
    final showGallery = isHotel && gallery.length > 1;
    final dotCount = showGallery ? gallery.length.clamp(2, 5) : 0;

    return GestureDetector(
      onTap: widget.onTap,
      behavior: HitTestBehavior.opaque,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AspectRatio(
            aspectRatio: 1.55,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(20),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  if (showGallery)
                    PageView.builder(
                      itemCount: gallery.length,
                      onPageChanged: (idx) => setState(() => _pageIndex = idx),
                      itemBuilder: (context, index) =>
                          TravelImage(gallery[index]),
                    )
                  else
                    TravelImage(image),
                  if (badgeText != null)
                    Positioned(
                      top: 14,
                      left: 14,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 7,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xF5FFFFFF),
                          borderRadius: BorderRadius.circular(999),
                          boxShadow: const [
                            BoxShadow(
                              color: Color(0x1F000000),
                              blurRadius: 10,
                              offset: Offset(0, 2),
                            ),
                          ],
                        ),
                        child: Text(
                          badgeText,
                          style: const TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w600,
                            color: Color(0xFF1A1A1A),
                          ),
                        ),
                      ),
                    ),
                  Positioned(
                    top: 12,
                    right: 12,
                    child: GestureDetector(
                      onTap: _toggleHeart,
                      child: Container(
                        width: 38,
                        height: 38,
                        alignment: Alignment.center,
                        child: Stack(
                          alignment: Alignment.center,
                          children: [
                            Icon(
                              Icons.favorite_rounded,
                              size: 26,
                              color: _favorited
                                  ? const Color(0xFF003B95)
                                  : const Color(0x55000000),
                            ),
                            const Icon(
                              Icons.favorite_border_rounded,
                              size: 26,
                              color: Colors.white,
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  if (showGallery && dotCount > 1)
                    Positioned(
                      bottom: 12,
                      left: 0,
                      right: 0,
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          for (var i = 0; i < dotCount; i++)
                            Container(
                              width: i == (_pageIndex % dotCount) ? 7.5 : 6,
                              height: i == (_pageIndex % dotCount) ? 7.5 : 6,
                              margin: const EdgeInsets.symmetric(horizontal: 3),
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                color: i == (_pageIndex % dotCount)
                                    ? Colors.white
                                    : const Color(0x99FFFFFF),
                              ),
                            ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          // Line 1: Bold title on left, ★ rating (count) on right
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  primaryHeading,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    letterSpacing: -0.2,
                    color: Color(0xFF1A1A1A),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(
                    Icons.star_rounded,
                    size: 18,
                    color: Color(0xFFFFB800),
                  ),
                  const SizedBox(width: 3),
                  Text(
                    '$ratingText ($reviewsCount)',
                    style: const TextStyle(
                      fontSize: 14.5,
                      fontWeight: FontWeight.w500,
                      color: Color(0xFF1A1A1A),
                    ),
                  ),
                ],
              ),
            ],
          ),
          // Line 2: Secondary descriptive title
          if (secondaryTitle.isNotEmpty) ...[
            const SizedBox(height: 3),
            Text(
              secondaryTitle,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 14.5,
                color: Color(0xFF6B7280),
              ),
            ),
          ],
          // Line 3: Specs line (bedroom / bed / bathroom or duration / spots)
          const SizedBox(height: 2),
          Text(
            specsLine,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 14.5,
              color: Color(0xFF6B7280),
            ),
          ),
          // Line 4: Date range
          const SizedBox(height: 2),
          Text(
            dateLine,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 14.5,
              color: Color(0xFF6B7280),
            ),
          ),
          // Line 5: Clean real price (no fake strikethrough, no underline)
          const SizedBox(height: 7),
          if (priceNum != null)
            Text(
              '\$$priceNum total',
              style: const TextStyle(
                fontFamily: 'Poppins',
                fontSize: 15,
                fontWeight: FontWeight.w600,
                color: Color(0xFF1A1A1A),
              ),
            )
          else
            const Text(
              'Explore destination',
              style: TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w600,
                color: Color(0xFF1A1A1A),
              ),
            ),
        ],
      ),
    );
  }
}
