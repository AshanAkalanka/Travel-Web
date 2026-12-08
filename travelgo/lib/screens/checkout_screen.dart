import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../widgets/travel_image.dart';
import '../widgets/travel_ui.dart';
import 'profile_screen.dart';

class CheckoutScreen extends StatefulWidget {
  const CheckoutScreen({super.key, required this.tour, this.isHotel = false});
  final Map<String, dynamic> tour;
  final bool isHotel;
  @override
  State<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends State<CheckoutScreen> {
  final _form = GlobalKey<FormState>();
  final _holder = TextEditingController();
  final _card = TextEditingController();
  final _expiry = TextEditingController();
  final _cvv = TextEditingController();
  int _travelers = 1;
  int _rooms = 1;
  DateTimeRange? _dates;
  bool _loading = false;

  @override
  void dispose() {
    for (final controller in [_holder, _card, _expiry, _cvv]) {
      controller.dispose();
    }
    super.dispose();
  }

  Future<void> _checkout() async {
    if (!_form.currentState!.validate()) return;
    if (widget.isHotel && _dates == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Choose your check-in and check-out dates.'),
        ),
      );
      return;
    }
    if (!await ApiService.isLoggedIn()) {
      if (!mounted) return;
      await Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => const ProfileScreen()),
      );
      return;
    }
    if (!mounted) return;
    setState(() => _loading = true);
    try {
      await ApiService.request(
        widget.isHotel ? 'hotel-bookings' : 'bookings',
        method: 'POST',
        body: {
          if (widget.isHotel) ...{
            'hotelId': widget.tour['_id'],
            'checkIn': _dates!.start.toIso8601String(),
            'checkOut': _dates!.end.toIso8601String(),
            'guests': _travelers,
            'rooms': _rooms,
          } else ...{
            'tourId': widget.tour['_id'],
            'travelers': _travelers,
            'travelDate': widget.tour['startDate'],
          },
          'paymentMethod': 'card',
          'paymentDetails': {
            'holderName': _holder.text.trim(),
            'cardNumber': _card.text.trim(),
            'expiry': _expiry.text.trim(),
            'cvv': _cvv.text.trim(),
          },
        },
      );
      if (!mounted) return;
      await showDialog<void>(
        context: context,
        barrierDismissible: false,
        builder: (context) => AlertDialog(
          backgroundColor: Colors.white,
          surfaceTintColor: Colors.transparent,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(24),
          ),
          icon: const Icon(
            Icons.check_circle_outline_rounded,
            color: Color(0xFF003B95),
            size: 52,
          ),
          title: const Text(
            'Your journey is booked',
            style: TextStyle(fontWeight: FontWeight.w600),
          ),
          content: const Text(
            'Your reservation is saved to your TravelGo account. You can view it on the app or website.',
          ),
          actions: [
            FilledButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Done'),
            ),
          ],
        ),
      );
      if (mounted) Navigator.popUntil(context, (route) => route.isFirst);
    } catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('$error')));
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final nights = _dates?.duration.inDays ?? 1;
    final unitPrice =
        (widget.tour[widget.isHotel ? 'pricePerNight' : 'price'] as num? ?? 0);
    final total = unitPrice * (widget.isHotel ? nights * _rooms : _travelers);
    final title =
        '${widget.tour['title'] ?? widget.tour['name'] ?? 'Your journey'}';
    final rawRating =
        widget.tour['averageRating'] ?? widget.tour['rating'] ?? 4.9;

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(title: const Text('Confirm and pay')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 12, 20, 36),
        children: [
          Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 960),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Top summary card with rounded square image
                  TravelPanel(
                    padding: const EdgeInsets.all(16),
                    cornerRadius: 24,
                    child: Row(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(18),
                          child: SizedBox(
                            width: 104,
                            height: 104,
                            child: TravelImage('${widget.tour['image'] ?? ''}'),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              TravelStatusPill(
                                widget.isHotel ? 'Hotel stay' : 'Curated tour',
                              ),
                              const SizedBox(height: 6),
                              Text(
                                title,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 16.5,
                                  fontWeight: FontWeight.w600,
                                  color: Color(0xFF1A1A1A),
                                ),
                              ),
                              const SizedBox(height: 4),
                              Row(
                                children: [
                                  const Icon(
                                    Icons.star_rounded,
                                    size: 16,
                                    color: Color(0xFFFFB800),
                                  ),
                                  const SizedBox(width: 4),
                                  Text(
                                    '$rawRating · Guest favourite',
                                    style: const TextStyle(
                                      fontSize: 13,
                                      color: Color(0xFF6B7280),
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),
                  TravelPanel(
                    cornerRadius: 24,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Your trip',
                          style: TextStyle(
                            fontSize: 19,
                            fontWeight: FontWeight.w600,
                            color: Color(0xFF1A1A1A),
                          ),
                        ),
                        const SizedBox(height: 16),
                        TravelDropdown<int>(
                          value: _travelers,
                          enabled: !_loading,
                          label: widget.isHotel ? 'Guests' : 'Travelers',
                          options: List.generate(
                            10,
                            (i) => TravelDropdownOption(
                              value: i + 1,
                              label:
                                  '${i + 1} ${i == 0 ? (widget.isHotel ? 'guest' : 'traveler') : (widget.isHotel ? 'guests' : 'travelers')}',
                              icon: i == 0
                                  ? Icons.person_outline_rounded
                                  : Icons.people_outline_rounded,
                            ),
                          ),
                          onChanged: _loading
                              ? null
                              : (value) => setState(() => _travelers = value),
                        ),
                        if (widget.isHotel) ...[
                          const SizedBox(height: 14),
                          TravelDropdown<int>(
                            value: _rooms,
                            enabled: !_loading,
                            label: 'Rooms',
                            options: List.generate(
                              10,
                              (i) => TravelDropdownOption(
                                value: i + 1,
                                label: '${i + 1} ${i == 0 ? 'room' : 'rooms'}',
                                icon: Icons.king_bed_outlined,
                              ),
                            ),
                            onChanged: _loading
                                ? null
                                : (value) => setState(() => _rooms = value),
                          ),
                          const SizedBox(height: 14),
                          SizedBox(
                            width: double.infinity,
                            child: OutlinedButton.icon(
                              onPressed: _loading ? null : _pickDates,
                              icon: const Icon(
                                Icons.calendar_month_outlined,
                                size: 18,
                              ),
                              label: Text(
                                _dates == null
                                    ? 'Choose check-in and check-out'
                                    : '${MaterialLocalizations.of(context).formatShortDate(_dates!.start)} - ${MaterialLocalizations.of(context).formatShortDate(_dates!.end)} ($nights nights)',
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),
                  TravelPanel(
                    cornerRadius: 24,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Price details',
                          style: TextStyle(
                            fontSize: 19,
                            fontWeight: FontWeight.w600,
                            color: Color(0xFF1A1A1A),
                          ),
                        ),
                        const SizedBox(height: 14),
                        _priceLine(
                          widget.isHotel
                              ? '\$$unitPrice x $nights nights x $_rooms room(s)'
                              : '\$$unitPrice x $_travelers guest(s)',
                          '\$$total',
                        ),
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 14),
                          child: Divider(height: 1, color: Color(0xFFE5E7EB)),
                        ),
                        _priceLine('Total (USD)', '\$$total', strong: true),
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),
                  TravelPanel(
                    cornerRadius: 24,
                    child: Form(
                      key: _form,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Pay with card',
                            style: TextStyle(
                              fontSize: 19,
                              fontWeight: FontWeight.w600,
                              color: Color(0xFF1A1A1A),
                            ),
                          ),
                          const SizedBox(height: 4),
                          const Text(
                            'Use test card details. Payments are simulated for this project.',
                            style: TextStyle(
                              color: Color(0xFF6B7280),
                              fontSize: 13,
                            ),
                          ),
                          const SizedBox(height: 16),
                          _field(
                            _holder,
                            'Cardholder name',
                            icon: Icons.person_outline_rounded,
                          ),
                          const SizedBox(height: 12),
                          _field(
                            _card,
                            'Card number',
                            icon: Icons.credit_card_outlined,
                            keyboard: TextInputType.number,
                          ),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              Expanded(
                                child: _field(
                                  _expiry,
                                  'Expiry (MM/YY)',
                                  icon: Icons.calendar_today_outlined,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: _field(
                                  _cvv,
                                  'CVV',
                                  icon: Icons.lock_outline_rounded,
                                  keyboard: TextInputType.number,
                                  obscure: true,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 22),
                          SizedBox(
                            width: double.infinity,
                            height: 46,
                            child: FilledButton(
                              onPressed: _loading ? null : _checkout,
                              style: FilledButton.styleFrom(
                                backgroundColor: const Color(0xFF003B95),
                                shape: const StadiumBorder(),
                              ),
                              child: Text(
                                _loading
                                    ? 'Confirming booking...'
                                    : 'Confirm and pay · \$$total',
                                style: const TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _pickDates() async {
    final now = DateUtils.dateOnly(DateTime.now());
    final dates = await showDateRangePicker(
      context: context,
      firstDate: now,
      lastDate: DateTime(now.year + 2),
      initialDateRange: _dates,
    );
    if (dates != null && dates.duration.inDays > 0 && mounted) {
      setState(() => _dates = dates);
    }
  }

  Widget _priceLine(String label, String value, {bool strong = false}) => Row(
    mainAxisAlignment: MainAxisAlignment.spaceBetween,
    children: [
      Text(
        label,
        style: TextStyle(
          fontSize: strong ? 15.5 : 14,
          fontWeight: strong ? FontWeight.w600 : FontWeight.w400,
          color: strong ? const Color(0xFF1A1A1A) : const Color(0xFF6B7280),
        ),
      ),
      Text(
        value,
        style: TextStyle(
          fontWeight: strong ? FontWeight.w700 : FontWeight.w500,
          fontSize: strong ? 17 : 14,
          color: const Color(0xFF1A1A1A),
        ),
      ),
    ],
  );

  Widget _field(
    TextEditingController controller,
    String label, {
    required IconData icon,
    TextInputType keyboard = TextInputType.text,
    bool obscure = false,
  }) => TextFormField(
    controller: controller,
    enabled: !_loading,
    obscureText: obscure,
    keyboardType: keyboard,
    style: const TextStyle(fontSize: 14.5, color: Color(0xFF1A1A1A)),
    decoration: InputDecoration(
      isDense: true,
      labelText: label,
      labelStyle: const TextStyle(fontSize: 13.5, color: Color(0xFF6B7280)),
      floatingLabelStyle: const TextStyle(
        fontSize: 13,
        color: Color(0xFF003B95),
      ),
      prefixIcon: Icon(icon, size: 20),
      prefixIconConstraints: const BoxConstraints(minWidth: 44, minHeight: 44),
      contentPadding: const EdgeInsets.symmetric(
        horizontal: 16,
        vertical: 11,
      ),
    ),
    validator: (value) =>
        value == null || value.trim().isEmpty ? 'Enter $label' : null,
  );
}
