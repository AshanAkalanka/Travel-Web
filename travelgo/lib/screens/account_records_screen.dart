import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../widgets/travel_image.dart';
import '../widgets/travel_ui.dart';
import 'catalog_screen.dart';

class AccountRecordsScreen extends StatefulWidget {
  const AccountRecordsScreen({super.key, this.wishlist = false});
  final bool wishlist;
  @override
  State<AccountRecordsScreen> createState() => _AccountRecordsScreenState();
}

class _AccountRecordsScreenState extends State<AccountRecordsScreen> {
  late Future<List<dynamic>> _data;
  @override
  void initState() {
    super.initState();
    _reload();
  }

  void _reload() {
    _data = widget.wishlist
        ? Future.wait([ApiService.request('users/favorites')])
        : Future.wait([
            ApiService.request('bookings/my'),
            ApiService.request('hotel-bookings/my'),
          ]);
  }

  Future<void> _cancel(Map<String, dynamic> booking, bool hotel) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: Colors.white,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: const Text(
          'Cancel this booking?',
          style: TextStyle(fontWeight: FontWeight.w600),
        ),
        content: const Text(
          'The booking will be cancelled and its payment status updated.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Keep booking'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Cancel booking'),
          ),
        ],
      ),
    );
    if (confirmed != true || !mounted) return;
    try {
      await ApiService.request(
        '${hotel ? 'hotel-bookings' : 'bookings'}/my/${booking['_id']}/cancel',
        method: 'PUT',
      );
      if (mounted) setState(_reload);
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('$error')));
      }
    }
  }

  Future<void> _removeFavorite(String kind, Map<String, dynamic> item) async {
    try {
      await ApiService.request(
        'users/favorites/$kind/${item['_id']}',
        method: 'PUT',
      );
      if (mounted) setState(_reload);
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('$error')));
      }
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: Colors.white,
    appBar: AppBar(title: Text(widget.wishlist ? 'Wishlists' : 'My bookings')),
    body: RefreshIndicator(
      color: const Color(0xFF003B95),
      onRefresh: () async {
        setState(_reload);
        await _data;
      },
      child: FutureBuilder<List<dynamic>>(
        future: _data,
        builder: (context, snapshot) {
          if (snapshot.hasError) {
            return ListView(
              padding: const EdgeInsets.all(20),
              children: [
                TravelEmptyState(
                  icon: Icons.wifi_off_outlined,
                  title: 'We could not load your records',
                  copy: 'Check your connection or sign in again.',
                  action: FilledButton(
                    onPressed: () => setState(_reload),
                    child: const Text('Try again'),
                  ),
                ),
              ],
            );
          }
          if (!snapshot.hasData) {
            return const Center(
              child: CircularProgressIndicator(color: Color(0xFF003B95)),
            );
          }
          final data = snapshot.data!;
          final entries = <Widget>[];
          if (widget.wishlist) {
            for (final kind in ['locations', 'tours']) {
              for (final raw in (data[0][kind] as List? ?? [])) {
                final item = Map<String, dynamic>.from(raw as Map);
                final label = kind == 'locations' ? 'Destination' : 'Tour';
                entries.add(
                  _SavedCard(
                    kind: kind,
                    item: item,
                    label: label,
                    onRemove: () => _removeFavorite(kind, item),
                  ),
                );
              }
            }
          } else {
            for (var i = 0; i < data.length; i++) {
              for (final raw in data[i] as List) {
                entries.add(
                  _BookingCard(
                    booking: Map<String, dynamic>.from(raw as Map),
                    hotel: i == 1,
                    onCancel: () =>
                        _cancel(Map<String, dynamic>.from(raw), i == 1),
                  ),
                );
              }
            }
          }
          return ListView(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 36),
            children: [
              Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 980),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      TravelPageHeading(
                        kicker: widget.wishlist ? 'Saved places' : 'Your trips',
                        title: widget.wishlist ? 'Wishlists' : 'My bookings',
                        copy: widget.wishlist
                            ? 'Your favourite destinations and tours from TravelGo.'
                            : 'Tour and hotel reservations made with your TravelGo account.',
                      ),
                      const SizedBox(height: 22),
                      if (entries.isEmpty)
                        TravelEmptyState(
                          icon: widget.wishlist
                              ? Icons.favorite_border_rounded
                              : Icons.luggage_outlined,
                          title: widget.wishlist
                              ? 'Your wishlist is empty'
                              : 'No trips booked... yet!',
                          copy: widget.wishlist
                              ? 'Tap the heart icon on any place or tour to save it here.'
                              : 'Time to dust off your bags and start planning your next adventure.',
                          action: FilledButton(
                            onPressed: () => Navigator.pop(context),
                            child: const Text('Start searching'),
                          ),
                        )
                      else
                        ...entries.map(
                          (entry) => Padding(
                            padding: const EdgeInsets.only(bottom: 16),
                            child: entry,
                          ),
                        ),
                    ],
                  ),
                ),
              ),
            ],
          );
        },
      ),
    ),
  );
}

