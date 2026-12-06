---
id: i25-heartbleed
title: Heartbleed: trusting the length the client sent
track: stories
kind: incident
year: 2014
company: OpenSSL (most of the internet)
tags: security, input validation, memory safety, tls
builds: p06, t17
summary: A TLS heartbeat let a client say "send me back 64 KB" while sending one byte, and servers obediently returned 64 KB of their own memory.
---
# Heartbleed: trusting the length the client sent

**April 7, 2014.** A vulnerability in OpenSSL, the library securing a large share of the web's HTTPS traffic, was disclosed. It let anyone read up to 64 KB of a server's memory per request, repeatedly, without leaving a trace in logs. That memory could contain private keys, session cookies and passwords.

## The setting

TLS has a **heartbeat** extension: one side sends a small message with a payload and says how long it is; the other side echoes the payload back, proving the connection is alive. OpenSSL added support in a release in early 2012.

## What happened

A heartbeat request carries two things: a **length field** saying how long the payload is, and the payload itself. OpenSSL's code read the length field, allocated a response buffer of that size, and copied that many bytes starting from the payload:

```c
memcpy(bp, pl, payload);   // payload = the length the client claimed
```

It never checked that the client had actually sent that many bytes. A client could send a 1-byte payload and claim 65,535. OpenSSL copied the 1 real byte and then the next 65,534 bytes of whatever was in memory after it, and sent them back.

The fix was essentially one check: discard the heartbeat if the claimed length plus headers is bigger than the record actually received.

The bug had been in released versions for about two years. Because exploitation left no trace, nobody could know whether keys had been stolen, so the safe response was to patch, revoke and reissue certificates, and reset passwords across the internet.

## The root cause

**Trusting a length field from the network** in a memory-unsafe language, in code that hadn't had the review its importance deserved. OpenSSL was maintained by a very small team with little funding, which led to industry funding initiatives for critical open-source infrastructure.

## The lesson for you

- **Every length, count or size from a client is a claim, not a fact.** Check it against what you actually received and against a maximum you choose. In Go: `http.MaxBytesReader`, `io.LimitReader`, limits on JSON array sizes, limits on batch endpoints (P03's batch `GET` caps at 50 for this reason).
- **Go turns this class of bug into a panic** (slice bounds) rather than a leak. That's a real security argument for memory-safe languages.
- **Critical dependencies need owners.** Seniors ask "who maintains this library, and what happens if they stop?"

## Ask yourself

1. Find every place your P06 dispatcher reads from the network. What's the maximum it will read?
2. Your [T17](../../toys/t17-mini-redis.md) RESP parser reads `$<length>\r\n`. What happens if a client sends `$999999999`?
3. Why could nobody tell whether Heartbleed had been exploited before disclosure?

*Sources: the OpenSSL security advisory for CVE-2014-0160 (April 2014) and the heartbleed.com disclosure.*
