#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."

# test:activity --experimental-sqlite kullanır; Node 22+ ister.
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "HATA: Node $(node -v) yetersiz; test:activity için Node 22+ gerekir (örnek: nvm use 24)." >&2
  exit 1
fi

npm run lint
npm run test:activity
npm run build
