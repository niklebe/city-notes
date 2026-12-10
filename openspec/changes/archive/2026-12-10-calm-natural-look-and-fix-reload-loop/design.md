# Design

## Context

**Reload loop (reproduced).** Next 16.4 persists Turbopack's dev cache in `.next`, which survives a container restart. After one, the entry chunk list can answer a subscription with `restart`; that bumps the server's HMR version, so the page's next subscription is stale and gets `reloadPage: "HMR hash mismatch"`, forever. Upstream: vercel/next.js#100251, #100267, #100735; fix #100291 unmerged on 2026-12-10. The compose health check (a route handler requested first after start) is a reported trigger. The home page code is not involved.

Deterministic reproduction in the stack: delete `.next`, restart, load `/en` and `/en/owner/sign-in`, restart, load `/en/feedback`: 51 loads in 12 s. With `turbopackFileSystemCacheForDev: false`: 1 load.

**Look.** Sizes already come from `styles/utopia.css` (ADR 0010); colours are tokens in `globals.css`, held to 4.5:1 (checked by hand since `limit-test-suite`). Radix is used for dialogs and the view toggle; selects and checkboxes are native.

## Goals / Non-Goals

**Goals:** the changes in proposal.md with tokens and existing dependencies.

**Non-Goals:** header structure or navigation entries, new fonts, basemap style, the Owner review list's layout, how the service worker caches in dev.

## Decisions

**Turn off the dev cache** with `experimental.turbopackFileSystemCacheForDev: false` in `next.config.ts`, with a comment naming the upstream issues so it is removed when a fixed Next ships. Alternatives: upgrade (no confirmed fix), delete `.next` on start (misses native `next dev`), patch Next (a patch to maintain). It only affects `next dev`.

**Palette.** Starting values, adjusted only as far as 4.5:1 contrast needs:

| token | light | dark |
| --- | --- | --- |
| bg (ground) | `#e9e0d2` | `#241f1a` |
| surface | `#f4eee3` | `#2e2822` |
| border | `#d3c6b2` | `#463e34` |
| text | `#3a332a` | `#ebe3d5` |
| muted | `#5f564a` | `#b3a897` |
| accent (terracotta) | `#8a4b37` | `#dfa58e` |
| paper (prints) | `#fbf8f1` | same |

Origins: neglect ochre `#bd9452`, misuse heather `#8e809f`, municipal clay `#b8725f`, none sage `#8d978a`. `theme-colors.ts` and `map-style.ts` stay in step with the CSS.

**Control surfaces** are two tokens, `--color-control` and `--color-control-border`, applied by one shared module (`components/ui/`) with `button`, `field`, `select` and `checkbox` styles, so no page restates them. Selected keeps a check mark or weight. The faint border is below 3:1; controls are identified by their text or icon, which passes.

**Radix.** Thin wrappers in `components/ui/` over `Select`, `Checkbox` and `RadioGroup`; `Label` is used directly; `ToggleGroup` and `Dialog` stay. Buttons, text, date, search and file inputs stay native (no primitive). The place filter's native multi-selects become one `Collapsible` per level holding checkboxes with the same parameter names, since Radix has no multi-select; the URL format is unchanged. Alternative: Radix Themes, rejected by ADR 0010.

**Forms.** Radix `Checkbox` and `Select` submit through hidden native inputs that exist only once hydrated. Forms that use them disable submit until then, as sign-in does. `Select` items cannot have an empty value, so a choice that can be returned to ("Generated" on review) is an item the wrapper submits as an empty string; one that is only required uses the placeholder. The review attribute rows are radio groups, which Radix also covers, so they use `RadioGroup`. Radix fields restore their first value on a form reset, so Owner forms are keyed by what is saved.

**Three across.** `grid-template-columns: repeat(auto-fill, minmax(min(<a third of the row less gaps>, calc(var(--space-3xl) * 2.5)), 1fr))`. The wall's print frame and gaps drop one step so photos keep room at 320 px. Legendary prints still span two only from 48rem. `sizes` on tiles drops to match.

**Utopia.** Sizes use `--step-*` and `--space-*`; the only literals left are the 44px touch target, hairline borders and container breakpoints.

**ADR 0026** records subtle control surfaces and the brown ground, superseding those two points of ADR 0024. No glossary change.

## Risks / Trade-offs

- [Slower first page after a restart] → accepted; edits while running are as fast as before.
- [Three prints at 320 px are about 90 px wide] → requested; the tile stays a 44px-plus target and opens the full photo.
- [Radix selects are less handy than native ones on phones] → keep lists short; check the review screen at 390 px.
- [Brown ground lowers contrast] → check the new pairs, including control backgrounds, against 4.5:1 while applying.
- [`limit-test-suite` trimmed the tests first] → follow "Testing" in CLAUDE.md.

## Migration Plan

A normal image deploy; rollback is the previous image. Installed apps pick up the theme colour on their next manifest refresh.
