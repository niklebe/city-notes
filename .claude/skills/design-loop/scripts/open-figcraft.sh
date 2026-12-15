#!/usr/bin/env bash
# @feature Design Review (public-visual-design)
# Opens FigCraft for the design loop with the control port the MCP server attaches to
# (figcraft-cli mcp --attach 7979). It may read the whole repository (captures, CSS) and write
# only design/ (the living file, exports) and design-review/ (captures).
set -euo pipefail
repo=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
mkdir -p "$repo/design" "$repo/design-review"
file=()
[[ -f "$repo/design/city-notes.figcraft" ]] && file=("$repo/design/city-notes.figcraft")
exec figcraft --control "${FIGCRAFT_PORT:-7979}" \
  --automation-read-root "$repo" \
  --automation-write-root "$repo/design" \
  --automation-write-root "$repo/design-review" \
  "${file[@]}"
