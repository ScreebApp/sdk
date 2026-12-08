#!/usr/bin/env bash
# Puts the Screeb.xcframework of the iOS SDK version in sdk-versions.json into <dir>.
# Uses gh: anonymous api.github.com calls are rate-limited on shared runners.
set -euo pipefail

dest="${1:?usage: fetch-ios-sdk.sh <dir>}"
root="$(cd "$(dirname "$0")/.." && pwd)"
version="$(node -p "require('$root/sdk-versions.json').native.ios")"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

gh release download "$version" --repo ScreebApp/sdk-ios-public --pattern Screeb.zip --dir "$tmp"
unzip -q "$tmp/Screeb.zip" -d "$tmp"
mkdir -p "$dest"
rm -rf "$dest/Screeb.xcframework"
mv "$tmp/Screeb.xcframework" "$dest/"
echo "Screeb.xcframework $version in $dest"
