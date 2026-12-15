# Proposal: fix the design review findings

## Why

The design review of 2026-12-10 (commit 28ce944, 248 shots at 320, 390, 768 and 1440 px, light and dark, English and Greek) found 23 flaws. The public wall, details, filters and map are sound; the faults are mostly on Owner screens, in text fitting, in empty and disabled states, and in a few places where a screen does not say what it is for. One breaks a main journey on phones (moderation scrolls sideways). They are cheap to fix together and cheaper while the code is fresh. The report lives in `design-review/2026-12-10/report.md` (git-ignored); its findings are copied below with their ids.

## What Changes

Grouped by area. Each id is a finding of the report; severity in brackets.

**Owner screens**
- F1 (high) moderation list scrolls sideways at 320 and 390 px when a display name has 40 characters without a space: let it break, and keep cards inside their column.
- F2 (medium) dashboard tile labels break mid-word ("moderatio / n", Greek "Τελευταίε / ς"): fewer, wider tiles per row; no break inside a word.
- F4 (medium) the review item's "← Review queue" link is 18 px tall: use the boxed back control of the public details. Approved mockup: variant A in `mockups/F3.figcraft` of the review (copied into this change when it is applied).
- F15 (low) place names on the review item are set in tiny capitals: same size and case as the other values.
- F16 (low) review item spacing: air between photo, facts, buttons and "Overrides"; one row layout for every attribute (including "Works site"); taller caption fields; the generated caption is not repeated.
- F17 (low) a missing photo shows the browser's broken-image icon: a plain "No photo" placeholder.
- F18 (low) capture: Remark helper text and counter sit directly under the field; even section gaps.
- F20 (low) capture: the disabled "Save City Note" says what is missing.
- F21 (low) review item: layer codes (L1, L2, L3) and raw values are dropped from the labels.
- F22 (low) one name for the feedback area on the Owner side (menu, heading, dashboard tile, dashboard section).

**Public screens**
- F5 (medium) the search placeholder is cut off at 320 to 1440 px.
- F6 (medium) an empty wall says "No City Notes match these filters." with no filter set: a separate "nothing here yet" state; "Clear filters" when filters are set.
- F19 (medium) on phones the suggestion form is after the whole list: the board's main action is reachable without scrolling past it.
- F3 (medium) the mini-map is exposed as a control that contains controls (axe `nested-interactive`).
- F7 (low) the header takes three rows at 320 px.
- F8 (low) the Greek footer's sign-in link is out of line at 1440 px.
- F9 (low) place separators "·" end lines; one is pushed to the far edge.
- F11 (low) the address is squeezed into one third of the width on the wide note page.
- F12 (low) a Suggestion's status moves between the top right and under the title.
- F13 (low) text cards (not-found, offline, empty and form cards) have almost no padding.
- F14 (low) the offline page tells Viewers about captures and an outbox, and has no retry.
- F23 (low) the map's markers and cluster colours have no key.

**Data decision, not decided here**
- F10 (low) Greek place names are all capitals because the boundary data writes them that way (`cities/athens/places/`). Whether to rewrite the names is the Owner's decision (see design.md). F15 depends on the answer for English.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `public-visual-design`: header at 320 px, card padding, place list, address block, footer, mini-map semantics.
- `browse-map-and-list`: search placeholder fits, empty wall states, map key.
- `feedback-board`: reachable form on phones, status placement, long names in moderation.
- `owner-dashboard`: tile labels, one name for the feedback area, review item layout and wording, missing-photo placeholder.
- `city-note-capture`: disabled Save explains itself, helper text and counter placement.
- `site-navigation`: offline page text for Viewers and a retry action.

## Impact

- Code: `apps/web/components/public/*`, `apps/web/components/feedback/*`, `apps/web/components/capture/*`, `apps/web/components/pwa/offline-notice.tsx`, `apps/web/app/(owner)/[lang]/owner/**`, `apps/web/lib/i18n/messages/{en,el}.ts` and their CSS modules. No database, API, worker or dependency change.
- Data: none, unless the Owner decides F10 (then `cities/athens/places/*.geojson` and `cities/athens/README.md`).
- Tests: none by default; at most 3 new, only where CLAUDE.md "Testing" calls for it (see tasks).
- Verification: a `design-review` run on the affected screens after the build, comparing against the report.

## Open questions

- Settled here: F14, F19 and F23 each have options in `design.md`, with a recommendation.
- Left open for the Owner: F10 (rewrite Greek place names), and F22's chosen name (recommended: "Feedback", as the public page calls it "Suggest a feature" and the Owner side is about moderating it).
- Not touched: ADRs 0008, 0010, 0024, 0025, 0026. Faint borders stay below 3:1 (0026); prints carry no text (0025). F15 changes a stylesheet comment's intent ("some sources write names in capitals") but no ADR.
