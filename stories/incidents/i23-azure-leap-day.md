---
id: i23-azure-leap-day
title: February 29 and the certificate valid until a day that didn't exist
track: stories
kind: incident
year: 2012
company: Microsoft Azure
tags: dates, time, certificates, cascading failures
builds: t01
summary: Code computed "one year from today" by adding one to the year. On February 29, 2012 that produced February 29, 2013, and virtual machines across Azure couldn't start.
---
# February 29 and the certificate valid until a day that didn't exist

**February 29, 2012.** Windows Azure suffered a long outage that started, fittingly, at midnight UTC on leap day.

## The setting

When a virtual machine started in Azure, a guest agent inside the VM created a **transfer certificate** to talk securely with the host. The certificate needed a validity period of one year.

## What happened

1. The code computed the certificate's end date by taking today's date and **adding one to the year**.
2. On February 29, 2012, that produced **February 29, 2013**, a date that doesn't exist. Creating the certificate failed.
3. The guest agent failed to initialise. The host retried. After repeated failures, Azure's fabric concluded the **hardware** was bad, and marked the server for human investigation.
4. New VMs, VMs being moved and VMs restarting kept failing in the same way across clusters, so more and more servers were marked bad. The failure spread as a cascade.
5. While rolling out a fix, a further mistake in the update (a mismatched component version) broke networking on some clusters, extending the impact.

## The root cause

**Date arithmetic done by hand**, and an automated system that **misread a software error as hardware failure**, removing healthy capacity.

## What changed

Microsoft's public analysis described fixing the date logic, improving how failures are classified, and tightening deployment of fixes.

## The lesson for you

- **Never do calendar math with integers.** In Go, `t.AddDate(1, 0, 0)` normalises February 29 into March 1 of the next year. Know what your library does, and test leap days, month ends and daylight-saving changes.
- **Retries that conclude "the machine is broken" remove capacity.** The same pattern as [Facebook's DNS servers](i13-facebook-bgp-outage.md) withdrawing themselves: a self-protection rule applied fleet-wide.
- **Fix rollouts need the same care as feature rollouts.** Under pressure, teams skip the canary. That's when canaries matter most.

## Ask yourself

1. What does `time.Date(2024, 2, 29, 0, 0, 0, 0, time.UTC).AddDate(1, 0, 0)` return? Check it.
2. Which tests in your code would catch a leap-day bug? Is the clock injectable?
3. In P07, could a bug in a job make your system mark workers unhealthy and shrink the pool?

*Source: Microsoft, "Summary of Windows Azure Service Disruption on Feb 29th, 2012".*
