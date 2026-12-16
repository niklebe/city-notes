# Proposal

## Why

ParoAdy publishes geolocated, mocking photos of public space. Photographing and ridiculing the street is lawful in Greece, but four things around it are not handled:

1. **People and vehicles reach the public site unseen.** L1 flags faces and number plates, but L3 ignores the flags and auto-publishes. Nothing can blur a region. A number plate is personal data, and cars parked on pavements are expected to be one of the most common subjects (`vehicle-involved`, `forces-walking-on-road`). A public, geolocated, mocking photo of an identifiable car is the "naming and shaming" that EU data protection authorities act on.
2. **Captions can state invented facts.** L2 writes the Caption, and L3 publishes it without review when the layers agree. Opinion and exaggeration are safe. A false statement of fact ("unrepaired for three years", "the municipality ignored every complaint") is what Greek defamation law (Penal Code 362 and 363, Civil Code 57/59) acts on.
3. **The site has no privacy notice and no contact.** GDPR (Article 13; the media exemption in Article 85 and Law 4624/2019 Article 28 relaxes the rules but does not remove this), the Digital Services Act's contact point and notice route for the feedback board (Articles 11, 12 and 16), and the AI Act's disclosure of AI-generated public text (Article 50, in force since August 2026) all expect a few plain pages and labels the site does not have.
4. **Things only the Owner can do**, such as not photographing military areas, not selling photos of monuments, and having a lawyer read the result, are written down nowhere.

This should be done before the site is announced. The open change `add-city-note-reports` lets Viewers take a City Note down after the fact. This change keeps problems from being published in the first place, and gives Viewers a page that says who runs the site and how to reach them.

## What Changes

