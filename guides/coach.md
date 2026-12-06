---
id: coach
title: How to use an AI coach with this lab
track: guides
order: 8
summary: Hint levels, review rubric and mock-interview prompts, so an AI assistant makes you stronger instead of doing the work for you.
---
# How to use an AI coach with this lab

The repository's `CLAUDE.md` tells Claude Code to act as a coach, not a ghostwriter. The same rules work with any assistant if you paste them in.

## The hint ladder

Ask for the lowest level that unblocks you.

1. **Nudge**: which concept applies. ("This is a lost-update problem.")
2. **Approach**: the shape of a solution in two or three sentences, no code.
3. **Pseudocode**: steps, still no Go.
4. **Snippet**: a small piece of code for the one thing you're stuck on, never the whole solution.

## Review against the senior rubric

When a milestone is done, ask: *"Review problems/p01 against the senior rubric."* The rubric scores 1 to 5 on:

| Dimension | What a 5 looks like |
|---|---|
| Correctness | Handles edge cases; invariants enforced by the database where possible |
| Failure handling | Timeouts on every external call, bounded retries, clear behaviour when dependencies are slow or down |
| Concurrency | No races (`-race` clean), clear ownership of state, no goroutine leaks |
| Data integrity | Transactions scoped tightly, idempotency where duplicates are possible |
| Observability | RED metrics, domain metrics, useful logs with request IDs |
| Tests | Unit tests for logic, integration tests against real Postgres/Redis, one concurrency test |
| Design clarity | Packages and interfaces a new teammate understands in 10 minutes |
| Operability | Config, graceful shutdown, health checks, runbook |
| Trade-off writing | ADRs that state the alternative and when to revisit |

## Mock interview prompts

- *"Run a 45-minute system design interview for P05 as a senior interviewer at a large product company. Don't help me. Interrupt with follow-ups. Score me at the end."*
- *"Ask me ten recall questions on Postgres isolation and locking, one at a time, and tell me which answers were shallow."*
- *"I'll explain my P03 design. Find the three weakest points the way a skeptical reviewer would."*

## Rules for yourself

- Write your own first attempt before asking for anything.
- When you accept a hint, write in your notes what you were missing. That list is your personal weak-spot map.
- Never paste generated code you can't explain line by line. Interviewers ask "why this line?"
