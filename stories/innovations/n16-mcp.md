---
id: n16-mcp
title: The Model Context Protocol: a common plug for AI tools
track: stories
kind: innovation
year: 2024
company: Anthropic
tags: mcp, json-rpc, protocols, ai agents
builds: t14, ai4, ai3
summary: Every AI app was writing custom integrations for every tool. MCP borrowed the Language Server Protocol's trick to turn N times M integrations into N plus M.
---
# The Model Context Protocol: a common plug for AI tools

## The problem

By 2024, AI assistants were far more useful when connected to real data and actions: files, databases, issue trackers, internal APIs. But each assistant application had its own plugin format, and each data source needed a custom integration for each assistant. With N assistants and M tools, that's **N × M** integrations, and most never got built.

Editors had faced the same problem: every editor needed support for every programming language. The **Language Server Protocol** (from Microsoft, 2016) fixed it with a standard protocol between editors and language servers, turning N × M into **N + M**.

## The idea

In November 2024, Anthropic released the **Model Context Protocol (MCP)** as an open standard, explicitly inspired by LSP.

- **Hosts** are the AI applications (a chat app, an IDE, an agent). They run **clients**, each connected to one **server**.
- **Servers** expose capabilities in three main forms: **tools** (functions the model can call, each with a JSON Schema for its input), **resources** (data the application can read into context) and **prompts** (reusable templates).
- Messages are **JSON-RPC 2.0**. Sessions start with an `initialize` handshake where both sides declare their capabilities.
- Transports: **stdio** for local servers launched as a child process, and HTTP-based transport for remote servers (the spec moved to "Streamable HTTP" in 2025).

Within months, other AI companies and many developer tools added support, and thousands of community servers appeared.

## What it does not solve by itself

MCP is plumbing. It standardises **how** a model reaches a tool, not **whether** it should. Authentication, authorisation, rate limits, audit logs and approval for dangerous actions are still your job, in the server. That's why [AI-4](../../ai/ai4-mcp-server.md) is about scoping, limits and audit, and why the [Replit incident](../incidents/i34-replit-agent-database.md) is required reading before you expose anything that writes.

## Why it matters to you

- It's a clean example of **protocol design as leverage**: one standard unlocked an ecosystem.
- Building an MCP server for your own system ([AI-4](../../ai/ai4-mcp-server.md)) is a concrete, demonstrable AI-plus-backend project: it reuses API design, auth, rate limiting and audit.

## Build the toy

[T14 A minimal MCP server](../../toys/t14-mcp-server.md): JSON-RPC over stdio, the handshake and two tools that read this very lab's progress file. Then connect it to Claude and ask what to work on next.

## Ask yourself

1. What does the N + M argument assume about how similar the integrations are?
2. Why do tool input schemas matter for the model, not just for validation?
3. Which checks belong in an MCP server that exposes a payment ledger?

*Sources: Anthropic's announcement of the Model Context Protocol (November 2024) and the MCP specification at modelcontextprotocol.io.*
