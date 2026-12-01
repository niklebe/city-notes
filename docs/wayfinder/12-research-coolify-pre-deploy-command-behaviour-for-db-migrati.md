<!-- Copied verbatim from https://github.com/niklebe/city-notes/issues/12 (open) on 2026-12-01. Historical record: CONTEXT.md is now GLOSSARY.md. -->

# #12 Research: Coolify pre-deploy command behaviour for DB migrations [OPEN]

## Body

## Question

Where does Coolify's pre-deploy command run (which container, with which env and network access to Postgres), how are failures handled (does a failed command abort the deploy and keep the old version running), and is it reliable enough to be the migration step? If not, confirm the fallback: migration in the web entrypoint under a Postgres advisory lock.

Context: ADR 0002–0004 (architecture) and the Coolify hosting research ticket.


