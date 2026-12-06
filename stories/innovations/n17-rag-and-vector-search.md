---
id: n17-rag-and-vector-search
title: RAG and vector search: giving models a library card
track: stories
kind: innovation
year: 2020
company: Facebook AI Research; Yandex researchers; open source
tags: rag, embeddings, hnsw, retrieval
builds: t20, ai2
summary: A 2020 paper paired a retriever with a generator, and a graph-based index made searching millions of embeddings fast. Together they became the default way to ground LLMs in your data.
---
# RAG and vector search: giving models a library card

## The problem

A language model only knows what was in its training data, frozen at training time. It can't cite sources, can't see your company's documents, and when it doesn't know, it may produce something plausible and wrong (see [Air Canada](../incidents/i33-air-canada-chatbot.md)). Retraining to add knowledge is slow and expensive.

## RAG (2020)

Patrick Lewis and colleagues at Facebook AI Research, with University College London and New York University, published **"Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks"** (NeurIPS 2020). They combined:

- a **retriever** that turns a question into an **embedding** (a vector) and finds the most similar passages from a large corpus (Wikipedia, in the paper), and
- a **generator** that writes the answer conditioned on those passages.

Knowledge lives in the corpus, so you can update it without retraining, and answers can point to their sources.

Today's typical RAG systems are simpler than the paper (they don't train the retriever and generator jointly) but follow the same shape: chunk documents, embed them, retrieve the most relevant chunks, put them in the prompt, ask for an answer with citations.

## Vector search: HNSW

Retrieval needs **nearest-neighbour search** over millions of vectors with hundreds of dimensions. Comparing against every vector is exact but slow. Approximate methods trade a little recall for a lot of speed.

**HNSW** (Hierarchical Navigable Small World graphs), published by Yury Malkov and Dmitry Yashunin (first in 2016), builds a **layered graph**: upper layers have few nodes and long links for fast coarse navigation; lower layers are denser for precise search. A query greedily walks downhill toward the nearest neighbours. HNSW became the default in many vector databases. Facebook's **FAISS** library (2017) popularised GPU-accelerated and inverted-file (IVF) indexes. **pgvector** brought vector search, including HNSW and IVF indexes, into PostgreSQL.

## What practice taught

- **Retrieval quality is the bottleneck.** If the right chunk isn't retrieved, no model can answer correctly. Measure **recall@k** before tuning prompts.
- **Hybrid search** (keyword plus vector, fused) often beats either alone, especially for names, codes and exact terms.
- **Chunking** decides what can be retrieved; headings and structure matter.
- **Evals** turn "seems better" into numbers.

## Why it matters to you

[AI-2](../../ai/ai2-rag-with-evals.md) builds RAG over this lab's own notes, in Postgres with pgvector, with an eval set written before any tuning. It's a backend problem: indexes, pipelines, idempotent re-indexing and regression tests.

## Build the toy

[T20 Vector index](../../toys/t20-vector-index.md): brute force, then IVF, with a recall-versus-latency curve.

## Ask yourself

1. Why does RAG reduce, but not eliminate, made-up answers?
2. When would keyword search find something vector search misses?
3. What does an HNSW index trade for its speed?

*Sources: Lewis et al., "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks" (NeurIPS 2020); Malkov and Yashunin, "Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs" (2016, published in IEEE TPAMI 2018).*
