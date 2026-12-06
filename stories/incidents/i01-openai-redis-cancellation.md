---
id: i01-openai-redis-cancellation
title: The cancelled request that showed users each other's chats
track: stories
kind: incident
year: 2023
company: OpenAI
tags: redis, connection pools, cancellation, privacy
builds: t17, p03
summary: A Redis client bug turned a cancelled request into a data leak. The fix is a rule you can apply to every pool you'll ever write.
---
# The cancelled request that showed users each other's chats

**March 20, 2023.** ChatGPT users started noticing something strange in the sidebar: conversation titles they had never written. A few hours later OpenAI took ChatGPT offline. The investigation found that during a nine-hour window, some subscribers' payment details (name, email, billing address, card type, last four digits and expiry date) may have been visible to other users. OpenAI put the number at about 1.2% of ChatGPT Plus subscribers active in that window.

It wasn't a hack. It was a cancelled request and a connection pool.

## The setting

OpenAI cached user information in a Redis cluster. Their Python services talked to Redis through the open-source `redis-py` library, using its asyncio interface and a pool of shared connections. Redis speaks a simple request-response protocol on each connection: send a command, read the reply, in order. The client assumes the next bytes on a connection are the reply to the last command it sent.

## What went wrong

Picture one connection in the pool:

1. Request A borrows the connection and sends `GET user:A`.
2. Before A reads the reply, A's request is **cancelled** (the user navigated away, a timeout fired).
3. The library returns the connection to the pool. The reply to `GET user:A` is still sitting in the socket, unread.
4. Request B borrows the same connection and sends `GET user:B`.
5. B reads the next reply on the socket. That reply is **user A's data**.

Most of the time the mismatched reply had the wrong shape, caused an error, and the user retried. But when it happened to have the shape B expected, B's code accepted it, and one user's data was shown to another.

The bug had been there for a while. It became visible because a change on OpenAI's side, deployed early that morning, caused a sharp increase in cancelled Redis requests. More cancellations meant more poisoned connections.

## The root cause in one sentence

A connection whose protocol state was unknown (a request sent, its reply not consumed) went back into the pool as if it were clean.

## What they changed

OpenAI worked with the redis-py maintainers on a fix, added redundant checks that data returned from the cache belongs to the requesting user, added logging to detect the condition, and made their Redis cluster more robust under load.

## The lesson for you

You've studied context cancellation in Go and noted that it's cooperative. This is what "cooperative" costs when the thing being cancelled is a protocol exchange on a shared resource.

The rule: **if a request on a pooled connection is interrupted mid-flight, close the connection. Never reuse it.** Good Go drivers follow this: `database/sql` discards connections that report `driver.ErrBadConn`, and go-redis closes connections after network errors and timeouts instead of returning them to the pool. When you write your own pool (you will, in [T17](../../toys/t17-mini-redis.md)), this is the line that matters.

A second rule worth stealing: **check ownership on the way out.** A cheap assertion that the cached object's user ID matches the requester turns a privacy incident into an error log.

## Ask yourself

1. In your P01 service, what happens to a Redis connection between sending a command and reading the reply if the request's context is cancelled?
2. If a `context.WithTimeout` fires during a go-redis call, is that connection reused?
3. Where else do you share stateful connections? (Postgres, HTTP/1.1 keep-alive, gRPC streams.)

## Build it, break it

Reproduce this exact bug in the stretch goal of [T17 Mini Redis](../../toys/t17-mini-redis.md), then fix your pool.

*Source: OpenAI, "March 20 ChatGPT outage: Here's what happened" (March 2023).*
