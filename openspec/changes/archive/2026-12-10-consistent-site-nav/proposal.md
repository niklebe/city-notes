# Proposal

## Why

Only the public pages have a header. Owner screens have none: the Owner moves between them through the dashboard and a few one-off links ("Capture" on the review queue, "home" on feedback moderation, nothing on capture or on the way to the wall), which is worst in the installed app, where there is no address bar. There is also no way to sign out.

## What Changes

- One top header (site name, Wall, Suggest a feature, language switch) on every page: public, Owner, offline and not-found.
- Owner screens, except sign-in, add a second row: Dashboard, New City Note, Review, Moderation, Sign out.
- The current page is marked in both rows.
- A sign-out control, which does not exist today.
- While the capture screen holds an unsaved photo, header and Owner row controls that would leave the screen are unavailable, as the language switch is now.
- The one-off links and the separate Owner language bar that the header makes redundant are removed. Contextual back links (City Note page to wall, review detail to queue) stay.
- Public pages stay identical for everyone: no Owner links appear on them. The footer's Owner sign-in link remains the way in.

## Capabilities

### New Capabilities
- `site-navigation`: the shared header, the Owner row, current-page marking, sign-out and protection of an unsaved capture.

### Modified Capabilities
- `owner-dashboard`: the New City Note button is the dashboard's first control below the header, not on the page.

## Open questions

- Settles (the Owner's choice on 2026-12-09): one shared header with an Owner row rather than two separate navs or one that changes for a signed-in Owner; top header on phones rather than a bottom bar or menu button.
- Leaves open: waiting counts in the Owner row (they stay on the dashboard).

## Impact

- `apps/web`: both root layouts and the offline layout, a shared header component, `components/owner/language-bar.*` (removed), capture, review queue and moderation screens, a new not-found page, message packs, e2e tests.
- Uses the existing `/api/auth/sign-out` route. No schema, dependency, env variable or deploy change.
- Apply after the open change `polaroid-public-pages`, which restyles the header this change shares.
