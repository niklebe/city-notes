# Proposal

## Why

In the local stack, opening the home page can reload it several times a second, without end: a Next.js 16.4 bug makes `next dev` answer a restored dev cache with a reload every time. The public pages also show too few photos at once, hide their controls, and sit on a cool, near-white ground.

## What Changes

- Stop the reload loop: the dev server no longer keeps Turbopack's dev cache between restarts.
- Wall prints are smaller: at least three across at every width, 320 px phones included, more on wider screens.
- Controls get subtle backgrounds and borders again.
- Every interactive component Radix Primitives covers (selects, checkboxes, toggle groups, dialogs, labels) uses them, on public and Owner pages. Buttons and text, date and file inputs have no primitive and share one style.
- A paler, natural palette on a soft brown ground, in both themes, including the Category Origin colours on the wall and map and the installed app's theme colour.
- All sizes come from the Utopia scales.

Assumed from the request and confirmed by the Owner: "3 rows" means three across; "site-wide" includes Owner pages; borders and a browner ground replace the current look.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `public-visual-design`: three prints across, subtle control surfaces instead of unboxed controls, natural palette on a brown ground, consistent controls on public and Owner pages.
- `platform-infrastructure`: pages in the local stack load once, also after a restart.

## Open questions

- Reverses part of ADR 0024 (controls without borders or fills), on the Owner's request. A new ADR 0026 records it; the instant-print look stays.
- Settles nothing from earlier Open Questions or `docs/archive/wayfinder/`.

## Impact

- `apps/web`: `next.config.ts`, `app/globals.css`, CSS modules, filter sheet, wall toolbar, Owner review and moderation forms, `lib/theme-colors.ts`, `lib/map-style.ts`, e2e and unit tests.
- No new dependency (`radix-ui` is installed), schema, env variable or deploy change. Production does not use the dev cache.
- Local restarts compile pages from scratch.
