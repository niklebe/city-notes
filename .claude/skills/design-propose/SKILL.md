---
name: design-propose
description: Shape a visual change of city-notes in FigCraft before it becomes an OpenSpec change. From a broad goal ("quieter place plates", "make the wall feel like a photo table") it captures the affected screens of the running app into an editable mockup named after the change, drafts a proposal, revises it from the Owner's FigCraft comments, and when the Owner approves, proposes the OpenSpec change with the mockups. Use when the Owner asks to design, redesign, restyle or mock up something, says "design propose", asks what looks wrong in the interface, or wants to continue a design (no goal, or a change name). Also runs the mockup comparison task of a change built from it (verify <change>). Never edits product code.
---

<!-- @feature Design Review (public-visual-design) -->

# Design propose

The design step in front of `openspec-propose`, for changes the Owner wants to see before they are built:

```
/design-propose <goal>
  → change name, screens            (agent)
  → capture → design/<change>.figcraft: per screen a locked baseline and a proposal
  → first draft toward the goal, each change explained in a comment   (agent)
  → Owner comments in FigCraft ⇄ agent revises and replies            (until the Owner approves)
  → openspec-propose <change>, mockups attached
  → the OpenSpec flow: openspec-apply-change … openspec-verify-change (its last task compares the build with the mockups) … archive
```

The mockup is never drawn from memory: the baseline is exported from the rendered page (`apps/web/review/design-export.ts`) with its real layer names, auto layout and the CSS tokens as variables. FigCraft steps are in [reference/figcraft.md](reference/figcraft.md); read it before the first FigCraft call of a session.

**Where things are**, per change: `design/<change>.figcraft` (the mockup), `design/<change>/goal.md` (goal, screens, status), `design/<change>/capture/` (screenshots and measurements), `design/<change>/exports/` (PNGs). All under the git-ignored `design/`.

**What the Owner's words mean:**

| The Owner says | Do |
|---|---|
| a goal (a design wish, a screen to rework, "what looks wrong") | **Start** |
| nothing, a change name, "continue", or "I commented" | **Resume**: the change in `design/*/goal.md` with status `drafting` (ask which, if several) |
| "approve", "approved", "build this", or an `approve` comment in FigCraft | **Approve** |
| `verify <change>`, or the task in a change's tasks.md | **Verify** |

## Guard rails

- **No product code.** Nothing under `apps/`, `packages/`, `cities/` or config is edited here. Code changes come through the OpenSpec change.
- **One heavy process at a time** (`~/.claude/CLAUDE.md`). The build and capture are heavy: check `ps -eo args | grep -E "next build|playwright test|vitest" | grep -v grep` first, and wait for the Owner if something runs.
- **Own stack only**: the `city-notes-review` compose project. Never stop, reset or seed another stack. **Always take it down**, also after a failure, and confirm nothing is left.
- **The Owner's own photos.** Before using `REVIEW_PHOTOS`, tell the Owner the screenshots and the mockup will show those photos and that you will read them. Use them only when the Owner says yes.
- **No paid calls.** The capture runs no worker.
- **The baseline is the app as it is.** Change only proposal frames. Never change the value of an existing variable (the baseline uses it too); propose a new token as `proposed/<name>` instead.
- **Decisions stand unless the Owner reopens them.** When the goal or a comment would contradict a spec or ADR, say which one in a reply and ask before drafting it ([reference/checklist.md](reference/checklist.md), section 4, lists them).

## Preflight

