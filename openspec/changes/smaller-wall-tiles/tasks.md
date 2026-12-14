# Tasks

## 1. Grid

- [ ] 1.1 Set the fluid column minimum in `apps/web/components/public/wall.module.css` (design.md) and verify in a browser at 320, 390, 768, 1440 and 1920 px, with the map beside the wall and in wall-only view: at least three across, no ordinary print wider than 220 px, no sideways scroll, legendary prints fill without gaps
- [ ] 1.2 Update the `sizes` hint in `tile.tsx` (and the eager count in `wall.tsx` if needed) and verify in the network panel that a 1440 px, 1x screen loads the 320 variant for ordinary prints

## 2. Checks

- [ ] 2.1 Check the `@feature` tags on touched files; run `pnpm lint`, `pnpm typecheck`, `pnpm run test --maxWorkers=2` and the browse e2e file with 2 workers at most; all pass
