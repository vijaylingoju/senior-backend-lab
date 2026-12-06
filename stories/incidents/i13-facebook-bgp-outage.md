---
id: i13-facebook-bgp-outage
title: The day Facebook disappeared from the internet
track: stories
kind: incident
year: 2021
company: Facebook (Meta)
tags: networking, BGP, DNS, dependency loops, recovery
builds: p05
summary: A maintenance command cut the backbone, DNS servers withdrew their own routes as designed, and engineers couldn't reach the tools they needed to fix it.
---
# The day Facebook disappeared from the internet

**October 4, 2021.** For about six hours, Facebook, Instagram and WhatsApp vanished. Not "slow" or "erroring": their domain names stopped resolving anywhere in the world. Billions of people lost their main way of messaging. Inside the company, badges and internal tools stopped working too.

## The setting

Facebook's data centers are connected by a private **backbone** network. Its **DNS servers**, which answer "what is the IP of facebook.com?", announce their own addresses to the internet using **BGP**, the protocol networks use to tell each other which addresses they can reach. A safety design: if a DNS server can't reach the data centers, it **withdraws** its BGP announcement, so the internet stops sending it queries it can't answer well.

## What happened

1. During routine maintenance, an engineer ran a command intended to **assess the availability** of global backbone capacity.
2. The command unintentionally took down **all** backbone connections. An audit tool that should have blocked such a command had a bug and let it through.
3. Every data center was now disconnected from the others and from the internet.
4. The DNS servers, unable to reach the data centers, did exactly what they were designed to do: **withdrew their BGP routes**. Now the rest of the internet had no route to Facebook's DNS servers. `facebook.com` stopped resolving.
5. Engineers couldn't use remote access because it depended on the same network. Internal tools and communication systems depended on it too. People had to go to data centers physically, where security systems designed to be hard to get through did their job.
6. Restoring was itself delicate: bringing all traffic back at once could cause power and load surges. They brought it back gradually.

## The root cause

A command with an **unbounded blast radius**, a **safety check that failed silently**, and a recovery path that **depended on the thing that broke**.

## What they changed

Facebook's engineering posts described strengthening the tooling and processes around backbone maintenance and reviewing how to make recovery faster when the network itself is down.

## The lesson for you

- **Health-based self-removal can remove everyone.** Withdrawing routes when unhealthy is right for one server. When every server sees the same failure, the same logic removes the whole fleet. The same thing happens with load balancer health checks that depend on a shared dependency.
- **Your recovery path needs a dependency map.** If the database is down, can you still reach the admin panel? If Kafka is down, do your alerts still fire?
- **Out-of-band access** (a separate way in) is boring until the day it's the only thing that matters.

## Ask yourself

1. In P05, if your health check calls Postgres and Postgres is slow, what does Kubernetes do to all your pods at once?
2. Which internal tools would you need during an outage of your main database? Do they depend on it?
3. What check would stop a command from removing more than 10% of capacity?

*Source: Facebook Engineering, "Update about the October 4th outage" and "More details about the October 4 outage" (2021).*
