import 'package:material_ui/material_ui.dart';

class AboutPage extends StatelessWidget {
  const AboutPage({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: const <Widget>[
        Text('About this starter', style: TextStyle(fontSize: 22)),
        SizedBox(height: 12),
        Card(
          child: Padding(
            padding: EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text('App fee', style: TextStyle(fontWeight: FontWeight.w600)),
                SizedBox(height: 4),
                Text('0%'),
                SizedBox(height: 8),
                Text(
                  'This app does not take a cut of anything. It has no wallet '
                  'keys and it cannot move coins.',
                ),
              ],
            ),
          ),
        ),
        SizedBox(height: 12),
        Card(
          child: Padding(
            padding: EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                Text(
                  'What it does',
                  style: TextStyle(fontWeight: FontWeight.w600),
                ),
                SizedBox(height: 8),
                Text('Shows your mining hashrate, shares and uptime.'),
                Text('Keeps a list of your own public wallet addresses.'),
                SizedBox(height: 12),
                Text(
                  'What it does not do',
                  style: TextStyle(fontWeight: FontWeight.w600),
                ),
                SizedBox(height: 8),
                Text('It does not watch or change other people\'s transactions.'),
                Text('It does not ask for a seed phrase or private key.'),
                Text('It does not send coins anywhere.'),
              ],
            ),
          ),
        ),
        SizedBox(height: 12),
        Text('Version 0.1.0', style: TextStyle(fontSize: 12)),
      ],
    );
  }
}
