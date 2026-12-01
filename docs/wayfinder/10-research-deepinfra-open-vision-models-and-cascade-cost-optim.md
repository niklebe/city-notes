<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/10 (closed) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #10 Research: DeepInfra open vision models and cascade cost optimisation [CLOSED]

## Body

Part of #1

## Question

Are open-weight vision models on DeepInfra (OpenAI-compatible API) good enough, and cheaper enough, to replace or front the frontier vision API? Is a cascade worth its complexity (cheap model classifies, stronger text-only model writes the joke; CLIP/SigLIP embedding pre-filter and duplicate detection via pgvector; confidence-gated escalation)? Fold in the ~20-photo Greek/English bake-off proposed in the vision LLM research. Verify current DeepInfra model list, pricing and structured-output support.


## Comment (2026-10-11T11:20:57Z)

## Research findings: DeepInfra open vision models and cascade cost optimisation

Researched 2026-10-11 against DeepInfra's own pricing, model and docs pages, plus the upstream model cards and the pgvector README. Part of #1, builds on #2. Note: pages were read through a fetch tool that summarises pages, so exact figures should be re-checked in the browser before anything is committed to config.

### Answer in brief

- **Yes, open-weight vision models on DeepInfra can do the whole job in one structured-output call, and they are cheaper, but the saving is in cents.** At the #2 assumptions (~1,700 input tokens incl. image, ~400 output tokens), 500 photos cost roughly $0.11 to $0.35 on DeepInfra open models, versus ~$0.19 (Haiku 5.5) to ~$3.70 (Sonnet 5.5) from the #2 table. The most you can save versus the frontier option is about $3.50 per 500 photos.
- **A cascade is not worth its complexity at this volume.** The savings it could add are smaller than the cost of one extra moving part (two prompts, two schemas, an escalation threshold to tune, a second failure mode). Confidence-gated escalation also relies on self-reported confidence, which I found no primary source validating.
- **CLIP/SigLIP + pgvector for duplicate detection is feasible and cheap, but optional.** DeepInfra serves CLIP (not SigLIP, as far as I could see), and pgvector does exact search with no index, which is fine for hundreds of rows. Whether it beats simpler duplicate checks is the owner's call.
- **Greek joke quality is still unverified for every open model.** No model card names Greek as a supported language. The ~20-photo blind bake-off from #2 remains the real decision; a concrete protocol is below. I did not run it.
- **Structured output is supported on DeepInfra** (`response_format` `json_schema` with `strict: true`, vision via `image_url`/base64), with caveats listed below.

### Verified: DeepInfra vision-capable models and prices

