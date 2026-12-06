---
id: t20-vector-index
title: T20 · Vector index from brute force to IVF
track: toys
sessions: 1
stories: n17
summary: Exact nearest neighbours, then an inverted-file index with k-means clusters. Measure the recall you give up for speed.
---
# T20 · Vector index from brute force to IVF

## Build
1. Brute-force top-k by cosine similarity over 100,000 random (or real embedding) vectors of dimension 384.
2. IVF: k-means into 256 clusters; search only the `nprobe` closest clusters.

## Prove it
- Recall@10 against brute force and latency per query for `nprobe` = 1, 4, 16, 64. Plot the curve.

## Stretch
Read how HNSW works (a layered graph) and explain why it usually beats IVF on recall at the same latency, and what it costs in memory and build time. pgvector offers both; see [AI-2](../ai/ai2-rag-with-evals.md).
