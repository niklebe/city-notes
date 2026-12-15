<!-- @feature Design Review (public-visual-design) -->

# Flaw checklist

Read this when a design goal asks what looks wrong (Start, step 6), after the capture. The evidence is in `design/<change>/capture/`: `<screen>/<lang>-<theme>-<width>.png` and `.json` per shot, and `measurements.json`. For a wide sweep, capture more shots than the default (more widths, both themes, every Site Language). The findings become comments on the baseline (section 7); a written report (section 6) is optional, for a sweep the Owner wants to keep.

## 1. Measured findings first

Open `measurements.json` and work through `summary`:

| Key | What it means | Usually |
|---|---|---|
| `failedToPrepare` | The screen could not be brought into its state (a dialog did not open, the map did not load) | A capture problem first: check the screenshot. If the app is at fault, it is a finding. |
| `httpErrors` | The page itself answered 4xx/5xx | High, unless it is `not-found` (404 by design). |
| `overflow` | The page scrolls sideways; `offenders` in the shot's JSON are the deepest elements past the edge | High at 320 or 390 px (phones are the main device), medium wider. |
| `smallTargets` | Interactive elements under 24 × 24 px (WCAG 2.2, 2.5.8); links inside a sentence are excluded | Medium; low for map attribution links (the basemap's terms want them shown, ADR 0008). |
| `axe` | axe-core violations (WCAG 2.0 to 2.2 A and AA) by rule, with the shots | `color-contrast` on text: high. Missing names or labels: high on a main journey, else medium. |
| `consoleErrors` | Console errors, page errors and failed requests (`404 <url>`) | A failed photo request is expected for the seeded City Note with no photo (`review-queue`, `review-item` of that City Note); anything else is a finding. |
| `repeatedLoads` | The page loaded more than once without being asked | High: a reload loop. |

A measured finding repeats in every run; give its source as `measured` and cite the shot JSON.

## 2. The screenshot set to read

Always read, in the default Site Language (`city.defaultLanguage` in `cities.config.ts`), light theme:

- every screen at **390**, **768** and **1440** px;
- for `wall` and `details` also: **320** px, **dark** at 390 and 1440, and the **other Site Languages** at 390 and 1440.

Spacing is judged by eye here; say so in the report, and treat an odd gap as a candidate hard-coded value, not a measured fact. Open more only to confirm a measured finding or something seen in the set (for example the dark version of a screen whose light version shows a contrast issue). Say in the report which extra shots were opened.

Screens (ids are folder names): `wall-empty`, `feedback-empty` (nothing seeded), `wall`, `map`, `filter-sheet`, `details` (the longest Caption, opened from the wall), `note-page`, `feedback`, `not-found`, `offline`, `sign-in`, `dashboard`, `capture`, `review-queue`, `review-item`, `owner-feedback`.

The seed is synthetic: coloured shapes stand in for photos unless `REVIEW_PHOTOS` was used. Do not judge photo content; judge framing, cropping, proportions and what surrounds them.

## 3. What to look for (`seen` findings)

- **Hierarchy**: the photo leads; the caption is body text, not a headline; secondary facts stay quiet but readable (spec `public-visual-design`).
- **Text**: clipped, overlapping or truncated text; long Greek words and long place names wrapping badly; lines too long to read on wide screens; orphaned single words in headings.
- **Spacing and alignment**: uneven gaps, edges that almost but do not line up, cramped or empty areas, inconsistent padding between similar elements. Spacing comes from the Utopia tokens only (ADR 0010), so an odd gap often means a hard-coded value.
- **Consistency**: the same control looking or behaving differently on two screens (spec `public-visual-design`, "Controls behave the same everywhere"); public and Owner screens drifting apart.
- **States**: empty states that explain what to do, the filter sheet, the opened details, error and not-found pages.
- **Width changes**: what changes between 320, 390, 768 and 1440 px, and whether 768 px (tablet) is a real layout or an awkward in-between.
- **Themes**: dark theme colours with the same hierarchy as light; nothing left in a light colour; photo frames stay off-white (ADR 0024).
- **Languages**: the other Site Language's text fits the same places; nothing left untranslated.
- **Touch**: controls close together on phones, things only reachable by hover.

### Understandability

For every screen, answer these from the screenshot alone, as a first-time Viewer (public screens) or the Owner on a phone (Owner screens). Report each "no" as a `seen` finding with the shot that shows it.

- **Purpose**: is it clear within a few seconds what this screen is for?
- **Main action**: is there one obvious primary action, and is it reachable without scrolling past a long list or other content (on phones, check where it falls in the full-page shot)?
- **Labels**: do the words say what will happen? Flag internal terms (layer names such as L1/L3, status codes), and the same thing named differently on two screens (menu item, page heading, dashboard tile).
- **Meaning without a legend**: colours, badges, numbers and icons that need explaining and have no label or key (map markers and clusters, status colours).
- **Disabled and empty**: a disabled control that does not say what is missing; an empty state that does not say why it is empty or what to do (see the zero-results case versus the filtered-to-nothing case).
- **Next step**: after the main action, does the screen show where to go or what happened? The capture is static, so judge only what the screenshot shows and name the states it could not show (focus, loading, validation errors, success messages) under "Noted, not findings".

Severity: a screen whose purpose or main action cannot be found is **medium**, or **high** on a main journey; a confusing label is **low** unless it blocks a decision.

A `seen` finding is a judgement: describe what is visible, in which shot, and why it matters to a Viewer or the Owner. Do not report something you cannot point to in a screenshot.

## 4. Check against specs and ADRs

Before keeping a finding, search for the decision behind what you saw:

- `openspec/specs/public-visual-design/spec.md` (the look), `browse-map-and-list`, `feedback-board`, `owner-dashboard`, `site-navigation`, `city-note-capture` (their requirements and scenarios);
- ADRs: 0010 (Utopia and Radix), 0017 (locale in every path), 0019 (Pinned Photos), 0023 (details through intercepting routes), 0024 (instant-print look), 0025 (image first, one caption, no text on wall prints), 0026 (subtle control surfaces, brown ground, faint borders below 3:1 on purpose).

`graphify query "<topic>"` finds the relevant spec or ADR quickly. When a finding contradicts one, keep it only if it is worth reopening, mark `Reverses: <spec or ADR>` and say why.

## 5. Severity

- **high**: a main journey is blocked or broken (capture, browse wall and details, map, review, feedback, sign-in), text is unreadable, content is cut off, or a page reloads on its own.
- **medium**: hard to use or inconsistent: small targets, confusing hierarchy, a state with no guidance, a control unlike its siblings.
- **low**: polish: alignment, rhythm, a slightly heavy element.

## 6. Report format

`design/<change>/report.md`:

```markdown
# Design review <date>

Commit <short sha> · City <id> · Photos synthetic | REVIEW_PHOTOS
Captured: <screens> · Shots read: <the fixed set, plus extras: list>

## Summary
<two or three sentences: the state of the interface and the most important findings>

| Id | Severity | Screen | Finding |
|---|---|---|---|
| F1 | high | wall | ... |

## Findings

### F1 · <short title>
- Screen: wall · Widths: 320, 390 · Theme: both · Language: all
- Evidence: `wall/en-light-320.png`, `wall/en-light-320.json` (overflow offenders)
- Source: measured | seen
- Severity: high
- Related: spec public-visual-design "Three prints across"; ADR 0024
- Reverses a decision: no | yes: <which, and why it is worth reopening>
- What: <what is wrong, as visible in the evidence>
- Why it matters: <for the Viewer or the Owner>
- Direction: <one or two ways to fix it, not code>

## Noted, not findings
<measured items that are expected (map attribution, the photo-less City Note's 404) or deliberate decisions, with the reason>
```

Number findings in order of severity, then screen. Every `Evidence` path must exist relative to the report; check with `ls` before showing the report.

## 7. Findings as comments

Pin each finding to the layer it is about on the **baseline** frame of its screen (the shot that shows it must be in the mockup):

```text
run_command comment.add {x, y, page: <round page id>, anchor: <layer id>, text: "F3 (medium): <what>. Direction: <direction>. Evidence: design/<change>/capture/<file>"}
```

`x`, `y` are page coordinates inside the layer (its `absoluteBounds` from `get_node`). The comment is signed as the agent. Then draft fixes on the proposal for the findings worth fixing, each with its own comment; the Owner replies, or resolves the findings to drop.
