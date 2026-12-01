# Operations

Runbook for Rediculous Athens: deploy, secrets, backups and restore, and the checks the Owner runs on real devices. Sections marked _TODO_ are filled in when that work lands (tasks 4.7, 4.8 and 6.11 of `redefine-project-foundation`; the live deploy, production smoke test and Cloudflare cache check belong to a later go-live change).

## Deploy

_TODO (task 4.7):_ Coolify server, Postgres (PostGIS) and Redis resources, `web` and `worker` apps from `main`, Cloudflare Tunnel, DNS, buckets, backups.

## Secrets

_TODO (task 4.8):_ where each variable in `.env.example` lives in Coolify and how to rotate it.

## Disaster recovery

_TODO (task 4.8):_ restore procedure and the result of the rehearsal.

## Owner device tests

Run these on real phones and record the result in the table. They come from archived wayfinder ticket #15. The app does not depend on the answers (the manual pin covers geolocation failure, EXIF GPS is never trusted, and the map draws markers as MapLibre layers rather than HTML), but the results tell us whether those fallbacks are needed often.

How to run:

1. **iOS standalone geolocation prompt.** On an iPhone, open the site in Safari, add it to the Home Screen, sign in, and start a capture so the location prompt appears; allow it. Close the app fully (swipe it away), reopen it from the Home Screen and start another capture. Repeat after a phone restart. Record whether iOS asks again each launch, once per day, or never.
2. **Android EXIF on camera captures.** In Chrome on Android, open the installed app and take a photo with the capture button (camera, not gallery). Before upload, the app reads the file; check in the browser dev tools (remote debugging) or by downloading the original from the bucket whether the JPEG still contains GPS EXIF. Informational only: the app uses the device fix, not EXIF.
3. **iOS map performance.** On an iPhone in Safari, open the map with about 50 City Notes visible (or the 2,000-point fixture once it exists), pan and pinch-zoom for 30 seconds. Record whether panning stays smooth, whether markers and clusters keep their size, and whether the page ever reloads.

| # | Check | Device / OS / browser | Date | Result | Notes |
|---|---|---|---|---|---|
| 1 | iOS standalone: geolocation prompt persists across launches? | | | | |
| 2 | Android Chrome: EXIF GPS survives `capture` photos? | | | | |
| 3 | iOS Safari: map with ~50 markers smooth and correctly scaled? | | | | |
| 4 | Android Chrome: "Install app", then launch from the home screen: opens standalone (no browser bar) on the capture screen when signed in? | | | | |
| 5 | iOS Safari: "Add to Home Screen", then launch: opens standalone on the capture screen when signed in? | | | | |

## Pipeline cost and disagreement

_TODO (task 6.11):_ 20-photo end-to-end run against the real APIs.

## Production smoke test and cache safety

_TODO (go-live change):_ run once the site is deployed: the production smoke test (install the PWA, capture a City Note, watch it reach the wall and map within a minute, submit, approve and vote on a Suggestion) and the cache check through Cloudflare (`cf-cache-status` BYPASS/DYNAMIC on Owner pages and writes, HIT on the second image request).
