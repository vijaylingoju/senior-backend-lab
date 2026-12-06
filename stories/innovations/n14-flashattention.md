---
id: n14-flashattention
title: FlashAttention: the speed-up was in memory traffic, not arithmetic
track: stories
kind: innovation
year: 2022
company: Stanford
tags: gpu, memory hierarchy, attention, systems thinking
builds: t12
summary: Attention was slow because it shuffled a giant matrix between GPU memory levels. FlashAttention computed the exact same result in tiles that never leave fast memory.
---
# FlashAttention: the speed-up was in memory traffic, not arithmetic

## The problem

Standard attention ([n13](n13-transformer.md)) computes the full N×N score matrix `Q·Kᵀ`, writes it to GPU memory, reads it back for the softmax, writes the result, and reads it again to multiply by V. For long sequences, that matrix is enormous.

A GPU has a small amount of very fast on-chip memory (SRAM) and a large amount of slower high-bandwidth memory (HBM). Many researchers tried to speed attention up by **approximating** it, doing less arithmetic. Those methods often didn't deliver real speed-ups, because arithmetic wasn't the bottleneck. **Moving data between HBM and SRAM was.**

## The idea

In 2022, **Tri Dao** and colleagues at Stanford published **FlashAttention**, describing it as **IO-aware** exact attention.

1. **Tiling**: split Q, K and V into blocks small enough to fit in SRAM. Load a block of queries, stream blocks of keys and values past it, and compute partial results without ever writing the full N×N matrix to HBM.
2. **Online softmax**: softmax needs the maximum and sum over a whole row, which you don't have when processing blocks. The fix keeps a **running maximum and running sum** per row and **rescales** the partial output whenever a new block raises the maximum. The final result is mathematically identical to the standard computation.
3. **Recomputation in the backward pass**: rather than storing the big attention matrix for training's backward pass, recompute pieces of it from the saved statistics. Doing more arithmetic to avoid memory traffic turned out to be faster.

The result was **exact** attention, faster and using memory that grows **linearly** with sequence length instead of quadratically. That helped make long context windows practical. FlashAttention-2 (2023) and FlashAttention-3 (2024) improved parallelism and targeted newer GPUs.

## Why it matters to you

This is the most backend lesson in the AI track: **find the real bottleneck before optimising**. The same reasoning applies to:

- a Go service where allocations, not CPU, dominate (you'll see it with pprof in [P07](../../problems/p07-job-queue.md));
- a database query where I/O (`EXPLAIN (ANALYZE, BUFFERS)`) matters more than the plan's arithmetic;
- batching Redis or Postgres calls, where round trips dominate.

Doing a little more computation to avoid a lot of data movement is often the winning trade.

## Build the toy

[T12 Attention and FlashAttention](../../toys/t12-attention-and-flash.md): implement the online softmax in blocks, prove it matches naive attention, and measure memory.

## Ask yourself

1. Why didn't approximate attention methods always produce real speed-ups?
2. Explain the online softmax rescaling step in two sentences.
3. Where in your Go services is data movement (network, allocation, serialisation) the real cost?

*Source: Dao et al., "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness" (NeurIPS 2022).*
