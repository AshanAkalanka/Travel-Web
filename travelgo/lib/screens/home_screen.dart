import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../widgets/catalog_card.dart';
import '../widgets/travel_image.dart';
import '../widgets/travel_ui.dart';
import 'catalog_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen>
    with AutomaticKeepAliveClientMixin {
  final _search = TextEditingController();
  String _activeCategory = 'all';
  late Future<List<List<dynamic>>> _data;

  @override
  bool get wantKeepAlive => true;

  @override
  void initState() {
    super.initState();
    _reload();
  }

  void _reload({bool force = false}) {
    _data = Future.wait(
      ['locations', 'tours', 'hotels'].map(
        (kind) => ApiService.catalog(kind, null, force),
      ),
    );
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  void _browse(String kind, [String search = '']) => Navigator.push(
    context,
    MaterialPageRoute(
      builder: (_) => CatalogScreen(
        kind: kind,
        initialSearch: search,
      ),
    ),
  );

  void _openSearchSheet() {
    String selectedCategory = _activeCategory;
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (sheetContext) {
        return StatefulBuilder(
          builder: (context, setSheetState) {
            final targetKind =
                selectedCategory == 'all' ? 'tours' : selectedCategory;
            final sheetHeight =
                MediaQuery.of(sheetContext).size.height * 0.86;
            final keyboardHeight =
                MediaQuery.of(sheetContext).viewInsets.bottom;

            return Container(
              height: sheetHeight,
              margin: EdgeInsets.only(bottom: keyboardHeight),
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(32)),
                boxShadow: [
                  BoxShadow(
                    color: Color(0x33000000),
                    blurRadius: 30,
                    offset: Offset(0, -6),
                  ),
                ],
              ),
              child: Column(
                children: [
                  // Top Drag Handle
                  const SizedBox(height: 12),
                  Center(
                    child: Container(
                      width: 44,
                      height: 4.5,
                      decoration: BoxDecoration(
                        color: const Color(0xFFD1D5DB),
                        borderRadius: BorderRadius.circular(999),
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),

                  // Header with Title and Close button
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Where to?',
                          style: TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.w700,
                            letterSpacing: -0.4,
                            color: Color(0xFF0F172A),
                          ),
                        ),
                        IconButton(
                          onPressed: () => Navigator.pop(sheetContext),
                          style: IconButton.styleFrom(
                            backgroundColor: const Color(0xFFF1F5F9),
                            foregroundColor: const Color(0xFF475569),
                            minimumSize: const Size(36, 36),
                            padding: EdgeInsets.zero,
                          ),
                          icon: const Icon(Icons.close_rounded, size: 20),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),

                  // Search Input Field
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Container(
                      clipBehavior: Clip.antiAlias,
                      decoration: BoxDecoration(
                        color: const Color(0xFFF8FAFC),
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(color: const Color(0xFFE2E8F0)),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x0A0F172A),
                            blurRadius: 10,
                            offset: Offset(0, 2),
                          ),
                        ],
                      ),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(999),
                        child: TextField(
                          controller: _search,
                          autofocus: true,
                          textInputAction: TextInputAction.search,
                          onSubmitted: (value) {
                            Navigator.pop(sheetContext);
                            _browse(targetKind, value.trim());
                          },
                          style: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w500,
                            color: Color(0xFF0F172A),
                          ),
                          decoration: InputDecoration(
                            filled: false,
                            fillColor: Colors.transparent,
                            hintText: 'Search destinations, tours, hotels...',
                            hintStyle: const TextStyle(
                              fontSize: 14.5,
                              color: Color(0xFF94A3B8),
                              fontWeight: FontWeight.w400,
                            ),
                            prefixIcon: const Icon(
                              Icons.search_rounded,
                              color: Color(0xFF003B95),
                              size: 22,
                            ),
                            suffixIcon: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                if (_search.text.isNotEmpty)
                                  IconButton(
                                    onPressed: () {
                                      _search.clear();
                                      setSheetState(() {});
                                    },
                                    icon: const Icon(
                                      Icons.cancel_rounded,
                                      size: 18,
                                      color: Color(0xFF94A3B8),
                                    ),
                                  ),
                                GestureDetector(
                                  onTap: () {
                                    Navigator.pop(sheetContext);
                                    _browse(targetKind, _search.text.trim());
                                  },
                                  child: Container(
                                    margin: const EdgeInsets.only(right: 8),
                                    width: 38,
                                    height: 38,
                                    decoration: const BoxDecoration(
                                      color: Color(0xFF003B95),
                                      shape: BoxShape.circle,
                                    ),
                                    child: const Icon(
                                      Icons.arrow_forward_rounded,
                                      color: Colors.white,
                                      size: 18,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(999),
                              borderSide: BorderSide.none,
                            ),
                            enabledBorder: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(999),
                              borderSide: BorderSide.none,
                            ),
                            focusedBorder: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(999),
                              borderSide: BorderSide.none,
                            ),
                            contentPadding: const EdgeInsets.symmetric(
                              horizontal: 16,
                              vertical: 14,
                            ),
                          ),
                          onChanged: (_) => setSheetState(() {}),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),

                  // Quick Filter Segmented Chips (scrollable to prevent overflow on all screen sizes)
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Row(
                      children: [
                        for (final cat in [
                          ('all', 'All', Icons.public_rounded),
                          ('hotels', 'Stays', Icons.villa_outlined),
                          ('tours', 'Experiences', Icons.explore_outlined),
                          ('locations', 'Places', Icons.place_outlined),
                        ])
                          Padding(
                            padding: const EdgeInsets.only(right: 8),
                            child: GestureDetector(
                              onTap: () => setSheetState(
                                () => selectedCategory = cat.$1,
                              ),
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 14,
                                  vertical: 8,
                                ),
                                decoration: BoxDecoration(
                                  color: selectedCategory == cat.$1
                                      ? const Color(0xFF003B95)
                                      : const Color(0xFFF1F5F9),
                                  borderRadius: BorderRadius.circular(999),
                                ),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Icon(
                                      cat.$3,
                                      size: 15,
                                      color: selectedCategory == cat.$1
                                          ? Colors.white
                                          : const Color(0xFF475569),
                                    ),
                                    const SizedBox(width: 5),
                                    Text(
                                      cat.$2,
                                      style: TextStyle(
                                        fontSize: 12.5,
                                        fontWeight: selectedCategory == cat.$1
                                            ? FontWeight.w600
                                            : FontWeight.w500,
                                        color: selectedCategory == cat.$1
                                            ? Colors.white
                                            : const Color(0xFF334155),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Divider(height: 1, color: Color(0xFFF1F5F9)),

                  // Scrollable Suggestions Body
                  Expanded(
                    child: ListView(
                      padding: const EdgeInsets.fromLTRB(20, 14, 20, 24),
                      children: [
                        // Popular tags
                        const Text(
                          'Popular categories',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.2,
                            color: Color(0xFF64748B),
                          ),
                        ),
                        const SizedBox(height: 10),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            for (final tag in [
                              (
                                'Beach escapes',
                                'locations',
                                Icons.beach_access_outlined,
                              ),
                              (
                                'Mountain hiking',
                                'tours',
                                Icons.terrain_outlined,
                              ),
                              ('Wildlife safari', 'tours', Icons.pets_outlined),
                              ('Luxury stays', 'hotels', Icons.hotel_outlined),
                              (
                                'Cultural temples',
                                'locations',
                                Icons.temple_buddhist_outlined,
                              ),
                              ('Scenic train', 'tours', Icons.train_outlined),
                            ])
                              ActionChip(
                                backgroundColor: const Color(0xFFF8FAFC),
                                side: const BorderSide(
                                  color: Color(0xFFE2E8F0),
                                ),
                                shape: const StadiumBorder(),
                                avatar: Icon(
                                  tag.$3,
                                  size: 15,
                                  color: const Color(0xFF003B95),
                                ),
                                label: Text(
                                  tag.$1,
                                  style: const TextStyle(
                                    fontSize: 12.5,
                                    fontWeight: FontWeight.w500,
                                    color: Color(0xFF1E293B),
                                  ),
                                ),
                                onPressed: () {
                                  Navigator.pop(sheetContext);
                                  _browse(tag.$2, tag.$1);
                                },
                              ),
                          ],
                        ),

                        const SizedBox(height: 22),

                        // Top Destinations Section
                        const Text(
                          'Top destinations in Sri Lanka',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.2,
                            color: Color(0xFF64748B),
                          ),
                        ),
                        const SizedBox(height: 8),

                        for (final dest in [
                          (
                            'Sigiriya',
                            'Ancient Lion Rock Fortress & UNESCO palace ruins',
                            'locations',
                            Icons.landscape_rounded,
                          ),
                          (
                            'Galle',
                            'Historic Dutch colonial fort, ocean & lighthouse',
                            'locations',
                            Icons.sailing_rounded,
                          ),
                          (
                            'Ella',
                            'Misty Nine Arches bridge, peaks & lush tea trails',
                            'tours',
                            Icons.forest_rounded,
                          ),
                          (
                            'Kandy',
                            'Sacred Temple of the Tooth & royal botanical garden',
                            'locations',
                            Icons.temple_buddhist_rounded,
                          ),
                          (
                            'Yala',
                            'World-famous leopard safaris & wildlife park',
                            'tours',
                            Icons.pets_rounded,
                          ),
                          (
                            'Nuwara Eliya',
                            'Little England, cool mountain climate & waterfalls',
                            'locations',
                            Icons.cloud_outlined,
                          ),
                        ])
                          InkWell(
                            onTap: () {
                              Navigator.pop(sheetContext);
                              _browse(dest.$3, dest.$1);
                            },
                            borderRadius: BorderRadius.circular(16),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                vertical: 10,
                                horizontal: 6,
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    width: 44,
                                    height: 44,
                                    decoration: BoxDecoration(
                                      color: const Color(0xFFEFF6FF),
                                      borderRadius: BorderRadius.circular(14),
                                    ),
                                    child: Icon(
                                      dest.$4,
                                      color: const Color(0xFF003B95),
                                      size: 22,
                                    ),
                                  ),
                                  const SizedBox(width: 14),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          dest.$1,
                                          style: const TextStyle(
                                            fontSize: 15,
                                            fontWeight: FontWeight.w600,
                                            color: Color(0xFF0F172A),
                                          ),
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          dest.$2,
                                          style: const TextStyle(
                                            fontSize: 12,
                                            color: Color(0xFF64748B),
                                          ),
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                      ],
                                    ),
                                  ),
                                  const Icon(
                                    Icons.arrow_forward_ios_rounded,
                                    size: 13,
                                    color: Color(0xFF94A3B8),
                                  ),
                                ],
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);
    return Scaffold(
      backgroundColor: Colors.white,
      body: RefreshIndicator(
        color: const Color(0xFF003B95),
        onRefresh: () async {
          setState(() => _reload(force: true));
          await _data;
        },
      child: CustomScrollView(
        slivers: [
          SliverToBoxAdapter(child: _topSearchHeader()),
          SliverToBoxAdapter(
            child: FutureBuilder<List<List<dynamic>>>(
              future: _data,
              builder: (context, snapshot) {
                if (snapshot.hasError) {
                  return Padding(
                    padding: const EdgeInsets.all(24),
                    child: TravelEmptyState(
                      icon: Icons.wifi_off_outlined,
                      title: 'Could not load TravelGo',
                      copy: 'Pull to refresh or tap below to try again.',
                      action: FilledButton(
                        onPressed: () => setState(_reload),
                        child: const Text('Try again'),
                      ),
                    ),
                  );
                }
                if (!snapshot.hasData) {
                  return const Padding(
                    padding: EdgeInsets.symmetric(vertical: 80),
                    child: Center(
                      child: CircularProgressIndicator(
                        color: Color(0xFF003B95),
                      ),
                    ),
                  );
                }

                final locations = snapshot.data![0];
                final tours = snapshot.data![1];
                final hotels = snapshot.data![2];

                return Center(
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 1180),
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(20, 22, 20, 108),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          if (_activeCategory == 'all' ||
                              _activeCategory == 'tours') ...[
                            _experiencesNearbySection(locations, tours),
                            const SizedBox(height: 30),
                          ],
                          if (_activeCategory == 'all' ||
                              _activeCategory == 'locations') ...[
                            _carouselSection(
                              title: 'Popular places in Sri Lanka',
                              kind: 'locations',
                              items: locations,
                              onSeeAll: () => _browse('locations'),
                            ),
                            const SizedBox(height: 30),
                          ],
                          if (_activeCategory == 'all' ||
                              _activeCategory == 'tours') ...[
                            _carouselSection(
                              title: 'Signature journeys',
                              subtitle:
                                  'Thoughtfully planned multi-day routes across the island.',
                              kind: 'tours',
                              items: tours,
                              onSeeAll: () => _browse('tours'),
                            ),
                            const SizedBox(height: 30),
                          ],
                          if (_activeCategory == 'all' ||
                              _activeCategory == 'hotels') ...[
                            _carouselSection(
                              title: 'Great hotels for your next trip',
                              subtitle:
                                  'Plus, handpicked stays with verified comfort and instant booking.',
                              kind: 'hotels',
                              items: hotels,
                              onSeeAll: () => _browse('hotels'),
                            ),
                            const SizedBox(height: 30),
                          ],
                          if (_activeCategory == 'all' &&
                              tours.length > 2) ...[
                            _carouselSection(
                              title: 'Top-rated local experiences',
                              kind: 'tours',
                              items: tours.reversed.toList(),
                              onSeeAll: () => _browse('tours'),
                            ),
                            const SizedBox(height: 30),
                          ],
                          if (_activeCategory == 'all' &&
                              hotels.length > 1) ...[
                            _carouselSection(
                              title: 'Boutique & coastal stays',
                              kind: 'hotels',
                              items: hotels.reversed.toList(),
                              onSeeAll: () => _browse('hotels'),
                            ),
                            const SizedBox(height: 30),
                          ],
                          _servicesNearYouSection(),
                          const SizedBox(height: 38),
                          _visitWebsiteSection(),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    ),
  );
}

  Widget _topSearchHeader() {
    const categories = [
      ('all', Icons.public_rounded, 'All'),
      ('hotels', Icons.villa_outlined, 'Stays'),
      ('tours', Icons.explore_outlined, 'Experiences'),
      ('locations', Icons.place_outlined, 'Places'),
    ];

    return Container(
      color: Colors.white,
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1180),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(18, 14, 18, 16),
              child: Column(
                children: [
                  GestureDetector(
                    onTap: _openSearchSheet,
                    child: Container(
                      height: 54,
                      padding: const EdgeInsets.symmetric(horizontal: 20),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(color: const Color(0xFFE5E7EB)),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x140F172A),
                            blurRadius: 18,
                            offset: Offset(0, 4),
                          ),
                        ],
                      ),
                      child: const Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            Icons.search_rounded,
                            size: 20,
                            color: Color(0xFF1A1A1A),
                          ),
                          SizedBox(width: 8),
                          Text(
                            'Start your search',
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w600,
                              color: Color(0xFF1A1A1A),
                              letterSpacing: -0.2,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    clipBehavior: Clip.none,
                    child: Row(
                      children: [
                        for (var i = 0; i < categories.length; i++) ...[
                          if (i > 0) const SizedBox(width: 10),
                          _categoryPill(
                            id: categories[i].$1,
                            icon: categories[i].$2,
                            label: categories[i].$3,
                          ),
                        ],
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
    );
  }

  Widget _categoryPill({
    required String id,
    required IconData icon,
    required String label,
  }) {
    final active = _activeCategory == id;
    return GestureDetector(
      onTap: () => setState(() => _activeCategory = id),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding: EdgeInsets.all(active ? 3 : 0),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(999),
          border: Border.all(
            color: active
                ? const Color(0xFFD5E3F7)
                : const Color(0xFFE5E7EB),
          ),
          boxShadow: const [
            BoxShadow(
              color: Color(0x0F0F172A),
              blurRadius: 10,
              offset: Offset(0, 3),
            ),
          ],
        ),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 9),
          decoration: BoxDecoration(
            color: active ? const Color(0xFFEAF2FF) : Colors.white,
            borderRadius: BorderRadius.circular(999),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                icon,
                size: 18,
                color: active
                    ? const Color(0xFF003B95)
                    : const Color(0xFF1A1A1A),
              ),
              const SizedBox(width: 7),
              Text(
                label,
                style: TextStyle(
                  fontSize: 13.5,
                  fontWeight: active ? FontWeight.w600 : FontWeight.w500,
                  color: active
                      ? const Color(0xFF003B95)
                      : const Color(0xFF1A1A1A),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _experiencesNearbySection(
    List<dynamic> locations,
    List<dynamic> tours,
  ) {
    final tiles = <(String, String, String, String)>[
      (
        'Cultural tours',
        locations.isNotEmpty
            ? '${locations[0]['image'] ?? ''}'
            : 'https://images.unsplash.com/photo-1559038331-02f4bae92a3d?auto=format&fit=crop&w=600&q=80',
        'tours',
        'culture',
      ),
      (
        'Coastal escapes',
        locations.length > 1
            ? '${locations[1]['image'] ?? ''}'
            : 'https://images.unsplash.com/photo-1653959699604-1eb000740b57?auto=format&fit=crop&w=600&q=80',
        'locations',
        'Galle',
      ),
      (
        'Outdoors & safari',
        tours.isNotEmpty
            ? '${tours[0]['image'] ?? ''}'
            : 'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=600&q=80',
        'tours',
        'wildlife',
      ),
      (
        'Hill country',
        tours.length > 1
            ? '${tours[1]['image'] ?? ''}'
            : 'https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=600&q=80',
        'tours',
        'Ella',
      ),
      (
        'Tea & dining',
        tours.length > 2
            ? '${tours[2]['image'] ?? ''}'
            : 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=600&q=80',
        'tours',
        'Kandy',
      ),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        TravelSectionHeading(
          kicker: '',
          title: 'Explore experiences nearby',
          onArrowTap: () => _browse('tours'),
        ),
        const SizedBox(height: 14),
        SizedBox(
          height: 146,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            clipBehavior: Clip.none,
            itemCount: tiles.length,
            separatorBuilder: (_, _) => const SizedBox(width: 12),
            itemBuilder: (context, index) {
              final tile = tiles[index];
              return GestureDetector(
                onTap: () => _browse(tile.$3, tile.$4),
                child: SizedBox(
                  width: 112,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(20),
                        child: SizedBox(
                          width: 112,
                          height: 112,
                          child: TravelImage(tile.$2),
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        tile.$1,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: Color(0xFF1A1A1A),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _carouselSection({
    required String title,
    String? subtitle,
    required String kind,
    required List<dynamic> items,
    required VoidCallback onSeeAll,
  }) {
    if (items.isEmpty) return const SizedBox.shrink();

    return LayoutBuilder(
      builder: (context, constraints) {
        final cardWidth = ((constraints.maxWidth - 14) / 2).clamp(156.0, 235.0);
        final rowHeight = cardWidth * 0.98 + 68;
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            TravelSectionHeading(
              kicker: '',
              title: title,
              copy: subtitle,
              onArrowTap: onSeeAll,
            ),
            const SizedBox(height: 14),
            SizedBox(
              height: rowHeight,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                clipBehavior: Clip.none,
                itemCount: items.length,
                separatorBuilder: (_, _) => const SizedBox(width: 14),
                itemBuilder: (context, index) {
                  final map = Map<String, dynamic>.from(items[index] as Map);
                  return SizedBox(
                    width: cardWidth,
                    child: CatalogCard(
                      item: map,
                      kind: kind,
                      compact: true,
                      onTap: () => openTravelItem(context, kind, map),
                    ),
                  );
                },
              ),
            ),
          ],
        );
      },
    );
  }

  Widget _servicesNearYouSection() {
    const services = [
      (Icons.compass_calibration_rounded, 'Guided tours', 'tours', ''),
      (Icons.king_bed_rounded, 'Boutique stays', 'hotels', ''),
      (Icons.landscape_rounded, 'Island routes', 'locations', ''),
      (Icons.spa_rounded, 'Wellness escapes', 'tours', 'wellness'),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Find travel styles near you',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.w600,
            letterSpacing: -0.35,
            color: Color(0xFF1A1A1A),
          ),
        ),
        const SizedBox(height: 14),
        SizedBox(
          height: 142,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            clipBehavior: Clip.none,
            itemCount: services.length,
            separatorBuilder: (_, _) => const SizedBox(width: 12),
            itemBuilder: (context, index) {
              final service = services[index];
              return GestureDetector(
                onTap: () => _browse(service.$3, service.$4),
                child: SizedBox(
                  width: 110,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 110,
                        height: 108,
                        decoration: BoxDecoration(
                          color: const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: const Color(0xFFE5E7EB)),
                        ),
                        child: Center(
                          child: Container(
                            width: 52,
                            height: 52,
                            decoration: const BoxDecoration(
                              color: Color(0xFFEAF2FF),
                              shape: BoxShape.circle,
                            ),
                            child: Icon(
                              service.$1,
                              size: 26,
                              color: const Color(0xFF003B95),
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        service.$2,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: Color(0xFF1A1A1A),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _visitWebsiteSection() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          // Online Experience Pill Badge
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
            decoration: BoxDecoration(
              color: const Color(0xFFEAF5EE),
              borderRadius: BorderRadius.circular(999),
            ),
            child: const Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  Icons.language_rounded,
                  size: 16,
                  color: Color(0xFF1E6F43),
                ),
                SizedBox(width: 7),
                Text(
                  'ONLINE EXPERIENCE',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: Color(0xFF1E6F43),
                    letterSpacing: 0.8,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),

          // Main Headline
          const Text(
            'Visit Our Website',
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 28,
              fontWeight: FontWeight.w800,
              color: Color(0xFF0F2417),
              letterSpacing: -0.6,
              height: 1.15,
            ),
          ),
          const SizedBox(height: 12),

          // Subtitle / Description
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 12),
            child: Text(
              'Experience our full collection of tours, hotel stays, destination guides, and seamless booking on the web.',
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w400,
                color: Color(0xFF64748B),
                height: 1.55,
              ),
            ),
          ),
          const SizedBox(height: 22),

          // Search Bar Image (assets/search.png)
          GestureDetector(
            onTap: _openWebsiteTip,
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 320),
              child: Image.asset(
                'assets/search.png',
                fit: BoxFit.contain,
              ),
            ),
          ),
          const SizedBox(height: 16),

          // Laptop Mockup Image (assets/mobile.png)
          GestureDetector(
            onTap: _openWebsiteTip,
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: Image.asset(
                'assets/mobile.png',
                fit: BoxFit.contain,
              ),
            ),
          ),
          const SizedBox(height: 20),
        ],
      ),
    );
  }

  void _openWebsiteTip() {
    ScaffoldMessenger.of(context).clearSnackBars();
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        backgroundColor: const Color(0xFF0F2417),
        content: const Row(
          children: [
            Icon(Icons.open_in_browser_rounded, color: Colors.white, size: 20),
            SizedBox(width: 10),
            Expanded(
              child: Text(
                'Visit www.travelgo.lk in your browser',
                style: TextStyle(fontWeight: FontWeight.w600),
              ),
            ),
          ],
        ),
        duration: const Duration(seconds: 3),
      ),
    );
  }
}

