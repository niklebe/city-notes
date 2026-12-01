<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/8 (closed) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #8 Grilling: humour voice and analysis prompt contract [CLOSED]

## Body

Part of #1

## Question

What is the comedic voice and guardrails for generated descriptions, and what is the structured output contract of the analysis step (fields, enums, how the owner's description is used)? Produces an ADR and a prompt-contract spec.


## Comment (2026-10-11T11:30:01Z)

Note from #6: the Taxonomy has 19 categories in three Origins (see #6 resolution). The prompt contract needs examples for the municipal-made categories and for the confusable pairs `city-obstruction`/`blocked-sidewalk` and `leftover-hazard`/`botched-repair`, plus the `unclassifiable` path (refusals, non-problems).

## Comment (2026-10-11T11:46:54Z)

**Resolved.** The voice is not fixed: each Sighting's Greek and English Jokes pick their own Tone from a worker-drawn shortlist of 3 per language (closed, versioned Tone list of 10, `gentle` tag; `dangerous` Severity must use a gentle Tone). Output schema, 7 guardrails, Note handling (context only, never quoted; photo wins, `note_conflict` -> `needs-review`), failure/refusal mapping and single `prompt_version` are specified in [docs/spec/analysis-prompt-contract.md](https://github.com/niklebe/city-notes/blob/main/docs/spec/analysis-prompt-contract.md) and [ADR 0005](https://github.com/niklebe/city-notes/blob/main/docs/adr/0005-rotating-tones-drawn-as-per-language-shortlists.md). Glossary: **Tone** added, **Status** extended. Not decided: gentle flag on the two language-specific Tones (proposed), whether `confidence: low` alone holds a Sighting back (owner-screen design).

