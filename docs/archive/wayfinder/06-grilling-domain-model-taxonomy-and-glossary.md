<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/6 (closed) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #6 Grilling: domain model, taxonomy and glossary [CLOSED]

## Body

Part of #1

## Question

What are the core domain concepts and their names — report/observation, problem category taxonomy, severity/ridiculousness score, description (owner's vs generated), location — and what is the shape of one analysed record? Produces `CONTEXT.md` and any early ADRs via /domain-modeling.


## Comment (2026-10-11T11:29:58Z)

**Resolved.** Glossary lives in `CONTEXT.md`; the taxonomy decision is ADR `docs/adr/0001-closed-versioned-taxonomy-with-preserved-overrides.md`.

- **Sighting** = one photo of one problem (one photo per Sighting in v1). Owner's text is the **Note**; generated text is **Caption** + **Joke**, both stored in Greek and English, generated in one pass, not translated. Overrides by the Owner keep the original generated value.
- **Category**: single, from a closed, versioned **Taxonomy** with `other` and `unclassifiable`. 19 categories grouped by **Origin** (derived from Category, not a separate axis): Neglect (`broken-pavement`, `pothole`, `broken-street-furniture`, `broken-lighting`, `drainage-flooding`, `garbage-overflow`, `dilapidated-building`, `vegetation-obstruction`, `exposed-utilities`), Misuse (`blocked-sidewalk`, `illegal-dumping`, `graffiti-vandalism`), Municipal-made (`city-obstruction`, `leftover-hazard`, `botched-repair`, `unfinished-works`, `accessibility-failure`, `hostile-crossing`, `design-absurdity`).
- **Severity** (`nuisance`/`hazard`/`dangerous`) and **Ridiculousness** (`mild`/`notable`/`legendary`) are separate small enums; both filled for any real Category (including `other`), empty for `unclassifiable`.
- **Location**: one point + accuracy + source (`device`/`manual-pin`); derived **Neighbourhood** (and **District**), empty outside the city; **Captured at** is the public date.
- **Status**: `uploaded` → `analysing` → `published` | `needs-review` | `failed`. Auto-publish except `unclassifiable` → `needs-review`. Owner can **Hide**. No "fixed" tracking in v1. Confidence is internal, never shown.
- Public view of a field = Override if present, else generated value.

Consequences: #7 can use this record shape for the data model; #8 must give the model examples for the municipal-made categories and the `city-obstruction` vs `blocked-sidewalk` / `leftover-hazard` vs `botched-repair` boundaries.


