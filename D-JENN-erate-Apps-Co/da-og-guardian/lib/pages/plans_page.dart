import 'package:material_ui/material_ui.dart';

class PlansPage extends StatelessWidget {
  const PlansPage({super.key});

  @override
  Widget build(BuildContext context) {
    final ColorScheme colors = Theme.of(context).colorScheme;
    return ListView(
      padding: const EdgeInsets.all(16),
      children: <Widget>[
        Text('Plans', style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 12),
        const Card(
          child: Padding(
            padding: EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text('Free', style: TextStyle(fontWeight: FontWeight.w700)),
                SizedBox(height: 8),
                Text('One device at a time'),
                Text('Local device list'),
                Text('Basic status and last seen'),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                const Text(
                  'Premium',
                  style: TextStyle(fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 8),
                const Text('All cameras and trackers together'),
                const Text('Device history'),
                const Text('Alerts when a device goes offline'),
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton(
                    onPressed: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text('Billing is not set up yet.'),
                        ),
                      );
                    },
                    child: const Text('Upgrade'),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Text(
          'Billing is not connected in this starter. Add a payment provider '
          'on your server before you charge users. This app stores no bank '
          'details.',
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: colors.outline,
              ),
        ),
      ],
    );
  }
}
