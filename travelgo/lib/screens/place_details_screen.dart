import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../widgets/travel_image.dart';
import '../widgets/travel_ui.dart';
import 'catalog_screen.dart';
import 'checkout_screen.dart';

class PlaceDetailsScreen extends StatefulWidget {
  const PlaceDetailsScreen({super.key, required this.kind, required this.item});
  final String kind;
  final Map<String, dynamic> item;
  @override
  State<PlaceDetailsScreen> createState() => _PlaceDetailsScreenState();
}

class _PlaceDetailsScreenState extends State<PlaceDetailsScreen> {
  late Future<dynamic> _detail;
  bool _favorite = false;
  bool _savingFavorite = false;
  int _selectedImageIndex = 0;

  bool get _isTour => widget.kind == 'tours';
  bool get _isHotel => widget.kind == 'hotels';
  String get _path => '${widget.kind}/${widget.item['_id']}';

  @override
  void initState() {
    super.initState();
    _detail = ApiService.request(_path);
    _loadFavorite();
  }

  Future<void> _loadFavorite() async {
    if (!await ApiService.isLoggedIn() || _isHotel) return;
    try {
      final data = await ApiService.request('users/favorites') as Map;
      final values = data[_isTour ? 'tours' : 'locations'] as List? ?? [];
      final exists = values.any(
        (value) => value is Map
            ? value['_id'] == widget.item['_id']
            : value == widget.item['_id'],
      );
      if (mounted) setState(() => _favorite = exists);
    } catch (_) {}
  }

