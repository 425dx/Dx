import 'package:material_ui/material_ui.dart';

import '../models.dart';

class WalletsPage extends StatefulWidget {
  const WalletsPage({
    super.key,
    required this.wallets,
    required this.onAdd,
    required this.onRemove,
  });

  final List<Wallet> wallets;
  final void Function(Wallet wallet) onAdd;
  final void Function(int index) onRemove;

  @override
  State<WalletsPage> createState() => _WalletsPageState();
}

class _WalletsPageState extends State<WalletsPage> {
  final TextEditingController _labelController = TextEditingController();
  final TextEditingController _addressController = TextEditingController();
  String? _error;

  @override
  void dispose() {
    _labelController.dispose();
    _addressController.dispose();
    super.dispose();
  }

  void _submit() {
    final String label = _labelController.text.trim();
    final String address = _addressController.text.trim();
    if (label.isEmpty) {
      setState(() => _error = 'Add a label, for example "Pool payout".');
      return;
    }
    if (!isValidBitcoinAddress(address)) {
      setState(() => _error = 'That is not a valid Bitcoin address.');
      return;
    }
    widget.onAdd(Wallet(label: label, address: address));
    _labelController.clear();
    _addressController.clear();
    setState(() => _error = null);
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: <Widget>[
        Text('Wallets', style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: 4),
        Text(
          'Keep your public addresses in one place. '
          'This app never asks for a private key or seed phrase.',
          style: Theme.of(context).textTheme.bodySmall,
        ),
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                TextField(
                  controller: _labelController,
                  decoration: const InputDecoration(
                    labelText: 'Label',
                    hintText: 'Pool payout',
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _addressController,
                  autocorrect: false,
                  enableSuggestions: false,
                  decoration: const InputDecoration(
                    labelText: 'Public address',
                    hintText: 'bc1...',
                    border: OutlineInputBorder(),
                  ),
                ),
                if (_error != null) ...<Widget>[
                  const SizedBox(height: 8),
                  Text(
                    _error!,
                    style: TextStyle(color: Theme.of(context).colorScheme.error),
                  ),
                ],
                const SizedBox(height: 12),
                FilledButton.icon(
                  onPressed: _submit,
                  icon: const Icon(Icons.add),
                  label: const Text('Add wallet'),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        if (widget.wallets.isEmpty)
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 24),
            child: Center(child: Text('No wallets yet. Add one above.')),
          ),
        for (int i = 0; i < widget.wallets.length; i++)
          Card(
            child: ListTile(
              leading: const Icon(Icons.account_balance_wallet_outlined),
              title: Text(widget.wallets[i].label),
              subtitle: Text(widget.wallets[i].shortAddress),
              trailing: IconButton(
                tooltip: 'Remove',
                icon: const Icon(Icons.delete_outline),
                onPressed: () => widget.onRemove(i),
              ),
            ),
          ),
      ],
    );
  }
}
