---
id: t14-mcp-server
title: T14 · A minimal MCP server
track: toys
sessions: 1
stories: n16
summary: JSON-RPC 2.0 over stdio, the initialize handshake, and two tools. Connect it to a real assistant and watch it call your code.
---
# T14 · A minimal MCP server

## Build
1. Read newline-delimited JSON-RPC messages from stdin, write responses to stdout (logs go to stderr only).
2. Handle `initialize` (protocol version, capabilities), `tools/list` and `tools/call`.
3. Two tools with JSON Schemas: `lab_progress` (reads PROGRESS.md of this repo) and `next_milestone` (returns the first unticked milestone of a problem).

## Prove it
- A Go test that pipes a scripted session into the server and checks responses.
- Register it with Claude Code or Claude Desktop and ask "what should I work on next?"

## Stretch
Then build the real thing: [AI-4](../ai/ai4-mcp-server.md). Compare your hand-written layer with the official Go SDK.
