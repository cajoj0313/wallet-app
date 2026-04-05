#!/usr/bin/env zsh
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
IOS_DIR="$ROOT_DIR/ios"

echo "[check-ios-env] Xcode"
xcodebuild -version
echo

echo "[check-ios-env] Installed SDKs"
xcodebuild -showsdks
echo

echo "[check-ios-env] Available simulator runtimes"
xcrun simctl list runtimes
echo

echo "[check-ios-env] Available simulator devices"
xcrun simctl list devices available
echo

echo "[check-ios-env] Workspace schemes"
if [ -d "$IOS_DIR/MyPocketNative.xcworkspace" ]; then
  xcodebuild -list -workspace "$IOS_DIR/MyPocketNative.xcworkspace"
else
  echo "MyPocketNative.xcworkspace not found"
fi
echo

echo "[check-ios-env] Pods status"
if [ -d "$IOS_DIR/Pods" ]; then
  echo "Pods directory exists"
else
  echo "Pods directory missing"
fi

if [ -f "$ROOT_DIR/Podfile.lock" ]; then
  echo "Podfile.lock exists at project root"
fi

if [ -f "$IOS_DIR/Podfile.lock" ]; then
  echo "Podfile.lock exists in ios/"
fi
