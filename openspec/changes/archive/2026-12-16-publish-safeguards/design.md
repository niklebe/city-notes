# Design

## Context

See proposal.md for the motivation. What this builds on:

- **Settle** (`packages/core/src/pipeline/settle.ts`): `decideSettle` is a pure function of the current Triage and Judgement, covered by one table test (`settle.test.ts`, "publishes only when the layers agree with enough confidence"). The review reason is free text (`city_note.review_reason`), so a new reason needs no migration. L1 already stores `triage.faces_visible` / `plates_visible`, and the review item shows a warning for them, but `decideSettle` never reads them.
- **L2** (`analysis/types.ts`, `prompts.ts`): the Judgement schema has no face or plate answer. The prompt's "Guardrails for captions" already forbid singling out people, businesses, brands, plates and officials. `L2_PROMPT_VERSION` is `l2p3` (`versions.ts`), and an Anthropic adapter with a City-dependent prompt reports its own `promptVersion`.
- **Images** (`pipeline/image.ts`): `processPhoto(original)` decodes once with `.rotate()` (EXIF orientation), writes the 320/800/1600 WebP variants without metadata, and builds the 1568 px analysis JPEG. `replace-photo.ts` shows how a photo is swapped: write the original, bump `city_note.photo_version`, delete the old variants and analysis JPEG, then re-run Analysis. Originals come mostly as JPEG of at most 2048 px, because the phone downscales them (`apps/web/lib/capture/downscale.ts`). HEIC arrives only when the browser cannot decode it.
- **Image route** (`apps/web/lib/image-route.ts`): `/img/{id}/{w}.webp` serves the current variant for any valid id with `CACHE_IMMUTABLE`, and ignores the `?v=` version the pages add. Cloudflare's default cache key includes the query string. So every `?v=N` URL ever requested stays at the edge with the bytes it had then, and a Hidden City Note's variants are still served to anyone who has its id.
- **Captions shown**: `apps/web/lib/caption.ts` picks `captionOverride[locale] || remark || caption[locale]`, so the details component already knows which source won.
- **Footer**: `apps/web/app/(public)/[lang]/layout.tsx` renders the attribution lines and the Owner sign-in link. The working tree has an uncommitted edit to `layout.module.css` from another session. Apply must rebase onto whatever is committed by then and not overwrite it.
- **City Entry** (`packages/core/src/city.ts`): a strict zod schema with per-language `text` blocks, validated at start.
- **Vendored docs**:
  - Cloudflare purge, fetched for this change: `docs/vendor/cloudflare/api-cache-purge-notes.md`, `cache-how-to-purge-cache-*.md`.
  - Radix Dialog for the Blur editor's frame.
  - sharp is not vendored. The few calls used here (`extract`, `resize` with `kernel: 'nearest'`, `composite`, `jpeg`) are the ones `image.ts` already uses or their direct siblings. Apply checks them against the sharp docs it fetches into `docs/vendor/sharp/`.
- **Test budget**:
  - unit 41/44, integration 44/44, e2e 12/12 (97/100);
  - `add-city-note-reports` plans +1 unit test.

## Goals / Non-Goals

**Goals:**
- No City Note with a recognisable face or legible plate becomes public without the Owner seeing it first.
- A blur leaves no unblurred copy anywhere the system controls: the original, the variants, the analysis JPEG, and the Cloudflare edge.
- Every withdrawal (Hide, Blur, Change photo) also takes the old photo off the edge.
- The operator's details are configuration, not code.

**Non-Goals:**
- Automatic detection or blurring of faces and plates.
- Copies outside the system's control: a Viewer's browser cache or service worker, screenshots, third parties. The privacy page says that a removal cannot reach these.
- Coarser public coordinates for private frontages (see proposal, Open questions).
- A cookie banner. The only cookie on public pages is the vote cookie, which is strictly necessary for the vote the Viewer asks for. Turnstile is loaded only when a form is used. Both are explained on the privacy page.
- Legal advice. The page texts are drafts, and the pre-launch checklist sends them to a lawyer.

## Decisions

