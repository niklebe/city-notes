## Context

The review report (`design-review/2026-12-10/report.md`, git-ignored) holds the evidence for each finding. Spacing and type come from the Utopia tokens only (ADR 0010); interactive components use Radix. Nothing here needs a new dependency, a migration or an API change. Findings are fixed where they occur; shared pieces (back control, card padding, empty state, key) are made once and reused.

## Goals / Non-Goals

**Goals:** remove every finding of the report; keep the look decided by ADRs 0024 to 0026; keep tests at the project limit.
**Non-Goals:** a redesign; new features; touching the analysis, worker or data. Faint control borders stay (ADR 0026), prints stay text-free (ADR 0025).

## Decisions

**Text fitting (F1, F2, F5, F7).**
- F1: `overflow-wrap: anywhere` on byline, titles and text of moderation cards (the public board's cards already do this) plus `min-width: 0` on the card's grid or flex children.
- F2: the tile grid uses `repeat(auto-fit, minmax(<wider token>, 1fr))` so two tiles fit per row on phones instead of three; labels never break inside a word (`overflow-wrap: normal`, `hyphens: manual`). Greek labels such as "Τελευταίες 7 ημέρες" must fit the widest tile at 320 px.
- F5: shorten the placeholder to "Search" / "Αναζήτηση" and keep the long hint as the field's accessible description. Rejected: letting the field grow (the controls row is already full at 1440 px).
- F7: smaller gap between header items at 320 px and the language switch shown by its short code ("EL"/"EN") below 360 px, with the full name as its accessible label. Rejected: a menu button (hides the main links).

**Reused controls (F4, F13).** The boxed back control of the public details becomes the one back control; the review item uses it. Text cards take the sign-in card's padding token. Approved mockup for F4: variant A (`mockups/F3.figcraft` and PNG of the review), to be copied into this change's `mockups/` when applying.

**Owner review item (F15, F16, F17, F21).** One row component for every Attribute: label, then the four choices wrapping under it on phones and beside it from 40rem, with a maximum row width so labels stay near their choices. Caption fields get a taller minimum height and show the generated Caption as the placeholder only (the "Generated:" line is dropped). Missing photo: the thumbnail swaps to a text placeholder when the image fails (`onError`) or when the item's reason is `original_missing`. Layer codes are removed from the labels; the glossary terms Triage, Judgement and Agreement stay.

**Capture (F18, F20).** The disabled Save keeps its disabled state; a `aria-describedby` hint ("Take a photo first") sits under it. Helper text and counter move into one small-text row under the field.

**F9 place list.** One level per line, no separators, with the level's own label as the lead-in where there is room; this removes the separator problem instead of styling it. Rejected: generated-content separators between inline items (breaks differently per language).

**F11 address.** `grid-column: 1 / -1` for the address when the facts are in columns.

**F3 mini-map.** Drop the container's role/tabindex; the map becomes `aria-hidden` apart from its attribution, which is rendered outside the map element so links stay reachable. Verified with axe in the review capture, not a new test.

**F8 footer.** The sign-in link goes in its own block under the attribution lines; the footer is a column at all widths.

**F12 status placement.** Always under the title (the narrow-card layout), so statuses scan down the list.

### Choices to settle (options, recommendation)

**F14 · the offline page.**
- A. Neutral first sentence plus "Try again", then the outbox note for everyone. Simple; the note is still odd for Viewers.
- B. Same, and show the outbox note only on the Owner locale routes or when the outbox holds items (needs a read of IndexedDB in the page).
- C. Two pages: one for Viewers, one for the Owner.
Recommend **B** if the outbox read is a few lines (it already exists for the capture screen); else A. Spec text above fits A and B.

**F19 · the suggestion form on phones.**
- A. A "Suggest a feature" button under the intro that scrolls to the form (and focuses its first field). Smallest change, keeps one page.
- B. The form above the list on phones, list below. Always visible; pushes the list down.
- C. The form in a Radix dialog opened by the button. Keeps the page short; adds a dialog the Turnstile widget must work inside.
Recommend **A**: no new dialog, Turnstile unchanged, and the desktop layout (form beside the list) is untouched.

**F23 · the map key.**
- A. A small "Key" button on the map (bottom left, above the attribution) that opens a Radix popover with three lines.
- B. A permanent one-line caption under the map.
- C. Remove the colour from clusters so no key is needed for colour, and keep a short line for the symbols.
Recommend **C plus A**: first find what the cluster colours encode (graphify `city-map.tsx`); if they carry no meaning, make them one colour and keep only the symbol key. If they do mean something (for example the category group of the top note), keep the colours and explain them in the key.

**F22 · the Owner-side name.** Recommend "Feedback" (menu, heading, dashboard tile, dashboard section), as it matches the public page's purpose; the glossary term Suggestion stays for the items themselves. Greek: "Προτάσεις" in all four.

**F10 · Greek place names in capitals (Owner's decision).** The boundary files in `cities/athens/places/` store Greek names in capitals without accents (the source's convention). Options: A. leave them (and set them in the details at the same weight as other facts); B. convert them to title case with accents in the data, which needs a source for correct accents (the Greek name list of the municipality) and a re-import; C. title-case at display time without accents (wrong Greek, rejected). F15's English review values are transliterated names that arrive in capitals too, so the fix there is the same data step. Until the Owner decides, F15 only changes the review item's type size and case rule (no small caps, normal size) and F10 is left unchanged.

### Settled by the Owner (task 1.2, 2026-12-14)

The recommended defaults were accepted: F19 option A; F14 option B (the outbox read is one call to `listOutbox()`, already used by the capture screen); F23 option C plus A, with one finding: the cluster colours encode the majority Origin (`clusterLayer` in `lib/map-style.ts`), so they are kept and the key explains them (three Origin colours, what a number means, what a photo is); F22 "Feedback" on the Owner side, Greek "Προτάσεις" (already the Greek wording everywhere); F10 left unchanged. F15 therefore only drops the small-capitals rule. F5's long hint is kept as the field's accessible description (`searchHint`). F9 uses one place level per line with a 24 px minimum row height instead of 44 px, so the four levels stay short; the other tap targets are untouched.

## Risks / Trade-offs

- Wider dashboard tiles lengthen the page on phones: acceptable, the page is short.
- A shorter search placeholder loses the hint about what can be searched: the hint stays as the accessible description.
- F7's short language codes are less friendly than the language names: only below 360 px.
- F3 changes accessibility semantics of the mini-map: check with axe and a manual tab through the details.

## Migration

None. No data, schema or env change (unless F10 option B is chosen later, as its own change).

## Open Questions

F10 (rewrite Greek place names), and confirm the recommendations for F14, F19, F22 and F23 above before the tasks that depend on them.
