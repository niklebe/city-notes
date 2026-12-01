<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/2 (closed) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #2 Research: vision LLM for classify + caption + joke [CLOSED]

## Body

Part of #1

## Question

Which hosted vision LLM (provider/model) and call shape best fits: classifying a street photo into a category taxonomy, severity, and writing a funny description, in one structured-output call, taking the owner's optional description and lat/lng as context? Cover Greek/English output quality, structured-output support, per-image cost at ~hundreds of images, latency, and batch/async options.


## Comment (2026-10-11T11:02:11Z)

## Research findings: vision LLM for classify + caption + joke

Researched 2026-10-11 against provider docs and pricing pages only (links inline). Part of #1.

### Answer in brief

- **Any of the current small/mid vision models can do this in one structured-output call, and cost is not the deciding factor.** At hundreds of images, the estimated spend is roughly $0.20 to $4 total across every candidate, from the cheapest small tier to Claude Sonnet 5.5.
- **The deciding factor is Greek/English joke quality, and no provider publishes a Greek benchmark.** This cannot be settled from primary sources; it needs a small bake-off on real photos (see below).
- **Provisional pick: `gemini-3.8-flash` (Standard, synchronous call per image from the BullMQ worker).** Runner-up and quality ceiling: `claude-sonnet-5-5`. Budget tier if the bake-off shows no quality gap: `claude-haiku-5-5` or `gemini-3.1-flash-lite`.
- **Keep the model ID a config value behind one thin adapter**, since this model landscape turns over every few months and all three providers have a near-identical call shape.

### Call shape (same on all three providers)

One request per photo: image + text context (owner description, lat/lng, optional reverse-geocoded street name) + a JSON schema. Response is a single JSON object:

```
{ category: enum[taxonomy], severity: enum[...], caption_el, caption_en, joke_el, joke_en, confidence }
```

