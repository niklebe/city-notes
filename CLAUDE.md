# Rediculous Athens

A public, comedic gallery of everyday infrastructure problems in Athens city centre (the name is spelled this way on purpose). The Owner photographs problems on a phone. A worker classifies each photo with a vision LLM and writes a bilingual (Greek/English) Caption and Joke. Viewers browse the results as a photo wall and a map. Map and visualisation quality is a first-class goal.

**Status: planning done, no code yet.** Planning ran as GitHub wayfinder tickets, copied into `docs/wayfinder/`; new work runs on OpenSpec.

## Planned stack
Decided in `docs/adr/` and `docs/wayfinder/`; nothing is installed yet.
- **Web**: Next.js PWA (Owner upload + public list/map), self-hosted on Coolify (Docker)
- **Worker**: BullMQ on Redis (AOF, `noeviction`); Postgres status is the truth, jobs are disposable (ADR 0003)
- **Database**: Postgres + PostGIS as the single system of record (ADR 0002)
- **Images**: external S3-compatible bucket, fixed WebP variants
- **Map**: MapLibre GL via react-map-gl, OpenFreeMap basemap
- **Analysis**: Claude API `claude-sonnet-5-5`, one structured-output vision call per Sighting behind a provider-agnostic adapter; contract in `docs/spec/analysis-prompt-contract.md` (ADR 0005)

## Where knowledge lives
- `GLOSSARY.md`: domain terms. Use them, and avoid the synonyms each entry lists.
- `docs/adr/`: lasting decisions. Flag any contradiction explicitly instead of overriding silently.
- `docs/spec/analysis-prompt-contract.md`: the binding Analysis call contract.
- `docs/wayfinder/`: pre-OpenSpec research and decisions. `README.md` is the index and lists open questions (tickets 12–15).
- `openspec/specs/`: how the app behaves (the source of truth once changes are archived). Artifact rules live in `openspec/config.yaml`.
- `docs/landing-page-copy.md`: the Owner's draft landing text, kept verbatim.
- `docs/prototypes/`: throwaway prototypes kept for reference (`ui-direction.html`: the list/map UI direction; the Owner chose variant C).

## Code navigation: graphify first
Once `graphify-out/` exists, it holds a knowledge graph of the repo. Use it to keep token use low.
- Start every codebase question with `graphify query "<question>"`, then narrow with `graphify explain "<concept>"`, `graphify path "<A>" "<B>"`, or `graphify section "<heading>"` for a Markdown section. Read raw files only at the lines the graph located. Put this rule in every subagent prompt that explores code.
- Read `graphify-out/GRAPH_REPORT.md` only for architecture review.
- After changing code, run `graphify update .`. The large `graph.json` diff it produces is expected.
- No graph yet (docs-only repo): build the first one with `/graphify .` once code lands. Until then, use plain search.

## Development workflow: OpenSpec
All new or changed behaviour starts as a change under `openspec/changes/`:
1. **Shape**: `openspec-explore` to think through an open question (e.g. a wayfinder ticket 12–15), then `openspec-propose` to write the proposal, design, delta specs and tasks. Revise with `openspec-update-change`.
2. **Build**: `openspec-apply-change`.
3. **Check**: `openspec-verify-change`.
4. **Close**: `openspec-archive-change` folds the delta specs into `openspec/specs/`. Use `openspec-sync-specs` to sync without archiving.

Use the `openspec` skill when unsure where a change stands or what comes next. Once `openspec-verify-change` passes, archive the change and commit the archive and synced specs without waiting to be asked.

A decision that outlives one change also gets an ADR in `docs/adr/` (short, numbered, one paragraph: the decision, the alternatives rejected, the cost). A new domain term goes in `GLOSSARY.md`.

## Git workflow
- Commit directly to `main`: OpenSpec planning, implementation and archives alike. Don't open pull requests unless asked.
- For parallel work, an `openspec-apply-change` may run in a worktree (`git worktree add ../city-notes-<change> -b <change> main`). Merge it back into `main` locally and remove the worktree afterwards.

## Finishing a task
Always, without waiting to be asked:
- Commit the work with a clear message.
- Check the `@feature` tags on every file the task touched.
- Delete temp files, merged or throwaway local and remote branches (including `research/*`) and stale worktrees.
- Recommend the next step: the next OpenSpec skill for the open change, or the open question to explore next.

## Feature tags
Every code file you create or edit carries one `@feature` comment line per feature it serves, so all code for a feature is one grep away (`grep -rn "@feature Sighting upload" .`).
- Format, in the file's top comment: `// @feature Sighting upload (upload-sightings)`. The name is a Title Case feature name: reuse an existing one (grep `@feature` first), use `GLOSSARY.md` terms, and follow it with the OpenSpec capability (the folder under `openspec/specs/`).
- Shared code lists every feature that uses it. When new work reuses a file, add that work's tag to the file.
- Files that cannot hold comments (JSON, generated) are exempt.

## Tool docs
- For every dev tool, library or service you use (Next.js, MapLibre, BullMQ, Coolify, PostGIS, the vision LLM API, etc.), search for its LLM-specific docs (`llms.txt` / `llms-full.txt`, "docs for AI" pages, MCP docs servers) before relying on memory.
- Download what you find into `docs/vendor/<tool>/`, with the source URL and fetch date at the top of each file, and add a pointer to it in the index below.
- Read the local copy first when working with that tool.

### Vendored docs index

<!-- one line per tool: - [<tool>](docs/vendor/<tool>/) — what it covers, version -->

- [Anthropic Claude API](docs/vendor/anthropic/) — vision, structured outputs, multilingual support, models, pricing, errors, rate limits, batch, TypeScript SDK; fetched 2026-10-11 from platform.claude.com (`llms-index.md` lists every other page as a `.md` URL to fetch on demand)
