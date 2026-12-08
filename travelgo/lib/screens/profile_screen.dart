import 'package:flutter/material.dart';

import '../services/api_service.dart';
import '../widgets/travel_image.dart';
import 'account_records_screen.dart';
import 'account_settings_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key, this.showAppBar = true});
  final bool showAppBar;
  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _form = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _nameController = TextEditingController();
  bool _isLoggedIn = false;
  bool _isLoading = true;
  bool _isRegistering = false;
  bool _showPassword = false;
  Map<String, dynamic>? _user;

  @override
  void initState() {
    super.initState();
    _checkLoginStatus();
  }

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    _nameController.dispose();
    super.dispose();
  }

  Future<void> _checkLoginStatus() async {
    var user = await ApiService.getUser();
    if (user != null) {
      try {
        user = Map<String, dynamic>.from(
          await ApiService.request('users/profile'),
        );
        final token = await ApiService.getToken();
        if (token != null) await ApiService.saveToken(token, user);
      } catch (_) {
        user = await ApiService.getUser();
      }
    }
    if (!mounted) return;
    setState(() {
      _user = user;
      _isLoggedIn = user != null;
      _isLoading = false;
    });
  }

  Future<void> _handleAuth() async {
    if (!_form.currentState!.validate()) return;
    setState(() => _isLoading = true);
    try {
      if (_isRegistering) {
        await ApiService.register(
          _nameController.text,
          _emailController.text,
          _passwordController.text,
        );
      } else {
        await ApiService.login(_emailController.text, _passwordController.text);
      }
      await _checkLoginStatus();
    } catch (e) {
      if (!mounted) return;
      setState(() => _isLoading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('$e'), backgroundColor: const Color(0xFFB3261E)),
      );
    }
  }

  Future<void> _handleLogout() async {
    await ApiService.logout();
    await _checkLoginStatus();
  }

  @override
  Widget build(BuildContext context) {
    final content = _isLoading
        ? const Center(
            child: CircularProgressIndicator(color: Color(0xFF003B95)),
          )
        : _isLoggedIn
        ? _profile()
        : _auth();
    return Scaffold(
      backgroundColor: Colors.white,
      appBar: widget.showAppBar
          ? AppBar(
              backgroundColor: Colors.white,
              foregroundColor: const Color(0xFF1A1A1A),
              surfaceTintColor: Colors.transparent,
              elevation: 0,
              title: Text(_isLoggedIn ? 'Profile' : ''),
            )
          : null,
      body: content,
    );
  }

  Widget _profile() => SafeArea(
    child: ListView(
      padding: const EdgeInsets.fromLTRB(22, 16, 22, 112),
      children: [
        Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 680),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Profile',
                  style: TextStyle(
                    fontSize: 34,
                    fontWeight: FontWeight.w800,
                    letterSpacing: -0.8,
                    color: Color(0xFF1A1A1A),
                  ),
                ),
                const SizedBox(height: 20),

                // Main Profile Card matching Image 1
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 36, horizontal: 24),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(28),
                    border: Border.all(color: const Color(0xFFE5E7EB)),
                    boxShadow: const [
                      BoxShadow(
                        color: Color(0x0C0F172A),
                        blurRadius: 24,
                        offset: Offset(0, 6),
                      ),
                    ],
                  ),
                  child: Column(
                    children: [
                      // Large Avatar with soft mint green circle and dark green initial
                      Container(
                        width: 96,
                        height: 96,
                        decoration: const BoxDecoration(
                          color: Color(0xFFD7F0DB),
                          shape: BoxShape.circle,
                        ),
                        alignment: Alignment.center,
                        child: _user?['profileImage']?.toString().isNotEmpty == true
                            ? ClipOval(
                                child: TravelImage(
                                  _user!['profileImage'].toString(),
                                  width: 96,
                                  height: 96,
                                ),
                              )
                            : Text(
                                (_user?['name']?.toString().isNotEmpty == true
                                        ? _user!['name'].toString()[0]
                                        : 'A')
                                    .toUpperCase(),
                                style: const TextStyle(
                                  color: Color(0xFF165B27),
                                  fontSize: 42,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                      ),
                      const SizedBox(height: 18),

                      // Pill Badge matching uploaded image
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 5),
                        decoration: BoxDecoration(
                          color: const Color(0xFFEAF2FF),
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: Text(
                          _user?['role'] == 'admin' ? 'TravelGo Admin' : 'TravelGo Member',
                          style: const TextStyle(
                            color: Color(0xFF0047BA),
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.1,
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),

                      // User Name
                      Text(
                        '${_user?['name'] ?? 'ashan'}',
                        style: const TextStyle(
                          color: Color(0xFF0F172A),
                          fontSize: 24,
                          fontWeight: FontWeight.w800,
                          letterSpacing: -0.4,
                        ),
                      ),
                      const SizedBox(height: 4),

                      // User Email
                      Text(
                        '${_user?['email'] ?? 'ashan@email.com'}',
                        style: const TextStyle(
                          color: Color(0xFF64748B),
                          fontSize: 14,
                          fontWeight: FontWeight.w400,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),

                // Account Settings button row matching Image 1
                Material(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(20),
                  child: InkWell(
                    onTap: () async {
                      await Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => AccountSettingsScreen(
                            onProfileUpdated: _checkLoginStatus,
                          ),
                        ),
                      );
                      await _checkLoginStatus();
                    },
                    borderRadius: BorderRadius.circular(20),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 18),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: const Color(0xFFE5E7EB)),
                      ),
                      child: Row(
                        children: [
                          const Icon(
                            Icons.settings_outlined,
                            size: 24,
                            color: Color(0xFF1E293B),
                          ),
                          const SizedBox(width: 16),
                          const Expanded(
                            child: Text(
                              'Account settings',
                              style: TextStyle(
                                fontSize: 16.5,
                                fontWeight: FontWeight.w600,
                                color: Color(0xFF1E293B),
                                letterSpacing: -0.2,
                              ),
                            ),
                          ),
                          const Icon(
                            Icons.chevron_right_rounded,
                            color: Color(0xFF94A3B8),
                            size: 22,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 24),

                // Journeys section
                const Text(
                  'Your journeys & saved places',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    letterSpacing: -0.3,
                    color: Color(0xFF1A1A1A),
                  ),
                ),
                const SizedBox(height: 12),
                _accountAction(
                  Icons.luggage_outlined,
                  'My bookings',
                  'View your confirmed tour and hotel reservations.',
                  () => Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => const AccountRecordsScreen(),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                _accountAction(
                  Icons.favorite_border_rounded,
                  'Wishlists',
                  'Return to the destinations and tours you saved.',
                  () => Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) =>
                          const AccountRecordsScreen(wishlist: true),
                    ),
                  ),
                ),
                const SizedBox(height: 28),
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: ElevatedButton.icon(
                    onPressed: _handleLogout,
                    icon: const Icon(Icons.logout_rounded, size: 20),
                    label: const Text(
                      'Log out',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        letterSpacing: -0.2,
                      ),
                    ),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFFDC2626), // bold red
                      foregroundColor: Colors.white,
                      elevation: 0,
                      shadowColor: const Color(0x33DC2626),
                      shape: const StadiumBorder(),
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

  Widget _accountAction(
    IconData icon,
    String title,
    String copy,
    VoidCallback onTap,
  ) => Material(
    color: Colors.white,
    elevation: 2,
    shadowColor: const Color(0x0A0F172A),
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(22),
      side: const BorderSide(color: Color(0xFFE5E7EB)),
    ),
    clipBehavior: Clip.antiAlias,
    child: ListTile(
      minTileHeight: 78,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22)),
      contentPadding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
      leading: Container(
        width: 46,
        height: 46,
        decoration: const BoxDecoration(
          color: Color(0xFFEAF2FF),
          shape: BoxShape.circle,
        ),
        child: Icon(icon, color: const Color(0xFF003B95), size: 22),
      ),
      title: Text(
        title,
        style: const TextStyle(
          fontWeight: FontWeight.w600,
          fontSize: 15.5,
          color: Color(0xFF1A1A1A),
        ),
      ),
      subtitle: Text(
        copy,
        style: const TextStyle(color: Color(0xFF6B7280), fontSize: 13),
      ),
      trailing: Container(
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
      onTap: onTap,
    ),
  );

  InputDecoration _authInputDecoration(String hint, {Widget? suffixIcon}) =>
      InputDecoration(
        hintText: hint,
        hintStyle: const TextStyle(
          color: Color(0xFF6B7280),
          fontSize: 16,
          fontWeight: FontWeight.w400,
        ),
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 20,
          vertical: 18,
        ),
        suffixIcon: suffixIcon,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: Color(0xFFB0B8C4), width: 1.2),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: Color(0xFFB0B8C4), width: 1.2),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: Color(0xFF003B95), width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: Color(0xFFB3261E), width: 1.2),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(18),
          borderSide: const BorderSide(color: Color(0xFFB3261E), width: 2),
        ),
      );

  Widget _auth() => ColoredBox(
    color: Colors.white,
    child: LayoutBuilder(
      builder: (context, constraints) => SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 28, vertical: 32),
        child: ConstrainedBox(
          constraints: BoxConstraints(
            minHeight: (constraints.maxHeight - 64).clamp(0.0, double.infinity),
          ),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 400),
              child: Form(
                key: _form,
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Center(
                      child: SizedBox(
                        width: 74,
                        height: 74,
                        child: ColorFiltered(
                          colorFilter: const ColorFilter.mode(
                            Color(0xFF003B95),
                            BlendMode.srcIn,
                          ),
                          child: Image.asset(
                            'assets/logo1.png',
                            fit: BoxFit.contain,
                            filterQuality: FilterQuality.high,
                            semanticLabel: 'TravelGo logo',
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 22),
                    const Text(
                      'Log in or sign up',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        color: Color(0xFF1A1A1A),
                        fontSize: 25,
                        height: 1.2,
                        fontWeight: FontWeight.w700,
                        letterSpacing: -0.5,
                      ),
                    ),
                    const SizedBox(height: 30),
                    if (_isRegistering) ...[
                      _field(_nameController, 'Full name'),
                      const SizedBox(height: 14),
                    ],
                    _field(
                      _emailController,
                      'Email address',
                      keyboard: TextInputType.emailAddress,
                    ),
                    const SizedBox(height: 14),
                    TextFormField(
                      controller: _passwordController,
                      obscureText: !_showPassword,
                      style: const TextStyle(
                        fontSize: 16,
                        color: Color(0xFF1A1A1A),
                      ),
                      decoration: _authInputDecoration(
                        'Password',
                        suffixIcon: Padding(
                          padding: const EdgeInsets.only(right: 6),
                          child: IconButton(
                            tooltip: _showPassword
                                ? 'Hide password'
                                : 'Show password',
                            onPressed: () =>
                                setState(() => _showPassword = !_showPassword),
                            icon: Icon(
                              _showPassword
                                  ? Icons.visibility_off_outlined
                                  : Icons.visibility_outlined,
                              color: const Color(0xFF6B7280),
                            ),
                          ),
                        ),
                      ),
                      validator: (value) => value == null || value.isEmpty
                          ? 'Enter your password'
                          : _isRegistering && value.length < 8
                          ? 'Use at least 8 characters'
                          : null,
                    ),
                    const SizedBox(height: 20),
                    DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          colors: [Color(0xFF003B95), Color(0xFF006CE4)],
                        ),
                        borderRadius: BorderRadius.circular(999),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x29003B95),
                            blurRadius: 18,
                            offset: Offset(0, 8),
                          ),
                        ],
                      ),
                      child: ElevatedButton(
                        onPressed: _handleAuth,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: Colors.transparent,
                          shadowColor: Colors.transparent,
                          foregroundColor: Colors.white,
                          minimumSize: const Size.fromHeight(54),
                          shape: const StadiumBorder(),
                          textStyle: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        child: Text(
                          _isRegistering ? 'Create account' : 'Continue',
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    OutlinedButton(
                      onPressed: () =>
                          setState(() => _isRegistering = !_isRegistering),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: const Color(0xFF003B95),
                        side: const BorderSide(color: Color(0xFFD5DDE6)),
                        minimumSize: const Size.fromHeight(50),
                        shape: const StadiumBorder(),
                        textStyle: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      child: Text(
                        _isRegistering
                            ? 'Already have an account? Log in'
                            : 'Create a new account',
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
  );

  Widget _field(
    TextEditingController controller,
    String label, {
    TextInputType keyboard = TextInputType.text,
  }) => TextFormField(
    controller: controller,
    keyboardType: keyboard,
    style: const TextStyle(fontSize: 16, color: Color(0xFF1A1A1A)),
    decoration: _authInputDecoration(label),
    validator: (v) => v == null || v.trim().isEmpty ? 'Enter $label' : null,
  );
}