class _SavedCard extends StatelessWidget {
  const _SavedCard({
    required this.kind,
    required this.item,
    required this.label,
    required this.onRemove,
  });
  final String kind;
  final Map<String, dynamic> item;
  final String label;
  final VoidCallback onRemove;
  @override
  Widget build(BuildContext context) => TravelPanel(
    padding: const EdgeInsets.all(12),
    cornerRadius: 22,
    child: InkWell(
      borderRadius: BorderRadius.circular(18),
      onTap: () => openTravelItem(context, kind, item),
      child: Row(
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(18),
            child: SizedBox(
              width: 96,
              height: 96,
              child: TravelImage('${item['image'] ?? ''}'),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                TravelStatusPill(label),
                const SizedBox(height: 6),
                Text(
                  '${item['title'] ?? item['name'] ?? ''}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 16.5,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFF1A1A1A),
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  [
                    item['city'],
                    item['country'],
                  ].whereType<String>().where((s) => s.isNotEmpty).join(', '),
                  style: const TextStyle(
                    color: Color(0xFF6B7280),
                    fontSize: 13.5,
                  ),
                ),
              ],
            ),
          ),
          IconButton(
            tooltip: 'Remove from wishlist',
            onPressed: onRemove,
            icon: const Icon(
              Icons.favorite_rounded,
              color: Color(0xFF003B95),
            ),
          ),
        ],
      ),
    ),
  );
}

class _BookingCard extends StatelessWidget {
  const _BookingCard({
    required this.booking,
    required this.hotel,
    required this.onCancel,
  });

  final Map<String, dynamic> booking;
  final bool hotel;
  final VoidCallback onCancel;

