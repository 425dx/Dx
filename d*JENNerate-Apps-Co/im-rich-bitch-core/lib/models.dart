class Wallet {
  const Wallet({required this.label, required this.address});

  final String label;
  final String address;

  String get shortAddress {
    if (address.length <= 14) return address;
    return '${address.substring(0, 8)}...${address.substring(address.length - 6)}';
  }
}

class MiningStats {
  const MiningStats({
    required this.hashrateMhs,
    required this.acceptedShares,
    required this.rejectedShares,
    required this.uptime,
  });

  final double hashrateMhs;
  final int acceptedShares;
  final int rejectedShares;
  final Duration uptime;
}

/// Sample values shown until a pool source is connected.
class MiningSample {
  static const MiningStats stats = MiningStats(
    hashrateMhs: 84.2,
    acceptedShares: 1204,
    rejectedShares: 3,
    uptime: Duration(days: 14, hours: 6),
  );

  static const List<double> hashrateHistory = <double>[
    71.4, 76.8, 74.1, 80.5, 79.2, 83.6, 81.9, 85.4, 82.7, 86.1, 84.8, 84.2,
  ];
}

/// Checks the public format of a Bitcoin address.
bool isValidBitcoinAddress(String value) {
  final address = value.trim();
  if (address.startsWith('bc1')) {
    return RegExp(r'^bc1[02-9ac-hj-np-z]{11,71}$').hasMatch(address);
  }
  if (address.startsWith('1') || address.startsWith('3')) {
    return RegExp(r'^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$').hasMatch(address);
  }
  return false;
}
