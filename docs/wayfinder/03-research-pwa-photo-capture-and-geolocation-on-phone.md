<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/3 (closed) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #3 Research: PWA photo capture and geolocation on phone [CLOSED]

## Body

Part of #1

## Question

What are the real constraints for a Next.js PWA uploading a geolocated photo from a phone (iOS Safari and Android Chrome)? Compare EXIF GPS in file-input/camera capture vs the browser Geolocation API vs Web Share Target; EXIF stripping behaviour per platform; installability; how reliable each is. Recommend an upload capture approach.


## Comment (2026-10-11T11:00:16Z)

## Findings: PWA photo capture and geolocation on phone

**Bottom line:** Do not rely on EXIF GPS inside the uploaded photo. Take the location separately with `navigator.geolocation` at capture time and send it as form fields alongside the image. Use `<input type="file" accept="image/*" capture="environment">` for capture; it needs no permission prompt of its own and works on iOS Safari and Chrome Android. Treat `getUserMedia` as an optional later enhancement.

### 1. Photo capture

- `<input type="file" accept="image/*" capture="environment">` asks the browser to capture a new file with the rear camera (`user` = front). MDN notes it "works better on mobile devices" and falls back to a normal file picker on desktop. On mobile the browser may still offer the choice of an existing file or a new capture, so it is a hint, not a guarantee. [MDN: capture](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/capture)
- Support: caniuse lists HTML Media Capture as supported on iOS Safari 6 through 27.2 and Chrome for Android. [caniuse](https://caniuse.com/html-media-capture)
- Omitting `capture` (just `accept="image/*"`) gives the system picker with a "take photo" option plus library, which is the better choice if the owner sometimes uploads existing photos.
- `getUserMedia` (live in-page viewfinder, then a canvas frame): secure context only, always requires a permission prompt, the promise may never settle if the user ignores the prompt, and errors are `NotAllowedError`, `NotFoundError`, `OverconstrainedError`. [MDN: getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia), [MDN: secure-context-restricted features](https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts/features_restricted_to_secure_contexts). A canvas frame also loses full-resolution camera pipeline quality and all EXIF. No primary source found on iOS standalone-mode `getUserMedia` behavior; not verified.

### 2. Geolocation

- Geolocation API is secure-context only (HTTPS); Coolify must serve TLS. [MDN: secure-context features](https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts/features_restricted_to_secure_contexts)
- By default `getCurrentPosition()` "tries to answer as fast as possible with a low accuracy result"; a GPS fix can take a minute or more, so IP/Wi-Fi location may be returned. Use `{ enableHighAccuracy: true, timeout, maximumAge }` explicitly. [MDN: Using the Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API/Using_the_Geolocation_API)
- `coords.accuracy` is metres at 95% confidence, so store it and let the UI/pipeline show or reject poor fixes. [MDN: accuracy](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationCoordinates/accuracy)
- Error codes: 1 PERMISSION_DENIED, 2 POSITION_UNAVAILABLE, 3 TIMEOUT. [MDN: GeolocationPositionError.code](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationPositionError/code)
- Permissions API: `navigator.permissions.query({name:"geolocation"})` returns granted/denied/prompt and apps cannot revoke; users must change it in browser settings. [MDN: Permissions API](https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API)
- Recommended flow: call `getCurrentPosition` as soon as the user taps "take photo" (starts the fix while the camera is open), so a fix is ready by the time the photo returns. Keep the fix and timestamp with the photo, and allow a manual pin-on-map fallback (owner is a cartographer; this fits the product).

### 3. EXIF GPS in uploaded photos is unreliable

- **iOS, library picks:** since iOS 16.4 WebKit strips GPS from photos uploaded via file input. iOS 17 added an "Options" menu in the photo picker letting the user choose whether location is shared. WebKit's stated reasoning: site location access is not a sufficient signal that the user consents to location in photos. [WebKit bug 257534](https://bugs.webkit.org/show_bug.cgi?id=257534)
- **iOS, camera captures:** GPS is stripped unconditionally; the Options toggle applies only to library photos. Status REOPENED (reported Oct 2023, filed against Safari 17/iOS 17); a WebKit engineer said the JPEG conversion in WebKit strips EXIF and a camera-path options menu would be needed before removing it. I found no later resolution. [WebKit bug 263192](https://bugs.webkit.org/show_bug.cgi?id=263192)
- **Android:** the platform hides photo location metadata by default under scoped storage (Android 10+); only apps with `ACCESS_MEDIA_LOCATION` plus user consent get unredacted EXIF. [Android developer docs](https://developer.android.com/training/data-storage/shared/media). That page describes native apps (`MediaStore`), not Chrome's file-input path. Reports that Chrome-uploaded picker photos lack GPS exist only in forums/blogs; I found no Chromium primary source, so treat Chrome Android behaviour as unverified and test on the owner's device.
- Consequence: EXIF GPS cannot be the source of truth. Even if it happens to survive, use it at most as a secondary cross-check.

### 4. PWA / installed-mode caveats

- On iOS a site becomes a Home Screen web app only with a manifest requesting standalone/fullscreen (otherwise it is a bookmark that opens in the browser). [WebKit blog: Web Push for Web Apps](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
- Geolocation permission behaviour in iOS standalone mode: only anecdotal Apple developer forum threads (permission prompt reappearing after about 24h in a WebView, prompt not appearing in standalone mode on iOS 15.1.1, Permissions API reporting inaccurate state). No WebKit/Apple primary documentation found. [forum: 24h](https://developer.apple.com/forums/thread/775716), [forum: prompt not shown](https://developer.apple.com/forums/thread/694999). Treat as an open risk; verify on the owner's actual iPhone/iOS version before the spec depends on it.

### Recommendation for the spec

1. Capture via file input with `capture="environment"` (or plain `accept="image/*"`), HTTPS only.
2. Read location with `getCurrentPosition({enableHighAccuracy:true, timeout, maximumAge})` when the capture starts; submit `lat`, `lng`, `accuracy`, and fix timestamp as explicit fields with the upload.
3. Provide a manual map-pin fallback for denied/timeout/low-accuracy cases.
4. Do not parse EXIF GPS as the primary source.
5. Open items for a device test: iOS standalone geolocation prompt persistence, and whether Chrome Android keeps EXIF GPS on camera captures.


## Comment (2026-10-11T11:19:24Z)

**Resolved.** Capture with `<input type=file accept=image/* capture=environment>` over HTTPS; take location separately via `navigator.geolocation.getCurrentPosition({enableHighAccuracy:true,…})` when capture starts and submit `lat`, `lng`, `accuracy`, fix timestamp as explicit fields; manual map-pin fallback; never treat EXIF GPS as the source of truth (iOS strips it; Android unverified). Open for a device test on the owner's phone: iOS standalone geolocation prompt persistence, and Chrome Android EXIF on camera captures. Detail in the findings comment above.

