---
id: i36-microservices-reversals
title: When microservices were the wrong answer: Segment and Prime Video
track: stories
kind: incident
year: 2023
company: Segment, Amazon Prime Video
tags: architecture, microservices, monoliths, cost
builds: p12, p05
summary: Two well-known teams moved from many small services back to one, and got simpler operations and much lower costs. What the stories really say about architecture.
---
# When microservices were the wrong answer: Segment and Prime Video

These aren't outages. They're two architecture decisions reversed, written up publicly, and endlessly argued about online. Read them for the reasoning, not the slogans.

## Segment, 2018: "Goodbye Microservices"

Segment sends customer event data to hundreds of "destinations" (analytics tools, CRMs, ad platforms).

**The original design**: one queue and one service per destination, so a slow or failing destination couldn't block others. Over time this became **more than 140 services**.

**The problems they described**:
- Each service had its own copy of shared libraries, which drifted to different versions. Updating a common library meant changing and deploying dozens of services.
- Each service had its own load pattern to tune and its own autoscaling to babysit.
- Engineers spent their time keeping services alive rather than improving them.

**The change**: they moved to a single repository and a **single service** for delivering to all destinations, with a new system called Centrifuge to handle per-destination queuing and isolation. They reported big improvements in productivity and operational load.

**The key point**: they kept the **isolation property** (one bad destination doesn't block others), but provided it inside one service instead of through service boundaries.

## Prime Video, 2023: audio and video quality monitoring

Prime Video's Video Quality Analysis team built a tool to detect defects in streams (frozen frames, audio problems).

**The original design**: distributed components orchestrated with AWS Step Functions and Lambda, passing video frames through S3 between steps.

**The problems they described**: the system hit scaling limits at around 5% of the expected load, and the costs were high, mainly from the orchestration state transitions and the S3 traffic for intermediate data.

**The change**: they moved the components into a **single process** running on containers, passing data in memory. They reported reducing infrastructure cost by over 90%.

## What these stories actually say

Not "microservices are bad". Both teams split along lines that turned out to be wrong **for their workload**:

- Segment split by destination, but the code for each destination was nearly identical. Service boundaries should follow **different teams, different scaling needs or different failure domains**, not just different data.
- Prime Video split a pipeline whose steps exchanged large data at high frequency. **Network and storage hops have a cost**, and a pipeline with heavy data between steps wants the steps close together.

## The lesson for you

In an interview, "I'd start with a modular monolith and split out X when Y" is a senior answer, provided you can name X and Y. See entry 17 in the [trade-off catalog](../../guides/tradeoffs.md).

## Ask yourself

1. In P05, would you deploy one service per channel (SMS, email, push) or one service with three worker pools? What would change your mind?
2. What isolation property did Segment keep, and how can you get isolation without separate services?
3. Name the boundary in a system you know that's in the wrong place. What does it cost?

*Sources: Alexandra Noonan, "Goodbye Microservices: From 100s of problem children to 1 superstar" (Segment, 2018); Prime Video Tech, "Scaling up the Prime Video audio/video monitoring service and reducing costs by 90%" (2023).*
