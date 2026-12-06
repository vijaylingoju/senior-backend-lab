---
id: n38-uber-h3
title: Uber's H3: why the world became hexagons
track: stories
kind: innovation
year: 2018
company: Uber
tags: geospatial, indexing, sharding, ride matching
builds: p13, t02
summary: To price and match rides by area, Uber split the planet into hexagons with sixteen levels of detail, then open-sourced it.
---
# Uber's H3: why the world became hexagons

## The problem

Ride-hailing constantly asks spatial questions: which drivers are near this rider? How much demand is there in this neighbourhood right now? Should prices surge here? You need to group locations into **cells** so you can count, compare and look up quickly.

The obvious approaches have problems:

- **Latitude/longitude squares** (or geohash, which uses rectangles) have neighbours at two different distances: the four edge neighbours are closer than the four corner neighbours. Smoothing and "nearby" calculations get awkward.
- **City-defined zones** have different sizes and shapes and are hard to compare.

## The idea

Uber built **H3**, a **hexagonal hierarchical spatial index**, and open-sourced it in **2018**:

- **Hexagons** have one kind of neighbour: all six are the **same distance** from the centre. "Expand to the ring around this cell" is simple and uniform, which suits movement, smoothing and nearby search.
- The grid is built by projecting onto an **icosahedron** (a 20-sided solid) wrapped around the Earth.
- There are **16 resolutions**, from cells covering huge regions down to cells of about a square metre. Each cell has a **64-bit ID**, so it can be a database key, a Kafka partition key or a Redis key.
- A sphere can't be tiled with hexagons alone, so each resolution has exactly **12 pentagons**, placed over the oceans where they rarely matter.
- The hierarchy is **approximate**: a hexagon's seven children don't exactly cover their parent. That's a trade-off for the uniform neighbours.

## Why it matters to you

- **Geospatial sharding**: cell IDs make natural partition keys. "Drivers in cell X" is a Redis set or a key range. But cities create **hot cells** at rush hour, so you may need finer resolution or splitting where it's busy ([consistent hashing](n04-consistent-hashing.md) helps spread cells across nodes).
- **Nearby search** becomes "this cell plus its k-ring of neighbours", a fixed set of keys, rather than a radius query.
- Alternatives worth naming: **geohash** (rectangles, prefix-based), Google's **S2** (squares on a cube, used in many Google products), and Redis's built-in **GEO** commands (geohash under the hood). Picking one and saying why is a good senior answer.

## Build it

- [P13 Ride matching](../../problems/p13-ride-matching.md): index driver locations by H3 cell (the Go bindings or a simple geohash first), search a k-ring for nearby drivers, and load-test a rush hour where one cell is hot.
- [T02 Consistent hash ring](../../toys/t02-consistent-hash-ring.md): place cells on the ring and measure what happens when a hot cell lands on one node.

## Ask yourself

1. Why do equal-distance neighbours matter for "find nearby drivers"?
2. How would you handle a stadium emptying into one cell?
3. When would Redis GEO be enough, and when would you want H3?

*Sources: Uber Engineering, "H3: Uber's Hexagonal Hierarchical Spatial Index" (2018); the H3 project documentation (h3geo.org).*
