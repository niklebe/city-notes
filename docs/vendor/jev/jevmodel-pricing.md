<!-- Source: https://jevmodel.org/jev-pricing/ -->
<!-- Fetched: 2026-12-01 -->

__Jev pricing · September 2026

# Jev pricing: two ways to pay.

Every Jev request bills input tokens only; output is free. You can pay TypeSafe (or OpenRouter / Vercel) the published rate from a developer account, or use jevmodel.org for a browser playground and one key with no vendor account. Same model, same request body.

jevmodel.org

$9.90

## Starter pack · 15M input tokens

  * 100,000 input tokens free when you sign in
  * Browser playground — test a decision with no code
  * Same /v1/systemone body: swap the base URL
  * Failed requests are free; packs never expire
  * Card checkout, no subscription required



[Try Jev free →](/playground/) [See packs](/pricing/)

TypeSafe direct

$0.042

## / 1M input tokens

  * Output tokens are free
  * Needs a TypeSafe Console account and key
  * Console showed a $5 monthly credit in September 2026
  * Same list price on OpenRouter and Vercel AI Gateway
  * Best for high, steady production volume



[TypeSafe Console ↗](https://console.typesafe.ai)

Which one fits

## Pick by where you are, not by the per-token rate.

## Evaluating Jev

Use the jevmodel.org playground and free tokens. Nothing to install, no vendor account.

## Shipping a feature

A $9.90 pack covers about 100,000 typical requests. One key, one balance, no subscription.

## Millions of calls a month

Go direct to TypeSafe or your existing OpenRouter / Vercel account for the lowest per-token rate.

Cost per decision at list price**$0.042 / 1M input tokens**

[Projects running at this price ↗](https://jevfinder.com/) ship against the published input rate.

Try a workload Ticket triageLLM routerAgent gateModeration

Decisions per month Input tokens per decision LLM output tokens per decision LLM input price, $ per 1M LLM output price, $ per 1M

Jev**$4.20**

Your LLM**$750.00**

Difference**178×**

Token list price only. The comparison ignores prompt parsing, retries, latency, and the LLM calls you still make when a decision comes back low-confidence.

Read the bill in context

## Jev is cheap per call. The workflow is the cost.

100,000 decisions at 1,000 input tokens is about $4.20 on Jev’s list price. The same volume sent to a frontier chat model is usually dominated by output tokens. Track accuracy, calibration, latency, and how often a human or GPT/Claude still has to correct it.

[Jev benchmark checklist →](/benchmarks/)

Measured, not estimated

## Cost per 1,000 routing decisions

System| Cost per 1,000| vs Jev  
---|---|---  
Jev 1.13 | $0.0151 | —  
GPT-5.4 nano | $0.0704 | 4.7×  
Gemini 3.5 Flash-Lite | $0.0869 | 5.8×  
Claude Haiku 4.5 | $0.3565 | 23.6×  
GPT-5.6 Terra | $0.6089 | 40.3×  
  
Public-data test by AY Automate on 791 labeled decisions, run 19 September 2026 through one client and one billing meter. Jev numbers reflect the published $0.042/1M input rate with free output. [AY Automate ↗](https://www.ayautomate.com/blog/jev-pricing-cost-per-decision)

Jev pricing FAQ How much does Jev cost?

TypeSafe lists Jev at $0.042 per million input tokens, and output tokens are free. On jevmodel.org you buy input tokens in packs, starting at $9.90 for 15,000,000 tokens that never expire.

Is there a free Jev tier?

No unlimited free tier. TypeSafe Console showed a $5.00 monthly credit in September 2026. On jevmodel.org, guests get 10,000 input tokens and sign-in adds 100,000 — about 500 typical requests.

Why do output tokens cost nothing?

Jev returns a typed value — a choice, a score, or a yes/no probability — not generated text, so TypeSafe only bills the state and questions you send.

How many tokens does one Jev request use?

In the jevmodel.org playground a typical request uses about 150 input tokens. Long state such as full tickets or logs uses more. Every response reports the exact input token count.

Is jevmodel.org more expensive than TypeSafe?

Per token, yes. You pay for convenience: no vendor account, a browser playground, failed requests refunded, and packs that never expire. At high volume, going direct is cheaper.
