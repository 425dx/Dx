import 'dart:async';

import 'package:flutter/services.dart' show rootBundle;
import 'package:material_ui/material_ui.dart';
import 'package:video_player/video_player.dart';

/// Shows the company brand screen first, then fades into [child].
class BrandGate extends StatefulWidget {
  const BrandGate({super.key, required this.appName, required this.child});

  final String appName;
  final Widget child;

  @override
  State<BrandGate> createState() => _BrandGateState();
}

class _BrandGateState extends State<BrandGate> {
  static const Duration _imageDuration = Duration(milliseconds: 2400);
  static const Duration _maxVideoDuration = Duration(seconds: 12);

  bool _done = false;
  bool _loading = true;
  VideoPlayerController? _video;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _start();
  }

  Future<void> _start() async {
    // Use the company intro video when it is bundled; otherwise show the logo or mark screen.
    try {
      await rootBundle.load('assets/brand/intro.mp4');
    } catch (_) {
      _showFallback();
      return;
    }
    if (!mounted) return;
    _timer = Timer(const Duration(seconds: 6), _onLoadTimeout);

    final VideoPlayerController controller =
        VideoPlayerController.asset('assets/brand/intro.mp4');
    try {
      await controller.initialize();
      await controller.setVolume(0);
      if (!mounted || _done) {
        controller.dispose();
        return;
      }
      _video = controller;
      controller.addListener(_checkVideoEnd);
      _timer?.cancel();
      _timer = Timer(_maxVideoDuration, _finish);
      setState(() => _loading = false);
      try {
        await controller.play();
      } catch (_) {
        _timer?.cancel();
        _timer = Timer(const Duration(milliseconds: 1500), _finish);
      }
    } catch (_) {
      controller.dispose();
      _showFallback();
    }
  }

  void _showFallback() {
    if (!mounted || _done) return;
    _timer?.cancel();
    _timer = Timer(_imageDuration, _finish);
    setState(() => _loading = false);
  }

  void _onLoadTimeout() {
    if (!_loading || _done) return;
    _showFallback();
  }

  void _checkVideoEnd() {
    final VideoPlayerController? video = _video;
    if (video == null) return;
    final VideoPlayerValue value = video.value;
    if (value.isInitialized &&
        value.duration > Duration.zero &&
        value.position >= value.duration) {
      _finish();
    }
  }

  void _finish() {
    _timer?.cancel();
    _timer = null;
    if (!mounted || _done) return;
    setState(() => _done = true);
  }

  @override
  void dispose() {
    _timer?.cancel();
    _video?.removeListener(_checkVideoEnd);
    _video?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedSwitcher(
      duration: const Duration(milliseconds: 450),
      child: _done
          ? KeyedSubtree(key: const ValueKey<String>('app'), child: widget.child)
          : BrandSplash(
              key: const ValueKey<String>('splash'),
              appName: widget.appName,
              video: _video,
              loading: _loading,
              onTap: _finish,
            ),
    );
  }
}

class BrandSplash extends StatefulWidget {
  const BrandSplash({
    super.key,
    required this.appName,
    required this.onTap,
    this.video,
    this.loading = false,
  });

  final String appName;
  final VoidCallback onTap;
  final VideoPlayerController? video;
  final bool loading;

  @override
  State<BrandSplash> createState() => _BrandSplashState();
}

class _BrandSplashState extends State<BrandSplash>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _fade;
  late final Animation<double> _scale;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    )..forward();
    _fade = CurvedAnimation(parent: _controller, curve: Curves.easeOut);
    _scale = Tween<double>(begin: 0.86, end: 1).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeOutBack),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Widget _media() {
    final VideoPlayerController? video = widget.video;
    if (video != null && video.value.isInitialized) {
      return ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 360, maxHeight: 360),
        child: AspectRatio(
          aspectRatio: video.value.aspectRatio,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(18),
            child: VideoPlayer(video),
          ),
        ),
      );
    }
    return Image.asset(
      'assets/brand/logo.png',
      height: 110,
      fit: BoxFit.contain,
      errorBuilder: (
        BuildContext context,
        Object error,
        StackTrace? stackTrace,
      ) =>
          const _BrandMark(),
    );
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: widget.onTap,
      child: Material(
        color: const Color(0xFF0B0F17),
        child: Center(
          child: widget.loading
              ? const SizedBox.shrink()
              : FadeTransition(
                  opacity: _fade,
                  child: ScaleTransition(
                    scale: _scale,
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: <Widget>[
                        _media(),
                        const SizedBox(height: 22),
                        const Text(
                          'D*JENNerate APPS.Co',
                          style: TextStyle(
                            color: Color(0xFFE8EDF5),
                            fontSize: 20,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 0.3,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          widget.appName,
                          style: const TextStyle(
                            color: Color(0xFF94A3B8),
                            fontSize: 13,
                            letterSpacing: 1.2,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
        ),
      ),
    );
  }
}

class _BrandMark extends StatelessWidget {
  const _BrandMark();

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 88,
      height: 88,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(24),
        gradient: const LinearGradient(
          colors: <Color>[Color(0xFFF7931A), Color(0xFFFB7185)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        boxShadow: const <BoxShadow>[
          BoxShadow(color: Color(0x55F7931A), blurRadius: 32, spreadRadius: 2),
        ],
      ),
      alignment: Alignment.center,
      child: const Text(
        'DJ',
        style: TextStyle(
          color: Color(0xFF10141A),
          fontSize: 32,
          fontWeight: FontWeight.w800,
        ),
      ),
    );
  }
}