### D1. L2 answers faces and plates; settle holds on either layer
- **Output**: the L2 output schema gains `faces_visible: boolean` and `plates_visible: boolean`, with the same wording as the L1 questions. They are stored as nullable `judgement.faces_visible` / `plates_visible`. Older Judgements keep `null`, meaning "not asked".
- **Prompt version**: the prompt version moves to `l2p4`, together with the D3 caption rule.
- **Settle**: `decideSettle` gains one check, placed just before the final publish: if any of `t.facesVisible`, `t.platesVisible`, `j.facesVisible`, `j.platesVisible` is true, it returns `needs-review` with reason `faces_or_plates`.
  - It goes last so that a more specific reason (an error, `unclassifiable`, disagreement, low confidence) still wins. The review item already shows the face/plate warning whatever the reason, so nothing is lost.
  - A missing Triage already ends in `not_checked`.
- **Publishing from review** (`publishNote`) is unchanged. It is the Owner's confirmation, and nothing records it separately.
- *Rejected*: L1 alone. Jev is the cheap layer, and one missed plate is the costly failure. Two booleans on a call already being paid for are free.
- *Rejected*: holding on low confidence in a "no" answer. Both models answer booleans, and the Report control catches what both miss.

### D2. Blur is pixelation burned into the original, in the web server action
- **Editor**: a client component on the review item, `BlurEditor`, shows the 1600 px variant. The Owner drags rectangles over it, with pointer events on an overlay and keyboard nudging for focused boxes, and can remove a box before saving.
  - Coordinates are sent as fractions (0..1) of the displayed, already-oriented image, so they do not depend on the size shown.
  - At most 20 rectangles; each must have area greater than 0 and lie inside the image after clamping.
- **Server action**: `blur(lang, id, rects)` calls `requireOwner()`, then core `blurPhoto(db, storage, id, rects)`.
- **What `blurPhoto` does**:
  1. Read the original and decode it exactly as `processPhoto` does (`failOn: 'error'`, `.rotate()`).
  2. For each rectangle, grown by 8% on each side (a hand-drawn box tends to be tight): extract it, shrink it to at most 6 blocks across its shorter side (the default kernel, so each block is the average of its pixels and no stray character pixel survives), enlarge it back with `nearest`, and composite it over the image. sharp runs `rotate` and `extract` before `composite` in one pipeline (`docs/vendor/sharp/api-composite.md`), so the photo is oriented into raw pixels first and composited in a second pipeline.
     - Six blocks across a plate or a face leaves nothing to read or recognise.
     - Gaussian blur is *rejected*: strong blur of text can be partly reversed, and a weak one does not hide a face.
  3. Encode the result as the new original: JPEG at quality 90, with no metadata, and orientation already applied.
  4. Run `processPhoto` on it for the variants and the analysis JPEG.
  5. Write in this order: the variants, then the analysis JPEG, then the original (`original.jpg`). Delete the old original if its extension differed. Bump `photo_version`.
     - The public-facing copies go first, so a crash part-way never leaves the public variants less blurred than the original.
     - Repeating the action is safe.
  6. Return the new version. The action then revalidates the City Note's cache tags and calls the purge (D4).
- **What stays unchanged**: no new Analysis, no status change, and phash is left as it was (a blurred patch does not change what counts as a near-duplicate).
- **Why the web server and not the worker**: the Owner waits for one photo of about 1 MB, sharp is already a web dependency, and a worker job would need a new queue stage and a pending state in the UI for an action that takes about a second. HEIC originals decode the same way as in ingest. If the web image's sharp cannot decode one, the action returns `photo-unreadable` and the Owner uses Change photo.
- *Rejected*: storing rectangles and applying them on every render. That keeps an unblurred original, which an erasure request must be able to remove, and it complicates Retry.
- *Rejected*: automatic detection with model bounding boxes (imprecise) or a local detector (a new model and dependency on a small shared server). Left open in the proposal.
- The new term **Blur** goes into the glossary, with "redact", "mask" and "censor" as the synonyms to avoid.

### D3. A Caption rule against claims of fact
Add to the prompt's "Guardrails for captions": do not state as fact anything the photo does not show (how long the problem has lasted, who is responsible, complaints, costs, what anyone said or did), unless the Remark says it. Opinion and description of what is visible stay allowed. This ships with D1's `l2p4`.

- **Evaluation**: there is a paid evaluation set (ADR 0031). Apply runs it once after the prompt change, within its own budget, to check that Category accuracy did not move. It also reads the Captions for invented history.
- **No unit test**: wording is not tested (CLAUDE.md).

