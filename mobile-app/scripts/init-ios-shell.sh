#!/usr/bin/env zsh
set -e

APP_NAME="MyPocketNative"
RN_VERSION="0.76.1"
CLI_VERSION="15.1.3"

cd "$(dirname "$0")/.."

echo "[init-ios-shell] This script creates a temporary React Native shell project."
echo "[init-ios-shell] It does not overwrite current src/ files."

if [ -d ".rn-shell-tmp" ]; then
  echo "[init-ios-shell] .rn-shell-tmp already exists, remove it first if you want a clean re-init."
  exit 1
fi

npx @react-native-community/cli@"$CLI_VERSION" init "$APP_NAME" --version "$RN_VERSION" --skip-install
mv "$APP_NAME" .rn-shell-tmp

echo "[init-ios-shell] Temporary RN shell created at mobile-app/.rn-shell-tmp"
echo "[init-ios-shell] Next step:"
echo "  1. Copy .rn-shell-tmp/ios to ./ios"
echo "  2. Copy .rn-shell-tmp/android to ./android if needed later"
echo "  3. Merge package.json differences carefully"
echo "  4. Run npm install && npm run pods"
