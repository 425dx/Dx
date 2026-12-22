import 'package:material_ui/material_ui.dart';

import '../models.dart';

class DevicesPage extends StatelessWidget {
  const DevicesPage({super.key});

  IconData _iconFor(DeviceKind kind) {
    switch (kind) {
      case DeviceKind.camera:
        return Icons.videocam_outlined;
      case DeviceKind.gps:
        return Icons.gps_fixed;
      case DeviceKind.bluetooth:
        return Icons.bluetooth;
      case DeviceKind.rf:
        return Icons.sensors;
    }
  }

  @override
  Widget build(BuildContext context) {
    final ColorScheme colors = Theme.of(context).colorScheme;
    final int onlineCount = sampleDevices.where((Device d) => d.online).length;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: <Widget>[
        Row(
          children: <Widget>[
            Expanded(
              child: Text(
                '$onlineCount of ${sampleDevices.length} devices online',
                style: Theme.of(context).textTheme.titleMedium,
              ),
            ),
            const Chip(
              avatar: Icon(Icons.science_outlined, size: 18),
              label: Text('Sample devices'),
            ),
          ],
        ),
        const SizedBox(height: 8),
        for (final Device device in sampleDevices)
          Card(
            child: ListTile(
              leading: Icon(
                _iconFor(device.kind),
                color: device.online ? colors.primary : colors.outline,
              ),
              title: Text(device.name),
              subtitle: Text(
                '${device.kind.label} · ${device.kind.protocol}\n'
                'Last seen: ${device.lastSeen}',
              ),
              isThreeLine: true,
              trailing: Icon(
                Icons.circle,
                size: 12,
                color: device.online ? Colors.greenAccent : colors.outline,
              ),
              onTap: () => _showDeviceSheet(context, device),
            ),
          ),
        const SizedBox(height: 8),
        Text(
          'Sample data. Connect real camera streams and tracker sources in a '
          'device build.',
          style: Theme.of(context).textTheme.bodySmall,
        ),
      ],
    );
  }

  void _showDeviceSheet(BuildContext context, Device device) {
    final ThemeData theme = Theme.of(context);
    showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      isScrollControlled: true,
      builder: (BuildContext context) {
        final String? battery = device.batteryPercent == null
            ? null
            : '${device.batteryPercent}%';
        return SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(device.name, style: theme.textTheme.titleLarge),
                const SizedBox(height: 4),
                Text(
                  '${device.kind.label} · ${device.kind.protocol}',
                  style: theme.textTheme.bodySmall,
                ),
                if (device.kind == DeviceKind.camera) ...<Widget>[
                  const SizedBox(height: 16),
                  AspectRatio(
                    aspectRatio: 16 / 9,
                    child: Container(
                      decoration: BoxDecoration(
                        color: Colors.black,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      alignment: Alignment.center,
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: <Widget>[
                          Icon(
                            Icons.videocam_off_outlined,
                            size: 36,
                            color: theme.colorScheme.outline,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            'Live video is not connected.\n'
                            'Add an RTSP player on a device build.',
                            textAlign: TextAlign.center,
                            style: theme.textTheme.bodySmall,
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 16),
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: const Text('Address'),
                  subtitle: Text(device.address),
                ),
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: const Text('Status'),
                  subtitle: Text(device.online ? 'Online' : 'Offline'),
                ),
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  dense: true,
                  title: const Text('Last seen'),
                  subtitle: Text(device.lastSeen),
                ),
                if (battery != null)
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    dense: true,
                    title: const Text('Battery'),
                    subtitle: Text(battery),
                  ),
              ],
            ),
          ),
        );
      },
    );
  }
}
