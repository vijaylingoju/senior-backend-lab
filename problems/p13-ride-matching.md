---
id: p13-ride-matching
title: Ride matching with live driver locations
track: problems
level: 3
phase: D
sessions: 4
days: 3 to 4
stack: Go, Redis (GEO) or an in-memory grid, PostgreSQL
concepts: high-rate writes of ephemeral data, geospatial indexing (geohash, H3, Redis GEO), sharding by city, atomic state transitions, offer timeouts, double assignment
stories: n38, n04
toys: t02
summary: Design-heavy. Ingest 125,000 location updates a second, find nearby drivers in milliseconds, and never assign one driver to two riders.
---
# P13 · Ride matching with live driver locations

Design-heavy, with a focused build. The interesting parts are a write rate most databases can't absorb, a spatial query, and a matching step that must be atomic.

## Why this problem (the senior angle)

- **Not all data belongs in a database.** Driver locations are worthless after 30 seconds. Treating them like orders is the mistake interviewers wait for.
- **Spatial indexing** choices (grid, geohash, H3) have concrete trade-offs at cell edges.
- **Double assignment** is the same invariant problem as overselling, in a different costume.

## Design round first (45 minutes)

500,000 online drivers sending a location every 4 seconds. Riders request 2,000 rides a second at peak. Estimate writes/s, memory for the live index, and the read rate of nearby queries.

## Requirements

### Functional
1. Driver location updates; driver status (available, offered, on trip).
2. Rider requests a ride; find the nearest available drivers within 3 km.
3. Offer to one driver at a time with a 10 s timeout, then the next.
4. A driver can hold at most one offer or trip.

### Non-functional
| Requirement | Target |
|---|---|
| Location ingest | 125,000 updates/s across the fleet (design); measure what one node does |
| Nearby query | p99 < 50 ms |
| Double assignment | Never |
| Staleness | Ignore drivers not seen in the last 30 s |

## Build plan

- [ ] **S1 · Design round and doc.** Include sharding by city or region, and what happens at a city border.
- [ ] **S2 · Ingest and index.** Two implementations behind one interface: Redis `GEOADD`/`GEOSEARCH`, and an in-memory grid of cells per city shard with per-cell locks. Benchmark updates/s and query latency for each. **Done when** you have the comparison table.
- [ ] **S3 · Matching.** Offer loop with timeouts; driver state transitions as atomic compare-and-set (Lua or a conditional update). A test with 1,000 concurrent ride requests over 200 drivers. **Done when** no driver ever holds two offers.
- [ ] **S4 · Write-up.** Surge pricing hook, cell-edge handling, what you'd persist (trips) and what you wouldn't (locations).

## Interview questions

1. Why not store driver locations in Postgres with PostGIS?
2. Geohash versus H3: what goes wrong at cell edges, and how do you query neighbours?
3. How do you shard the live index? What happens when a driver crosses a shard boundary?
4. How do you guarantee a driver isn't assigned two rides?
5. How would you compute ETAs rather than straight-line distance?

## Real-world reading

- [Uber's H3 hexagonal grid](../stories/innovations/n38-uber-h3.md).
- [Consistent hashing](../stories/innovations/n04-consistent-hashing.md).

## Ship it

`solutions/p13-rides/`: design doc, both index implementations with benchmarks, the matching test.
