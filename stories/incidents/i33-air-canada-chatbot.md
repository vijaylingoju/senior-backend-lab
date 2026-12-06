---
id: i33-air-canada-chatbot
title: Air Canada's chatbot invented a refund policy, and the airline had to honour it
track: stories
kind: incident
year: 2024
company: Air Canada
tags: llm, hallucination, liability, rag
builds: ai3, ai2
summary: A customer-service chatbot told a grieving passenger he could claim a bereavement fare after travel. The policy said otherwise. A tribunal held the airline responsible.
---
# Air Canada's chatbot invented a refund policy, and the airline had to honour it

**2022 to 2024.** A small claims case in British Columbia became one of the most cited examples of AI liability.

## What happened

1. In November 2022, after his grandmother died, Jake Moffatt asked Air Canada's website chatbot about bereavement fares.
2. The chatbot told him he could book a full-price ticket and **apply for the bereavement discount afterwards**, within 90 days.
3. Air Canada's actual policy, on another page of its website, **did not allow retroactive** bereavement claims. When he applied, the airline refused.
4. In the dispute, Air Canada argued, in the tribunal's summary, that the chatbot was a separate legal entity responsible for its own actions.
5. In **February 2024**, the Civil Resolution Tribunal rejected that. It found the airline responsible for all information on its website, chatbot included, and ordered it to pay the difference plus interest and fees: a few hundred Canadian dollars.

The money was small. The precedent wasn't.

## What it teaches, technically

- **A model generating policy answers from its own "knowledge" will sometimes generate plausible, wrong policy.** That's not a rare bug; it's how language models work.
- **Retrieval with citations** ([AI-2](../../ai/ai2-rag-with-evals.md)) grounds answers in the actual policy text and lets users and auditors check the source.
- **Refusing is a feature.** "I'm not sure; here's the policy page" or a handoff to a human is better than a confident guess when money or legal commitments are involved.
- **Evals must include policy questions** with known answers, scored for faithfulness to the source.

## The lesson for you

In [AI-3](../../ai/ai3-support-agent.md), your agent answers questions about payments and refunds. The guardrail table includes "no promises about policy the agent can't verify". This story is why. In an interview, when asked about deploying an LLM in customer support, the senior answer starts with: what is the model **allowed** to commit to, how is that enforced in code, and how do we measure it?

## Ask yourself

1. Which answers from your AI-3 agent could create a legal or financial commitment?
2. How would your evals catch the agent inventing a policy?
3. When should the agent hand off to a human instead of answering?

*Source: Moffatt v. Air Canada, 2024 BCCRT 149 (Civil Resolution Tribunal of British Columbia, February 2024).*
