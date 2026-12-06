---
id: i32-pokemon-go-launch
title: Pokémon GO's launch at fifty times the expected traffic
track: stories
kind: incident
year: 2016
company: Niantic, Google Cloud
tags: capacity planning, launches, load balancing, scaling
builds: p10, p05
summary: Niantic planned for a big launch and a worst case ten times bigger. Real traffic went past both, and the team scaled the platform while millions were playing.
---
# Pokémon GO's launch at fifty times the expected traffic

**July 2016.** Pokémon GO launched in the US, Australia and New Zealand and became one of the biggest mobile launches ever. Servers struggled for days; players saw login failures and frozen screens. Google's Customer Reliability Engineering team, who worked with Niantic, later wrote about it.

## What happened

According to Google's account:

1. Niantic estimated launch traffic and planned capacity for a target, plus a **worst-case estimate** many times higher.
2. Within days, real traffic reached about **50 times the target** and more than **10 times the worst case**.
3. The game ran on Google Kubernetes Engine. Engineers from both companies added capacity aggressively and, during the scale-up, made significant infrastructure changes under load, including moving to a newer version of the container platform and changing load-balancing setup to handle the traffic shape.
4. Later launches in other countries were planned with that experience; Google noted the Japan launch had several times the traffic of the US launch and went much more smoothly.

## What it teaches

You can't estimate a viral launch accurately. What you can do:

- **Design for graceful degradation.** When demand exceeds capacity, which features turn off first? A game can delay non-essential features; a sale can show a waiting room; an app can serve cached data.
- **Admission control at the front door.** Shedding load early (a "servers are busy, retrying in 30 s" screen with jittered retry) protects the parts that are working.
- **Client retry behaviour is part of your capacity.** Millions of phones retrying immediately on failure multiply load exactly when you're weakest. Exponential backoff with jitter in clients is a server-side reliability feature.
- **Rehearse scaling.** Every step you'll need during a surge should have been done before, at smaller scale.

## The lesson for you

In [P10](../../problems/p10-flash-sale.md), you'll test at 20x capacity on purpose and watch your waiting room hold. In [P05](../../problems/p05-notification-platform.md), a campaign is a self-inflicted launch. In interviews, when asked "what if traffic is 10x your estimate?", the senior answer isn't "autoscale", it's "here's what we shed, in this order, and here's how clients back off".

## Ask yourself

1. Your service's capacity is 5,000 requests/s and 50,000 arrive. What does each user see?
2. How do you make a mobile app's retries safe for your servers?
3. What would you pre-scale, and what would you leave to autoscaling, for a known big launch?

*Source: Google Cloud blog, "Bringing Pokémon GO to life on Google Cloud" (2016).*