Per 1M tokens, standard tier. Sources: [pricing page](https://deepinfra.com/pricing), [models list](https://deepinfra.com/models?type=text-generation), and the per-model pages linked in the table.

| Model | Input / Output | Context | Vision | JSON | Quant | Greek stated? |
|---|---|---|---|---|---|---|
| [`google/gemma-4-31B-it`](https://deepinfra.com/google/gemma-4-31B-it) | $0.20 / $0.40 | 262k | yes | yes | fp8 | No. "140+ languages pre-trained, 35+ out of the box" per [model card](https://huggingface.co/google/gemma-4-31B-it); Greek not named |
| `google/gemma-4-26B-A4B-it` | $0.07 / $0.34 | n/a | yes ("text and image input") | not checked | n/a | Not checked |
| [`Qwen/Qwen3-VL-235B-A22B-Instruct`](https://deepinfra.com/Qwen/Qwen3-VL-235B-A22B-Instruct) | $0.20 / $0.88 | 262k | yes | yes | fp8 | No. Card only claims OCR in 32 languages ([HF card](https://huggingface.co/Qwen/Qwen3-VL-235B-A22B-Instruct)) |
| [`Qwen/Qwen3-VL-30B-A3B-Instruct`](https://deepinfra.com/Qwen/Qwen3-VL-30B-A3B-Instruct) | $0.15 / $0.60 | 262k | yes | yes | fp8 | No |
| [`zai-org/GLM-5.3-Flash`](https://deepinfra.com/zai-org/GLM-5.3-Flash) | $0.075 / $0.25 ("50% off" label, end date not stated) | 1M | tagged multimodal; input types not specified | yes | fp4 | Not stated |
| [`XiaomiMiMo/MiMo-V2.6-Flash`](https://deepinfra.com/XiaomiMiMo/MiMo-V2.6-Flash) | $0.14 / $0.28 | 1M | yes (image, video, audio) | yes | fp8 | Page lists only en, zh |
| `moonshotai/Kimi-K2.6` | $0.75 / $3.50 | 256k | "native multimodal" | not checked | n/a | Not checked |
| `Llama-4-Scout-17B-16E` | $0.10 / $0.30 | 320k | described as natively multimodal on the pricing page; not verified on a model page | not checked | n/a | Not checked |

Other facts:

- The same pricing page also resells proprietary Gemini models over the same API (e.g. `gemini-3.1-flash-lite` $0.25 / $1.50, `gemini-3.5-flash` $1.50 / $9.00). It showed `gemini-3.5-flash`, not the `gemini-3.8-flash` named in #2; I did not reconcile that. DeepInfra is therefore a possible single gateway for both open and frontier candidates, but I did not verify whether Anthropic models are vision-enabled there.
- Service tiers: priority is 1.5x, flex is 0.8x base price, availability varies by model ([pricing](https://deepinfra.com/pricing)).
- Images are billed as input tokens and show up in `usage.prompt_tokens`; the per-image token count is model-specific and I found no number ([vision docs](https://docs.deepinfra.com/chat/vision)). My 1,000-token image figure is an assumption carried over from #2, so treat the cost table as an estimate.
- Data handling: "We will not store, sell, or train using this data unless we have your explicit consent" ([privacy](https://deepinfra.com/privacy)). Model pages also list zero data retention (seen on the Qwen3-VL-235B page; not checked per model). Worth reading the linked data-handling doc before uploading photos with people or plates in them; I did not see that doc.

### Verified: API behaviour

- **Vision**: `image_url` accepts a public URL or a base64 data URL; formats jpg, png, webp; max 20 MB per image; multiple images per request allowed, no maximum documented; the OpenAI `detail` parameter is **not supported**, so resize in the worker ([vision docs](https://docs.deepinfra.com/chat/vision)).
- **Structured outputs**: `response_format: {"type": "json_schema", ...}` with `strict: true` constrains output to the schema; `json_object` only guarantees valid JSON ([structured outputs](https://docs.deepinfra.com/chat/structured-outputs)). Base URL `https://api.deepinfra.com/v1/openai`, so the standard `openai` SDK works.
- **Caveats stated by DeepInfra**: if generation stops at `max_tokens`/`length` the JSON may be incomplete, so validate before parsing; JSON mode can make some models hallucinate values instead of saying they don't know; the API "may not be 100% compatible with all OpenAI parameters"; output cap is model-dependent, hard cap 16,384 tokens for most models ([chat overview](https://docs.deepinfra.com/chat/overview)).
- **Not documented / unverified**: which specific vision models honour `strict` json_schema together with image input (docs say "many models" and link to a catalog filter); no per-model latency figures; no rate limits read.
- Design consequence unchanged from #2: enums for category/severity, validate with Zod anyway, add an `unclassifiable` path. This also makes a swap between DeepInfra and the frontier API a config change in one adapter.

### Cost comparison (estimate)

Same assumptions as #2 (1024x768 photo, ~700 text + ~1,000 image input tokens, ~400 output tokens, no thinking tokens). Reasoning/thinking models may bill extra output tokens; I did not check which of these are reasoning models.

| Model | Per image | Per 500 images |
|---|---|---|
| `gemma-4-26B-A4B-it` | ~$0.00026 | ~$0.13 |
| `GLM-5.3-Flash` (discounted) | ~$0.00023 | ~$0.11 |
| `MiMo-V2.6-Flash` | ~$0.00035 | ~$0.18 |
| `Qwen3-VL-30B-A3B` | ~$0.0005 | ~$0.25 |
| `gemma-4-31B-it` | ~$0.0005 | ~$0.25 |
| `Qwen3-VL-235B-A22B` | ~$0.0007 | ~$0.35 |
| (from #2) `claude-haiku-5-5` | ~$0.0004 | ~$0.19 |
| (from #2) `gemini-3.8-flash` | ~$0.0028 | ~$1.40 |
| (from #2) `claude-sonnet-5-5` | ~$0.0075 | ~$3.70 |

Reading: the budget frontier model (Haiku 5.5) is already in the same cost band as the cheapest open models. Open weights buy cost savings only against mid/top frontier tiers, and that is at most a few dollars in total.

### Is a cascade worth it?

Candidate designs and what the evidence supports:

1. **Cheap vision model classifies, stronger text-only model writes the joke.**
   - Saving: the stronger model sees ~100 tokens of text instead of an image, so its cost drops by the image share (~60% of input). In dollars at 500 photos that is well under $1 versus sending the image to the same strong model.
   - Cost: two calls, two prompts, and joke quality now depends on the classifier's description of the photo; a joke needs visual detail, which a classification label loses. This is the main quality risk and is testable in the bake-off (see arm below).
2. **Confidence-gated escalation** (small model first, escalate low-confidence items). I found no primary source showing that model-reported confidence is calibrated for these models. A threshold would need tuning on labelled data, which at hundreds of photos is a few dozen labels. Unverified benefit.
3. **CLIP pre-filter** ("is this a street defect at all?"). Zero-shot CLIP thresholds would need tuning too; the same filter is available for free as an `unclassifiable`/`not_a_defect` enum value in the single call. Not verified either way.
4. **Duplicate detection via embeddings + pgvector.**
   - DeepInfra lists [`sentence-transformers/clip-ViT-B-32`](https://deepinfra.com/models/embeddings) and `clip-ViT-B-32-multilingual-v1` at $0.005 per 1M tokens, and `nvidia/llama-nemotron-embed-vl-1b-v2` at $0.010. SigLIP was not on the page I read (page 1 of 2, so not conclusive). How an image is converted to billed tokens for these models is not documented in what I read; cost is certainly negligible.
   - pgvector: exact nearest-neighbour search by default with perfect recall, cosine operator `<=>`, HNSW/IVFFlat indexes optional; indexes support up to 2,000 dimensions for `vector` ([README](https://github.com/pgvector/pgvector)). At hundreds of rows an index is unnecessary. CLIP ViT-B-32 vectors are 512-dim (from my knowledge of the model, not read on DeepInfra's page).
   - Caveat: embedding similarity finds "visually similar" photos, not "same defect re-photographed"; the geolocation (lat/lng within some radius) is likely a stronger first signal and costs nothing. That is my judgement, not a sourced claim.

Net: at "hundreds of images total" the only item with a clear standalone use is duplicate detection, and that is a product question (do duplicates matter?), not a cost one. The cost argument alone does not justify any cascade stage.

### Bake-off protocol (proposal, NOT run)

Extends the #2 bake-off. Goal: pick the single model, and test whether open weights are good enough, from ~20 real photos.

**Candidates (6, one call per photo each = 120 calls, est. under $1 total)**

| Slot | Model |
|---|---|
| Frontier ceiling | `claude-sonnet-5-5` |
| Frontier provisional pick from #2 | `gemini-3.8-flash` |
| Frontier budget | `claude-haiku-5-5` |
| Open, large | `Qwen/Qwen3-VL-235B-A22B-Instruct` (DeepInfra) |
| Open, mid | `google/gemma-4-31B-it` (DeepInfra) |
| Open, cheap | `zai-org/GLM-5.3-Flash` or `XiaomiMiMo/MiMo-V2.6-Flash` (DeepInfra; MiMo lists only en/zh, so expect weak Greek) |

Optional 7th arm, the **cascade test**: Qwen3-VL-30B produces a short neutral description + category, then `claude-sonnet-5-5` (text-only) writes the jokes from that description. Compare against Sonnet seeing the image directly. This directly measures whether the cascade loses joke quality.

**Photo set (20)**
- Stratify across the taxonomy defined in #1/#2 (about 2 per category), covering at least: pothole, broken pavement, graffiti, illegal dumping, broken bench/lamp.
- Include hard cases deliberately: night/low light, a person or number plate in frame, an ambiguous defect, 1 not-a-defect photo, 1 near-duplicate pair (also exercises duplicate detection).
- Owner pre-labels category and severity for each photo before seeing any model output (ground truth for the objective metrics).

**Prompt and schema**
- Identical for all arms. System prompt in Greek with explicit output-language instruction (per [Anthropic multilingual guidance](https://platform.claude.com/docs/en/build-with-claude/multilingual-support)), plus the owner description and lat/lng as plain text. Resize to ~1024 px long edge in the worker.
- Schema (strict JSON schema, string enums only): `{ category: enum, severity: enum, unclassifiable: boolean, caption_el, caption_en, joke_el, joke_en, confidence: enum[low, medium, high] }`. No min/max/length constraints (Claude does not support them in schemas); cap length in the prompt instead.
- Fixed `temperature` (e.g. 0.7 for all that accept it), low thinking/reasoning effort, one sample per photo per model. Record `model`, `prompt_version`, latency, token usage, schema-valid yes/no for each call.

**Objective metrics (computed automatically)**
- Schema-valid rate, refusal/empty rate.
- Category accuracy and severity agreement (exact or within one step) against owner labels.
- Calibration check: does `confidence = low` line up with wrong classifications? (Tests whether confidence-gated escalation is even viable.)
- Cost per image from `usage`; p50/p95 latency.

**Blind ranking of the humour (the actual decision)**
1. Script generates a sheet per photo: the photo, then the models' outputs labelled by random letters, re-shuffled per photo. Model identity is stored in a separate key file the owner does not open until scoring is done.
2. Rank Greek (`joke_el`/`caption_el`) and English (`joke_en`/`caption_en`) separately: rank all arms 1 to N, ties allowed, and tag each output with flags: `unnatural Greek`, `grammar/accent error`, `not funny but fine`, `inaccurate (describes something not in photo)`, `offensive/unsafe to publish`.
3. Aggregate with mean rank (Borda) per model per language; report win counts for the top two. Neither language is allowed to be averaged away: a model that is good in English and poor in Greek should be visible as such.
4. Treat a gap smaller than about 1 mean-rank position as a tie; 20 photos cannot separate close models, only detect large gaps. If the top arms tie, choose on cost/schema reliability.
5. Optional: have a second Greek speaker rank a random half, to check that the owner's ranking is not idiosyncratic.

**Decision rules the owner could pre-commit to (suggestions, not recommendations)**
- Open model is "good enough" if it is within the tie band of the best arm on Greek and has a schema-valid rate of 100% with `strict`.
- The cascade arm is worth keeping only if it ties the direct-image Sonnet arm on jokes.

### Risks and open items

- **Model churn**: DeepInfra's catalog shows models that are weeks old; re-read the pricing page right before the bake-off. The GLM-5.3-Flash "50% off" has no stated end date.
- **Greek**: no source for any open model; the bake-off is the only evidence you will get.
- **Fetch-tool caveat**: figures above come from summarised page fetches; the Gemma-4 and Qwen3-VL numbers were consistent across the pricing page and model pages, but 26B-A4B, Kimi-K2.6 and Llama-4-Scout were only seen on listing pages.
- **Reasoning tokens** on any "thinking" open model could multiply output cost; check `usage` in the bake-off.

### Suggested resolution for the map

Decision line: "Keep one synchronous structured-output vision call per photo behind a provider-agnostic adapter; add 2 to 3 DeepInfra open models (Qwen3-VL-235B, Gemma-4-31B, one cheap) as arms in the #2 blind bake-off, with no cascade or CLIP pre-filter in v1; duplicate detection (CLIP + pgvector exact search, or lat/lng proximity) is a separate product decision."


## Comment (2026-10-11T11:21:13Z)

**Resolved.** Keep one synchronous structured-output vision call per photo behind a provider-agnostic adapter. No cascade and no CLIP pre-filter in v1: open models on DeepInfra save at most ~$3.50 per 500 photos and Haiku 5.5 is already in the same cost band. Add 2-3 DeepInfra open models (Qwen3-VL-235B, Gemma-4-31B, one cheap) as arms in the blind bake-off, using the protocol in the findings comment (6 arms, per-language blind Borda ranking; optional cascade arm). Duplicate detection (lat/lng proximity vs CLIP + pgvector) is a separate product decision. Greek quality remains unverified for every model until the bake-off is run.

