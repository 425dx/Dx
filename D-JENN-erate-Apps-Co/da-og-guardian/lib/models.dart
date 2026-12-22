enum DeviceKind {
  camera('Camera', 'RTSP / ONVIF'),
  gps('GPS tracker', 'GPS'),
  bluetooth('Bluetooth', 'BLE'),
  rf('RF sensor', 'RF');

  const DeviceKind(this.label, this.protocol);

  final String label;
  final String protocol;
}

class Device {
  const Device({
    required this.id,
    required this.name,
    required this.kind,
    required this.address,
    required this.online,
    required this.lastSeen,
    this.batteryPercent,
  });

  final String id;
  final String name;
  final DeviceKind kind;
  final String address;
  final bool online;
  final String lastSeen;
  final int? batteryPercent;
}

/// Sample devices shown until real sources are connected.
const List<Device> sampleDevices = <Device>[
  Device(
    id: 'cam-front',
    name: 'Front door cam',
    kind: DeviceKind.camera,
    address: 'rtsp://192.168.1.20:554/live',
    online: true,
    lastSeen: 'Just now',
  ),
  Device(
    id: 'cam-garage',
    name: 'Garage cam',
    kind: DeviceKind.camera,
    address: 'rtsp://192.168.1.21:554/live',
    online: false,
    lastSeen: '3 hours ago',
  ),
  Device(
    id: 'gps-car',
    name: 'Car GPS tracker',
    kind: DeviceKind.gps,
    address: 'tracker OG-GPS-0142',
    online: true,
    lastSeen: 'Just now',
    batteryPercent: 78,
  ),
  Device(
    id: 'ble-collar',
    name: 'Dog collar beacon',
    kind: DeviceKind.bluetooth,
    address: 'MAC 4C:11:AE:3F:01:9B',
    online: true,
    lastSeen: 'Just now',
    batteryPercent: 41,
  ),
  Device(
    id: 'rf-gate',
    name: 'Gate sensor',
    kind: DeviceKind.rf,
    address: '433.92 MHz',
    online: false,
    lastSeen: 'Yesterday',
  ),
];
