---
id: ai1-llm-gateway
title: AI-1 · LLM gateway
track: ai
level: 2
sessions: 5
stack: Go, Redis, PostgreSQL, Prometheus, Grafana, provider SDKs or plain HTTP
concepts: provider abstraction, server-sent events, cancellation propagation, fallback chains, token-based rate limits, exact and semantic caching, cost accounting, time to first token
stories: n13, i35
toys: t16
summary: One internal endpoint in front of several model providers, with streaming, fallbacks, token budgets, caching and cost dashboards.
---
# AI-1 · LLM gateway

Companies with more than one AI feature end up building this: a single internal API in front of OpenAI, Anthropic, Google, Groq and self-hosted models. It's a backend problem first: rate limits, retries, streaming, caching and cost.

## Why this problem (the senior angle)

- LLM calls are the slowest, most expensive and least predictable dependency you'll have. Everything you learned about timeouts and retries gets harder: **you can't retry halfway through a stream**.
- Cost is a first-class metric. Seniors on AI teams get asked "what does this feature cost per user per month?"

## Requirements

### Functional
1. `POST /v1/chat` accepting an OpenAI-style message list, a model alias (`fast`, `smart`) and `stream: true|false`.
2. Adapters for at least one real provider you have a key for, plus a **mock provider** with configurable latency, token rate, error rate and 429s.
3. Streaming via server-sent events; if the client disconnects, the upstream request is cancelled.
4. Fallback chain per alias (primary, secondary) on 429, 5xx or timeout **before the first token**.
5. Per-API-key limits on requests per minute and tokens per minute; monthly budget in currency.
6. Exact-match response cache for non-streaming, deterministic requests (temperature 0).
7. Usage log: key, model, input and output tokens, cost, latency, cache hit.

### Non-functional
| Requirement | Target |
|---|---|
| Gateway overhead | p99 < 10 ms excluding provider time |
| Cancellation | Upstream cancelled within 1 s of client disconnect |
| Budget | A key over budget is rejected before calling the provider |
| Observability | Time to first token, tokens per second, cost per key, fallback rate |

## Design decisions you must make

1. **Token limits before you know the output.** Reserve an estimate (input tokens + `max_tokens`) up front, reconcile with actual usage after. What happens if the estimate is too low?
2. **When is a fallback safe?** Before the first byte, yes. After? Restarting a stream on another model would show the user two different answers.
3. **Semantic caching** (embedding similarity) is popular and risky: "What is my balance?" from two users must never match. Write an ADR on whether to build it, and the scoping rules if you do.
4. **Timeouts.** Separate timeouts for connection, time to first token and total duration. Why does a single timeout fail for streaming?

## Build plan

- [ ] **S1 · Interface and mock.** `Provider` interface with `Complete` and `Stream`, a mock with chaos knobs, the HTTP endpoint without streaming. **Done when** a table-driven test covers success, 429, 500 and timeout from the mock.
- [ ] **S2 · Streaming.** SSE out, provider stream in, `context` cancellation end to end, flush per chunk. **Done when** a test proves the mock sees cancellation after the client disconnects.
- [ ] **S3 · Fallbacks and timeouts.** Fallback chain before first token, three timeouts, metrics. **Done when** the mock primary at 30% errors still gives clients a 99%+ success rate.
- [ ] **S4 · Limits, budgets, cache.** Reuse your P02 limiter with a token cost; usage table; exact cache. **Done when** load from one key can't starve another, and a cache hit costs zero.
- [ ] **S5 · Dashboard and write-up.** TTFT, tokens/s, cost per key, fallback rate, cache hit ratio. **Done when** you can answer "what did key X cost yesterday and why?"

## Interview questions

1. Design an LLM gateway for 50 internal teams. What do you centralise and what do you leave to teams?
2. How do you rate-limit by tokens when you don't know the output length?
3. Why is retrying a streamed response hard?
4. How do you keep one team's runaway script from burning the monthly budget?

## Real-world reading

- [The Transformer](../stories/innovations/n13-transformer.md): why tokens and context length drive cost.
- [The $1 Chevy Tahoe](../stories/incidents/i35-chevy-chatbot-injection.md).
