#!/usr/bin/env bash
# Start the API (with reload) and the Vite dev server together. Ctrl+C stops both.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"

for tool in uv pnpm; do
  command -v "$tool" >/dev/null || { echo "error: '$tool' not found (see CONTRIBUTING.md)" >&2; exit 1; }
done

trap 'kill 0' EXIT

(cd "$root/apps/server" && uv run uvicorn doky.main:create_app --factory --reload --port 4321) &
(cd "$root/apps/web" && pnpm dev) &

wait
