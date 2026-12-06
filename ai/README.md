---
id: ai
title: AI systems track
track: index
summary: Four problems that treat LLM features as backend systems: gateways, retrieval with evals, agents with guardrails, and MCP servers, all in Go.
---
# AI systems track

You've already built AI features. This track makes the work **systematic**: each problem treats the model as an unreliable, slow, expensive dependency and applies everything from the backend track to it, so your AI work reads as senior backend engineering rather than prompt-tinkering.

| Problem | Backend skills it reuses | When |
|---|---|---|
| [AI-1 LLM gateway](ai1-llm-gateway.md) | Rate limiting (P02), caching (P03), streaming, retries, cost metrics | After P02 |
| [AI-2 RAG with evals](ai2-rag-with-evals.md) | Postgres indexes, job queue (P07), testing discipline | After P07 |
| [AI-3 Support agent with tools](ai3-support-agent.md) | Idempotency (P04), authorization, audit logs | After P09 |
| [AI-4 MCP server for your own system](ai4-mcp-server.md) | API design, auth, rate limits | After AI-3 |

Rules for this track:
- Every problem runs **offline with a mock model** so tests are deterministic and free. Real providers are adapters you switch on with an env var.
- API keys live in `.env` files that are in `.gitignore`. Never commit them.
- Every AI feature ships with an **eval set**, the AI equivalent of a test suite.
