#!/usr/bin/env bash
# Start the Vite dev server. Ctrl+C stops it.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"

command -v pnpm >/dev/null || { echo "error: 'pnpm' not found" >&2; exit 1; }

cd "$root/apps/web"
exec pnpm dev
