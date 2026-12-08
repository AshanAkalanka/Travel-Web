import 'package:flutter/material.dart';

class TravelDropdownOption<T> {
  const TravelDropdownOption({
    required this.value,
    required this.label,
    required this.icon,
    this.subtitle,
  });
  final T value;
  final String label;
  final IconData icon;
  final String? subtitle;
}

class TravelDropdown<T> extends StatelessWidget {
  const TravelDropdown({
    super.key,
    required this.value,
    required this.options,
    required this.onChanged,
    this.label,
    this.enabled = true,
  });

  final T value;
  final List<TravelDropdownOption<T>> options;
  final ValueChanged<T>? onChanged;
  final String? label;
  final bool enabled;

  @override
  Widget build(BuildContext context) {
    final selected = options.firstWhere(
      (opt) => opt.value == value,
      orElse: () => options.first,
    );

    // Keep intrinsic height queries from reaching LayoutBuilder in dialogs.
    return SizedBox(
      height: 52,
      child: LayoutBuilder(
        builder: (context, constraints) => PopupMenuButton<T>(
          enabled: enabled && onChanged != null,
          initialValue: value,
          onSelected: onChanged,
          offset: const Offset(0, 58),
          color: Colors.white,
          surfaceTintColor: Colors.transparent,
          elevation: 12,
          shadowColor: const Color(0x280F172A),
          constraints: BoxConstraints(
            minWidth: constraints.maxWidth,
            maxWidth: constraints.maxWidth,
          ),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(22),
            side: const BorderSide(color: Color(0xFFE5E7EB)),
          ),
          itemBuilder: (context) => [
            for (final option in options)
              PopupMenuItem<T>(
                value: option.value,
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 10,
                  ),
                  decoration: BoxDecoration(
                    color: option.value == value
                        ? const Color(0xFFEAF2FF)
                        : Colors.white,
                    borderRadius: BorderRadius.circular(15),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 34,
                        height: 34,
                        decoration: BoxDecoration(
                          color: option.value == value
                              ? const Color(0xFF003B95)
                              : const Color(0xFFF1F5F9),
                          shape: BoxShape.circle,
                        ),
                        child: Icon(
                          option.icon,
                          size: 17,
                          color: option.value == value
                              ? Colors.white
                              : const Color(0xFF475569),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              option.label,
                              style: TextStyle(
                                fontFamily: 'Poppins',
                                fontSize: 14,
                                fontWeight: option.value == value
                                    ? FontWeight.w600
                                    : FontWeight.w500,
                                color: option.value == value
                                    ? const Color(0xFF003B95)
                                    : const Color(0xFF1A1A1A),
                              ),
                            ),
                            if (option.subtitle != null &&
                                option.subtitle!.isNotEmpty)
                              Text(
                                option.subtitle!,
                                style: const TextStyle(
                                  fontFamily: 'Poppins',
                                  fontSize: 11.5,
                                  color: Color(0xFF6B7280),
                                ),
                              ),
                          ],
                        ),
                      ),
                      if (option.value == value)
                        const Icon(
                          Icons.check_circle_rounded,
                          size: 19,
                          color: Color(0xFF003B95),
                        ),
                    ],
                  ),
                ),
              ),
          ],
          child: Container(
            height: 52,
            padding: const EdgeInsets.symmetric(horizontal: 14),
            decoration: BoxDecoration(
              color: const Color(0xFFF8FAFC),
              borderRadius: BorderRadius.circular(999),
              border: Border.all(color: const Color(0xFFE5E7EB)),
            ),
            child: Row(
              children: [
                Container(
                  width: 32,
                  height: 32,
                  decoration: const BoxDecoration(
                    color: Color(0xFFEAF2FF),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(
                    selected.icon,
                    size: 17,
                    color: const Color(0xFF003B95),
                  ),
                ),
                const SizedBox(width: 11),
                Expanded(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (label != null && label!.isNotEmpty)
                        Text(
                          label!,
                          style: const TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w500,
                            color: Color(0xFF6B7280),
                            height: 1.05,
                          ),
                        ),
                      Text(
                        selected.label,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                          color: Color(0xFF1A1A1A),
                          height: 1.2,
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  width: 28,
                  height: 28,
                  decoration: const BoxDecoration(
                    color: Colors.white,
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.keyboard_arrow_down_rounded,
                    size: 20,
                    color: Color(0xFF003B95),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class TravelPageHeading extends StatelessWidget {
  const TravelPageHeading({
    super.key,
    required this.kicker,
    required this.title,
    this.copy,
    this.icon,
  });
  final String kicker;
  final String title;
  final String? copy;
  final IconData? icon;

  @override
  Widget build(BuildContext context) => Row(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (kicker.isNotEmpty) ...[
              Text(
                kicker.toUpperCase(),
                style: const TextStyle(
                  color: Color(0xFF006CE4),
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  letterSpacing: 1.2,
                ),
              ),
              const SizedBox(height: 6),
            ],
            Text(
              title,
              style: const TextStyle(
                fontSize: 26,
                height: 1.15,
                fontWeight: FontWeight.w600,
                letterSpacing: -0.5,
                color: Color(0xFF1A1A1A),
              ),
            ),
            if (copy != null && copy!.isNotEmpty) ...[
              const SizedBox(height: 6),
              Text(
                copy!,
                style: const TextStyle(
                  color: Color(0xFF6B7280),
                  fontSize: 14,
                  height: 1.45,
                ),
              ),
            ],
          ],
        ),
      ),
      if (icon != null) ...[
        const SizedBox(width: 12),
        Container(
          width: 42,
          height: 42,
          decoration: const BoxDecoration(
            color: Color(0xFFF1F5F9),
            shape: BoxShape.circle,
          ),
          child: Icon(icon, size: 20, color: const Color(0xFF003B95)),
        ),
      ],
    ],
  );
}

class TravelSectionHeading extends StatelessWidget {
  const TravelSectionHeading({
    super.key,
    required this.kicker,
    required this.title,
    this.copy,
    this.action,
    this.onArrowTap,
  });
  final String kicker;
  final String title;
  final String? copy;
  final Widget? action;
  final VoidCallback? onArrowTap;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      if (kicker.isNotEmpty) ...[
        Text(
          kicker.toUpperCase(),
          style: const TextStyle(
            color: Color(0xFF006CE4),
            fontSize: 10.5,
            fontWeight: FontWeight.w600,
            letterSpacing: 1.2,
          ),
        ),
        const SizedBox(height: 4),
      ],
      Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Expanded(
            child: Text(
              title,
              style: const TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w600,
                letterSpacing: -0.35,
                color: Color(0xFF1A1A1A),
              ),
            ),
          ),
          ?action,
          if (action == null && onArrowTap != null)
            InkWell(
              onTap: onArrowTap,
              borderRadius: BorderRadius.circular(999),
              child: Container(
                width: 34,
                height: 34,
                decoration: const BoxDecoration(
                  color: Color(0xFFF1F5F9),
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.arrow_forward_rounded,
                  size: 18,
                  color: Color(0xFF1A1A1A),
                ),
              ),
            ),
        ],
      ),
      if (copy != null && copy!.isNotEmpty) ...[
        const SizedBox(height: 3),
        Text(
          copy!,
          style: const TextStyle(
            color: Color(0xFF6B7280),
            fontSize: 13,
            height: 1.4,
          ),
        ),
      ],
    ],
  );
}

