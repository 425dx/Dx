import 'package:material_ui/material_ui.dart';

import 'pages/devices_page.dart';
import 'pages/plans_page.dart';
import 'widgets/brand_splash.dart';

void main() {
  runApp(const DaOgApp());
}

class DaOgApp extends StatelessWidget {
  const DaOgApp({super.key});

  @override
  Widget build(BuildContext context) {
    const seed = Color(0xFF0EA5A4);
    return MaterialApp(
      title: 'Da OG',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: seed,
          brightness: Brightness.dark,
        ),
        useMaterial3: true,
      ),
      home: const BrandGate(appName: 'Da OG', child: HomeShell()),
    );
  }
}

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tab = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Da OG'),
        centerTitle: false,
      ),
      body: IndexedStack(
        index: _tab,
        children: const <Widget>[
          DevicesPage(),
          PlansPage(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (int index) => setState(() => _tab = index),
        destinations: const <NavigationDestination>[
          NavigationDestination(
            icon: Icon(Icons.devices_outlined),
            selectedIcon: Icon(Icons.devices),
            label: 'Devices',
          ),
          NavigationDestination(
            icon: Icon(Icons.workspace_premium_outlined),
            selectedIcon: Icon(Icons.workspace_premium),
            label: 'Plans',
          ),
        ],
      ),
    );
  }
}
