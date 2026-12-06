---
id: n37-twitter-timelines
title: Twitter timelines: from the Fail Whale to fan-out on write
track: stories
kind: innovation
year: 2012
company: Twitter
tags: fan-out, feeds, Redis, caching, celebrities
builds: p12
summary: Twitter's home timeline went from a slow database query to precomputed lists in Redis, with a special path for celebrities. It's the original news-feed design.
---
# Twitter timelines: from the Fail Whale to fan-out on write

## The problem

Twitter's early years were famous for outages. Its over-capacity page showed a whale held up by birds, drawn by the artist **Yiying Lu**, and the "**Fail Whale**" became a symbol of a site that couldn't keep up.

The hardest query was the **home timeline**: "show me the latest tweets from everyone I follow". Done naively, it's a join across the follow graph and all tweets, sorted by time, run on **every page load**. Reads vastly outnumber writes, so doing the expensive work at read time was backwards.

## The idea: fan-out on write

Twitter moved from its original Ruby on Rails monolith to JVM services and redesigned timelines. In 2012, **Raffi Krikorian** described the design in a talk, "Timelines at Scale":

- When someone tweets, a **fan-out** service looks up their followers and **inserts the tweet ID into each follower's home timeline**, stored as a list in **Redis**.
- Timelines store only **tweet IDs** (plus a little metadata), not tweet bodies, and are **capped at about 800 entries**. Tweet content is fetched and **hydrated** from other services at read time.
- Reading a home timeline becomes "read one Redis list", which is very fast.
- Timelines are kept for **active users**; an inactive user's timeline is rebuilt from scratch when they return.
- Each timeline is replicated in more than one Redis instance for availability.

## The celebrity problem

Fan-out on write breaks for accounts with tens of millions of followers: one tweet becomes tens of millions of Redis writes, and delivery lags. The fix is a **hybrid**: don't fan out tweets from very large accounts; instead, **merge them in at read time** from a small set of celebrities the reader follows. Most users get the precomputed list; a few special cases are computed on demand.

That pattern, **precompute the common case and handle the heavy tail separately**, appears all over system design: hot keys ([Discord](../incidents/i16-discord-hot-partitions.md)), flash sales, rate limits.

## The scale this enabled

In August 2013, Twitter wrote that a burst of tweets during a TV broadcast in Japan set a record of **143,199 tweets per second**, against a typical rate of about 5,700, and the system held.

## Build it

[P12 News feed](../../problems/p12-news-feed.md) is this story: build fan-out on write into Redis lists through Kafka, add a celebrity threshold with read-time merge, and load-test the moment a celebrity posts.

## Ask yourself

1. Why store tweet IDs instead of tweet bodies in the timeline?
2. Where would you set the celebrity threshold, and how would you measure it?
3. What happens to timelines when a user unfollows someone?

*Sources: Raffi Krikorian, "Timelines at Scale" (QCon San Francisco, 2012); Twitter Engineering blog, "New Tweets per second record, and how!" (2013).*
