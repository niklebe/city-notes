<!-- @feature Design Review (public-visual-design) -->

# FigCraft steps (mockup and verify)

FigCraft 0.20 (`figcraft-cli`) is a design editor with an MCP server. Its reference is vendored in `docs/vendor/figcraft/` (`mcp.md`, `cli.md`, `commands-design-review.md`); read it there, not from memory. FigCraft cannot import HTML: a screen is rebuilt as layers over its screenshot.

Before relying on a command, check it still exists: MCP `list_commands {filter: "design.", brief: true}` (or `figcraft-cli commands`). Commands below run through the MCP `run_command {command, params}` tool, or several at once through `batch {commands: [...]}`.

## Connecting

The skill never edits the MCP configuration; the Owner adds the server once:

```sh
claude mcp add figcraft -- figcraft-cli mcp --headless \
  --automation-read-root "<repo>/design-review" --automation-write-root "<repo>/design-review"
```

`--headless` runs without a window; the automation roots confine every file FigCraft reads or writes to `design-review/` (required in headless mode). To watch the work live instead, the Owner starts the app with `figcraft --control 7979` and adds `figcraft-cli mcp --attach 7979`. Check the connection with `agent_folders {}`: it lists the folders this session may read and write.

Paths given to FigCraft must be inside those roots. Copying an approved PNG into an OpenSpec change folder is a plain `cp` afterwards.

## 1. Import the screenshot

One file per finding: `design-review/<date>/mockups/<finding>.figcraft`.

1. `run_command file.new {}`.
2. A frame the size of the screenshot (its width is the capture width; read the height from the PNG, e.g. `file`): `create_node {type: "frame", name: "<screen> <width> original", x: 0, y: 0, width, height}`.
3. Place the screenshot **inside** it, locked, as the reference: `run_command image.place {path: "<abs path to png>", parent: <frame id>, x: 0, y: 0, width, height, name: "screenshot"}`, then `set_properties {ids: [<image id>], props: {locked: true}}`. Without `parent` the image lands beside the frame, which stays white.
4. Sanity check: `compare_design {id: <frame id>, image: "<same png>"}` should give `changedPercent` 0 and `total` 0. Anything else means the screenshot is not where the frame expects it.

## 2. Variables for colours and the Utopia values

Make these once per file, from the source, never invented:

- **Colours**: `run_command variable.createCollection {name: "color", modes: ["light", "dark"]}`, then `variable.create {collection: "color", name: "bg", type: "color", values: {light: "#…", dark: "#…"}}` for each `--color-*` token in `apps/web/app/globals.css` (`:root` and its `prefers-color-scheme: dark` block) that the screen uses.
- **Utopia**: `variable.createCollection {name: "utopia", modes: ["320", "1440"]}`, then a number variable per token used (`step-0`, `space-s`, `space-s-m`, …) from `apps/web/app/styles/utopia.css`. Each `clamp(min, …, max)` is fluid between 360 and 1240 px, so the `320` value is `min` and the `1440` value is `max` (rem × 16 = px).

Bind instead of typing values: `set_properties {ids, props: {fill: {$var: "color/bg"}}}` or `run_command variable.bind {ids, field: "gap", variable: "utopia/space-s"}` (fields such as `fill`, `fontSize`, `gap`, `paddingHorizontal`, `cornerRadius`). Switch a frame between widths or themes with `run_command variable.setMode {ids: [<frame>], collection: "utopia", mode: "1440"}`.

## 3. Rebuild the affected part, then the variant

- Rebuild only what the finding is about, over the locked screenshot, with frames in auto layout (`set_properties {props: {layout: "vertical", gap, padding}}`), text layers (`create_node {type: "text", text, props: {fontSize, fontFamily}}`), and bound variables. Hide the screenshot (`visible: false`) and compare by eye with `screenshot {ids: [<frame>]}` until the rebuild matches what matters.
- A new frame has a white fill: bind it (`fill: {$var: "color/bg"}`) so the variant switches with the theme.
- Duplicate the frame for each variant (`run_command edit.duplicate {ids: [<frame>]}`), rename it (`<screen> <width> variant A`), and change only what the finding needs. Use existing tokens; a variant that needs a new token says so.
- Make the same frames at the other width (320 or 1440) when the finding concerns both.

## 4. Audit the variant

- `run_command design.configure {preset: "accessibility", grid: 4}` once per file.
- `run_command design.audit {ids: [<variant frame>], modes: {color: "light"}}`, and again with `{color: "dark"}`. Report the `score`, `counts` and every high finding; fix the variant or say why a finding does not apply. `design.rules {}` lists what the rules check.
- For text on a colour: `run_command inspect.contrast {id: <text layer>}` (WCAG ratio, `passes.AA`).

Audit findings concern the rebuild, not the app: the app's own measurements come from the capture.

## 5. Export and show

- `export {ids: [<original frame>, <variant frames>], format: "png", scale: 1, path: "<repo>/design-review/<date>/mockups/<finding>-<name>.png"}` for each frame, then `save_file {path: "<repo>/design-review/<date>/mockups/<finding>.figcraft"}`.
- Show the Owner the original screenshot and each variant PNG side by side, with the audit result.
- After approval: `cp` the approved PNG and the `.figcraft` file into `openspec/changes/<change>/mockups/`.

## 6. Verify a built change

`compare_design` (command `inspect.compare`) compares a capture with a frame, on this machine:

1. Open the approved file: `open_file {path: "<…>/<finding>.figcraft"}` (copy it into `design-review/` first if it lives in the change folder, to stay inside the roots), and read the frame's size with `get_node {id}`.
2. Use the new screenshot of the same width, theme and language (`design-review/<date>/<screen>/<lang>-<theme>-<width>.png`). The capture's page height may differ from the frame's: only the area both have is compared, so check `capture.sameSize` and say when it is false.
3. `compare_design {id: <approved frame>, image: "<abs path to png>"}`. Report `changedPercent`, `total` and the listed `differences` (`kind`: position, color or content; `note` on text). A clean result (`total` 0) is not proof the pages match; fonts and antialiasing always differ a little.
