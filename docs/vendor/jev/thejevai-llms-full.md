<!-- Source: https://thejevai.com/llms-full.txt -->
<!-- Fetched: 2026-12-01 -->

# Jev AI

> Jev AI — a practical AI platform for testing models and building with APIs.

## Pages

- [Jev AI](https://thejevai.com): Typed AI decisions with probabilities for software teams.
- [Jev Model (What Is Jev AI?)](https://thejevai.com/jev-model): Overview of TypeSafe’s System One decision model and how Jev differs from generative LLMs.
- [Free Online Jev Playground](https://thejevai.com/playground): Test Jev 1.14 and other decision models online with no waitlist.
- [How to Use Jev AI](https://thejevai.com/how-to-use-jev): 5-minute tutorial from Playground validation to production POST /v1/systemone API calls.
- [Jev Benchmark (JevBench)](https://thejevai.com/jev-benchmark): Leaderboard comparing Jev 1.14, SemIf, djev, OpenJev, Cloudflare Clef, Laya, Perplexity Decider, and LiquidAI.
- [Jev Use Cases](https://thejevai.com/jev-use-cases): 8 production decision schemas for moderation, intent routing, invoices, RAG claim verification, and product tagging.
- [Jev MCP Server](https://thejevai.com/jev-mcp): Connect Jev typed decision tools to Claude Code, Cursor, Codex, and custom MCP hosts.
- [Jev as a Judge](https://thejevai.com/jev-as-a-judge): Fast, calibrated alternative to LLM-as-a-Judge for RAG grounding, quality rubrics, and safety gates.
- [Jev vs Cloudflare Clef](https://thejevai.com/jev-vs-clef): Side-by-side comparison of TypeSafe Jev 1.14 and Cloudflare Clef / Clef Flash.
- [Jev vs OpenJev](https://thejevai.com/jev-vs-openjev): Benchmark and deployment comparison between hosted Jev and self-hosted OpenJev.
- [Jev vs Laya](https://thejevai.com/jev-vs-laya): Zero-shot hosted Jev compared with Apache-2.0 open-weights Laya.
- [Jev AI API](https://thejevai.com/jev-api): API for structured decisions using Choice, Score, and Noul questions.
- [Jev AI Agent Skill](https://thejevai.com/ai-agents): A bounded decision layer for coding agents that keeps tools and permissions in the application.
- [Enterprise AI integration](https://thejevai.com/enterprise): A controlled rollout path for support, operations, risk, and agent workflows.
- [Documentation](https://thejevai.com/docs): Prepare state, define typed questions, call the API, and connect results to code.
- [Decision models](https://thejevai.com/models): Available Jev AI and Decision API models.
- [Pricing](https://thejevai.com/pricing): Plans and credits for Jev AI usage.
- [Jev AI Blog](https://thejevai.com/blog): Technical deep dives on Jev 1.14, Jev as a Judge, Jev MCP, batch processing, and Python/LangChain integration.

## Product guidance

### Jev AI API

Send application state and typed questions to receive structured decisions, probabilities, and confidence. Jev handles bounded judgment; the calling service owns authentication, thresholds, retries, permissions, audit logs, and final actions.

### Jev AI Agent Skill

The Skill helps compatible coding agents prepare state, ask Jev a typed question, and interpret the result for routing, guardrails, verification, and completion checks. It does not create tools or grant authority.

### Enterprise AI integration

Start with one queue, routing decision, safety check, or review gate. Compare results with current practice, measure quality and cost, and expand only after the operating boundary is explicit.
