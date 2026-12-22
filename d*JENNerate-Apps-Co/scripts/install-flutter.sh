#!/usr/bin/env bash
# Installs the Flutter version pinned in .flutter-version into .flutter-sdk/.
set -euo pipefail

PARENT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION="$(tr -d '[:space:]' < "$PARENT_DIR/.flutter-version")"
SDK_DIR="$PARENT_DIR/.flutter-sdk"
ARCHIVE="flutter_linux_${VERSION}-stable.tar.xz"
URL="https://storage.googleapis.com/flutter_infra_release/releases/stable/linux/${ARCHIVE}"

if [ -x "$SDK_DIR/bin/flutter" ] && "$SDK_DIR/bin/flutter" --version 2>/dev/null | grep -q "Flutter ${VERSION} "; then
  echo "Flutter ${VERSION} is already installed at ${SDK_DIR}"
  exit 0
fi

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

echo "Downloading Flutter ${VERSION}..."
curl -fsSL --retry 3 -o "$TMP_DIR/$ARCHIVE" "$URL"

echo "Extracting..."
tar -xJf "$TMP_DIR/$ARCHIVE" -C "$TMP_DIR"

rm -rf "$SDK_DIR"
mv "$TMP_DIR/flutter" "$SDK_DIR"

echo "Installed Flutter ${VERSION} at ${SDK_DIR}"
"$SDK_DIR/bin/flutter" --version