class TravelPanel extends StatelessWidget {
  const TravelPanel({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(20),
    this.borderColor = const Color(0xFFE5E7EB),
    this.cornerRadius = 22,
  });
  final Widget child;
  final EdgeInsetsGeometry padding;
  final Color borderColor;
  final double cornerRadius;

  @override
  Widget build(BuildContext context) => Container(
    padding: padding,
    decoration: BoxDecoration(
      color: Colors.white,
      border: Border.all(color: borderColor),
      borderRadius: BorderRadius.circular(cornerRadius),
      boxShadow: const [
        BoxShadow(
          color: Color(0x0A0F172A),
          blurRadius: 16,
          offset: Offset(0, 4),
        ),
      ],
    ),
    child: child,
  );
}

class TravelStatusPill extends StatelessWidget {
  const TravelStatusPill(
    this.label, {
    super.key,
    this.tone = TravelStatusTone.blue,
  });
  final String label;
  final TravelStatusTone tone;
  @override
  Widget build(BuildContext context) {
    final colors = switch (tone) {
      TravelStatusTone.green => (
        const Color(0xFFE7F6EE),
        const Color(0xFF187447),
      ),
      TravelStatusTone.orange => (
        const Color(0xFFFFF2E2),
        const Color(0xFF9A5A0A),
      ),
      TravelStatusTone.blue => (
        const Color(0xFFEAF2FF),
        const Color(0xFF003B95),
      ),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
      decoration: BoxDecoration(
        color: colors.$1,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: colors.$2,
          fontSize: 12,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}

enum TravelStatusTone { blue, green, orange }

class TravelEmptyState extends StatelessWidget {
  const TravelEmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.copy,
    this.action,
  });
  final IconData icon;
  final String title;
  final String copy;
  final Widget? action;
  @override
  Widget build(BuildContext context) => TravelPanel(
    child: Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 28, horizontal: 16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 56,
              height: 56,
              decoration: const BoxDecoration(
                color: Color(0xFFEAF2FF),
                shape: BoxShape.circle,
              ),
              child: Icon(icon, size: 28, color: const Color(0xFF003B95)),
            ),
            const SizedBox(height: 14),
            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w600,
                color: Color(0xFF1A1A1A),
              ),
            ),
            const SizedBox(height: 6),
            Text(
              copy,
              textAlign: TextAlign.center,
              style: const TextStyle(color: Color(0xFF6B7280), fontSize: 13.5),
            ),
            if (action != null) ...[const SizedBox(height: 16), action!],
          ],
        ),
      ),
    ),
  );
}
