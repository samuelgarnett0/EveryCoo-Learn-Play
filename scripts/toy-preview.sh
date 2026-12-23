#!/usr/bin/env bash
# Build the web app with the 3D test build's pictures laid over it (what the "toy" Android build shows), into dist/.
set -euo pipefail
cd "$(dirname "$0")/.."
npx vite build >/dev/null
cp -r android/app/src/toy/assets/public/. dist/
echo "dist/ now has the 3D pictures: npx vite preview"