### D4. The image route serves only public City Notes; withdrawals purge by prefix
- **Route**:
  - `serveVariant` takes an `isPublic(id)` lookup: one indexed read through the `public_city_note` view, the same rule as every other public read.
  - Public City Note: same as today (immutable).
  - Otherwise, a valid Owner session gets the variant with `Cache-Control: private, no-store`.
  - Anyone else gets the existing 404 with `max-age=60`.
  - The session check uses Better Auth's `getSession` as the Owner pages do. It runs only on that branch, so public image hits cost one extra query on an edge miss, and the edge absorbs almost all of them.
- **Purge helper**:
  - `purgeNoteImages(id)` in `apps/web/lib/cdn-purge.ts` sends `POST /zones/{CLOUDFLARE_ZONE_ID}/purge_cache` with `{"prefixes": ["{SITE_URL host}/img/{id}/"]}` and a bearer `CLOUDFLARE_PURGE_TOKEN`.
  - One prefix covers every width and every `?v=` (to be confirmed after the first production deploy with `cf-cache-status`, as the vendored notes say; there is no staging website).
  - It is called after the action has committed by `hide`, `blur` and `changePhoto` in `review/[id]/actions.ts`. `add-city-note-reports` calls it from its Report hide path when the two meet.
  - Free plan limits are 5 prefix requests a minute and a bucket of 25, far above how often the Owner acts.
  - **Failure**: the helper runs after the response is sent (Next.js `after()`), retries 3 times with backoff and then logs a warning. It never throws into the action. Unset variables mean it logs once and does nothing (local stacks).
- **Order inside Hide**: hide first, so the origin refuses, then purge. A request that reaches the edge between the two gets the refusal from the origin, never a re-cache of the photo.
- *Rejected*: putting the version into the path and the key (`/img/{id}/{v}/{w}.webp`). Old URLs would still sit at the edge until purged, so the purge is needed anyway.
- *Rejected*: short edge TTLs for images. That costs bandwidth and speed on every view to cover a rare event.
- *Rejected*: purge by single URL. It needs every past version × 3 widths spelled out.