  String _formatDate(dynamic raw) {
    if (raw == null || '$raw'.isEmpty) return '';
    try {
      final date = DateTime.parse('$raw'.split('T').first);
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
      ];
      return '${date.day} ${months[date.month - 1]} ${date.year}';
    } catch (_) {
      return '$raw'.split('T').first;
    }
  }

  @override
  Widget build(BuildContext context) {
    final item = booking[hotel ? 'hotel' : 'tour'];
    final name = item is Map
        ? (item['title'] ?? item['name'] ?? 'Reservation')
        : 'Reservation';
    final image = item is Map ? '${item['image'] ?? ''}' : '';
    final status = '${booking['status'] ?? 'confirmed'}';
    final payment = '${booking['paymentStatus'] ?? 'pending'}';

    final dateStr = hotel
        ? '${_formatDate(booking['checkIn'])} – ${_formatDate(booking['checkOut'])}'
        : _formatDate(booking['travelDate']);

    final travelersCount = booking['travelers'] is num
        ? (booking['travelers'] as num).toInt()
        : int.tryParse('${booking['travelers']}') ?? 1;

    final roomsCount = booking['rooms'] is num
        ? (booking['rooms'] as num).toInt()
        : int.tryParse('${booking['rooms']}') ?? 1;

    final nightsCount = booking['nights'] is num
        ? (booking['nights'] as num).toInt()
        : int.tryParse('${booking['nights']}') ?? 1;

    final metaText = hotel
        ? '$roomsCount ${roomsCount == 1 ? 'room' : 'rooms'} · $nightsCount ${nightsCount == 1 ? 'night' : 'nights'}'
        : '$travelersCount ${travelersCount == 1 ? 'traveler' : 'travelers'}';

    final isCancelled = status.toLowerCase() == 'cancelled';
    final totalPrice = booking['totalPrice'] ?? 0;

    return Container(
      margin: const EdgeInsets.only(bottom: 18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: const Color(0xFFE5E7EB)),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0C0F172A),
            blurRadius: 20,
            offset: Offset(0, 6),
          ),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Top Image banner with overlay badges
          Stack(
            children: [
              SizedBox(
                height: 165,
                width: double.infinity,
                child: TravelImage(image),
              ),
              Positioned.fill(
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [
                        const Color(0x73000000),
                        Colors.transparent,
                        const Color(0x33000000),
                      ],
                      stops: const [0.0, 0.5, 1.0],
                    ),
                  ),
                ),
              ),
              Positioned(
                top: 12,
                left: 12,
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: const Color(0x8C000000),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(color: const Color(0x40FFFFFF)),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        hotel ? Icons.villa_outlined : Icons.explore_outlined,
                        size: 14,
                        color: Colors.white,
                      ),
                      const SizedBox(width: 5),
                      Text(
                        hotel ? 'Hotel stay' : 'Tour',
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: Colors.white,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              Positioned(
                top: 12,
                right: 12,
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: isCancelled
                        ? const Color(0xEBFEF2F2)
                        : const Color(0xEBECFDF5),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(
                      color: isCancelled
                          ? const Color(0xFFF87171)
                          : const Color(0xFF34D399),
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        isCancelled
                            ? Icons.cancel_outlined
                            : Icons.check_circle_rounded,
                        size: 13,
                        color: isCancelled
                            ? const Color(0xFFDC2626)
                            : const Color(0xFF059669),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        status.toUpperCase(),
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 0.3,
                          color: isCancelled
                              ? const Color(0xFFDC2626)
                              : const Color(0xFF059669),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),

          // Content body
          Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '$name',
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    letterSpacing: -0.3,
                    color: Color(0xFF1A1A1A),
                  ),
                ),
                const SizedBox(height: 10),

                // Info row: Date + Travelers
                Row(
                  children: [
                    if (dateStr.isNotEmpty) ...[
                      const Icon(
                        Icons.calendar_today_rounded,
                        size: 14,
                        color: Color(0xFF6B7280),
                      ),
                      const SizedBox(width: 5),
                      Text(
                        dateStr,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w500,
                          color: Color(0xFF4B5563),
                        ),
                      ),
                      const SizedBox(width: 14),
                    ],
                    Icon(
                      hotel ? Icons.bed_outlined : Icons.people_outline_rounded,
                      size: 15,
                      color: const Color(0xFF6B7280),
                    ),
                    const SizedBox(width: 5),
                    Text(
                      metaText,
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w500,
                        color: Color(0xFF4B5563),
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 14),
                const Divider(height: 1, color: Color(0xFFF1F5F9)),
                const SizedBox(height: 14),

                // Bottom row: Price & Payment on left, Actions on right
                Row(
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '\$$totalPrice total',
                          style: const TextStyle(
                            fontSize: 17,
                            fontWeight: FontWeight.w700,
                            color: Color(0xFF1A1A1A),
                          ),
                        ),
                        const SizedBox(height: 3),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: payment.toLowerCase() == 'refunded'
                                ? const Color(0xFFF3E8FF)
                                : payment.toLowerCase() == 'paid'
                                ? const Color(0xFFE0F2FE)
                                : const Color(0xFFFEF3C7),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            payment.toUpperCase(),
                            style: TextStyle(
                              fontSize: 10.5,
                              fontWeight: FontWeight.w700,
                              letterSpacing: 0.2,
                              color: payment.toLowerCase() == 'refunded'
                                  ? const Color(0xFF7E22CE)
                                  : payment.toLowerCase() == 'paid'
                                  ? const Color(0xFF0369A1)
                                  : const Color(0xFFB45309),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const Spacer(),
                    if (item is Map)
                      FilledButton.icon(
                        onPressed: () => openTravelItem(
                          context,
                          hotel ? 'hotels' : 'tours',
                          Map<String, dynamic>.from(item),
                        ),
                        icon: const Icon(Icons.arrow_forward_rounded, size: 15),
                        label: Text(hotel ? 'View stay' : 'View tour'),
                        style: FilledButton.styleFrom(
                          backgroundColor: const Color(0xFF003B95),
                          foregroundColor: Colors.white,
                          elevation: 0,
                          minimumSize: const Size(0, 40),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 16,
                            vertical: 8,
                          ),
                          shape: const StadiumBorder(),
                          textStyle: const TextStyle(
                            fontFamily: 'Poppins',
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    if (!isCancelled) ...[
                      const SizedBox(width: 8),
                      TextButton(
                        onPressed: onCancel,
                        style: TextButton.styleFrom(
                          minimumSize: const Size(0, 40),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 8,
                          ),
                          foregroundColor: const Color(0xFFDC2626),
                          shape: const StadiumBorder(),
                          textStyle: const TextStyle(
                            fontFamily: 'Poppins',
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        child: const Text('Cancel'),
                      ),
                    ],
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
