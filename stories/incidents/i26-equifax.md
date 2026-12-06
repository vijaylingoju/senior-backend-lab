---
id: i26-equifax
title: Equifax: an unpatched framework and an expired certificate nobody noticed
track: stories
kind: incident
year: 2017
company: Equifax
tags: security, patching, monitoring, data breach
builds: p05
summary: A known, patched vulnerability left open for two months let attackers in. An expired certificate on a monitoring device let them stay for 76 days.
---
# Equifax: an unpatched framework and an expired certificate nobody noticed

**2017.** Attackers stole personal data, including names, birth dates and US Social Security numbers, of about 147 million people from Equifax, one of the largest credit bureaus. The cause was not a sophisticated zero-day; it was a known bug with a published fix.

## What happened

1. **March 7, 2017**: a critical vulnerability in Apache Struts (CVE-2017-5638) was disclosed, along with a fix. Struts is a Java web framework. The bug let an attacker run commands on the server by putting a crafted expression in the `Content-Type` header of a request.
2. Equifax's security team circulated the alert internally. But a consumer dispute portal running the vulnerable Struts version **was not patched**, and a scan meant to find vulnerable systems didn't catch it.
3. **May 13**: attackers got in through that portal. Inside, they found credentials stored in plain text that gave them access to other databases.
4. For **76 days** they queried databases and moved data out in small pieces, over encrypted connections.
5. Equifax had a device that inspected network traffic for exactly this kind of exfiltration. But the **SSL certificate** it needed to decrypt and inspect traffic had **expired about ten months earlier**, so it was silently not inspecting anything.
6. **July 29**: the certificate was renewed. The device immediately flagged suspicious traffic, and the breach was discovered.

## The root causes

According to US government reports: patching that depended on manual processes and an inaccurate inventory of which systems used which software, credentials stored insecurely, network segmentation that let one compromised system reach many databases, and monitoring that failed silently.

## The lesson for you

- **Know your dependencies.** A software bill of materials and automated scanning (`govulncheck` in Go, Dependabot) turn "are we affected?" from a week of emails into a query.
- **Silent failure of a safety system is the worst kind.** The inspection device didn't fail loudly; it just stopped working. Every safety mechanism needs a health signal: certificate expiry alerts, "backups succeeded" metrics, "this alert fired in the last week" checks.
- **Blast radius applies to security.** One web portal shouldn't hold credentials to dozens of databases.

## Ask yourself

1. Run `govulncheck ./...` on one of your Go projects. What does it report?
2. How would you alert on a certificate that expires in 30 days?
3. In your P05 design, which credentials does each service hold, and what could an attacker reach from one compromised worker?

*Sources: US Government Accountability Office report GAO-18-559 (2018) and the US House Committee on Oversight and Government Reform report on the Equifax data breach (2018).*
