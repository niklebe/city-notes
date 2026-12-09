# Design

## Context

See proposal.md. Three root layouts (`(public)/[lang]`, `(owner)/[lang]/owner`, `(offline)`) each build their own chrome; the header markup and styles live in the public layout. The Owner layout renders `LanguageBar`, which hides itself on capture, where `CaptureScreen` renders its own switch. `cacheComponents` is on, so anything reading the path in a layout is a client component under `Suspense`. Moving between root layouts is a full document load. `polaroid-public-pages` is open and restyles the header.

## Goals / Non-Goals

**Goals:** one header component for every page; no change to public caching.

**Non-Goals:** footer, bottom bar or menu button, breadcrumbs, badges in the Owner row, merging the root layouts, restyling the header (that is `polaroid-public-pages`).

## Decisions

**One `SiteHeader` in `components/nav/`, three users.** It takes the locale, an optional second row and whether to show the language switch. Styles move from `layout.module.css` into its own module. Alternative: one shared root layout, rejected because the Owner layout has its own PWA metadata and `noindex` (ADR 0017).

**Owner row chosen by segment, not by session.** The Owner layout renders it unless the segment is `sign-in`; the pages already redirect without a session, and the row carries only link names, no data or counts. Asking for the session in the layout would make the whole shell request-time. The public layout never renders it, so no per-visitor check and no cache change.

**Current page from the path**, with `aria-current="page"`; the `Suspense` fallback renders the same links unmarked, so nothing shifts. On `/{lang}` the wall is marked (also `?view=map`); a City Note page marks nothing.

**Capture holds a flag in a small context** provided by the Owner layout. `CaptureScreen` sets it while it has a photo and clears it in the effect cleanup (which also runs when `cacheComponents` hides the screen). The header and Owner row then render their entries disabled with the existing "unavailable" hint, and the switch moves into the header like everywhere else. Alternative: a confirm dialog on leaving, rejected because it adds a second behaviour beside the one the language switch already has.

**Sign out** calls `signOut()` of the Better Auth client already used by the sign-in form, then does a full load of `/{lang}` so nothing rendered for the Owner is reused.

**Offline** renders the header from `OfflineNotice`, which already picks the language in the browser. **Not-found** is `(public)/[lang]/not-found.tsx` plus a `[...rest]/page.tsx` calling `notFound()`, because without it an unmatched path gets Next's default page outside every layout. Static Owner and route segments still take priority.

**No ADR or glossary change:** layout only, no new term.

## Risks / Trade-offs

- [Offline, leaving capture means it cannot be reopened until online, as Owner pages are never cached] → the links are new but the rule is not; saved City Notes stay in the outbox. Capture is the installed app's working screen, so the Owner only leaves it by choosing to.
- [The outbox only retries while capture is open] → unchanged behaviour; entries are kept and upload on return.
- [Browser Back or a reload still drops an unsaved photo] → unchanged; out of scope.
- [The catch-all swallows a real route] → e2e checks `/{lang}/start`, `/{lang}/owner` and the public pages still answer.
- [The header grows on phones, especially in Greek] → rows wrap; keep `polaroid-public-pages`' first-photo check passing, and check 320 px in both languages.

## Migration Plan

A normal image deploy; rollback is the previous image. The service worker precaches the new offline page with the build.
