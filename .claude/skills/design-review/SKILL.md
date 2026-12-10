---
name: design-review
description: Review the built city-notes interface for design flaws across widths, themes and Site Languages, propose fixes as FigCraft mockups, and check a built fix against its approved mockup. Use when the Owner asks for a design review, a UI or visual audit, "what looks wrong", mockups or alternatives for a screen, or to compare a built screen with a mockup. Modes - review [screens], mockup <finding ids>, verify <change or finding>. Never edits product code.
---

<!-- @feature Design Review (public-visual-design) -->

# Design review

Finds design flaws in what is built, lets the Owner pick fixes from mockups, and checks the built fix. Evidence comes from a capture of the real app on a throwaway stack (`apps/web/review/`, documented in `docs/development.md`, "Design review capture"). Accepted findings become their own OpenSpec change; this skill **never edits product code** (anything under `apps/`, `packages/`, `cities/`, or config).

Modes, from the arguments (default `review`):

| Mode | Arguments | Needs FigCraft |
|---|---|---|
| `review` | optional screen ids (`wall,details`) | no |
| `mockup` | finding ids from the latest report (`F3 F7`) | yes |
| `verify` | an OpenSpec change name, or a finding id with an approved mockup | yes, for the comparison |

## Guard rails

- **One heavy process at a time** (the machine's limit, `~/.claude/CLAUDE.md`). The build and capture are heavy: do not run them beside tests, another build, or e2e. Before starting, check `ps -eo args | grep -E "next build|playwright test|vitest" | grep -v grep`; if something runs, say so and wait for the Owner.
- **Own stack only.** Use the `city-notes-review` compose project and its ports. Never stop, reset or seed any other stack; the capture itself refuses to run without the review ports exported.
- **Always take the stack down**, also after a failure: `docker compose -p city-notes-review down -v`, then confirm `docker ps -a --filter name=city-notes-review` and `docker volume ls --filter name=city-notes-review` are empty.
- **No product code edits**, no commits of `design-review/` (git-ignored). The only repo writes are the follow-up change's files made through `openspec-propose`, and an approved mockup PNG copied into that change's folder.
- **No paid calls.** The capture runs no worker, so nothing reaches a model or the address lookup.
- **The Owner's own photos.** Before using `REVIEW_PHOTOS`, tell the Owner that the screenshots will show those photos and that you will read them (they go to the model). Use them only when the Owner says yes.
- A deliberate decision is not a flaw. Check the specs and ADRs (see the checklist) before reporting, and mark a finding that would reverse one.

## Preflight (every mode)

1. Work from the main checkout on `staging` with a clean tree, or from the worktree of the change being verified. Note `git rev-parse --short HEAD` for the report.
2. Docker running (`docker info`); port 3400 free (`ss -ltn | grep :3400`); Playwright's Chromium installed (`pnpm --filter @city-notes/web exec playwright install chromium` if the capture says it is missing).
3. For `mockup` and `verify`: a FigCraft MCP server connected (its tools, such as `list_commands`, are available). If not, tell the Owner how to add it and stop **this mode only** (`review` never needs it):
   ```sh
   claude mcp add figcraft -- figcraft-cli mcp --headless \
     --automation-read-root "$PWD/design-review" --automation-write-root "$PWD/design-review"
   ```
   then start a new session. Details in [reference/figcraft.md](reference/figcraft.md).

## Stack up and down

```sh
export CITY=athens DEV_POSTGRES_PORT=5632 DEV_REDIS_PORT=6579 DEV_S3_PORT=9200 \
  DEV_WEB_PORT=3410 DEV_WORKER_PORT=8281 DEV_QUEUES_PORT=3210
docker compose --env-file .env.example -p city-notes-review up -d --wait postgres redis s3 s3-buckets
# ... capture ...
docker compose -p city-notes-review down -v
```

Exports do not survive between Bash calls: repeat them in each command that runs the capture. `CITY` is the deployment's City Entry; read it from the Owner's `.env` if there is one, else `athens`.

## Mode: review

1. Preflight, stack up.
2. Capture. Whole app: `pnpm review:capture` (builds first; about 15 to 20 minutes, so run it in the background and wait for the notification). Only some screens: `REVIEW_SCREENS=<ids> pnpm review:capture`. If the build is current (no product change since the last build in this checkout), skip it: `pnpm --filter @city-notes/web exec playwright test -c playwright.review.config.ts`.
3. Stack down (the evidence stays in `design-review/<date>/`).
4. Read [reference/checklist.md](reference/checklist.md) and follow it: the summary in `measurements.json` first, then the fixed screenshot set, then more screenshots only to confirm a measurement or a suspicion.
5. Write `design-review/<date>/report.md` in the checklist's format. Every finding names an evidence file that exists; check with `ls` before finishing.
6. Show the Owner the findings table (id, severity, screen, one line each) and the path to the report. Ask which findings to accept, which to mock up first, and which to drop.
7. For accepted findings that need no mockup, hand off: `openspec-propose` with the finding texts, evidence paths, and related specs and ADRs as the input. One change can carry several related findings.

## Mode: mockup

1. Preflight with FigCraft. Read [reference/figcraft.md](reference/figcraft.md).
2. Take the findings from the latest `design-review/<date>/report.md`. For each, rebuild only the affected screen, at 320 and 1440 px (or the widths the finding names), as layers with variables for colours and the Utopia values; run `design.audit` on the variant; export PNGs of the original rebuild and one or two variants into `design-review/<date>/mockups/`.
3. Show the Owner the original screenshot beside each variant, with what changes and why. A rebuild is an approximation: the screenshot is the evidence, the mockup a proposal.
4. When the Owner approves a variant, hand off to `openspec-propose` (or `openspec-update-change` for an open change); then copy the approved PNG and the `.figcraft` file into `openspec/changes/<change>/mockups/` and name them in its design.md.

## Mode: verify

1. Find the approved mockup: `openspec/changes/<change>/mockups/` (or the finding's mockup in `design-review/`).
2. Preflight, stack up, capture only the affected screens (`REVIEW_SCREENS`), from the checkout or worktree holding the built change. Stack down.
3. Compare each approved frame with the screenshot of the same width, theme and language using `compare_design` (see the reference). Report `changedPercent`, the differing layers and whether `capture.sameSize` held; a clean result is not proof of identity.
4. Also rerun the checklist's measured checks on those screens, so the fix brought no new overflow, small targets or axe violations.
5. Report to the Owner; differences that matter go back to the change as tasks (`openspec-update-change`), never as direct code edits from this skill.

## After any mode

- Stack down and confirm nothing of `city-notes-review` is left.
- Tell the Owner where the evidence is, and that `design-review/` folders are kept until they delete them.
