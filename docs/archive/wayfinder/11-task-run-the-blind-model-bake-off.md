<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/11 (closed) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #11 Task: run the blind model bake-off [CLOSED]

## Body

Part of #1

## Question

Run the ~20-photo blind bake-off using the prompt contract in `docs/spec/analysis-prompt-contract.md` and the protocol in the DeepInfra research ticket (#10): same prompt and schema across `gemini-3.8-flash`, `claude-sonnet-5-5`, a budget model and the open-model arms. Owner blind-ranks the Greek and English jokes. Record the winning model and the regression photo set to reuse when `prompt_version` changes. HITL: needs the Owner's real Athens photos and ratings.

## Comment (2026-10-11T11:58:52Z)

**Claimed; blocked on the Owner (HITL).** This needs real Athens photos, API keys and the Owner's own blind ratings, so an agent cannot resolve it alone. Checklist to run it:

**Owner inputs**
- [ ] ~20 real photos, ~2 per taxonomy category (see `CONTEXT.md`), including: night/low light, a person or number plate in frame, an ambiguous defect, 1 not-a-defect, 1 near-duplicate pair.
- [ ] Ground-truth category + severity per photo, written down *before* seeing any model output.
- [ ] Optional per-photo Note (context only, per `docs/spec/analysis-prompt-contract.md`) and lat/lng if available.
- [ ] API keys: Google (Gemini), Anthropic, DeepInfra.
- [ ] Re-check DeepInfra pricing/model list on the day (catalog churns; GLM-5.3-Flash discount has no end date).

**Arms (one call per photo each, same prompt + schema from the contract, resized to ~1024 px)**
- [ ] `claude-sonnet-5-5`, `gemini-3.8-flash`, `claude-haiku-5-5`
- [ ] DeepInfra: `Qwen/Qwen3-VL-235B-A22B-Instruct`, `google/gemma-4-31B-it`, one of `zai-org/GLM-5.3-Flash` / `XiaomiMiMo/MiMo-V2.6-Flash`
- [ ] Optional cascade arm: Qwen3-VL-30B description, then Sonnet text-only jokes

**Scoring**
- [ ] Record per call: model, `prompt_version`, latency, token usage, schema-valid.
- [ ] Generate blind sheets (random letters, reshuffled per photo, key file unopened until done).
- [ ] Rank Greek and English separately with the flags from #10; compute mean rank (Borda) per model per language; gap < ~1 position = tie.
- [ ] Apply decision rules: open model is good enough if tied on Greek with 100% strict-schema validity; keep cascade only if it ties direct-image Sonnet.

**Resolution must record**
- Winning model (and runner-up / cost-based tiebreak if tied) plus per-language results.
- The regression photo set to reuse when `prompt_version` changes.

Offer: once photos and keys are in place, I can write the harness (adapter calls, sheet generator, scorer) in a session and hand you only the ranking step.

## Comment (2026-10-11T12:07:47Z)

Contract updated (`docs/spec/analysis-prompt-contract.md`): the system prompt must make each Joke suit its own language's humour (no same gag in both languages), and the blind ranking gets an extra flag **`reads like a translation`** (same gag as the other language's Joke for that photo). Add it to the flags you tag outputs with when scoring. No `prompt_version` bump needed: the prompt text isn't written yet, so the first version includes this rule.

## Comment (2026-10-11T12:09:28Z)

**Out of scope for this map (deferred).** The Owner will not supply photos now; they may run the bake-off later to calibrate the pipeline after the MVP. The MVP uses the provisional model from the research ticket (`gemini-3.8-flash`) behind the provider-agnostic adapter, so a later swap is a config change. The checklist above, the protocol in #10 and the rating flags in the prompt contract stay valid for that later run. Closing: it sits beyond this map's destination (build-ready spec).

