# Design

## Context

`wall.module.css` uses `repeat(auto-fill, minmax(min(third, var(--space-3xl) * 2.5), 1fr))` with `grid-auto-flow: dense`, inside a `container-type: inline-size` wrapper. See proposal.md.

## Goals / Non-Goals

**Goals:** smaller prints, more columns on wide walls, still pure CSS from the Utopia tokens (ADR 0010).

**Non-Goals:** a masonry layout, other aspect ratios, a size setting for Viewers, a change to page size or image variants.

## Decisions

- **`clamp()` for the column minimum**, keeping `auto-fill` and `minmax()`:
  `minmax(min(third, clamp(var(--space-3xl) * 0.85, 18cqi, var(--space-3xl))), 1fr)`.
  The upper bound is the Pinned Photo's largest width, so wall and map read as the same prints; `18cqi` is the Pinned Photo's fluid factor, applied to the wall's width. Alternatives: the Pinned Photo's own `clamp()` (four prints of about 75 px on a phone, too small to read); `max-width` on the print (leaves gaps in the row); `auto-fit` (stretches a few results into huge prints).
- **Keep `third` as the outer `min()`**, so phones still get three across.
- **Legendary span** stays at two columns from a 48rem wall.
- **`sizes`**: cap the wide-screen hint at the new print width (`10rem`, doubled for legendary prints).

## Risks / Trade-offs

- [A filtered wall with one or two results] → `auto-fill` keeps empty tracks, so the prints stay small. Intended.
- [More prints on the first screen than the eagerly loaded four] → raise the eager count to the first row if a lazy print is visibly late.