1. **FigCraft**: `agent_folders {}` and `inspect_ui {}` (live or headless, see the reference). The write roots must include `<repo>/design`. If not, or if FigCraft is not connected, give the Owner the set-up commands from the reference and stop.
2. Main checkout on `staging` (or, for Verify, the change's worktree). Note `git rev-parse --short HEAD`.
3. Docker running (`docker info`), port 3400 free (`ss -ltn | grep :3400`).

## Start `<goal>`

1. **Name the change**: short, kebab-case, saying what changes (`quieter-place-plates`). It must not exist in `openspec/changes/` or `openspec/changes/archive/` (archived names carry a date prefix), nor in `design/`.
2. **Read the goal against the app**: `graphify query "<goal>"` for the screens, components and specs it touches. Pick the screens (ids in `apps/web/review/b-screens.capture.ts` and `a-empty.capture.ts`) and the shots. Default: 390 px, light, the city's default Site Language. Add 1440 when the goal concerns the wide layout, dark when it concerns colour. If the goal is too vague to pick screens, ask one question; otherwise go on.
3. Write `design/<change>/goal.md`:
   ```markdown
   # <change>
   Goal: <the Owner's words>
   Screens: <ids> · Shots: <lang> · <themes> · <widths>
   Commit: <sha> · Status: drafting
   ```
   Tell the Owner in two lines: the change name, the screens and shots, and that the capture is starting.
4. **Capture** (see Capture), into `design/<change>/capture/`.
5. **Build the mockup** `design/<change>.figcraft`: a page per screen with the baseline and proposal frames, then the fidelity check ([reference](reference/figcraft.md), "Make the mockup").
6. **Draft** the proposal toward the goal:
   - Make the change on the proposal frames, with tokens ([reference](reference/figcraft.md), "Edit the proposal"). Where the goal leaves a real choice open, make `proposal B` too, but no more than two.
   - Pin a comment, signed as the agent, on each area you changed, saying what changed and why, so the Owner can answer right there.
   - If the goal asks what looks wrong, first find the flaws with [reference/checklist.md](reference/checklist.md) (sections 1, 3 to 5, on the capture's screenshots and measurements). Pin each as a comment on the baseline, then draft fixes for those worth fixing.
   - Save a version `draft` and the file.
7. **Hand over**: tell the Owner the mockup is open in FigCraft (page and frames), what the draft does, and what the export could not carry for these screens. Then say how to go on: comment on any layer (the proposal or the agent's comments), write `approve` in a comment or in chat when done. Live: go straight on to **Watch**. Headless: attach `screenshot` PNGs of the proposal frames and wait for the Owner.

## Revise

Handle the Owner's open comment threads (and anything said in chat):

1. Headless: reload the file first. Read the open threads ([reference](reference/figcraft.md), "Comments"): new threads by the Owner, and the agent's threads the Owner replied to.
2. Per thread, make the smallest change on the proposal that does what was asked, using tokens. When it is unclear what is meant, ask in a reply instead of guessing. If it matters at other widths or themes than the mockup shows, say so in the reply.
3. Reply to each thread with what changed. Leave resolving to the Owner.
4. Save a version `rev <k>` and the file. In `goal.md`, add one line per pass under `## Log`.
5. **Watch** (live): wait for the next comments with `wait_for_changes` and handle them as they arrive. Stop on `approve`, when the Owner writes in chat, or after 20 minutes without a comment. In that last case, say the change is waiting and that `/design-propose` resumes it. Headless: report the threads answered and show the changed frames.

## Approve

When the Owner approves (in chat, or an `approve` comment, possibly naming `proposal B`):

1. Confirm which proposal frame per screen, and how the change behaves at the widths, themes and languages the mockup does not show (ask if it does not follow from tokens).
2. `save_file {}`, then convert and run the diff per screen ([reference](reference/figcraft.md), "Diff") into `design/<change>/changes-<screen>.md`. If it holds something the Owner did not ask for (an accidental move, a lost token), fix the proposal or ask.
3. **Map every change to code.** Layer names give the CSS module and class (`.placePlate@components/public/note` is `apps/web/components/public/note.module.css`, class `placePlate`). Tokens:
   - Colours live in `apps/web/app/globals.css`, in both themes.
   - Sizes come from the generated `apps/web/app/styles/utopia.css`. A new step or space token means changing `CONFIG` in `apps/web/scripts/gen-utopia.mjs`.
   - Changed words live in the language packs (grep the text).

   Each "Value without a token" gets a token, a new token, or a reason.
4. Export before/after PNGs of each approved frame into `design/<change>/exports/`.
5. **Propose**: run `openspec-propose` for `<change>` with the goal, the change list and code mapping, the combinations to cover, the related specs and ADRs, and the mockups. When the change folder exists, copy the PNGs and the `.figcraft` file into `openspec/changes/<change>/mockups/`. Its `design.md` names them, and its tasks end with the mockup comparison (`openspec/config.yaml` asks for both).
6. Set `Status: proposed` in `goal.md`, save a version `approved`. Tell the Owner the change is proposed and that the OpenSpec flow continues with `openspec-apply-change` (in its own worktree).

## Verify `<change>`

The last implementation task of a change made here, run from the change's worktree after it is built:

1. Preflight, capture the same screens and shots as `goal.md` into `design/<change>/verify/`, stack down.
2. Open `openspec/changes/<change>/mockups/<change>.figcraft` (FigCraft may read the whole repo; don't save it there) and `compare_design` each approved proposal frame with the new screenshot of the same width, theme and language ([reference](reference/figcraft.md), "Verify").
3. Check the new shots' measurements (overflow, small targets, axe, console errors), so nothing new broke.
4. Write the report into the verify task in the change's `tasks.md`, under its checkbox: one line per `compare_design` result (frame, width, theme, language, score or verdict) and the measurement findings. Differences that matter become new tasks of the change, fixed in the change, never edited from this skill.
5. Complete the written task: tick the verify task's checkbox (`- [x]`) in `tasks.md` once its report is written and no difference that matters is open, and leave it unticked with the open differences listed otherwise. Set `Status: built` in `goal.md`. Never end the run with the report only in chat: `openspec-verify-change` reads `tasks.md`, so an unticked or report-less task counts as incomplete.

## Capture

```sh
export CITY=athens DEV_POSTGRES_PORT=5632 DEV_REDIS_PORT=6579 DEV_S3_PORT=9200 \
  DEV_WEB_PORT=3410 DEV_WORKER_PORT=8281 DEV_QUEUES_PORT=3210
docker compose --env-file .env.example -p city-notes-review up -d --wait postgres redis s3 s3-buckets
# with the build, when apps/web, packages/core or cities changed since apps/web/.next/BUILD_ID:
REVIEW_DESIGN=1 REVIEW_SCREENS=<ids> REVIEW_WIDTHS=390 REVIEW_THEMES=light REVIEW_LANGS=en \
  REVIEW_OUT=$PWD/design/<change>/capture pnpm review:capture
# without the build:
cd apps/web && REVIEW_DESIGN=1 … pnpm exec playwright test -c playwright.review.config.ts
docker compose -p city-notes-review down -v
docker ps -a --filter name=city-notes-review; docker volume ls --filter name=city-notes-review   # both empty
```

- Exports do not survive between Bash calls: repeat them in the capturing command. `CITY` comes from the Owner's `.env` if there is one, else `athens`.
- Build or not: compare `stat -c %Y apps/web/.next/BUILD_ID` with `git log -1 --format=%ct -- apps/web packages/core cities` and `git status --short apps/web packages/core cities`; if in doubt, build. Run a capture with a build in the background and wait for the notification.
- Set all three of `REVIEW_WIDTHS` (320, 390, 768, 1440), `REVIEW_THEMES` (light, dark), `REVIEW_LANGS` (the city's Site Languages): each left out means all of them.
- `REVIEW_DESIGN=1` writes `design/<screen>.json` and `design/images/` inside `REVIEW_OUT`.

## Resume

Read `design/<change>/goal.md` and open `design/<change>.figcraft`. Status `drafting`: **Revise** (live: then **Watch**). `proposed`: point to the OpenSpec change and its next step. `built`: nothing left here.

## When done with a turn

- The stack is down and nothing of `city-notes-review` is left; the mockup is saved.
- Say where the Owner is in the flow and what comes next: comment and approve, `openspec-apply-change`, or the verify task.
