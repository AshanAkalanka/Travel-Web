import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../widgets/catalog_card.dart';
import '../widgets/travel_ui.dart';
import 'place_details_screen.dart';
import 'tour_details_screen.dart';

void openTravelItem(
  BuildContext context,
  String kind,
  Map<String, dynamic> item,
) {
  Navigator.of(context).push(
    MaterialPageRoute(
      builder: (_) => kind == 'tours'
          ? TourDetailsScreen(tour: item)
          : PlaceDetailsScreen(kind: kind, item: item),
    ),
  );
}

class CatalogScreen extends StatefulWidget {
  const CatalogScreen({
    super.key,
    required this.kind,
    this.initialSearch = '',
    this.startDate = '',
    this.onBack,
  });
  final String kind;
  final String initialSearch;
  final String startDate;
  final VoidCallback? onBack;
  @override
  State<CatalogScreen> createState() => _CatalogScreenState();
}

class _CatalogScreenState extends State<CatalogScreen>
    with AutomaticKeepAliveClientMixin {
  late final TextEditingController _search;
  List<dynamic> _items = [];
  bool _loading = true;
  String? _error;
  String _sort = '';
  int _request = 0;

  @override
  bool get wantKeepAlive => true;

  @override
  void initState() {
    super.initState();
    _search = TextEditingController(text: widget.initialSearch);
    _load();
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  Future<void> _load({bool force = false}) async {
    final request = ++_request;
    if (_items.isEmpty) {
      setState(() {
        _loading = true;
        _error = null;
      });
    }
    try {
      final items = await ApiService.catalog(
        widget.kind,
        {
          if (_search.text.trim().isNotEmpty) 'search': _search.text.trim(),
          if (_sort.isNotEmpty) 'sort': _sort,
          if (widget.startDate.isNotEmpty) 'startDate': widget.startDate,
        },
        force,
      );
      if (!mounted || request != _request) return;
      setState(() {
        _items = items;
        _loading = false;
      });
    } catch (e) {
      if (!mounted || request != _request) return;
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  String get _pageTitle => switch (widget.kind) {
    'hotels' => 'Hotels',
    'tours' => 'Tours',
    _ => 'Places',
  };

  @override
  Widget build(BuildContext context) {
    super.build(context);
    final canPop = Navigator.canPop(context);

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: canPop
          ? AppBar(
              backgroundColor: const Color(0xFF003B95),
              foregroundColor: Colors.white,
              centerTitle: true,
              title: Text(
                _pageTitle,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  letterSpacing: -.4,
                ),
              ),
            )
          : null,
      body: RefreshIndicator(
        color: const Color(0xFF003B95),
        onRefresh: () => _load(force: true),
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 18, 20, 108),
          children: [
            Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1180),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Clean search input + rounded icon dropdown (no outer white box)
                    TextField(
                      controller: _search,
                      textInputAction: TextInputAction.search,
                      onSubmitted: (_) => _load(),
                      decoration: InputDecoration(
                        hintText: widget.kind == 'hotels'
                            ? 'Search hotels or cities'
                            : widget.kind == 'tours'
                            ? 'Search tours or experiences'
                            : 'Search destinations',
                        prefixIcon: const Icon(
                          Icons.search_rounded,
                          color: Color(0xFF003B95),
                        ),
                        suffixIcon: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            if (_search.text.isNotEmpty)
                              IconButton(
                                tooltip: 'Clear',
                                onPressed: () {
                                  _search.clear();
                                  _load();
                                },
                                icon: const Icon(
                                  Icons.close_rounded,
                                  size: 18,
                                ),
                              ),
                            IconButton(
                              tooltip: 'Search',
                              onPressed: _load,
                              icon: const Icon(
                                Icons.arrow_forward_rounded,
                                color: Color(0xFF003B95),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    if (widget.kind != 'locations') ...[
                      const SizedBox(height: 12),
                      TravelDropdown<String>(
                        value: _sort,
                        label: 'Sort results',
                        options: const [
                          TravelDropdownOption(
                            value: '',
                            label: 'Recommended',
                            subtitle: 'Curated picks for your trip',
                            icon: Icons.auto_awesome_rounded,
                          ),
                          TravelDropdownOption(
                            value: 'priceAsc',
                            label: 'Price: low to high',
                            subtitle: 'Best value options first',
                            icon: Icons.trending_down_rounded,
                          ),
                          TravelDropdownOption(
                            value: 'priceDesc',
                            label: 'Price: high to low',
                            subtitle: 'Luxury & premium picks first',
                            icon: Icons.trending_up_rounded,
                          ),
                          TravelDropdownOption(
                            value: 'ratingDesc',
                            label: 'Top rated',
                            subtitle: 'Highest guest ratings first',
                            icon: Icons.star_rounded,
                          ),
                        ],
                        onChanged: (value) {
                          setState(() => _sort = value);
                          _load();
                        },
                      ),
                    ],
                    const SizedBox(height: 22),
                    if (_loading)
                      const Padding(
                        padding: EdgeInsets.symmetric(vertical: 80),
                        child: Center(
                          child: CircularProgressIndicator(
                            color: Color(0xFF003B95),
                          ),
                        ),
                      )
                    else if (_error != null)
                      TravelEmptyState(
                        icon: Icons.wifi_off_outlined,
                        title: 'We could not load your results',
                        copy: _error!,
                        action: FilledButton(
                          onPressed: _load,
                          child: const Text('Try again'),
                        ),
                      )
                    else if (_items.isEmpty)
                      TravelEmptyState(
                        icon: Icons.travel_explore_rounded,
                        title: 'No results found',
                        copy:
                            'Try another destination or clear your search filter.',
                        action: _search.text.isNotEmpty
                            ? OutlinedButton(
                                onPressed: () {
                                  _search.clear();
                                  _load();
                                },
                                child: const Text('Clear search'),
                              )
                            : null,
                      )
                    else
                      LayoutBuilder(
                        builder: (context, constraints) {
                          final columns = constraints.maxWidth >= 980
                              ? 3
                              : constraints.maxWidth >= 640
                              ? 2
                              : 1;
                          final width =
                              (constraints.maxWidth - (columns - 1) * 24) /
                              columns;
                          return Wrap(
                            spacing: 24,
                            runSpacing: 34,
                            children: _items
                                .map(
                                  (item) => SizedBox(
                                    width: width,
                                    child: CatalogCard(
                                      item: Map<String, dynamic>.from(
                                        item as Map,
                                      ),
                                      kind: widget.kind,
                                      compact: false,
                                      onTap: () => openTravelItem(
                                        context,
                                        widget.kind,
                                        Map<String, dynamic>.from(item),
                                      ),
                                    ),
                                  ),
                                )
                                .toList(),
                          );
                        },
                      ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
