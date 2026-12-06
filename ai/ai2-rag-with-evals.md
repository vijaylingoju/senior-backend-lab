---
id: ai2-rag-with-evals
title: AI-2 · Retrieval-augmented answers with evals
track: ai
level: 2
sessions: 6
stack: Go, PostgreSQL with pgvector, your P07 job queue, an embedding model (real or mock)
concepts: chunking, embeddings, HNSW indexes, hybrid search, reciprocal rank fusion, citations, incremental re-indexing, retrieval metrics, LLM-as-judge, regression gates
stories: n17, n13, i33
toys: t20, t13
summary: Answer questions over this very lab's notes with citations, and prove quality with an eval set that fails the build when retrieval gets worse.
---
# AI-2 · Retrieval-augmented answers with evals

The corpus is **this repository**: problems, guides, stories and your own solution notes. You'll build a "ask my notes" service you'll genuinely use, and you'll learn that retrieval quality is a measurable engineering property, not a vibe.

## Why this problem (the senior angle)

- Most RAG demos fail in production on retrieval, not generation. Measuring recall@k is the first senior step.
- Re-indexing incrementally when documents change is a data pipeline problem with idempotency and ordering.
- An eval set in CI turns "the answers feel worse" into a failing check.

## Requirements

### Functional
1. Ingest all Markdown files; chunk them; embed; store in Postgres with pgvector.
2. Re-index only changed chunks (content hash), through your P07 job queue.
3. `POST /ask` returns an answer with citations (file and heading) and the retrieved chunks.
4. Hybrid retrieval: vector similarity plus Postgres full-text search, fused with reciprocal rank fusion.
5. "I don't know" when retrieval finds nothing relevant, rather than guessing.

### Evals (write these before tuning anything)
- 40 questions you write yourself, each with the file(s) that contain the answer. Include 5 questions whose answer is **not** in the corpus.
- Retrieval metrics: recall@5 and MRR.
- Answer metrics: faithfulness to retrieved chunks and correct refusal, judged by a model with a written rubric, plus spot checks by you.
- A command that prints a scorecard and exits non-zero if recall@5 drops by more than 5 points from the saved baseline.

## Build plan

- [ ] **S1 · Eval set first.** Write the 40 questions and expected sources. **Done when** they're committed and you've written down a guess at what recall@5 will be.
- [ ] **S2 · Ingest pipeline.** Heading-aware chunking (sections, with a size cap and overlap), content hashing, jobs for embedding, pgvector table with an HNSW index. **Done when** editing one file re-embeds only its changed chunks.
- [ ] **S3 · Vector retrieval and the first scorecard.** **Done when** you have baseline recall@5 and MRR.
- [ ] **S4 · Hybrid retrieval.** Full-text search, RRF fusion. **Done when** the scorecard shows the effect, positive or not, and you can explain which questions changed.
- [ ] **S5 · Answers with citations and refusal.** Prompt with numbered chunks, require citations, refuse when top scores are low. LLM-as-judge for faithfulness. **Done when** the scorecard includes answer metrics.
- [ ] **S6 · Regression gate and write-up.** A GitHub Actions job running the retrieval evals against a mock embedding of fixed vectors, or a cached embedding file. **Done when** a deliberately bad chunking change fails the job.

## Interview questions

1. Your RAG answers are wrong 20% of the time. How do you find out whether retrieval or generation is at fault?
2. How do you choose chunk size?
3. When does hybrid search beat pure vector search?
4. How do you keep the index fresh for a corpus of 10 million documents that change daily?
5. What is an HNSW index trading off?

## Real-world reading

- [RAG and vector search](../stories/innovations/n17-rag-and-vector-search.md).
- [Air Canada's chatbot ruling](../stories/incidents/i33-air-canada-chatbot.md): why refusing beats guessing.
