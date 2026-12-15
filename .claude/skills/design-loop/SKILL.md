---
name: design-loop
description: The Owner's design loop for city-notes in FigCraft. Turns the running app into an editable mockup, revises it from the Owner's comments until approved, then proposes the OpenSpec change that builds it, and checks the build against the mockup. Use when the Owner asks for a mockup of a screen, to redesign or restyle something, to work through design comments, to turn an approved mockup into a change, to compare a built screen with its mockup, or for a design review or UI audit. Modes - snapshot <screens>, revise, watch, propose, verify <change>, audit [screens]. Never edits product code.
---

<!-- @feature Design Review (public-visual-design) -->

# Design loop

One round, repeated:

1. **snapshot**: the agent captures screens of the real app and imports them into the living design file as a locked *baseline* and an editable *proposal*.
2. **revise** (as often as needed): the Owner comments on layers in FigCraft or says in chat what to change; the agent changes the proposal and answers each comment.
3. **propose**: when the Owner approves, the agent diffs proposal against baseline and hands the changes to `openspec-propose`.
4. **verify**: after the change is built, a new capture is compared with the approved proposal. That capture is the baseline of the next round.

The design is never drawn from memory: the baseline is exported from the rendered page (`apps/web/review/design-export.ts`), with real layer names, auto layout and the CSS tokens as variables. FigCraft steps are in [reference/figcraft.md](reference/figcraft.md); read it before the first FigCraft call of a session.

Pick the mode from the Owner's words: a screen to mock up or redesign → `snapshot`; comments or change requests while a round is open → `revise`; "keep watching" → `watch`; "approved", "build this", "make a change of it" → `propose`; a built change → `verify`; "what looks wrong", design review, UI audit → `audit`.

## Guard rails

- **No product code.** Nothing under `apps/`, `packages/`, `cities/` or config is edited by this skill. Code changes go through the OpenSpec change that `propose` hands off.
- **One heavy process at a time** (`~/.claude/CLAUDE.md`). The build and capture are heavy: check `ps -eo args | grep -E "next build|playwright test|vitest" | grep -v grep` first and wait for the Owner if something runs.
- **Own stack only**: the `city-notes-review` compose project and its ports. Never stop, reset or seed another stack. **Always take it down**, also after a failure, and confirm nothing is left (see Capture).
- **The Owner's own photos.** Before using `REVIEW_PHOTOS`, tell the Owner the screenshots and the design file will show those photos and that you will read them. Use them only when the Owner says yes.
- **No paid calls.** The capture runs no worker; nothing reaches a model or the address lookup.
- **The proposal is the Owner's.** Change only proposal frames, only as asked. When unsure what a comment means, ask in a reply instead of guessing. Never edit a baseline frame or the value of an existing variable.
- A deliberate decision is not a flaw. Before proposing a change that contradicts a spec or ADR, say which one and ask (the list is in [reference/checklist.md](reference/checklist.md), section 4).

## Preflight (every mode)

1. **FigCraft**: call `agent_folders {}` and `inspect_ui {}` to tell live from headless (see the reference). The write roots must include `<repo>/design` and `<repo>/design-review`. If not, or if FigCraft is not connected, give the Owner the set-up commands from the reference and stop. In headless mode, say once that the Owner sees only PNGs, or the saved file between turns, and that live mode is set up with two commands.
2. Work from the main checkout on `staging`, or from the worktree of the change being verified. Note `git rev-parse --short HEAD`.
3. For a capture: Docker running (`docker info`); port 3400 free (`ss -ltn | grep :3400`); Playwright's Chromium installed (`pnpm --filter @city-notes/web exec playwright install chromium` if the capture says it is missing).

## Capture

```sh
export CITY=athens DEV_POSTGRES_PORT=5632 DEV_REDIS_PORT=6579 DEV_S3_PORT=9200 \
  DEV_WEB_PORT=3410 DEV_WORKER_PORT=8281 DEV_QUEUES_PORT=3210
docker compose --env-file .env.example -p city-notes-review up -d --wait postgres redis s3 s3-buckets
# with the build (a few minutes more), when apps/web, packages/core or cities changed since .next/BUILD_ID:
REVIEW_DESIGN=1 REVIEW_SCREENS=<ids> REVIEW_WIDTHS=390 REVIEW_THEMES=light REVIEW_LANGS=en \
  REVIEW_OUT=$PWD/design-review/<date>-R<n> pnpm review:capture
# without the build:
cd apps/web && REVIEW_DESIGN=1 … pnpm exec playwright test -c playwright.review.config.ts
docker compose -p city-notes-review down -v
docker ps -a --filter name=city-notes-review; docker volume ls --filter name=city-notes-review   # both empty
```

