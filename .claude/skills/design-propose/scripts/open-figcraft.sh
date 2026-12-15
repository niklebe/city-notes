#!/usr/bin/env bash
# @feature Design Review (public-visual-design)
# Opens FigCraft for design-propose with the control port the MCP server attaches to
# (figcraft-cli mcp --attach 7979), and the mockup of the change named, if there is one. It may read
# the whole repository (captures, CSS, mockups in OpenSpec changes) and write only design/ (the
# mockups, captures and exports) and design-review/.
#   open-figcraft.sh [change]
set -euo pipefail
repo=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
mkdir -p "$repo/design" "$repo/design-review"
file=()
[[ -n "${1:-}" && -f "$repo/design/$1.figcraft" ]] && file=("$repo/design/$1.figcraft")
exec figcraft --control "${FIGCRAFT_PORT:-7979}" \
  --automation-read-root "$repo" \
  --automation-write-root "$repo/design" \
  --automation-write-root "$repo/design-review" \
  "${file[@]}"
