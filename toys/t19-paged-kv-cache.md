---
id: t19-paged-kv-cache
title: T19 · Paged KV-cache allocator
track: toys
sessions: 1
stories: n15
summary: The memory-management idea behind vLLM. Allocate attention cache in fixed-size blocks with a block table per sequence, like an operating system's pages.
---
# T19 · Paged KV-cache allocator

## Build
1. A pool of fixed-size blocks (say 16 tokens each). Each sequence has a block table mapping logical blocks to physical ones.
2. `Append(seq, n)` allocates blocks on demand; `Free(seq)` returns them.
3. Copy-on-write sharing: forking a sequence (for parallel sampling) shares blocks until one side writes.

## Prove it
- Simulate 1,000 requests with random prompt and output lengths. Compare memory waste with a naive allocator that reserves `max_tokens` up front per request. Report how many more concurrent requests the paged allocator fits.

## Stretch
Add preemption: when the pool is full, evict the newest sequence's blocks and requeue it. What is the trade-off with recomputation?
