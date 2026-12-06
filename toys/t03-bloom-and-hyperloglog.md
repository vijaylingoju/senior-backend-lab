---
id: t03-bloom-and-hyperloglog
title: T03 · Bloom filter and HyperLogLog
track: toys
sessions: 2
stories: n20
summary: Two probabilistic structures you'll use in P03 and in analytics: "definitely not present" and "roughly how many distinct".
---
# T03 · Bloom filter and HyperLogLog

## Build
1. A Bloom filter sized from expected items n and target false-positive rate p: m = −n·ln(p)/(ln 2)², k = (m/n)·ln 2. Use double hashing (two hashes combined) for k positions.
2. A HyperLogLog with 2^14 registers: count leading zeros of hashed values, harmonic mean estimate, small-range correction.

## Prove it
- Insert 1 million items; check 1 million absent ones; measured false-positive rate within 20% of p.
- HLL estimates of 10, 1,000, 1 million and 10 million distinct items, with relative error (expect around 1% at 2^14 registers).
- Merge two HLLs (register-wise max) and check the estimate of the union.

## Stretch
Back the Bloom filter with a Redis bitmap (`SETBIT`/`GETBIT` in a pipeline) and use it in [P03](../problems/p03-catalog-cache.md). Compare with Redis's built-in `PFADD`/`PFCOUNT`.
