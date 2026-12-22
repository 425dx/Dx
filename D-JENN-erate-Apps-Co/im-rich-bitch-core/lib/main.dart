import 'package:material_ui/material_ui.dart';

import 'models.dart';
import 'pages/about_page.dart';
import 'pages/dashboard_page.dart';
import 'pages/wallets_page.dart';
import 'widgets/brand_splash.dart';

void main() {
  runApp(const ImRichApp());
}

class ImRichApp extends StatelessWidget {
  const ImRichApp({super.key});

  @override
  Widget build(BuildContext context) {
    const seed = Color(0xFFF7931A);
    return MaterialApp(
      title: 'I.M R.I.C.H Bit.C.H',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: seed,
          brightness: Brightness.dark,
        ),
        useMaterial3: true,
      ),
      home: const BrandGate(
        appName: 'I.M R.I.C.H Bit.C.H',
        child: HomeShell(),
      ),
    );
  }
}

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  final List<Wallet> _wallets = <Wallet>[];
  int _tab = 0;

  void _addWallet(Wallet wallet) {
    setState(() => _wallets.add(wallet));
  }

  void _removeWallet(int index) {
    setState(() => _wallets.removeAt(index));
  }

  @override
  Widget build(BuildContext context) {
    final Wallet? activeWallet = _wallets.isEmpty ? null : _wallets.last;
    final List<Widget> pages = <Widget>[
      DashboardPage(wallet: activeWallet),
      WalletsPage(
        wallets: _wallets,
        onAdd: _addWallet,
        onRemove: _removeWallet,
      ),
      const AboutPage(),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text('I.M R.I.C.H Bit.C.H'),
        centerTitle: false,
      ),
      body: IndexedStack(index: _tab, children: pages),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (int index) => setState(() => _tab = index),
        destinations: const <NavigationDestination>[
          NavigationDestination(
            icon: Icon(Icons.speed_outlined),
            selectedIcon: Icon(Icons.speed),
            label: 'Dashboard',
          ),
          NavigationDestination(
            icon: Icon(Icons.account_balance_wallet_outlined),
            selectedIcon: Icon(Icons.account_balance_wallet),
            label: 'Wallets',
          ),
          NavigationDestination(
            icon: Icon(Icons.info_outline),
            selectedIcon: Icon(Icons.info),
            label: 'About',
          ),
        ],
      ),
    );
  }
}
