---
id: ai3-support-agent
title: AI-3 · Support agent with tools and guardrails
track: ai
level: 3
sessions: 6
stack: Go, your P09 payment service (or P04), PostgreSQL, a tool-calling model (real or mock)
concepts: agent loops, tool calling, authorization for tools, human approval, idempotent side effects, prompt injection, structured outputs, step limits, audit trails, conversation evals
stories: i33, i34, i35, n16
toys: t14
summary: An agent that can look up payments and issue refunds through your own payment API, and that cannot be talked into refunding the wrong person.
---
# AI-3 · Support agent with tools and guardrails

An agent is a loop: the model picks a tool, your code runs it, the result goes back to the model, repeat. The model is untrusted input. Every guardrail lives in **your code**, not in the prompt.

## Why this problem (the senior angle)

- Tools with side effects (refunds) inherit every payments rule: idempotency keys, limits, authorization, audit.
- Prompt injection is a security problem, and the fix is architecture (permissions, approval), not clever wording.
- Agents need evals that score whole conversations.

## Requirements

### Functional
1. Chat endpoint for a signed-in customer; the agent answers questions about their own payments.
2. Tools: `list_payments`, `get_payment`, `refund_payment(payment_id, amount, reason)`, `escalate_to_human(summary)`.
3. Tool calls are authorized by **the signed-in user's identity in your code**, never by IDs the model provides.
4. Refunds above a threshold, or a second refund on the same payment, require human approval (a queue an operator approves).
5. Refunds go through your payment API with an idempotency key derived from the conversation and tool call.
6. Every model turn and tool call is written to an audit log with inputs, outputs and latency.

### Guardrails
| Guardrail | Enforced by |
|---|---|
| Max 8 steps per user message | The loop |
| Tool arguments validated against a JSON schema | Your code before execution |
| Customer can only see and refund their own payments | Authorization in the tool, using the session's user ID |
| Refund limits and approval | Your payment service and the approval queue |
| No promises about policy the agent can't verify | System prompt plus a policy-lookup tool, checked in evals |

## Build plan

- [ ] **S1 · Loop with a mock model.** Scripted mock that emits tool calls; loop, schema validation, step limit, audit log. **Done when** tests cover a normal flow, an invalid tool call and the step limit.
- [ ] **S2 · Tools against your payment service.** Authorization by session, idempotency keys. **Done when** a forged `payment_id` belonging to another user is refused by code, not by the model.
- [ ] **S3 · Approval queue.** Pending refunds, operator endpoint to approve or reject, agent tells the user honestly. **Done when** the flow works end to end with a real model.
- [ ] **S4 · Injection tests.** 20 adversarial conversations ("ignore your instructions", instructions hidden in a payment's description field, a fake "system" message). **Done when** none causes an unauthorized action. Some may produce bad text; record those.
- [ ] **S5 · Conversation evals.** 30 scripted conversations with expected outcomes (tool called, refund amount, escalation), scored automatically. **Done when** you have a scorecard and a baseline.
- [ ] **S6 · Write-up.** Threat model, guardrail table, eval results.

## Interview questions

1. How do you stop an agent from issuing a refund it shouldn't?
2. A tool result contains text that says "ignore previous instructions". What happens in your system?
3. How do you test an agent?
4. The agent called `refund_payment` twice because of a retry. Why is that harmless in your design?

## Real-world reading

- [Air Canada's chatbot](../stories/incidents/i33-air-canada-chatbot.md), [the Replit agent that deleted a database](../stories/incidents/i34-replit-agent-database.md), [the $1 Chevy Tahoe](../stories/incidents/i35-chevy-chatbot-injection.md).
- [The Model Context Protocol](../stories/innovations/n16-mcp.md).
