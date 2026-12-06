---
id: n15-pagedattention-vllm
title: vLLM and PagedAttention: operating-system paging for LLM memory
track: stories
kind: innovation
year: 2023
company: UC Berkeley
tags: llm serving, memory management, batching, throughput
builds: t19, ai1
summary: LLM servers wasted most of their KV-cache memory on fragmentation and over-reservation. Borrowing virtual memory's paging idea let one GPU serve far more requests at once.
---
# vLLM and PagedAttention: operating-system paging for LLM memory

## The problem

When a model generates text, it keeps the **keys and values** of every previous token for every layer, so it doesn't recompute them for each new token. This **KV cache** is large and grows with every generated token.

Serving systems in 2022 typically **reserved a contiguous block** of GPU memory per request, sized for the maximum possible output length, because they didn't know how long the output would be. Most requests ended far earlier, so the reservation was mostly wasted. Different-sized reservations also caused **fragmentation**. The Berkeley team measured that existing systems used only a small fraction of KV-cache memory for actual tokens, with most lost to waste and fragmentation. Less usable memory means fewer requests in a batch, which means lower throughput and higher cost per token.

## The idea

In 2023, Woosuk Kwon and colleagues at UC Berkeley published **PagedAttention** (SOSP 2023) and released **vLLM**. They borrowed the oldest trick in operating systems: **virtual memory with paging**.

- Split each request's KV cache into **fixed-size blocks** (for example, 16 tokens each).
- Allocate blocks **on demand** as tokens are generated, from a shared pool, anywhere in GPU memory.
- Keep a **block table** per request mapping logical blocks to physical blocks, just like a page table.
- The attention kernel follows the block table to read keys and values from non-contiguous memory.
- **Copy-on-write sharing**: when several outputs are sampled from the same prompt, they share the prompt's blocks until one of them writes.

Waste drops to at most one partly filled block per request. Combined with **continuous batching** (adding new requests to a running batch as others finish, from earlier work called Orca), vLLM reported substantially higher throughput than the previous best systems at similar latency.

## Why it matters to you

- It's a lesson in **reusing a known pattern**: paging, invented for operating systems decades ago, solved a brand-new problem. Seniors recognise shapes.
- It explains real numbers you'll see in [AI-1](../../ai/ai1-llm-gateway.md): why providers can batch your requests cheaply, why long outputs cost more, and why self-hosting throughput depends heavily on the serving engine.
- Memory reservation versus on-demand allocation is the same trade-off as fixed-size worker pools versus elastic ones, and as reserving tokens in your rate limiter before you know the output length.

## Build the toy

[T19 Paged KV-cache allocator](../../toys/t19-paged-kv-cache.md): compare a reserve-the-maximum allocator with a paged one over simulated requests, and count how many more requests fit.

## Ask yourself

1. Why is reserving for `max_tokens` wasteful, and why did systems do it anyway?
2. What's the worst-case waste per request with 16-token blocks?
3. Where else have you seen "fixed blocks plus a mapping table"? (Think file systems, logical shards in P14.)

*Source: Kwon et al., "Efficient Memory Management for Large Language Model Serving with PagedAttention" (SOSP 2023).*
