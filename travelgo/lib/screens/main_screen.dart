import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'catalog_screen.dart';
import 'home_screen.dart';
import 'locations_screen.dart';
import 'profile_screen.dart';
import 'tours_screen.dart';

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});
  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int _index = 0;
  double _headerScrollProgress = 0;

  static const _labels = ['Home', 'Places', 'Tours', 'Hotels', 'Profile'];
  static const _icons = [
    Icons.home_outlined,
    Icons.public,
    Icons.explore_outlined,
    Icons.hotel_outlined,
    Icons.person_outline,
  ];

  late final List<Widget> _screens = const <Widget>[
    HomeScreen(),
    LocationsScreen(),
    ToursScreen(),
    CatalogScreen(kind: 'hotels'),
    ProfileScreen(showAppBar: false),
  ];

  bool _handleScroll(ScrollNotification notification) {
    if (notification.depth != 0) return false;
    final nextProgress = (notification.metrics.pixels / 28).clamp(0.0, 1.0);
    if ((nextProgress - _headerScrollProgress).abs() > .01) {
      setState(() => _headerScrollProgress = nextProgress);
    }
    return false;
  }

  void _selectTab(int index) {
    setState(() {
      _index = index;
      _headerScrollProgress = 0;
    });
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      final wide = constraints.maxWidth >= 760;
      final isProfileTab = _index == 4;
      const primary = Color(0xFF003B95);
      const activeBlue = Color(0xFF0057D9);
      const inactiveInk = Color(0xFF1A1A1A);
      final headerBackground = Color.lerp(
        primary,
        Colors.white,
        _headerScrollProgress,
      )!;
      final headerForeground = Color.lerp(
        Colors.white,
        primary,
        _headerScrollProgress,
      )!;
      return AnnotatedRegion<SystemUiOverlayStyle>(
        value: (isProfileTab && !wide)
            ? const SystemUiOverlayStyle(
                statusBarColor: Colors.transparent,
                statusBarIconBrightness: Brightness.dark,
                statusBarBrightness: Brightness.light,
              )
            : SystemUiOverlayStyle(
                statusBarColor: headerBackground,
                statusBarIconBrightness: _headerScrollProgress > .5
                    ? Brightness.dark
                    : Brightness.light,
                statusBarBrightness: _headerScrollProgress > .5
                    ? Brightness.light
                    : Brightness.dark,
              ),
        child: Scaffold(
          backgroundColor: Colors.white,
          extendBodyBehindAppBar: false,
          extendBody: !wide,
          appBar: (isProfileTab && !wide)
              ? null
              : PreferredSize(
                  preferredSize: const Size.fromHeight(64),
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: headerBackground,
                      border: _headerScrollProgress > 0.5
                          ? const Border(
                              bottom: BorderSide(color: Color(0xFFE5E7EB), width: 1),
                            )
                          : null,
                    ),
                    child: AppBar(
                      backgroundColor: headerBackground,
                      foregroundColor: headerForeground,
                      surfaceTintColor: Colors.transparent,
                      scrolledUnderElevation: 0,
                      elevation: 0,
                      systemOverlayStyle: SystemUiOverlayStyle(
                        statusBarColor: headerBackground,
                        statusBarIconBrightness: _headerScrollProgress > .5
                            ? Brightness.dark
                            : Brightness.light,
                        statusBarBrightness: _headerScrollProgress > .5
                            ? Brightness.light
                            : Brightness.dark,
                      ),
                      toolbarHeight: 64,
                      centerTitle: true,
                      title: Text(
                        _labels[_index],
                        style: TextStyle(
                          color: headerForeground,
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                          letterSpacing: -.4,
                        ),
                      ),
                      leadingWidth: 62,
                      leading: Padding(
                        padding: const EdgeInsets.fromLTRB(12, 8, 6, 8),
                        child: InkWell(
                          onTap: () => _selectTab(0),
                          borderRadius: BorderRadius.circular(12),
                          child: ColorFiltered(
                            colorFilter: ColorFilter.mode(
                              headerForeground,
                              BlendMode.srcIn,
                            ),
                            child: Image.asset(
                              'assets/logo1.png',
                              filterQuality: FilterQuality.high,
                              fit: BoxFit.contain,
                              semanticLabel: 'TravelGo logo',
                            ),
                          ),
                        ),
                      ),
                      actions: [
                        if (wide)
                          for (var index = 0; index < _labels.length - 1; index++)
                            Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 4),
                              child: TextButton.icon(
                                onPressed: () => _selectTab(index),
                                icon: Icon(
                                  _icons[index],
                                  size: 18,
                                  color: _index == index
                                      ? headerForeground
                                      : headerForeground.withValues(alpha: .7),
                                ),
                                label: Text(
                                  _labels[index],
                                  style: TextStyle(
                                    color: _index == index
                                        ? headerForeground
                                        : headerForeground.withValues(alpha: .7),
                                  ),
                                ),
                              ),
                            ),
                        const SizedBox(width: 8),
                        Padding(
                          padding: const EdgeInsets.only(right: 16),
                          child: wide
                              ? OutlinedButton.icon(
                                  onPressed: () => _selectTab(4),
                                  icon: const Icon(Icons.person_outline, size: 18),
                                  label: const Text('My profile'),
                                  style: OutlinedButton.styleFrom(
                                    foregroundColor: headerForeground,
                                    side: BorderSide(
                                      color: headerForeground.withValues(alpha: .45),
                                    ),
                                  ),
                                )
                              : IconButton(
                                  tooltip: 'My profile',
                                  onPressed: () => _selectTab(4),
                                  icon: Icon(
                                    Icons.account_circle_outlined,
                                    color: headerForeground,
                                  ),
                                ),
                        ),
                      ],
                    ),
                  ),
                ),
        body: NotificationListener<ScrollNotification>(
          onNotification: _handleScroll,
          child: IndexedStack(index: _index, children: _screens),
        ),
        bottomNavigationBar: wide
            ? null
            : SafeArea(
                top: false,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(14, 0, 14, 12),
                  child: Container(
                    height: 68,
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(999),
                      boxShadow: const [
                        BoxShadow(
                          color: Color(0x290F172A),
                          blurRadius: 28,
                          offset: Offset(0, 10),
                        ),
                      ],
                    ),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(999),
                      child: BackdropFilter(
                        filter: ImageFilter.blur(sigmaX: 24, sigmaY: 24),
                        child: Container(
                          padding: const EdgeInsets.all(5),
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              begin: Alignment.topCenter,
                              end: Alignment.bottomCenter,
                              colors: [
                                Colors.white.withValues(alpha: 0.78),
                                Colors.white.withValues(alpha: 0.64),
                              ],
                            ),
                            borderRadius: BorderRadius.circular(999),
                            border: Border.all(
                              color: Colors.white.withValues(alpha: 0.82),
                              width: 1.2,
                            ),
                          ),
                          child: Row(
                            children: [
                              for (var i = 0; i < _labels.length; i++)
                                Expanded(
                                  child: GestureDetector(
                                    behavior: HitTestBehavior.opaque,
                                    onTap: () => _selectTab(i),
                                    child: AnimatedContainer(
                                      duration: const Duration(
                                        milliseconds: 200,
                                      ),
                                      curve: Curves.easeOutCubic,
                                      decoration: BoxDecoration(
                                        color: _index == i
                                            ? const Color(0x1F0F172A)
                                            : Colors.transparent,
                                        borderRadius: BorderRadius.circular(
                                          999,
                                        ),
                                      ),
                                      child: Column(
                                        mainAxisAlignment:
                                            MainAxisAlignment.center,
                                        children: [
                                          Icon(
                                            _icons[i],
                                            size: 24,
                                            color: _index == i
                                                ? activeBlue
                                                : inactiveInk,
                                          ),
                                          const SizedBox(height: 2),
                                          Text(
                                            _labels[i],
                                            maxLines: 1,
                                            overflow: TextOverflow.ellipsis,
                                            style: TextStyle(
                                              fontSize: 11,
                                              fontWeight: _index == i
                                                  ? FontWeight.w600
                                                  : FontWeight.w500,
                                              color: _index == i
                                                  ? activeBlue
                                                  : inactiveInk,
                                              letterSpacing: -0.1,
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
                      ),
                    ),
                  ),
                ),
              ),
        ),
      );
    },
  );
}
