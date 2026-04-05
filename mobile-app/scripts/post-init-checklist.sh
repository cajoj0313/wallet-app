#!/usr/bin/env zsh
set -e

cd "$(dirname "$0")/.."

echo "[post-init-checklist] Check the following items manually:"
echo "1. ios/ exists"
echo "2. package.json dependencies are preserved"
echo "3. babel.config.js still contains module-resolver alias for @"
echo "4. App.tsx and src/ are still current"
echo "5. npm install completed"
echo "6. cd ios && pod install completed"
echo "7. Xcode can open ios/MyPocket.xcworkspace"
