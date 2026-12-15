<!-- @feature Design Review (public-visual-design) -->

# FigCraft steps

FigCraft 0.20 is part of the ArtCraft suite. Its docs are vendored in `docs/vendor/figcraft/` (`mcp.md`, `cli.md`): read them there, not from memory. Before relying on a command not listed here, check it: `list_commands {filter: "<prefix>", brief: true}`, then the resource `figcraft://command/<id>` for its parameters. The steps below were tried against 0.20.0.

## Connection

| Mode | How it is set up | What the Owner gets |
|---|---|---|
| **Live** (use this) | The Owner runs `.claude/skills/design-propose/scripts/open-figcraft.sh [change]` (FigCraft with `--control 7979`, reading the repo, writing `design/` and `design-review/`), and the MCP server is `figcraft-cli mcp --attach 7979 --timeout 300` | Watches every edit in the window, comments on layers, edits too |
| Headless (fallback) | `figcraft-cli mcp --headless --automation-read-root <repo> --automation-write-root <repo>/design --automation-write-root <repo>/design-review` | Only PNGs in chat, or opens the saved file in FigCraft between turns |

Set up live mode once (the Owner runs these; the skill never edits the MCP configuration):

```sh
claude mcp remove figcraft
claude mcp add figcraft -- figcraft-cli mcp --attach 7979 --timeout 300
.claude/skills/design-propose/scripts/open-figcraft.sh &   # before each session
```

`--attach` is deprecated in favour of the ArtCraft Launcher's *Let AI agents use Craft apps* switch, which makes plain `figcraft-cli mcp` find the open window. When `--attach` goes, install the Launcher, set FigCraft's agent folders (Preferences › AI agents) to `design/` and `design-review/`, and register plain `figcraft-cli mcp`.

Tell the modes apart with `agent_folders {}` (the roots in force) and `inspect_ui {}` (lists `windows` only when attached). The automation roots apply to everything FigCraft reads or writes: paths outside them are refused, so exports go to `design/` and are copied elsewhere with `cp`.

**Headless takes turns.** The Owner and the agent must not edit the same file at once: the agent saves after each step and says so; the Owner reopens the file in FigCraft, comments, saves and closes it; the agent then reads it again with `open_file {path, reload: true}`.

## The mockup file

`design/<change>.figcraft`, one per change (`design/` is git-ignored). Create it with `run_command file.new {}`, import, then `save_file {path}`; later open it with `open_file {path}`.

- **One page per screen**, named by the screen id (`note-page`).
- On the page, top row: the locked **baseline** frames `baseline · <screen> · <lang> · <theme> · <width>`. Second row, 200 px below the tallest baseline: the **proposal** frames, same name with `proposal` (and `proposal B` for an alternative).
- **Variables** come from the capture: collection `color` (modes `light`, `dark`, one variable per `--color-*`, `--sign-*` and `--origin-*` token) and collection `utopia` (a mode per captured width, one variable per `--step-*`, `--space-*` and `--radius-*` token, in px at that width).
- **Versions** mark the steps: `baseline`, `draft`, `rev <k>`, `approved` (`run_command file.saveVersion {name}`; `version.list` to see them).

## Make the mockup

The capture writes `design/<change>/capture/design/<screen>.json` (REST API file JSON) and `images/` next to it.

```text
run_command file.new {}
for each screen:
  run_command file.import {path: "<abs>/design/<change>/capture/design/<screen>.json"}   -> {pages: [<page id>]}
inspect_document {allPages: true, depth: 1, fields: ["name", "width", "height", "x", "y"]}
run_command page.delete {id: <the empty "Page 1">}
batch, per frame:
  node.set {ids: [<frame>], props: {name: "baseline · …", locked: true}}
  edit.duplicate {ids: [<frame>]}
  node.set {ids: [<copy>], props: {name: "proposal · …", locked: false, x: <same x>, y: <tallest baseline + 200>}}
run_command file.saveVersion {name: "baseline"}
save_file {path: "<abs>/design/<change>.figcraft"}
```

Imported pages are named by the screen id already, and the variables of later imports join the first import's collections.

**Fidelity check**, every baseline frame: `compare_design {id: <baseline frame>, image: "<abs>/design/<change>/capture/<screen>/<lang>-<theme>-<width>.png"}`. Expect `changedPercent` around 5 or less, mostly text antialiasing and texts 1 to 3 px high. A larger `position` difference or a missing layer is an exporter limit: name it to the Owner, don't patch the baseline by hand.

What the export does not carry (`apps/web/review/design-export.ts`):

