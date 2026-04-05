#!/usr/bin/env zsh
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "[check-local-stack] MySQL"
if /opt/homebrew/opt/mysql@8.0/bin/mysqladmin -uroot -pabc123456 -h127.0.0.1 -P3306 ping >/dev/null 2>&1; then
  echo "MySQL is alive"
else
  echo "MySQL is not reachable on 127.0.0.1:3306"
fi
echo

echo "[check-local-stack] API health"
if curl -fsS http://127.0.0.1:8080/api/health >/dev/null 2>&1; then
  curl -s http://127.0.0.1:8080/api/health
else
  echo "api-server is not responding on http://127.0.0.1:8080/api/health"
fi
echo

echo "[check-local-stack] Demo login"
if curl -fsS -X POST http://127.0.0.1:8080/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"123456"}' >/dev/null 2>&1; then
  curl -s -X POST http://127.0.0.1:8080/api/v1/auth/login \
    -H 'Content-Type: application/json' \
    -d '{"username":"demo","password":"123456"}'
else
  echo "demo login check failed"
fi
echo

echo "[check-local-stack] mobile-app lint"
cd "$ROOT_DIR/mobile-app"
npm run lint
echo

echo "[check-local-stack] iOS env"
./scripts/check-ios-env.sh