- **Faces and plates hold a City Note for review.** L2 also answers whether a face is recognisable or a number plate legible, as L1 already does. If either layer says yes, L3 sends the City Note to `needs-review` with the new reason `faces_or_plates` instead of publishing it. Publishing it from review is the Owner's confirmation.
- **The Owner can blur parts of a photo.** On the review item, the Owner marks one or more rectangles on the photo and saves. The rectangles are pixelated permanently in the stored original, the variants and the analysis JPEG. The photo version is bumped, so cached copies change. No new Analysis runs, so nothing is paid. A wrong blur is undone with Change photo. This **reopens a Non-Goal** of the foundation and of `add-city-note-reports` ("automatic blurring of faces or number plates"): the blur here is manual. Automatic detection stays out of scope (see design).
- **Captions make no claims of fact beyond the photo.** The Caption guardrails gain a rule: no statements about how long a problem has lasted, who is responsible, complaints, costs or what anyone said or did, unless the Owner's Remark says so. The L2 prompt version moves on.
- **A privacy-and-contact page** in every Site Language, linked from the footer on every public page. It says who runs the site and how to reach them, what is collected (photos with Location, the vote cookie, the hashed IP and Turnstile check, server logs), who processes it (hosting, Cloudflare, the Analysis providers, the basemap), how faces and plates are handled, that Captions are written by AI, how to ask for a City Note to be removed or corrected (the Report control, or the contact address), the Viewer's rights, and the supervisory authority.
- **The operator's details come from the City Entry:** a new `legal` block with the controller's name, a contact e-mail, and the supervisory authority's name and link per Site Language. No city or person is named in product code.
- **A withdrawn photo really leaves the site.** Today `/img/{id}/{w}.webp` serves any City Note's variants, and Cloudflare keeps every `?v=` URL forever (immutable). So a Hidden City Note's photo, or the unblurred photo after a Blur or Change photo, stays reachable through an old URL. The image route now serves variants only for public City Notes (and privately to the Owner). Hide, Blur and Change photo purge the City Note's image URLs from Cloudflare by prefix. This closes the gap for the Report control in `add-city-note-reports` too, whose hiding relies on Hide.
- **AI-written Captions are labelled.** City Note details show a small "AI caption" note beside a Caption that L2 wrote. A Caption from the Owner's Remark or the Owner's Override carries no label.
- **The feedback board names the way to object** to a Suggestion: a short line linking to the contact section.
- **Owner guidance in `docs/operations.md`:** a capture checklist (no military or restricted areas, nothing from private property, no drones, no commercial use of photos of archaeological sites) and a pre-launch legal checklist (have a Greek media or data-protection lawyer read the privacy page and the landing copy, and fill in the City Entry's `legal` block).
- New glossary term **Blur**. New ADR: publishing safeguards for people, vehicles and claims, and the site states who runs it.

## Capabilities

### New Capabilities
- `legal-notices`: the privacy-and-contact page, its contents and footer link, the operator details in the City Entry, the AI caption label, and the board's pointer to it.

### Modified Capabilities
- `city-note-analysis`: L2 answers faces and plates ("L2 detailed judgement"); L3 holds flagged City Notes ("L3 agreement check"); Caption guardrails forbid claims of fact; new requirement "Blur part of a photo".
- `public-visual-design`: "Footer links keep their own row" gains the privacy-and-contact link.
- `platform-infrastructure`: variants are served only for public City Notes, and to the Owner ("Originals are private, variants are public"); new requirement "Withdrawn photos leave the edge" (a Cloudflare purge on Hide, Blur and Change photo).

## Open questions

- **Settled:** the foundation's position that blurring is out of scope is replaced by a manual Blur. The foundation's L1 requirement ("so the Owner can act on them") now has an action.
- **Left open, Owner's decision:** whose name goes in the controller field: the Owner's own name, a pseudonym, or a legal entity. GDPR Article 13 expects the controller's identity. A pseudonym with a working contact address is weaker but common for small sites. The config field takes whatever the Owner chooses. The privacy page cannot be published until it is filled, so the lawyer review should settle it.
- **Left open, Owner's decision:** the contact address. A dedicated address rather than a personal mailbox is recommended, because it ends up committed and public.
- **Left open:** automatic face and plate detection and blurring (for example a small on-device detector in the worker). It is revisited if the Owner finds manual Blur too slow in practice.
- **Left open:** coarser public coordinates for problems on private frontages. Not done, because the exact spot is the point of the map. Captions already never single out a business or property, and the Report control covers the rest.
- Depends on, but does not block on, `add-city-note-reports`. The privacy page mentions the Report control when that change is in, and the contact address alone otherwise.

## Impact

- **Core** (`packages/core`):
  - `analysis/types.ts` and `prompts.ts`: L2 schema gains `faces_visible`/`plates_visible`; Caption rule text.
  - `versions.ts`: L2 prompt version.
  - `pipeline/settle.ts`: new reason `faces_or_plates`.
  - `db/schema.ts`: `judgement.faces_visible`, `judgement.plates_visible` (nullable booleans, one additive migration; the review reason is free text, so `faces_or_plates` needs no enum change).
  - New `blur-photo.ts` (pixelate rectangles in the original, rebuild variants and analysis JPEG, bump the version), reusing `pipeline/image.ts`.
  - `city.ts`: the `legal` block in the City Entry schema.
- **Web** (`apps/web`):
  - The image route checks that the City Note is public, or that the Owner is signed in.
  - A Cloudflare purge helper called by Hide, Blur and Change photo.
  - A Blur editor on the Owner review item with a server action.
  - A `/{lang}/privacy` page.
  - A footer link.
  - The AI caption label in `note-detail.tsx`.
  - A line on the feedback board.
  - Message catalogues in every Site Language.
- **Config**: `cities.config.ts` `athens.legal`, with placeholders the Owner fills before launch.
- **Docs**: `GLOSSARY.md` (Blur), a new ADR, `docs/operations.md` (capture and pre-launch legal checklists), `docs/architecture.md` (the Blur path).
- **Config and deploy**: two new optional variables for the purge, `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_PURGE_TOKEN` (a zone token with only the Cache Purge permission). They go into the env schema, the web service in `compose.yaml`, `.env.example`, and `DEPLOYMENT.md` (create the token, set both in Coolify), together with a pre-launch pointer to the legal checklist. No new service or image.
- **Cost**: none per City Note. Blur makes no model call. The L2 output gains two booleans.
