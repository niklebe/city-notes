#!/usr/bin/env bash
# @feature Dev tooling
# PreToolUse(Bash) hook: when the agent is about to grep/rg/find the repo,
# remind it to try the graphify knowledge graph first. Never blocks the command.
# (graphify's own hook matches Glob|Grep, which Claude Code 2.1.117+ no longer has.)
set -u
cmd=$(jq -r '.tool_input.command // empty' 2>/dev/null) || exit 0
[ -n "$cmd" ] || exit 0
[ -f graphify-out/graph.json ] || exit 0
case "$cmd" in *graphify*) exit 0 ;; esac
if printf '%s' "$cmd" | grep -Eq '(^|[;&|[:space:]])(grep|egrep|rg|ag|find)[[:space:]]'; then
  jq -n '{hookSpecificOutput:{hookEventName:"PreToolUse",additionalContext:"graphify: a knowledge graph of this repo exists. For \"where is X / what calls Y / how does Z work\" questions run `graphify query \"<question>\"`, `graphify explain \"<concept>\"` or `graphify path \"<A>\" \"<B>\"` first, then read files only at the lines it points to. Plain grep is fine for exact-string lookups."}}'
fi
exit 0
