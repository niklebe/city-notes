<!-- Source: probes against https://thejevai.com/v1/systemone by this project -->
<!-- Fetched: 2026-12-01 -->

# thejevai.com gateway: verified behaviour

thejevai.com ("Jev AI") is an independent gateway in front of TypeSafe Jev and ~40 other decision models, billed in prepaid credits ($10 = 100,000 credits; `typesafe/jev-1.14` costs 630 credits per 1M input tokens, minimum 1 credit per request). The project uses it for L1 until its credit is spent, then switches to TypeSafe's own API (`https://api.typesafe.ai/v1/systemone`, model `jev-1.14.0`).

Verified on 2026-12-01 (the gateway's own docs, `thejevai-docs.md`, still say images are unsupported; that is out of date):

| Request | Result |
|---|---|
| Text `state`, `typesafe/jev-1.14` | 200, ~285 input tokens, 1 credit |
| Image as a TypeSafe asset (`assets: {id: {type: "image", format: "jpg", data_base64}}`, `state` referencing the id) plus header `TypeSafe-Danger-Zone-Images: true` | **200**, ~1,100 input tokens for a 640x480 JPEG, 1 credit. This is the format to use. |
| Same, with a 1x1 px JPEG | 502 "The decision provider rejected the request." (too small/invalid for the provider) |
| Image as a `data:` URL string inside `state` | 200 but treated as **text** (~4,000 tokens, answer ignores the picture). Do not use. |
| `multipart/form-data` (TypeSafe's multipart upload) | 400 "Invalid JSON request." Not supported by the gateway. |
| `respan/span-02` with an asset | 502; its image format differs. Not needed. |

Differences from TypeSafe's direct API:

- Model IDs are provider-prefixed: `typesafe/jev-1.14` (gateway) vs `jev-1.14.0` (TypeSafe).
- Responses are wrapped: `{ code, message, data: { result: { answers, usage, elapsedMs }, creditsUsed } }`.
- Errors: 400/422 bad request, 401 bad key, 429 rate limit, 529 overloaded, 502 provider rejected.