- **Rotated or transformed elements** (the tilted prints) are an image of the element, so the tilt cannot be edited.
- **CSS grid** containers keep their children's measured places, without auto layout.
- **The map canvas, photos and SVG icons** are image fills cropped from the screenshot. The map can be caught before its tiles load.
- **States** are only what the capture shows: no hover or focus, and no other states than the screen's `prepare` reaches.
- **`::before`/`::after` text** is joined to the text next to it, with a space for the gap.

## Edit the proposal

- Find what a comment points at: `get_node {id: <anchor>, depth: 2, fields: ["name", "type", "characters", "boundVariables", "layout", "sizing"]}`.
- Edit with `set_properties {ids, props}` (keys: `fills`, `padding`, `gap`, `mainAlign`, `crossAlign`, `sizingH`/`sizingV`, `fontSize`, `characters`, `visible`, `cornerRadius` …) or `batch` for several steps as one undo step. Delete with `run_command edit.delete {ids}`.
- **Use tokens**: `run_command variable.bind {ids, field, variable: "utopia/space-s"}` (fields `fill`, `stroke`, `gap`, `paddingLeft` … `paddingBottom`, `fontSize`, `cornerRadius`; colours as `"color/color-muted"`). A raw value drops the binding, and the diff lists it under "Values without a token".
- **A token the scale lacks**: `run_command variable.create {collection: "utopia", name: "proposed/space-2xs-xs", type: "number", values: {"390": 12}}` (or in `color` with `values: {light, dark}`), then bind it. **Never change an existing variable's value**: the baseline frames use it too, and the change disappears from the diff.
- **Names**: keep the names of existing layers (the diff matches layers by their path of names). Name a new layer `new <what it is>`.
- Look before saying it is done: `screenshot {ids: [<proposal frame>]}`.
- End every pass with `run_command file.saveVersion {name}` and `save_file {}`.

## Comments

- **Explain a draft change**: `run_command comment.add {x, y, page: <page id>, anchor: <layer id>, text}`. `x`, `y` are page coordinates inside the layer (its `absoluteBounds` from `get_node`). It is signed as the agent ("Claude Code (agent)").
- **Read**: `run_command comment.list {filter: "open"}`. Each thread has `frame`/`frameName`, `anchor` (the layer), `text`, `replies`, and `agent: true` on messages the agent wrote. Work on threads the Owner started, and on agent threads whose last reply is the Owner's. `comment.prompt {}` gives the same as a Markdown brief.
- **Approve**: a thread or reply whose text is `approve` (any case, perhaps with a frame name such as `approve proposal B`).
- **Answer**: `run_command comment.reply {id, text}` saying what changed, or asking. Leave resolving to the Owner: `comment.reply` reopens a resolved thread, so never resolve first.
- **Watch** (live only): `wait_for_changes {timeoutMs: 25000}` returns `comment.added`, `comment.replied` and other events with a `cursor`; pass `after: <cursor>` on the next call and read the thread with `comment.list` after an event. Headless it returns at once.

## Diff

```sh
figcraft-cli convert design/<change>.figcraft "$SCRATCH/design.json"
node .claude/skills/design-propose/scripts/design-diff.mjs "$SCRATCH/design.json" --page "<screen>" [--proposal "proposal B"]
```

The diff lists, per layer path: fills and strokes with their tokens, token changes on gap, padding, radius and font size, text and text style, auto layout, sizing in the parent, hand-set size and position, added and removed layers (×N for the same change on same-named siblings), then "Values without a token".

Layer names say where the code is: `a .plate@components/ui/sign .placePlate@components/public/note` is an `<a>` with the class `plate` from `apps/web/components/ui/sign.module.css` and `placePlate` from `apps/web/components/public/note.module.css`. `#caption` is a `data-testid` or id, and quoted text is an `aria-label`. Names without `@` are global or library classes (`maplibregl-*`) and plain elements.

Export the pictures for the change:

```text
export {ids: [<baseline frame>], path: "<repo>/design/<change>/exports/<screen>-<lang>-<theme>-<width>-before.png"}
export {ids: [<proposal frame>], path: "<repo>/design/<change>/exports/<screen>-<lang>-<theme>-<width>-after.png"}
```

## Verify

`compare_design {id: <approved proposal frame>, image: "<abs path to the new screenshot>"}`, with the screenshot at the same width, theme and language. Report `changedPercent`, `total`, `capture.sameSize`, and each `differences` entry of kind `position` or `color` with its layer name. A clean result is not proof the screens match.
