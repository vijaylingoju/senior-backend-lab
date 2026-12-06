---
id: n32-sre-error-budgets
title: SRE and error budgets: what happens when software engineers run operations
track: stories
kind: innovation
year: 2003
company: Google
tags: SRE, SLOs, error budgets, on-call, toil
builds: p05, p01
summary: Google turned the fight between "ship faster" and "don't break it" into a number both sides agree on.
---
# SRE and error budgets: what happens when software engineers run operations

## The problem

Classic organisations split developers (paid to ship features) from operations (paid to keep things stable). Their incentives clash: every launch is a risk to stability, so operations pushes back on launches and developers route around operations. Arguments are about opinions.

## The idea

In 2003, **Ben Treynor Sloss** started Google's **Site Reliability Engineering** team. His description became famous: SRE is what happens when you ask a software engineer to design an operations function. Google described the practice in the book *Site Reliability Engineering* (2016), which it later made free to read online.

The central tools:

- **SLI** (service level indicator): a measured number that reflects user experience, such as "fraction of redirects served under 100 ms".
- **SLO** (service level objective): the target for it, such as "99.9% over 30 days".
- **Error budget**: 100% minus the SLO. At 99.9%, that's about **43 minutes** of failure per 30 days. **The budget is meant to be spent**: on launches, experiments and risky changes. When it's gone, the team slows launches and works on reliability until it recovers.

The budget turns an argument about opinions into a shared number. Product and engineering agree on the SLO up front; after that, data decides.

Other ideas from the same practice: **toil** (manual, repetitive operational work) is capped, so engineers spend most of their time on engineering that reduces it; **blameless postmortems** focus on systems, not people; and **100% is the wrong target**, because users can't tell the difference between 99.99% and 100% when their own network is less reliable than that, and the last fraction costs enormously.

## Why it matters to you

- Every problem in this lab has non-functional targets. Turn them into SLOs and you can talk like an SRE: "Redirect availability SLO 99.9%; our Redis-down drill consumed about 4 minutes of the monthly budget."
- **Alerting on SLO burn rate** (how fast you're spending the budget) produces far better alerts than alerting on CPU.
- The senior gap: SDE-2s answer alerts; seniors **choose what to alert on** and defend the SLO with the business.

## Build it

In [P05](../../problems/p05-notification-platform.md), define an SLO for OTP latency and a burn-rate alert. In [P01](../../problems/p01-url-shortener.md), calculate how much budget your failure drills consumed.

## Ask yourself

1. What's the error budget for 99.95% over 30 days, in minutes?
2. Why is 100% the wrong reliability target?
3. Who should decide the SLO, engineering or product?

*Source: Beyer, Jones, Petoff and Murphy (eds.), Site Reliability Engineering: How Google Runs Production Systems (O'Reilly, 2016).*
