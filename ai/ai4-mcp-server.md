---
id: ai4-mcp-server
title: AI-4 · An MCP server for your own system
track: ai
level: 3
sessions: 3
stack: Go, the official MCP Go SDK or your own JSON-RPC layer, your P09 or P05 service
concepts: Model Context Protocol, JSON-RPC, tool schemas, stdio and HTTP transports, authentication, read-only scoping, rate limits, audit
stories: n16, i34
toys: t14
summary: Expose your payment ledger to AI assistants safely: read-only tools, per-user scoping, rate limits and an audit trail.
---
# AI-4 · An MCP server for your own system

[T14](../toys/t14-mcp-server.md) builds a toy MCP server to learn the protocol. This problem builds the version a company would ship: authenticated, scoped, rate-limited and audited, in front of your P09 ledger.

## Requirements

1. Tools: `get_balance`, `list_transactions(from, to, cursor)`, `explain_transaction(id)`. All read-only.
2. Resources: the account's monthly statement as a readable resource.
3. Transports: stdio for local use; streamable HTTP with a bearer token for remote use.
4. Scoping: the token maps to one account; no tool can read another account.
5. Rate limits per token (reuse P02) and an audit log of every call.
6. Clear tool descriptions and JSON schemas, so a model uses them correctly.

## Build plan

- [ ] **S1 · Protocol and tools over stdio.** Connect it to Claude Desktop or Claude Code and ask real questions. **Done when** the assistant answers "what did I spend on food last week?" from your data.
- [ ] **S2 · HTTP transport, auth, scoping, limits, audit.** **Done when** tests prove one token can't read another account, including through `explain_transaction` with a guessed ID.
- [ ] **S3 · Write-up.** What you'd need before allowing a write tool (approval flows from AI-3, idempotency, limits). **Done when** that section exists.

## Interview questions

1. What problem does MCP solve compared with each app writing its own plugins?
2. How do you secure a remote MCP server?
3. Would you expose a `transfer_money` tool? Under what conditions?

## Real-world reading

- [The Model Context Protocol](../stories/innovations/n16-mcp.md).
- [The Replit agent incident](../stories/incidents/i34-replit-agent-database.md): why write tools need more than a prompt.
