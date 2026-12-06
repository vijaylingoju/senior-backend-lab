---
id: lld1-lru-ttl-cache
title: LLD-1 · LRU cache with TTL
track: lld
sessions: 2
summary: A generic, thread-safe LRU cache with per-entry TTL and eviction callbacks, the building block behind your P01 fallback cache.
---
# LLD-1 · LRU cache with TTL

## Requirements (read these at minute 0)

1. `New[K comparable, V any](capacity int) *Cache[K, V]`.
2. `Get(k) (V, bool)` and `Set(k, v, ttl time.Duration)`, both O(1).
3. When full, evict the least recently used entry.
4. Expired entries are never returned, even before they're physically removed.
5. Safe for concurrent use.
6. An eviction callback `OnEvict(func(k K, v V, reason Reason))` where the reason is capacity, expiry or explicit delete.

## Twist (open at minute 60)

<details><summary>Show the twist</summary>

Under a benchmark with 64 goroutines, the single mutex is the bottleneck. Add a sharded variant with the same interface: N shards chosen by hashing the key, each with its own LRU and lock. Callers must not need to change. Then answer: what does sharding do to "global" LRU accuracy?
</details>

## Evaluation checklist

- [ ] O(1) operations with a map plus a doubly linked list (`container/list` is fine, explain it)
- [ ] Time comes from an injected clock, so TTL tests don't sleep
- [ ] Callback is never invoked while holding the lock (why does that matter?)
- [ ] `-race` clean with a concurrent test
- [ ] Benchmark for 1, 8, 64 goroutines, single versus sharded

## Follow-up questions

1. Why is LRU a poor fit for a scan-heavy workload? What do LFU, 2Q or TinyLFU do differently?
2. How would you add a size-in-bytes limit instead of an entry count?
3. Lazy expiry versus a background sweeper: trade-offs?
