# Proposal

## Why

City Notes are public photos of streets, and the Owner's review cannot catch everything: a face or number plate the Triage missed, a City Note pinned in the wrong place, or one that someone finds offensive. Today a Viewer has no way to say so, and the Owner only learns of it by chance. A Report lets anyone point at a City Note and say why, and takes the City Note off the site at once until the Owner has looked, which is the safe default for personal data and defamation.

## What Changes

- Every City Note's details (full page, panel and modal) get a **Report** control that opens a short form: one reason from a closed list (`personal-data`, `wrong-information`, `offensive`, `other`) and a text in the Viewer's own words, up to 500 characters, required for `other` and optional otherwise.
- Every Report passes a server-verified **Cloudflare Turnstile** check and a per-IP rate limit (3 per hour), like a Suggestion. No account and no personal data; the client IP is stored only as a salted hash.
- **One Report hides the City Note.** An accepted Report makes the City Note Hidden immediately and drops it from public views within the existing cache bound. Two guards keep this from becoming a takedown button:
  - a City Note the Owner has already restored after a Report is not hidden again by later Reports; they only queue for the Owner;
  - at most 10 City Notes a day are hidden by Reports, site-wide; past that, Reports queue without hiding.
- A new Owner page, **Reports**, lists open Reports grouped by City Note, with the photo, each reason and text (plain text), and two decisions: **Restore** (unhide, dismiss the Reports, stop further auto-hiding) or **Keep hidden** (uphold the Reports; the City Note stays Hidden).
- The Owner dashboard counts open Reports and links to the Reports page with a badge; the review item marks a City Note hidden by a Report.
- Unhiding a reported City Note from the review item counts as Restore.
- New domain term **Report** in `GLOSSARY.md`; "report" is removed from the City Note's Avoid list, and the Viewer entry now includes reporting.
- New ADR: Viewers can hide a City Note with one Report. This **amends ADR 0009**, which says the feedback board is the Viewers' "exactly one write surface". It is worth reopening because the board was about roadmap input, while Reports protect the people in the photos and the Owner against a published mistake. The same Turnstile, rate-limit and hashed-IP rules carry over.

## Capabilities

### New Capabilities
- `city-note-reports`: Viewers reporting a City Note with a reason, the humanity check and rate limit, auto-hiding on a Report and its guards, and the Owner's Reports moderation page.

### Modified Capabilities
- `owner-dashboard`: the dashboard gains an open-Reports statistic, and the links gain a Reports link with a badge ("Feedback statistics" and "Links to Owner pages").

## Open questions

- Settles nothing from the foundation's Open Questions. The foundation design reserved the word "reports" for statistical reports and spatial analysis. That follow-up is still open and will need another name, such as "statistics".
- Left open: the final per-IP limit and the daily auto-hide cap. Both are constants, tuned after launch like the Suggestion limits.
- Left open: telling the Owner by e-mail or push. For now only the dashboard and its badge show open Reports.

## Impact

- **Database**: new `city_note_report` table and `report_reason` / `report_status` enums; new `city_note.reports_cleared_at` column (one Drizzle migration, additive).
- **Core** (`packages/core`): new `reports.ts` (input schema, submit with Turnstile and rate limit, auto-hide decision, Owner decisions, listing); `ratelimit.ts` gains a `report` rule; `owner-review.ts`'s unhide also resolves open Reports; `owner-dashboard.ts` counts open Reports. The Turnstile verifier and IP hash are reused from `feedback.ts`.
- **Web** (`apps/web`): `POST /api/city-notes/[id]/reports`; a Report dialog in the City Note details, sharing a Turnstile widget hook with the Suggestion form; a `/{code}/owner/reports` page with server actions; dashboard and menu link; message catalogues in every Site Language.
- **Docs**: `GLOSSARY.md`, a new ADR, `docs/architecture.md` (a second Viewer write path). No new env variables or services; `DEPLOYMENT.md` is unchanged.