- Pass lat/lng as plain text in the prompt. Claude does not read image metadata ([Vision FAQ](https://platform.claude.com/docs/en/build-with-claude/vision)), so do not rely on EXIF going to any model.
- Resize on the client or worker before sending (long edge ~1024 to 1600 px). Fidelity beyond that adds tokens but little value for this task.
- Put the image before the text on Claude ([Vision](https://platform.claude.com/docs/en/build-with-claude/vision)).
- State the output language explicitly in the system prompt and write the prompt in native script ([Claude multilingual guidance](https://platform.claude.com/docs/en/build-with-claude/multilingual-support)).
- Use enums for category and severity rather than numeric ranges (see schema caveats below).

### Candidates and verified facts

| Model | Price in/out per 1M tok (batch = 50%) | Image token rule | Structured output | Notes |
|---|---|---|---|---|
| `claude-haiku-5-5` | $0.10 / $0.50 (up to 100k-token prompts) | 28x28 px patches, up to 4784 tokens | GA, `output_config.format` json_schema | "Fastest" in Claude lineup; built for classification/extraction; adaptive thinking on by default |
| `claude-sonnet-5-5` | $2 / $10 | same as above | same | "Fast"; $2/$10 |
| `gemini-3.1-flash-lite` | $0.25 / $1.50 | 258 tok if <=384 px, else 768 px tiles at 258 tok each | JSON schema, supported | Stable |
| `gemini-3.8-flash` | $0.75 / $3.75 | same | JSON schema, supported | Stable, "most intelligent Flash" |
| `gpt-6-luna` | $0.10 / $0.50 | 32x32 px patches x multiplier (1.2 on `gpt-5.6-luna`; not confirmed for `gpt-6-luna`) | Supported (`text.format` json_schema, strict) | Text+image in, 1.05M ctx |
| `gpt-5.4-mini` | $0.75 / $4.50 | 32 px patches x 1.2 | Supported | Older mid-tier |

Sources: [Claude pricing](https://platform.claude.com/docs/en/about-claude/pricing), [Claude models overview](https://platform.claude.com/docs/en/models/overview), [Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/overview), [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), [Gemini models](https://ai.google.dev/gemini-api/docs/models), [Gemini image understanding](https://ai.google.dev/gemini-api/docs/image-understanding), [OpenAI pricing](https://developers.openai.com/api/docs/pricing), [OpenAI images/vision](https://developers.openai.com/api/docs/guides/images-vision), [gpt-6-luna](https://developers.openai.com/api/docs/models/gpt-6-luna).

### Per-image cost estimate

Assumptions (mine, not from a source): 1024x768 photo, ~700 text input tokens (taxonomy + instructions + owner description), ~400 output tokens (Greek is token-heavy, so this is deliberately generous). Excludes thinking tokens, which are billed as output on all three providers; set low effort/thinking level to keep them small.

| Model | Approx. image tokens | Per image (Standard) | Per 500 images | Per 500 (Batch) |
|---|---|---|---|---|
| `claude-haiku-5-5` | ~1,040 | ~$0.0004 | ~$0.19 | ~$0.09 |
| `gpt-6-luna` | ~920 | ~$0.0004 | ~$0.18 | ~$0.09 |
| `gemini-3.1-flash-lite` | 516 to ~1,030 | ~$0.0010 | ~$0.52 | ~$0.26 |
| `gemini-3.8-flash` | 516 to ~1,030 | ~$0.0028 | ~$1.40 | ~$0.70 |
| `gpt-5.4-mini` | ~920 | ~$0.0030 | ~$1.50 | ~$0.75 |
| `claude-sonnet-5-5` | ~1,040 | ~$0.0075 | ~$3.70 | ~$1.85 |

Worked example from Claude's own docs: a 1000x1000 image is 1,296 visual tokens ([Vision](https://platform.claude.com/docs/en/build-with-claude/vision)). Haiku 5.5 uses the newer tokenizer, which counts the same text as ~30% more tokens than Haiku 4.5 ([Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/overview)); the prices above already reflect that model.

Conclusion: even the priciest candidate costs a few dollars per few hundred photos, so pay for the better joke.

### Structured-output specifics and caveats

- **Claude** (`output_config.format`, GA): constrained decoding, always valid JSON barring `refusal` or `max_tokens` stop reasons. Not supported in schemas: `minimum`/`maximum`, `minLength`/`maxLength`, recursive schemas, `additionalProperties` other than `false`. First use of a new schema adds grammar-compile latency; compiled grammars are cached for 24 h. Enum values may differ in capitalization, so compare case-insensitively. ([Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs))
- **Gemini**: `enum`, `minimum`/`maximum`, `minItems`/`maxItems`, `anyOf` supported; output is syntactically valid JSON but values still need validation. Docs inconsistency to note: the structured-output page uses `response_format` with `mime_type`, while the Batch page uses `response_mime_type` + `response_schema`; check which one the current SDK expects. ([Structured output](https://ai.google.dev/gemini-api/docs/structured-output), [Batch](https://ai.google.dev/gemini-api/docs/batch-api))
- **OpenAI**: `text.format` with `type: "json_schema"`, `strict: true`; first request with a new schema has extra latency; check for `refusal` parts before parsing. I could not read the schema-limits section of the page. ([Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs))
- Design consequence: use string enums for category and severity and validate again in app code (Zod) regardless of provider.

### Greek/English quality: what is and is not established

- **Not established by any primary source.** Anthropic's [multilingual table](https://platform.claude.com/docs/en/build-with-claude/multilingual-support) is a translated MMLU set (14 languages) and does not include Greek; it only covers Sonnet 4.5 / Haiku 4.5, not the current models. I found no first-party Greek figures for the Gemini or OpenAI models either. Gemini model pages I read do not list supported languages, and I could not confirm Greek from the Google model reference page.
- Greek-language Live/TTS/transcription support exists for Gemini per search results, but that is speech, not text-joke quality, so it is weak evidence.
- Humour is subjective and not covered by any published benchmark.
- **Therefore: run a bake-off.** ~20 real Athens photos, 3 candidates (`gemini-3.8-flash`, `claude-sonnet-5-5`, plus one budget model such as `claude-haiku-5-5` or `gpt-6-luna`), same prompt and schema, owner blind-ranks the Greek and English jokes. This costs under $1 in total and is the real decision.

### Latency

- No provider publishes per-image latency numbers. Claude gives only relative ratings (Haiku 5.5 "Fastest", Sonnet 5.5 "Fast", Opus 5.5 "Moderate") ([overview](https://platform.claude.com/docs/en/models/overview)); Gemini 3.1 Flash-Lite is described as "low-latency" with no figures ([model page](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite)); `gpt-6-luna` has no latency rating ([model page](https://developers.openai.com/api/docs/models/gpt-6-luna)).
- Output tokens dominate latency, and input tokens matter much less ([OpenAI latency guide](https://developers.openai.com/api/docs/guides/latency-optimization)). Bounded output (short JSON, capped joke length) and low thinking effort are the main levers.
- Practical impact is small: the pipeline is async (BullMQ), so the user never waits on the call. Measure it in the bake-off if it matters.

### Batch / async options

| Provider | Discount | Window | Limits | Structured output in batch |
|---|---|---|---|---|
| Anthropic Message Batches | 50% | most finish <1 h, expires at 24 h | 100,000 requests or 256 MB per batch | Same request params as Messages; I did not find a batch-specific caveat |
| Gemini Batch API | 50% | 24 h target, expires at 48 h | inline <20 MB; file input up to 2 GB; results kept 6 weeks | Supported (`response_mime_type` + schema) |
| OpenAI Batch | 50% | 24 h only | 50,000 requests, 200 MB file | Not documented on the page |

Sources: [Claude batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing), [Gemini Batch](https://ai.google.dev/gemini-api/docs/batch-api), [OpenAI Batch](https://developers.openai.com/api/docs/guides/batch).

Recommendation: use the **synchronous API from the BullMQ worker**. Single-owner upload volume is tiny, the owner will want results within seconds, and BullMQ already provides retry/queueing. Batch only pays off for a one-off backfill or re-classification when the taxonomy changes (50% off, ~1 h to 24 h).

### Risks and things to carry into other tickets

- **Model churn.** Several models above are weeks old (Haiku 5.5 released 2026-10-07). Gemini prices "double on January 1, 2027" for many paid tiers per the [Gemini pricing page](https://ai.google.dev/gemini-api/docs/pricing); re-check before relying on the numbers. Pin exact model IDs and store `model` + `prompt_version` on every result row so outputs can be regenerated or compared.
- **Preview/deprecation**: `gemini-3-flash-preview` and `gemini-2.5-flash-image` are preview/deprecated; prefer stable IDs. Claude Haiku 5.5 retirement is "not sooner than October 7, 2027"; Sonnet 5.5 "not sooner than September 28, 2027" ([overview](https://platform.claude.com/docs/en/models/overview)).
- **Refusals / safety filters**: photos with people or vehicles may trigger refusals or empty results on any provider; the schema needs a nullable/`unclassifiable` path and the worker needs a retry-then-manual-review state (feeds the failure/cost-cap ticket).
- **Cost cap**: with per-image cost this low, a hard cap (e.g. daily request count) is easier to reason about than a spend cap.
- **Free tiers**: Gemini lists a free tier for Flash/Flash-Lite ([pricing](https://ai.google.dev/gemini-api/docs/pricing)); I did not verify its data-use terms, so check before sending owner photos on it.

### Suggested resolution for the map

Decision line: "Use one synchronous structured-output vision call per photo via a provider-agnostic adapter; provisional model `gemini-3.8-flash`, final choice from a ~20-photo blind bake-off against `claude-sonnet-5-5` and one budget model; est. <$0.01/image, <$4 per few hundred images; batch API reserved for backfills."


## Comment (2026-10-11T11:19:21Z)

**Resolved.** One synchronous structured-output vision call per photo from the BullMQ worker, behind a provider-agnostic adapter (model ID as config; store `model` + `prompt_version` per result). Provisional model `gemini-3.8-flash`; quality ceiling `claude-sonnet-5-5`; budget `claude-haiku-5-5`. Cost is not decisive (<$0.01/image, <$4 per few hundred photos); Greek/English joke quality is, and no primary source covers it, so the final pick comes from the ~20-photo blind bake-off, now folded into #10. Batch APIs reserved for backfills. Full detail in the findings comment above.

## Comment (2026-10-11T12:10:53Z)

**Amendment (Owner, 2026-10-11).** Use the Claude API. Model is `claude-sonnet-5-5` ($2/$10 per MTok, ~$0.0075/image, ~$3.70 per 500 photos), superseding the provisional `gemini-3.8-flash`. `claude-haiku-5-5` (~$0.0004/image) is the budget fallback if cost or latency ever matters. Structured output via `output_config.format` json_schema (no min/max/length constraints in schemas; length limits stay in the prompt, as the prompt contract already assumes). The provider-agnostic adapter and `model` + `prompt_version` per Analysis row are unchanged. Anthropic's LLM docs are vendored in `docs/vendor/anthropic/`.


