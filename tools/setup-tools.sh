#!/usr/bin/env bash
# Installs every tool needed to build, preview and verify all app types in this repo.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
COMPANY="$ROOT/D-JENN-erate-Apps-Co"

echo "==> 1/5 Flutter 3.50.4 (pinned in D-JENN-erate-Apps-Co/.flutter-version)"
"$COMPANY/scripts/install-flutter.sh"

echo "==> 2/5 Tool packages (Playwright)"
(cd "$ROOT/tools" && npm install --no-audit --no-fund)

echo "==> 3/5 App packages"
(cd "$COMPANY/x-act-le" && npm install --no-audit --no-fund)
(cd "$COMPANY/dead-ass-extension" && npm install --no-audit --no-fund)

echo "==> 4/5 Chromium for Playwright (needed to verify the Chrome extension)"
(cd "$ROOT/tools" && npx playwright install chromium)

echo "==> 5/5 Building all apps for the preview hub"
node "$ROOT/tools/build-all.mjs"

echo
echo "Done. Start the preview hub:"
echo "  node tools/hub/server.mjs"
echo "Then open http://localhost:3000 on this machine, or the network link it prints on dev.1, dev.2 and the host desktop."
echo "Verify all apps:  cd tools && npm run verify"
echo
echo "Linux note: if Chromium cannot start because of missing OS libraries, run:"
echo "  cd tools && sudo npx playwright install-deps chromium"
