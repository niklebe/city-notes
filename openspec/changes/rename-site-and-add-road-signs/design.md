# Design

## Context

See proposal.md. Today `siteName` and `shortName` are single strings (`packages/core/src/city.ts`), read through `siteCopy` for the catalogues and directly by the manifest, offline layout and notice, sign-in page, worker log and the Analysis prompt. The header is `components/nav/site-header.tsx`; places are links separated by "·" in `note-detail.tsx` / `note.module.css`. The palette is pale (ADR 0026); product code names no city (ADR 0018).

## Goals / Non-Goals

**Goals:** the new name in every place the old one shows; one small sign stylesheet reused everywhere.

**Non-Goals:** per-city sign styles, a sign font, new icons, map styling, redesign of buttons and other controls, a new domain.

## Decisions

- **`siteName` becomes `perLanguage`** in the City Entry schema, checked like the taglines. `shortName` stays one string ("ParoAdy"). Manifest, offline layout, worker log and the Analysis prompt use `siteName[defaultLanguage]`; sign-in page, offline notice and catalogues use the page's language. Alternative: one name "ΠαρΟδία / ParoAdy" everywhere (too long for a phone header).
- **The prompt version is not bumped**: only the site's name inside the prompt changes, and nothing is re-analysed.
- **One `components/ui/sign.module.css`** with a plate, a blue and a green variant and an arrow drawn in CSS (`content: '→' / ''`, so it is not announced). Alternative: SVG or image signs (no text scaling, more weight).
- **Tokens** in `globals.css`: `--sign-blue: #3f5f85`, `--sign-green: #4a6a50`, `--sign-ink: #fbf8f1` (6.2:1 and 5.7:1), not redefined in dark mode or inside `.print`. The light inner border separates a plate from the dark ground.
- **The site name is never uppercased**, which would erase the capital Ο of the pun. The `::first-letter` accent is dropped. Place plates are uppercased like real signs with CSS and the right `lang`, so Greek accents drop correctly and data is untouched.
- **Signs show the page's language only**, not the bilingual pair of real signs.
- **Headings**: the `h1` itself takes the sign class (dashboard, review queue, moderation, capture, feedback board, not-found, offline); the hidden wall heading and the details header do not. The sign-in title, being the site name, is a name plate.
- **ADR 0027** records the sign style: muted sign colours on sign elements only, one style for all cities. It adds to ADR 0026 and keeps ADR 0018.

## Risks / Trade-offs

- [Plates make the header wider] → compact padding below 30rem; verify at 320 px in Greek.
- [Too many signs look busy] → only the listed elements; buttons and fields unchanged.
- [`fix-design-review-findings` edits the same files] → apply it first.
- [An installed app keeps its old name] → browsers update it in their own time; reinstall if needed.
