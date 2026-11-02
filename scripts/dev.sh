#!/usr/bin/env bash
# Start the API (with reload) and the Vite dev server together. Ctrl+C stops both.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"

command -v pnpm >/dev/null || { echo "error: 'pnpm' not found" >&2; exit 1; }

trap 'kill 0' EXIT

(cd "$root/apps/server" && pnpm dev) &
(cd "$root/apps/web" && pnpm dev) &

wait