- Exports do not survive between Bash calls: repeat them in the command that captures. `CITY` comes from the Owner's `.env` if there is one, else `athens`.
- Build or not: compare `stat -c %Y apps/web/.next/BUILD_ID` with `git log -1 --format=%ct -- apps/web packages/core cities` and `git status --short apps/web packages/core cities`. If in doubt, build. Run a capture with a build in the background and wait for the notification.
- Screen ids are in `apps/web/review/b-screens.capture.ts` and `a-empty.capture.ts`. `REVIEW_WIDTHS` takes 320, 390, 768, 1440; `REVIEW_THEMES` light, dark; `REVIEW_LANGS` the city's Site Languages (`cities.config.ts`). Each variable left out means all of them, so always set all three for a round.
- The design export runs only with `REVIEW_DESIGN=1`. It writes `design/<screen>.json` and `design/images/` next to the screenshots.

## Mode: snapshot `<screens>` `[widths] [themes] [langs]`

Defaults: width 390 (the phone, the main device), light, the city's default Site Language. Add 1440 when the screen's wide layout differs and the Owner wants to work on it.

1. Preflight, capture with the design export, stack down.
2. Open the living file and add a round per screen ([reference](reference/figcraft.md), "Add a round"). Run the fidelity check on each baseline.
3. Tell the Owner the round is open: page name, the frames, what the export could not carry for these screens, and how to give feedback (comments on proposal layers in FigCraft, or plain words in chat). Headless: attach `screenshot` PNGs of the proposal frames.

## Mode: revise

Default whenever a round is open and the Owner gives feedback.

1. Gather the work: open comment threads by the Owner (not the agent's own, unless the Owner replied), and anything the Owner said in chat. Headless: reload the file first.
2. Per thread or request, make the smallest change on the proposal frames that does what was asked, using tokens ([reference](reference/figcraft.md), "Revise"). If the Owner asks for alternatives, duplicate the proposal as `proposal B` and change that.
3. If the change matters at other widths or themes on the page, say so instead of silently copying it across. The Owner decides at `propose` time.
4. Reply to each thread with what changed. Save a version and the file.
5. Show a `screenshot` of each changed proposal frame (headless: always; live: only when asked) and list the threads answered and any you asked a question on.

## Mode: watch

Live only. Same as revise, but driven by `wait_for_changes`: handle each new Owner comment as it arrives. Stop after 15 minutes without a new comment, or when the Owner says stop, and report what was done.

## Mode: propose `[page] [proposal frame]`

1. Confirm with the Owner which page and proposal frame are approved, and which widths, themes and languages the change must cover (one mockup shows one combination: the change must say how the rest behaves).
2. `save_file {}`, convert and run the diff ([reference](reference/figcraft.md), "Propose") into `design-review/<date>-R<n>/<screen>.changes.md`. Read it with the Owner if anything in it looks unintended (an accidental move, a lost token).
3. Map every change to code. Layer names give the CSS module and class. Bound tokens map to `apps/web/app/globals.css` (colours, both themes) or the generated `apps/web/app/styles/utopia.css` (a new step or space token means a change to `CONFIG` in `apps/web/scripts/gen-utopia.mjs`, not a hand edit). Changed words are in the language packs (grep the text), not in components. Every "Value without a token" gets a token, a new token, or a stated reason.
4. Check the changes against the specs and ADRs (checklist section 4) and name any decision they reverse.
5. Export before and after PNGs of each approved frame.
6. Hand off to `openspec-propose` (or `openspec-update-change` for an open change) with the change list, the code mapping, the PNG paths, the combinations it must cover and the related specs. Then copy the PNGs into `openspec/changes/<change>/mockups/` and name them in its `design.md`.
7. Rename the round page to `R<n> · <screen> ✓ <change>`, save a version `R<n> approved → <change>`, save the file.

## Mode: verify `<change>`

1. From the worktree or checkout that holds the built change: preflight, then a capture with the design export of the approved screens at the approved combinations. Stack down.
2. Open the living file and `compare_design` each approved proposal frame with the new screenshot of the same width, theme and language ([reference](reference/figcraft.md), "Verify").
3. Check the new shots' measurements (`measurements.json`: overflow, small targets, axe, console errors), so the change brought no new fault.
4. Report to the Owner. Differences that matter go back to the change as tasks (`openspec-update-change`), never as code edits from this skill.
5. Offer the new capture as the next round's baseline: `snapshot` with the same screens can import the design files just written, without capturing again.

## Mode: audit `[screens]`

The flaw hunt: run it when the Owner asks what looks wrong, before deciding what to redesign.

1. Preflight and a full capture (no `REVIEW_WIDTHS`, `REVIEW_THEMES` or `REVIEW_LANGS`, about 15 to 20 minutes; `REVIEW_DESIGN` not needed), into `design-review/<date>-audit/`. Stack down.
2. Follow [reference/checklist.md](reference/checklist.md) and write its report.
3. Show the Owner the findings table and ask which to work on. Those start a round (`snapshot`), with each finding pinned as a comment on its baseline layer (checklist section 7). A finding with an obvious fix that needs no mockup can go straight to `openspec-propose`.

## After any mode

- The stack is down and nothing of `city-notes-review` is left.
- The living file is saved. Say where things are: the round page, `design-review/<date>-…/`, `design/exports/`.
- Recommend the next step: `revise` while comments are open, `propose` when the Owner is happy, `openspec-apply-change` after a proposal, `snapshot` of the next screen after `verify`.
