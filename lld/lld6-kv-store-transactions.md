---
id: lld6-kv-store-transactions
title: LLD-6 · In-memory key-value store with transactions
track: lld
sessions: 2
summary: A common startup and Uber-style round. GET, SET, DELETE, COUNT, nested BEGIN/ROLLBACK/COMMIT and TTL, in clean Go.
---
# LLD-6 · In-memory key-value store with transactions

## Requirements

1. Commands: `SET k v`, `GET k`, `DELETE k`, `COUNT v` (how many keys have value v, in O(1)).
2. `BEGIN`, `ROLLBACK`, `COMMIT` with **nesting**: rollback undoes only the innermost transaction; commit applies all open transactions.
3. A REPL reading commands from stdin.
4. `SET k v EX seconds` with expiry.
5. Safe for concurrent clients (each client has its own transaction stack; committed data is shared).

## Twist

<details><summary>Show the twist</summary>

Add snapshot reads: a client inside a transaction sees the data as of its `BEGIN`, even if other clients commit meanwhile (you've studied this as Repeatable Read). Then add write-conflict detection at commit: if another client committed a key you wrote, fail with a serialization error. What does this have in common with Postgres MVCC?
</details>

## Evaluation checklist

- [ ] Command parsing separated from storage (Command pattern)
- [ ] Nested transactions as a stack of change logs (or copy-on-write layers), with O(changes) rollback
- [ ] `COUNT` stays O(1) through rollbacks
- [ ] `sync.RWMutex` around shared committed state; tests with `-race`
- [ ] TTL via an injected clock

## Follow-up questions

1. How would you make this durable? (Append-only log, replay on start: see [T06](../toys/t06-lsm-kv-store.md).)
2. How would you replicate it? (See [T07](../toys/t07-raft-election.md).)
3. Which isolation level did your twist implement?
