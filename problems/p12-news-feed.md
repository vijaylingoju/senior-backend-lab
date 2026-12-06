---
id: p12-news-feed
title: News feed with celebrity fan-out
track: problems
level: 3
phase: D
sessions: 4
days: 3 to 4
stack: Go, PostgreSQL, Redis (sorted sets), Kafka
concepts: fan-out on write versus read, hybrid fan-out, timeline caches, cursor pagination over merged sources, denormalisation, ranking hooks, backfill on follow
stories: n37, i36
toys: t02
summary: Design-heavy. Build the fan-out core and measure what a celebrity's post does to push, pull and hybrid timelines.
---
# P12 · News feed with celebrity fan-out

Design-heavy: the interview conversation is the main deliverable, and you build only the core that the conversation depends on, the fan-out, so your claims come with numbers.

## Why this problem (the senior angle)

- The push-versus-pull trade-off is a perfect example of "it depends on the distribution". You'll measure it.
- It forces denormalisation, and you'll own keeping copies in sync.

## Design round first (45 minutes)

Users: 200 million, 50 million daily active, average 200 follows, a few accounts with 50 million followers. Reads: each active user opens the feed 10 times a day. Estimate timeline reads/s, posts/s and fan-out writes/s for pure push.

## Requirements

### Functional
1. Post, follow, unfollow.
2. Home timeline: newest first, paginated by cursor.
3. A ranking hook: a function that can reorder a page (you implement chronological; the hook is for later).

### Non-functional
| Requirement | Target |
|---|---|
| Timeline read | p99 < 100 ms |
| Post visibility | Followers see a post within 5 s (normal accounts) |
| Celebrity post | Must not create minutes of fan-out lag for everyone else |

## Build plan

- [ ] **S1 · Design round and doc.** Include the estimates and your hybrid threshold reasoning.
- [ ] **S2 · Push fan-out.** Post service writes the post and an event; a fan-out worker pushes post IDs into followers' Redis sorted sets (capped at 800 entries). Timeline read pages through the sorted set and hydrates posts with `MGET`. **Done when** a normal user's post reaches followers in under a second.
- [ ] **S3 · The celebrity test and the hybrid.** Seed one account with 1 million followers. Post. Measure fan-out time and the lag it causes for other posts. Then implement hybrid: accounts above a threshold are not fanned out; their recent posts are pulled and merged at read time. **Done when** you have the before/after numbers and your merge keeps cursor pagination correct.
- [ ] **S4 · Edge cases and write-up.** Follow (backfill recent posts), unfollow (filter at read or remove?), deleted posts. **Done when** the design doc covers them.

## Interview questions

1. Push or pull? Defend a hybrid threshold with numbers.
2. How do you paginate a timeline merged from two sources without duplicates or gaps?
3. A user follows 5,000 accounts. What changes?
4. How do you add ranking without breaking pagination?
5. How would you rebuild every timeline after a Redis loss?

## Real-world reading

- [Twitter's timelines and the Fail Whale](../stories/innovations/n37-twitter-timelines.md).
- [When microservices were the wrong answer](../stories/incidents/i36-microservices-reversals.md).

## Ship it

`solutions/p12-feed/`: design doc, fan-out worker, timeline service, the celebrity experiment results.
