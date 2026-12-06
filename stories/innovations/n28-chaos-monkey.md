---
id: n28-chaos-monkey
title: Chaos Monkey: Netflix breaks production on purpose
track: stories
kind: innovation
year: 2011
company: Netflix
tags: chaos engineering, resilience, testing in production
builds: p05, p06
summary: After moving to the cloud, Netflix decided the only way to be sure it could survive failures was to cause them constantly, during working hours.
---
# Chaos Monkey: Netflix breaks production on purpose

## The problem

In 2008, a major database corruption stopped Netflix from shipping DVDs for several days. The company decided to move from its own datacenter to **AWS**, and to build for a world where individual servers could disappear at any time. But designing for failure is easy to claim and hard to verify. Code paths that handle failure rarely run, so they rot.

## The idea

Netflix engineers built **Chaos Monkey**, a tool that **randomly terminates instances in production**, during business hours, when engineers are around to notice and fix problems. If your service can't survive losing an instance, you find out on a Tuesday afternoon, not during a real outage at 3 AM.

Netflix wrote about it publicly in 2010 and 2011, and open-sourced it in 2012 as part of the **Simian Army**, with siblings like **Chaos Gorilla** (simulate losing a whole availability zone) and **Chaos Kong** (a whole region). When AWS's us-east-1 region had a major outage in April 2011, Netflix wrote about how its design choices had helped it stay largely available while many other sites went down.

The practice grew into **chaos engineering**, with published principles: define steady state with metrics, hypothesise it will hold, inject real-world failures, and try to disprove the hypothesis, starting small and limiting blast radius.

## The senior part

Chaos engineering isn't "break things randomly". It's the **scientific method applied to reliability**:

1. Steady state: "OTP p99 is under 5 s."
2. Hypothesis: "Killing one notification worker won't change that."
3. Experiment: kill it, during a load test.
4. Observe, and fix whatever disproves the hypothesis.

That's exactly the structure of the **failure drills** in every problem of this lab.

## Why it matters to you

You don't need production chaos tooling to get the benefit. You need the habit of asking "what happens if this dies **right now**?" and then actually doing it in your lab. A failure drill with a written postmortem is also one of your best behavioural-interview stories.

## Build it

The failure drills in [P05](../../problems/p05-notification-platform.md) (kill a consumer mid-campaign) and [P06](../../problems/p06-webhook-delivery.md) (30% of endpoints go dark) are chaos experiments. Write each as steady state, hypothesis, experiment and result.

## Ask yourself

1. What's your steady-state metric for P05? For P03?
2. Why run chaos experiments during working hours?
3. How do you limit the blast radius of an experiment?

*Sources: Netflix Technology Blog posts on Chaos Monkey and the Simian Army (2010 to 2012) and "Lessons Netflix Learned from the AWS Outage" (2011); "Principles of Chaos Engineering" (principlesofchaos.org).*