### D5. Operator details in the City Entry
```ts
legal: {
  controller: text,                    // name shown as the data controller
  contactEmail: z.string().email(),
  authority: { name: perLanguage, url: z.string().url() },
}
```
- **Validation**: required in `cityEntrySchema`, so an entry without it fails at start (the spec's "Missing contact").
- **Athens entry**: gets placeholder values that are visibly placeholders (`controller: 'TO FILL: controller name'`, an `example.invalid` address). The authority is the Hellenic Data Protection Authority (Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα, `https://www.dpa.gr`).
- **Launch blocker**: the pre-launch checklist makes filling these in a blocker. The production deploy could also refuse placeholder values; that is noted as a risk rather than built, to keep local stacks simple.
- *Rejected*: env variables. They would make legal text deploy-specific and untranslatable, and the City Entry is where per-city public text already lives (ADR 0018).

### D6. The privacy-and-contact page
- **Route and caching**: `app/(public)/[lang]/privacy/page.tsx`, a server component with public cache headers like the other public pages, and metadata with the page title.
- **Text**: it lives in the message catalogues (`privacy` section in `apps/web/lib/i18n/messages/{en,el}.ts`), written natively in each language, with the City Entry values interpolated. The sections follow the spec's list, with `id`s so the board can link to `#contact`.
- **Processors** are named by role and company: Hetzner (servers and storage, Germany), Cloudflare (CDN and Turnstile), Anthropic and the Jev gateway (Analysis), and the basemap provider. Apply checks the list against `.env.example` so it names what the deployment actually uses.
- **Retention**:
  - photos and Analyses are kept while the City Note exists;
  - Hidden City Notes are kept but not public;
  - the hashed IPs live in Redis rate-limit windows only;
  - server logs follow Coolify's rotation.
- **Report control**: the page mentions it only if the route exists at build time. In practice that is a static boolean in the message file, flipped by whichever change lands second.
- **Footer**: the link sits in the existing sign-in row (the spec delta), as a plain text link in the same style. The board gets one line under the form's intro, linking to `/{lang}/privacy#contact`.

### D7. The AI caption label
`caption.ts` gains `captionSource(note, locale): 'override' | 'remark' | 'generated'`. When the source is `generated`, `note-detail.tsx` shows a small muted label after the Caption: "AI caption" / "Λεζάντα από ΤΝ", with a `title`/`TagTip` explaining that it was written by AI and checked by the Owner when flagged. Wall prints and map popups do not show it, because they show no Caption or only a truncated one. Details is where the Caption is read.

### D8. Tests (1 new; unit 41 → 42, or 43 with `add-city-note-reports`)
- **Settle**: add rows to the existing `decideSettle` table test (one rule, the CLAUDE.md exception): agreeing layers with a plate seen only by L2 → `faces_or_plates`, and with a face seen only by L1 → `faces_or_plates`. No new test. This protects against private data being shown (CLAUDE.md reason 2).
- **New unit test** `packages/core/src/blur-photo.test.ts`: blur a synthetic high-contrast patch, and assert that every variant and the stored original have, inside the rectangle, a pixel variance below a threshold, and outside it, unchanged pixels within JPEG tolerance. It protects against private data being shown (reason 2): a blur that silently fails is a leak. Core has no in-memory storage, so the transform is the pure `blurImages(original, rects)` and the test exercises it directly; `blurPhoto` only adds storage writes and the version bump, which the observation in 4.4 covers.
- **No new integration test** (the group is full). The route's public check reuses the `public_city_note` view that `browse.int.test.ts` covers.
- **Verified by observation**, in a second stack and on staging:
  - Hide → old image URL 404s and shows `cf-cache-status: MISS` or `DYNAMIC`, not `HIT`;
  - Blur → old `?v=` URL returns blurred bytes;
  - the footer at 320 and 1440 px in both languages;
  - the AI label is present or absent by source;
  - the privacy page in both languages.

### D9. ADR
A new ADR, numbered next free at apply time (0031 is taken by the evaluation set, and `add-city-note-reports` also plans one). Title: "Faces and plates are held and blurred by hand; withdrawn photos are purged from the edge".
- **Decision**: D1, D2 and D4.
- **Rejected**: auto-publish with a takedown afterwards only; automatic blurring; Gaussian blur; short image TTLs.
- **Cost**: more City Notes in the review queue (every parked car with a readable plate), a Cloudflare token to keep, and one database read per edge-missed image request.
- It also records that the site is non-commercial, which the monument rule in the capture checklist relies on.

## Risks / Trade-offs

- [Many City Notes held for plates, so the review queue grows] → expected and accepted. Blur plus Publish is two actions. If it proves too slow, automatic detection is the open follow-up.
- [Both models miss a face or plate] → the Report control (`add-city-note-reports`) and Hide, now with the edge purge.
- [Hetzner bucket versioning or a backup keeps the unblurred original] → the operations checklist confirms that versioning is off on the photo bucket. If bucket backups are ever added, they need a retention limit, which is recorded there.
- [The prefix purge does not cover `?v=` variants as expected] → verified on staging before promotion. The fallback is a single-file purge of `?v=0..current` × 3 widths (at most 100 per request).
- [A purge token leak] → the token is scoped to Cache Purge on one zone. The worst case is a cache flush.
- [The image route's database read adds origin load] → only on edge misses. Immutable variants make those rare.
- [The privacy page goes live with placeholder operator details] → the pre-launch checklist blocks on it, and the values are visibly placeholders.
- [Pixelation of a very small box is still readable] → the 8% growth, plus a minimum box of 24 px on the original after growth.
- [The L2 prompt change moves Category accuracy] → one evaluation-set run after the change (D3).

## Migration Plan

One additive Drizzle migration: `judgement.faces_visible` and `judgement.plates_visible`, both nullable booleans, with no backfill.
- **Deploy**: set `CLOUDFLARE_ZONE_ID` and `CLOUDFLARE_PURGE_TOKEN` in Coolify for the web app first (DEPLOYMENT.md), then promote as usual.
- **Existing City Notes**: already-published ones are not re-checked automatically. A one-off Owner task in the operations checklist is to filter the review list by the stored L1 face/plate flags and blur or hide them before launch. The review page can already show those flags.
- **Rollback**: the previous image ignores the new columns and the new reason. City Notes held for `faces_or_plates` stay in the queue, which is safe.

## Open Questions

- *Resolved:* the filter fitted and was built ("Face or plate" in the review list).
- Whether to add a "face or plate seen" filter to the Owner review list for the pre-launch sweep, or to do the sweep with a one-off query. This decides only how the Owner finds them. Default: a filter, if it fits beside the existing low-confidence filter without layout changes.