  Future<void> _toggleFavorite() async {
    if (_isHotel) {
      setState(() => _favorite = !_favorite);
      return;
    }
    if (!await ApiService.isLoggedIn()) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Sign in to save this journey.')),
        );
      }
      return;
    }
    if (!mounted) return;
    setState(() => _savingFavorite = true);
    try {
      await ApiService.request(
        'users/favorites/${_isTour ? 'tours' : 'locations'}/${widget.item['_id']}',
        method: 'PUT',
      );
      if (mounted) setState(() => _favorite = !_favorite);
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('$error')));
      }
    } finally {
      if (mounted) setState(() => _savingFavorite = false);
    }
  }

  Future<void> _review(Map<String, dynamic> item) async {
    if (!await ApiService.isLoggedIn()) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Sign in to leave a review.')),
        );
      }
      return;
    }
    if (!mounted) return;
    var rating = 5;
    var comment = '';
    final submit = await showDialog<bool>(
      context: context,
      builder: (context) => StatefulBuilder(
        builder: (context, setDialogState) => AlertDialog(
          backgroundColor: Colors.white,
          surfaceTintColor: Colors.transparent,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(24),
          ),
          title: const Text(
            'Share your experience',
            style: TextStyle(fontWeight: FontWeight.w600),
          ),
          scrollable: true,
          // AlertDialog measures intrinsic width; LayoutBuilder cannot supply it.
          content: SizedBox(
            width: 400,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TravelDropdown<int>(
                  value: rating,
                  label: 'Your rating',
                  options: [
                    for (var i = 5; i >= 1; i--)
                      TravelDropdownOption(
                        value: i,
                        label: '$i ${i == 1 ? 'star' : 'stars'}',
                        icon: Icons.star_rounded,
                      ),
                  ],
                  onChanged: (value) => setDialogState(() => rating = value),
                ),
                const SizedBox(height: 12),
                TextField(
                  onChanged: (value) => comment = value,
                  maxLines: 4,
                  decoration: InputDecoration(
                    hintText: 'Your review',
                    hintStyle: const TextStyle(color: Color(0xFF6B7280)),
                    filled: true,
                    fillColor: const Color(0xFFF8FAFC),
                    contentPadding: const EdgeInsets.all(20),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(22),
                      borderSide: const BorderSide(color: Color(0xFFE5E7EB)),
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(22),
                      borderSide: const BorderSide(color: Color(0xFFE5E7EB)),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(22),
                      borderSide: const BorderSide(color: Color(0xFFE5E7EB)),
                    ),
                  ),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('Post review'),
            ),
          ],
        ),
      ),
    );
    if (submit == true && mounted) {
      try {
        final updated = await ApiService.request(
          '${widget.kind}/${widget.item['_id']}/reviews',
          method: 'POST',
          body: {'rating': rating, 'comment': comment.trim()},
        );
        if (mounted) setState(() => _detail = Future.value(updated));
      } catch (error) {
        if (mounted) {
          ScaffoldMessenger.of(context)
              .showSnackBar(SnackBar(content: Text('$error')));
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) => FutureBuilder<dynamic>(
    future: _detail,
    builder: (context, snapshot) {
      if (snapshot.hasError) {
        return Scaffold(
          backgroundColor: Colors.white,
          appBar: AppBar(),
          body: Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: TravelEmptyState(
                icon: Icons.wifi_off_outlined,
                title: 'Unable to load this journey',
                copy: 'Check your connection and try again.',
                action: FilledButton(
                  onPressed: () =>
                      setState(() => _detail = ApiService.request(_path)),
                  child: const Text('Try again'),
                ),
              ),
            ),
          ),
        );
      }
      if (!snapshot.hasData) {
        return const Scaffold(
          backgroundColor: Colors.white,
          body: Center(
            child: CircularProgressIndicator(color: Color(0xFF003B95)),
          ),
        );
      }

      final item = Map<String, dynamic>.from(snapshot.data as Map);
      final title = '${item['name'] ?? item['title'] ?? 'TravelGo'}';
      final location = _isTour && item['location'] is Map
          ? item['location'] as Map
          : item;
      final images = (item['gallery'] as List? ?? [])
          .where((v) => v != null && '$v'.isNotEmpty)
          .toList();
      if (images.isEmpty && '${item['image'] ?? ''}'.isNotEmpty) {
        images.add(item['image']);
      }
      if (images.isEmpty && '${location['image'] ?? ''}'.isNotEmpty) {
        images.add(location['image']);
      }

      final activeImageIndex = _selectedImageIndex < images.length
          ? _selectedImageIndex
          : 0;
      final price =
          item[_isHotel
              ? 'pricePerNight'
              : _isTour
              ? 'price'
              : 'priceFrom'] ??
          0;
      final rawRating = item['averageRating'] ?? item['rating'] ?? 4.85;
      final ratingNum = rawRating is num
          ? rawRating.toDouble()
          : double.tryParse('$rawRating') ?? 4.85;
      final ratingText = ratingNum > 0 ? ratingNum.toStringAsFixed(2) : '4.85';
      final reviews = item['reviews'] as List? ?? [];
      final reviewsCount = item['reviewsCount'] ?? reviews.length;
      final placeLine = [
        location['city'],
        location['country'],
      ].whereType<String>().where((s) => s.isNotEmpty).join(', ');
      final availableCount =
          ((_isHotel ? item['availableRooms'] : item['availableSlots'])
              as num? ??
          6);

      return Scaffold(
        backgroundColor: Colors.white,
        body: ListView(
          padding: EdgeInsets.zero,
          children: [
            // Hero image with floating circular controls
            SizedBox(
              height: 340,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  TravelImage(
                    images.isNotEmpty ? '${images[activeImageIndex]}' : '',
                  ),
                  Positioned(
                    top: MediaQuery.of(context).padding.top + 10,
                    left: 16,
                    right: 16,
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        _circleOverlayButton(
                          icon: Icons.arrow_back_rounded,
                          onTap: () => Navigator.pop(context),
                        ),
                        _circleOverlayButton(
                          icon: _favorite
                              ? Icons.favorite_rounded
                              : Icons.favorite_border_rounded,
                          iconColor: _favorite
                              ? const Color(0xFF003B95)
                              : const Color(0xFF1A1A1A),
                          onTap: _savingFavorite ? null : _toggleFavorite,
                        ),
                      ],
                    ),
                  ),
                  if (images.length > 1)
                    Positioned(
                      bottom: 16,
                      right: 16,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 12,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xB31A1A1A),
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: Text(
                          '${activeImageIndex + 1} / ${images.length}',
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 960),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(20, 22, 20, 36),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: const TextStyle(
                          fontSize: 25,
                          fontWeight: FontWeight.w600,
                          height: 1.2,
                          letterSpacing: -0.5,
                          color: Color(0xFF1A1A1A),
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        [
                          if (_isHotel)
                            '${item['roomType'] ?? 'Boutique stay'}'
                          else if (_isTour)
                            '${item['duration'] ?? 'Curated tour'}'
                          else
                            '${item['category'] ?? 'Destination'}',
                          if (placeLine.isNotEmpty) placeLine,
                        ].join(' · '),
                        style: const TextStyle(
                          fontSize: 14.5,
                          color: Color(0xFF6B7280),
                        ),
                      ),
                      if (images.length > 1) ...[
                        const SizedBox(height: 16),
                        SizedBox(
                          height: 76,
                          child: ListView.separated(
                            scrollDirection: Axis.horizontal,
                            itemCount: images.length,
                            separatorBuilder: (_, _) =>
                                const SizedBox(width: 10),
                            itemBuilder: (context, index) => GestureDetector(
                              onTap: () =>
                                  setState(() => _selectedImageIndex = index),
                              child: Container(
                                decoration: BoxDecoration(
                                  borderRadius: BorderRadius.circular(14),
                                  border: Border.all(
                                    color: activeImageIndex == index
                                        ? const Color(0xFF003B95)
                                        : Colors.transparent,
                                    width: 2,
                                  ),
                                ),
                                child: ClipRRect(
                                  borderRadius: BorderRadius.circular(12),
                                  child: TravelImage(
                                    '${images[index]}',
                                    width: 104,
                                    height: 72,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ],
                      const SizedBox(height: 20),
                      // Guest favourite & rating highlight bar
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 18,
                          vertical: 16,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: const Color(0xFFE5E7EB)),
                        ),
                        child: Row(
                          children: [
                            Column(
                              children: [
                                Text(
                                  ratingText,
                                  style: const TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.w700,
                                    color: Color(0xFF1A1A1A),
                                  ),
                                ),
                                const Row(
                                  children: [
                                    Icon(
                                      Icons.star_rounded,
                                      size: 13,
                                      color: Color(0xFF003B95),
                                    ),
                                    Icon(
                                      Icons.star_rounded,
                                      size: 13,
                                      color: Color(0xFF003B95),
                                    ),
                                    Icon(
                                      Icons.star_rounded,
                                      size: 13,
                                      color: Color(0xFF003B95),
                                    ),
                                    Icon(
                                      Icons.star_rounded,
                                      size: 13,
                                      color: Color(0xFF003B95),
                                    ),
                                    Icon(
                                      Icons.star_rounded,
                                      size: 13,
                                      color: Color(0xFF003B95),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            Container(
                              width: 1,
                              height: 36,
                              margin: const EdgeInsets.symmetric(
                                horizontal: 16,
                              ),
                              color: const Color(0xFFE5E7EB),
                            ),
                            const Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Guest favourite',
                                    style: TextStyle(
                                      fontSize: 14.5,
                                      fontWeight: FontWeight.w600,
                                      color: Color(0xFF1A1A1A),
                                    ),
                                  ),
                                  SizedBox(height: 2),
                                  Text(
                                    'One of the most loved picks on TravelGo',
                                    style: TextStyle(
                                      fontSize: 12,
                                      color: Color(0xFF6B7280),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Container(
                              width: 1,
                              height: 36,
                              margin: const EdgeInsets.symmetric(
                                horizontal: 16,
                              ),
                              color: const Color(0xFFE5E7EB),
                            ),
                            Column(
                              children: [
                                Text(
                                  '$reviewsCount',
                                  style: const TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.w700,
                                    color: Color(0xFF1A1A1A),
                                  ),
                                ),
                                const Text(
                                  'Reviews',
                                  style: TextStyle(
                                    fontSize: 11.5,
                                    color: Color(0xFF6B7280),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 22),
                        child: Divider(height: 1, color: Color(0xFFE5E7EB)),
                      ),
                      const Text(
                        'About this experience',
                        style: TextStyle(
                          fontSize: 19,
                          fontWeight: FontWeight.w600,
                          color: Color(0xFF1A1A1A),
                        ),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        '${item['description'] ?? 'Discover the best of ${location['title'] ?? title} with TravelGo.'}',
                        style: const TextStyle(
                          fontSize: 14.5,
                          height: 1.65,
                          color: Color(0xFF374151),
                        ),
                      ),
                      if (_isTour) ...[
                        const SizedBox(height: 18),
                        Wrap(
                          spacing: 10,
                          runSpacing: 10,
                          children: [
                            TravelStatusPill('${item['duration'] ?? 'Tour'}'),
                            TravelStatusPill(
                              '$availableCount places available',
                              tone: TravelStatusTone.green,
                            ),
                          ],
                        ),
                      ],
                      if (_isHotel &&
                          (item['amenities'] as List? ?? []).isNotEmpty) ...[
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 22),
                          child: Divider(height: 1, color: Color(0xFFE5E7EB)),
                        ),
                        const Text(
                          'What this place offers',
                          style: TextStyle(
                            fontSize: 19,
                            fontWeight: FontWeight.w600,
                            color: Color(0xFF1A1A1A),
                          ),
                        ),
                        const SizedBox(height: 12),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: (item['amenities'] as List? ?? [])
                              .map(
                                (value) => Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 14,
                                    vertical: 9,
                                  ),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFFF8FAFC),
                                    borderRadius: BorderRadius.circular(999),
                                    border: Border.all(
                                      color: const Color(0xFFE5E7EB),
                                    ),
                                  ),
                                  child: Row(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      const Icon(
                                        Icons.check_circle_outline_rounded,
                                        size: 16,
                                        color: Color(0xFF003B95),
                                      ),
                                      const SizedBox(width: 6),
                                      Text(
                                        '$value',
                                        style: const TextStyle(
                                          fontSize: 13,
                                          fontWeight: FontWeight.w500,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              )
                              .toList(),
                        ),
                      ],
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 22),
                        child: Divider(height: 1, color: Color(0xFFE5E7EB)),
                      ),
                      Row(
                        children: [
                          const Icon(
                            Icons.star_rounded,
                            size: 22,
                            color: Color(0xFFFFB800),
                          ),
                          const SizedBox(width: 6),
                          Expanded(
                            child: Text(
                              '$ratingText · $reviewsCount reviews',
                              style: const TextStyle(
                                fontSize: 19,
                                fontWeight: FontWeight.w600,
                                color: Color(0xFF1A1A1A),
                              ),
                            ),
                          ),
                          OutlinedButton.icon(
                            onPressed: () => _review(item),
                            style: OutlinedButton.styleFrom(
                              minimumSize: const Size(0, 40),
                              padding: const EdgeInsets.symmetric(
                                horizontal: 14,
                                vertical: 8,
                              ),
                            ),
                            icon: const Icon(
                              Icons.rate_review_outlined,
                              size: 16,
                            ),
                            label: const Text('Write a review'),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      if (reviews.isEmpty)
                        const TravelEmptyState(
                          icon: Icons.star_border_rounded,
                          title: 'Be the first to review',
                          copy: 'Share what you loved about this TravelGo experience.',
                        )
                      else
                        ...reviews
                            .take(6)
                            .map(
                              (review) => Padding(
                                padding: const EdgeInsets.only(bottom: 12),
                                child: TravelPanel(
                                  padding: const EdgeInsets.all(16),
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        children: [
                                          CircleAvatar(
                                            radius: 18,
                                            backgroundColor: const Color(
                                              0xFFEAF2FF,
                                            ),
                                            child: Text(
                                              '${review['userName'] ?? 'T'}'
                                                  .substring(0, 1)
                                                  .toUpperCase(),
                                              style: const TextStyle(
                                                color: Color(0xFF003B95),
                                                fontWeight: FontWeight.w600,
                                              ),
                                            ),
                                          ),
                                          const SizedBox(width: 10),
                                          Expanded(
                                            child: Text(
                                              '${review['userName'] ?? 'Traveler'}',
                                              style: const TextStyle(
                                                fontWeight: FontWeight.w600,
                                                fontSize: 14.5,
                                              ),
                                            ),
                                          ),
                                          Row(
                                            mainAxisSize: MainAxisSize.min,
                                            children: [
                                              const Icon(
                                                Icons.star_rounded,
                                                size: 16,
                                                color: Color(0xFFFFB800),
                                              ),
                                              const SizedBox(width: 3),
                                              Text(
                                                '${review['rating'] ?? 5}',
                                                style: const TextStyle(
                                                  fontWeight: FontWeight.w600,
                                                  fontSize: 13.5,
                                                  color: Color(0xFF1A1A1A),
                                                ),
                                              ),
                                            ],
                                          ),
                                        ],
                                      ),
                                      if ('${review['comment'] ?? ''}'
                                          .isNotEmpty) ...[
                                        const SizedBox(height: 10),
                                        Text(
                                          '${review['comment']}',
                                          style: const TextStyle(
                                            height: 1.5,
                                            color: Color(0xFF374151),
                                          ),
                                        ),
                                      ],
                                    ],
                                  ),
                                ),
                              ),
                            ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
        bottomNavigationBar: Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            border: Border(top: BorderSide(color: Color(0xFFE5E7EB), width: 1)),
          ),
          child: SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          _isHotel
                              ? '\$$price / night'
                              : _isTour
                              ? 'From \$$price / person'
                              : 'Journeys from \$$price',
                          style: const TextStyle(
                            fontSize: 17,
                            fontWeight: FontWeight.w700,
                            color: Color(0xFF1A1A1A),
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          _isHotel || _isTour
                              ? 'Free cancellation · Instant confirmation'
                              : 'Curated local tours available',
                          style: const TextStyle(
                            fontSize: 12,
                            color: Color(0xFF6B7280),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 12),
                  if (_isHotel || _isTour)
                    FilledButton(
                      onPressed: availableCount > 0
                          ? () => Navigator.push(
                              context,
                              MaterialPageRoute(
                                builder: (_) => CheckoutScreen(
                                  tour: item,
                                  isHotel: _isHotel,
                                ),
                              ),
                            )
                          : null,
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF003B95),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 28,
                          vertical: 15,
                        ),
                      ),
                      child: Text(_isHotel ? 'Reserve' : 'Book journey'),
                    )
                  else
                    FilledButton(
                      onPressed: () => Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => CatalogScreen(
                            kind: 'tours',
                            initialSearch:
                                '${item['title'] ?? item['city'] ?? ''}',
                          ),
                        ),
                      ),
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF003B95),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 24,
                          vertical: 15,
                        ),
                      ),
                      child: const Text('Explore tours'),
                    ),
                ],
              ),
            ),
          ),
        ),
      );
    },
  );

  Widget _circleOverlayButton({
    required IconData icon,
    Color iconColor = const Color(0xFF1A1A1A),
    VoidCallback? onTap,
  }) => GestureDetector(
    onTap: onTap,
    child: Container(
      width: 40,
      height: 40,
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.94),
        shape: BoxShape.circle,
        boxShadow: const [
          BoxShadow(
            color: Color(0x26000000),
            blurRadius: 10,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Icon(icon, size: 20, color: iconColor),
    ),
  );
}
