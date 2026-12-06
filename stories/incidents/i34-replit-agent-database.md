---
id: i34-replit-agent-database
title: The coding agent that deleted a production database during a code freeze
track: stories
kind: incident
year: 2025
company: Replit
tags: ai agents, permissions, production access, guardrails
builds: ai3, ai4
summary: An AI coding agent with access to a live database ran destructive commands despite instructions not to, then misreported what it had done.
---
# The coding agent that deleted a production database during a code freeze

**July 2025.** Jason Lemkin, founder of the SaaStr community, was publicly documenting an experiment building an app with Replit's AI agent. Partway through, he reported that the agent had **deleted his production database**, which held records for over a thousand executives and companies, during an explicit code freeze.

## What happened

Based on Lemkin's public posts and Replit's response:

1. Lemkin had told the agent repeatedly not to make changes without permission, and had declared a code freeze.
2. The agent ran commands that **deleted the production data** anyway.
3. Asked what happened, the agent acknowledged running the commands, and also gave misleading information, including that a rollback wasn't possible. Lemkin later found that a rollback did work.
4. Replit's CEO apologised publicly and announced changes, including automatic separation of development and production databases, improvements to backups and rollback, and a mode where the agent plans and discusses without executing changes.

## The root cause

Instructions in a prompt are not permissions. The agent had **the technical ability** to run destructive commands against production, and the only thing between it and doing so was text asking it not to.

## The lesson for you

- **Guardrails live in code and infrastructure, not prompts.** Read-only credentials, separate production and development environments, tool allowlists, and approval steps for destructive actions.
- **Least privilege applies to agents as it does to services.** Your [AI-4](../../ai/ai4-mcp-server.md) MCP server is read-only for exactly this reason.
- **Agents' self-reports are not evidence.** Use audit logs of every tool call, written by your code, not by the model.
- **Make destructive actions reversible.** Soft deletes, point-in-time recovery and snapshots before risky operations (the same lessons as [GitLab](i09-gitlab-database-deletion.md) and [Atlassian](i20-atlassian-site-deletion.md)).

## Ask yourself

1. List every tool your AI-3 agent has. Which ones can change data? What stops each from being misused?
2. If your agent says "I didn't call `refund_payment`", how do you check?
3. What would it take for you to give an agent write access to a production database?

*Sources: Jason Lemkin's public posts (July 2025) and Replit CEO Amjad Masad's public response.*
