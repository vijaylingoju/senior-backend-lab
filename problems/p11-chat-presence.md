---
id: p11-chat-presence
title: Chat and presence over WebSockets
track: problems
level: 3
phase: D
sessions: 6
days: 4 to 6
stack: Go (WebSockets), Redis, PostgreSQL, k6 (WebSocket support)
concepts: stateful connections, connection registries, cross-node fan-out, per-conversation ordering, client message IDs, sync by cursor, presence with heartbeats, slow consumers and backpressure, reconnect storms
stories: i16, i14
toys: t17
summary: Stateful services are a different world. Route messages across gateway nodes, keep per-conversation order, survive a gateway crash without a reconnect storm, and handle a slow phone on a train.
---
# P11 · Chat and presence over WebSockets

Most of your experience is stateless HTTP: any instance can serve any request. Chat breaks that. A user is connected to **one** gateway, and a message for them must find that gateway. This problem teaches the stateful side of backend systems.

## Why this problem (the senior angle)

- **Ordering** is per conversation, and you must define it precisely (server order by sequence number, not client clocks).
- **Delivery** across unreliable mobile connections needs acknowledgements and sync by cursor, not "push and hope".
- **Failure** of one gateway disconnects 50,000 users at once. Their reconnects can take down the rest.

## Design round first (45 minutes)

Include: connection count per gateway, memory per connection, message rate per second, storage per day.

## The brief

A team chat product: 1:1 and group conversations (up to 500 members), delivery and read receipts, typing indicators, online presence, and history sync when a user reopens the app after hours offline. Target: 1 million concurrent connections at peak across the fleet, 20,000 messages a second.

## Requirements

### Functional
1. Connect with a token; send and receive messages in real time.
2. Messages carry a client-generated ID (for retries) and get a server sequence number per conversation.
3. Delivery receipts and read receipts.
4. Sync: on reconnect, fetch everything after the last sequence seen, per conversation.
5. Presence: online, away, offline, visible to contacts within a few seconds.
6. Typing indicators (ephemeral, never stored).

### Non-functional
| Requirement | Target |
|---|---|
| Delivery latency | p99 < 300 ms for online recipients |
| Ordering | All members see a conversation in the same order |
| Duplicates | A client retry never creates a second message |
| Gateway crash | Users reconnect within 10 s, with no message loss and no thundering herd |
| Slow clients | A slow client can't grow server memory without bound |

## Design decisions you must make

1. **Routing.** Registry `user → gateway` in Redis plus per-gateway channels, or broadcast via Redis pub/sub, or Kafka partitioned by conversation. Cost of each at 20,000 messages/s.
2. **Sequence numbers.** Postgres row per conversation (`UPDATE ... RETURNING seq`), Redis `INCR`, or a conversation owner process. Which survives what failure?
3. **Storage model.** Messages keyed by `(conversation_id, seq)`. Why does this shape matter for partitioning later?
4. **Large groups.** 500 members means one message becomes 500 deliveries. Fan-out in the sender's gateway, or a fan-out worker?
5. **Slow consumers.** Bounded send buffer per connection; when full: drop typing events first, then disconnect and let sync catch up.
6. **Presence.** Heartbeat interval, TTL keys, and how presence changes fan out without flooding.

## Build plan

- [ ] **S1 · Design round.**
- [ ] **S2 · Single gateway.** WebSocket server (`github.com/coder/websocket`, formerly nhooyr.io/websocket, or `gorilla/websocket`), read and write goroutines per connection, bounded write buffer, ping/pong. **Done when** a k6 WebSocket test holds 10,000 connections and you know memory per connection.
- [ ] **S3 · Multi-gateway routing.** 3 gateways, registry and routing, client message IDs with dedupe, server sequence numbers, Postgres persistence. **Done when** two users on different gateways chat with correct order under load.
- [ ] **S4 · Sync and receipts.** Cursor-based sync per conversation, delivered and read receipts. **Done when** a client that goes offline for 5 minutes during traffic reconnects and gets exactly the missed messages.
- [ ] **S5 · Presence and slow consumers.** Heartbeats with TTL, presence fan-out to online contacts only, a deliberately slow test client. **Done when** the slow client is handled without memory growth.
- [ ] **S6 · Crash drill and write-up.** Kill a gateway holding a third of connections. Clients reconnect with exponential backoff and jitter. **Done when** the reconnect curve on your dashboard is smooth, not a spike, and no messages were lost.

## Interview questions

1. Design WhatsApp-style messaging. How do you guarantee message order in a group?
2. How do you know which server a user is connected to?
3. What happens to messages sent to a user who is offline?
4. A gateway with 100,000 connections dies. Walk through the next 60 seconds.
5. How would you add end-to-end encryption, and what does it do to server-side features like search?

## Real-world reading

- [Discord's message storage journey](../stories/incidents/i16-discord-hot-partitions.md).
- [Roblox's 73-hour outage](../stories/incidents/i14-roblox-73-hour-outage.md): when the service discovery layer itself fails.

## Ship it

`solutions/p11-chat/`: gateway, routing, sync, a test client, load results with memory per connection, crash-drill write-up.
