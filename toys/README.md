---
id: toys
title: Toy builds
track: index
summary: Twenty-one small builds, one or two sessions each, where you rebuild the core idea of a famous system. Each is linked from the story of how that system was invented.
---
# Toy builds

Reading how Kafka or Raft was invented is good. Building a 300-line version of its core idea is how it sticks. Each toy is one or two sessions, in Go unless noted, with tests that prove the idea works. Do them on weekends or whenever a story grabs you.

| Toy | Core idea | Story |
|---|---|---|
| [T01 Snowflake IDs](t01-snowflake-ids.md) | Time-ordered unique IDs without coordination | [Snowflake](../stories/innovations/n19-snowflake-ids.md) |
| [T02 Consistent hash ring](t02-consistent-hash-ring.md) | Adding a node moves few keys | [Consistent hashing](../stories/innovations/n04-consistent-hashing.md) |
| [T03 Bloom filter and HyperLogLog](t03-bloom-and-hyperloglog.md) | Probabilistic membership and counting | [Bloom and HLL](../stories/innovations/n20-bloom-filters-hyperloglog.md) |
| [T04 MapReduce](t04-mapreduce.md) | Map, shuffle, reduce, with worker failure | [MapReduce](../stories/innovations/n01-mapreduce-gfs.md) |
| [T05 Mini Kafka](t05-mini-kafka.md) | Append-only log, offsets, consumer groups | [Kafka](../stories/innovations/n05-kafka.md) |
| [T06 LSM key-value store](t06-lsm-kv-store.md) | WAL, memtable, SSTables, compaction | [Bigtable and LSM](../stories/innovations/n02-bigtable-lsm.md) |
| [T07 Raft leader election](t07-raft-election.md) | Terms, votes, heartbeats, log replication | [Raft](../stories/innovations/n08-paxos-to-raft.md) |
| [T08 Dynamo quorums](t08-dynamo-quorum.md) | N, R, W, vector clocks, read repair | [Dynamo](../stories/innovations/n03-dynamo.md) |
| [T09 Lock service with fencing](t09-lock-service-fencing.md) | Leases and fencing tokens | [Chubby and fencing](../stories/innovations/n09-chubby-and-fencing.md) |
| [T10 Git objects](t10-git-objects.md) | Content-addressable storage | [Git](../stories/innovations/n11-git.md) |
| [T11 Mini React reconciler](t11-mini-react-reconciler.md) | Virtual tree diffing (TypeScript) | [React](../stories/innovations/n12-react.md) |
| [T12 Attention and FlashAttention](t12-attention-and-flash.md) | Attention, then tiled online softmax | [Transformer](../stories/innovations/n13-transformer.md), [FlashAttention](../stories/innovations/n14-flashattention.md) |
| [T13 BPE tokenizer](t13-bpe-tokenizer.md) | Byte-pair merges | [BPE](../stories/innovations/n18-bpe-tokenization.md) |
| [T14 MCP server](t14-mcp-server.md) | JSON-RPC tools over stdio | [MCP](../stories/innovations/n16-mcp.md) |
| [T15 TrueTime commit wait](t15-truetime-commit-wait.md) | Uncertainty intervals and commit wait | [Spanner](../stories/innovations/n07-spanner-truetime.md) |
| [T16 Circuit breaker and adaptive limits](t16-circuit-breaker.md) | Breakers, retry budgets, AIMD | [Circuit breakers](../stories/innovations/n27-circuit-breakers.md), [TCP congestion control](../stories/innovations/n31-tcp-congestion-control.md) |
| [T17 Mini Redis](t17-mini-redis.md) | RESP protocol, single-threaded execution, expiry | [Redis](../stories/innovations/n22-redis.md) |
| [T18 Kubernetes-style controller](t18-k8s-controller.md) | Desired state and reconcile loops | [Borg to Kubernetes](../stories/innovations/n10-borg-to-kubernetes.md) |
| [T19 Paged KV-cache allocator](t19-paged-kv-cache.md) | Paging for LLM memory | [PagedAttention](../stories/innovations/n15-pagedattention-vllm.md) |
| [T20 Vector index](t20-vector-index.md) | Brute force, then IVF | [RAG and vector search](../stories/innovations/n17-rag-and-vector-search.md) |
| [T21 Trace propagation](t21-trace-propagation.md) | Context across HTTP and Kafka | [Dapper](../stories/innovations/n29-dapper-tracing.md) |
