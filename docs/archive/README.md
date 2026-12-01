# Archive: the pre-OpenSpec plan

**Reference only. Nothing in this folder is binding.**

On 2026-12-01 the OpenSpec change `redefine-project-foundation` reset the project definition. The plan that came before it lives here so its research and reasoning stay findable:

| Path | What it was |
|---|---|
| `adr/0001–0005` | The first ADR set (Taxonomy, PostGIS, job model, append-only Analysis, Tones). New ADRs restart at 0001 in `docs/adr/`. |
| `wayfinder/` | The GitHub wayfinder tickets (#1–#15), copied verbatim. `wayfinder/README.md` is their index. |
| `spec/analysis-prompt-contract.md` | The single-call Analysis contract with Tones. Replaced by the layered Analysis in `openspec/specs/city-note-analysis/`. |
| `prototypes/ui-direction.html` | The list/map UI prototype (the Owner chose variant C). Still a good visual reference. |
| `GLOSSARY.md` | The old glossary, built around "Sighting" and "Note". |

Where the current truth lives:

- Domain terms: `GLOSSARY.md` at the repo root (the record is now a **City Note**; the Owner's text is a **Remark**).
- Lasting decisions: `docs/adr/`.
- Behaviour: `openspec/specs/`.

Where an archived document disagrees with any of those, the archived document is wrong.
