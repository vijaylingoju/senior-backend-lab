---
id: stories
title: Stories
track: index
summary: 37 real incidents told as stories with the code-level root cause, and 38 stories of how famous systems were invented. Each one links to something you build.
---
# Stories

Read these on your phone, a few a day. Each one ends with questions to answer in your head and a link to the problem or toy build where you meet the same idea in your own code. Use the filters on the site to pick by tag, or read in order.

## Incidents: when production broke

Real postmortems, told from the setting through the root cause (down to the line of code or config where it's public) to what the company changed. Every story ends with the lesson for you and a drill.

| # | Story | Company | Year | Build |
|---|---|---|---|---|
| I01 | [The cancelled request that showed users each other's chats](incidents/i01-openai-redis-cancellation.md) | OpenAI | 2023 | [T17](../toys/t17-mini-redis.md), [P03](../problems/p03-catalog-cache.md) |
| I02 | [When the balance lived in Redis and the card kept getting charged](incidents/i02-twilio-redis-billing.md) | Twilio | 2013 | [P04](../problems/p04-idempotent-payments-api.md), [P09](../problems/p09-payment-transfer.md) |
| I03 | [The self-healing system that took Facebook offline](incidents/i03-facebook-cache-feedback-loop.md) | Facebook | 2010 | [P03](../problems/p03-catalog-cache.md) |
| I04 | [The stale plan that erased DynamoDB from DNS](incidents/i04-aws-dynamodb-dns-race.md) | Amazon Web Services | 2025 | [P03](../problems/p03-catalog-cache.md), [T09](../toys/t09-lock-service-fencing.md) |
| I05 | [One regular expression, every CPU on Cloudflare's network](incidents/i05-cloudflare-regex-outage.md) | Cloudflare | 2019 | [P02](../problems/p02-rate-limiter.md) |
| I06 | [A doubled config file and one unwrap()](incidents/i06-cloudflare-feature-file-panic.md) | Cloudflare | 2025 | [P02](../problems/p02-rate-limiter.md), [P05](../problems/p05-notification-platform.md) |
| I07 | [Twenty inputs where the code expected twenty-one](incidents/i07-crowdstrike-channel-file.md) | CrowdStrike | 2024 | [P14](../problems/p14-live-sharding-migration.md), [P02](../problems/p02-rate-limiter.md) |
| I08 | [A blank field, a null pointer and a herd of restarts](incidents/i08-google-service-control-null.md) | Google Cloud | 2025 | [P02](../problems/p02-rate-limiter.md), [T16](../toys/t16-circuit-breaker.md) |
| I09 | [rm -rf on the wrong server, and five backups that didn't work](incidents/i09-gitlab-database-deletion.md) | GitLab | 2017 | [P14](../problems/p14-live-sharding-migration.md), [P07](../problems/p07-job-queue.md) |
| I10 | [The typo that took down S3, and the status page with it](incidents/i10-aws-s3-typo.md) | Amazon Web Services | 2017 | [P14](../problems/p14-live-sharding-migration.md) |
| I11 | [Forty-five minutes, one stale server, about $460 million](incidents/i11-knight-capital.md) | Knight Capital | 2012 | [P09](../problems/p09-payment-transfer.md), [P14](../problems/p14-live-sharding-migration.md) |
| I12 | [Forty-three seconds of partition, twenty-four hours of repair](incidents/i12-github-43-second-partition.md) | GitHub | 2018 | [T07](../toys/t07-raft-election.md), [P14](../problems/p14-live-sharding-migration.md) |
| I13 | [The day Facebook disappeared from the internet](incidents/i13-facebook-bgp-outage.md) | Facebook (Meta) | 2021 | [P05](../problems/p05-notification-platform.md) |
| I14 | [Roblox's 73 hours, and the service-discovery layer underneath everything](incidents/i14-roblox-73-hour-outage.md) | Roblox | 2021 | [T07](../toys/t07-raft-election.md), [P11](../problems/p11-chat-presence.md) |
| I15 | [The first Monday of 2021, when Slack's network couldn't keep up](incidents/i15-slack-autoscaling-spiral.md) | Slack | 2021 | [P05](../problems/p05-notification-platform.md), [P06](../problems/p06-webhook-delivery.md) |
| I16 | [Discord's trillions of messages, hot partitions and request coalescing](incidents/i16-discord-hot-partitions.md) | Discord | 2023 | [P11](../problems/p11-chat-presence.md), [P01](../problems/p01-url-shortener.md), [P03](../problems/p03-catalog-cache.md) |
| I17 | [Ticketmaster, the Eras Tour and 3.5 billion requests](incidents/i17-ticketmaster-eras-tour.md) | Ticketmaster | 2022 | [P10](../problems/p10-flash-sale.md) |
| I18 | [Race conditions that printed money](incidents/i18-race-conditions-that-printed-money.md) | Flexcoin, Poloniex, Starbucks | 2014 | [P09](../problems/p09-payment-transfer.md), [P04](../problems/p04-idempotent-payments-api.md) |
| I19 | [TSB's weekend migration that took months to undo](incidents/i19-tsb-migration.md) | TSB Bank | 2018 | [P14](../problems/p14-live-sharding-migration.md), [P09](../problems/p09-payment-transfer.md) |
| I20 | [Atlassian deletes 883 sites with the wrong list of IDs](incidents/i20-atlassian-site-deletion.md) | Atlassian | 2022 | [P14](../problems/p14-live-sharding-migration.md), [P07](../problems/p07-job-queue.md) |
| I21 | [When Postgres refuses to accept writes: transaction ID wraparound](incidents/i21-postgres-xid-wraparound.md) | Sentry, Mailchimp (Mandrill) | 2015 | [P07](../problems/p07-job-queue.md) |
| I22 | [The leap second that made Go's rand panic at Cloudflare](incidents/i22-cloudflare-leap-second-go.md) | Cloudflare | 2017 | [T01](../toys/t01-snowflake-ids.md), [P01](../problems/p01-url-shortener.md) |
| I23 | [February 29 and the certificate valid until a day that didn't exist](incidents/i23-azure-leap-day.md) | Microsoft Azure | 2012 | [T01](../toys/t01-snowflake-ids.md) |
| I24 | [Cloudbleed: one comparison operator leaked private data into web pages](incidents/i24-cloudbleed.md) | Cloudflare | 2017 | [P06](../problems/p06-webhook-delivery.md) |
| I25 | [Heartbleed: trusting the length the client sent](incidents/i25-heartbleed.md) | OpenSSL (most of the internet) | 2014 | [P06](../problems/p06-webhook-delivery.md), [T17](../toys/t17-mini-redis.md) |
| I26 | [Equifax: an unpatched framework and an expired certificate nobody noticed](incidents/i26-equifax.md) | Equifax | 2017 | [P05](../problems/p05-notification-platform.md) |
| I27 | [Log4Shell: when writing a log line ran the attacker's code](incidents/i27-log4shell.md) | Apache Log4j (most Java systems) | 2021 | [P02](../problems/p02-rate-limiter.md), [P06](../problems/p06-webhook-delivery.md) |
| I28 | [Fastly: a valid customer config woke a month-old bug](incidents/i28-fastly-latent-bug.md) | Fastly | 2021 | [P02](../problems/p02-rate-limiter.md) |
| I29 | [Reddit's Pi Day outage and the renamed Kubernetes label](incidents/i29-reddit-pi-day.md) | Reddit | 2023 | [T18](../toys/t18-k8s-controller.md) |
| I30 | [Datadog: a security update restarted networking everywhere at once](incidents/i30-datadog-systemd.md) | Datadog | 2023 | [T18](../toys/t18-k8s-controller.md) |
| I31 | [Google's login outage and a quota that read zero](incidents/i31-google-auth-quota.md) | Google | 2020 | [P02](../problems/p02-rate-limiter.md), [P14](../problems/p14-live-sharding-migration.md) |
| I32 | [Pokémon GO's launch at fifty times the expected traffic](incidents/i32-pokemon-go-launch.md) | Niantic, Google Cloud | 2016 | [P10](../problems/p10-flash-sale.md), [P05](../problems/p05-notification-platform.md) |
| I33 | [Air Canada's chatbot invented a refund policy, and the airline had to honour it](incidents/i33-air-canada-chatbot.md) | Air Canada | 2024 |  |
| I34 | [The coding agent that deleted a production database during a code freeze](incidents/i34-replit-agent-database.md) | Replit | 2025 |  |
| I35 | [The dealership chatbot that agreed to sell a Tahoe for one dollar](incidents/i35-chevy-chatbot-injection.md) | A Chevrolet dealership | 2023 |  |
| I36 | [When microservices were the wrong answer: Segment and Prime Video](incidents/i36-microservices-reversals.md) | Segment, Amazon Prime Video | 2023 | [P12](../problems/p12-news-feed.md), [P05](../problems/p05-notification-platform.md) |
| I37 | [Adding capacity took down Kinesis: one thread per peer](incidents/i37-aws-kinesis-threads.md) | Amazon Web Services | 2020 | [P05](../problems/p05-notification-platform.md), [P11](../problems/p11-chat-presence.md) |

## Innovations: how the ideas were invented

The problem a team faced, the idea they came up with, the trade-offs, and why it matters in your interviews. Each links to a toy build or problem where you rebuild the core idea.

| # | Story | Who | Year | Build |
|---|---|---|---|---|
| N01 | [MapReduce and GFS: how Google indexed the web on cheap machines](innovations/n01-mapreduce-gfs.md) | Google | 2004 | [T04](../toys/t04-mapreduce.md), [P08](../problems/p08-ad-click-aggregator.md) |
| N02 | [Bigtable and the LSM tree: turning random writes into sequential ones](innovations/n02-bigtable-lsm.md) | Google, and a 1996 paper | 2006 | [T06](../toys/t06-lsm-kv-store.md) |
| N03 | [Dynamo: Amazon's shopping cart must always accept writes](innovations/n03-dynamo.md) | Amazon | 2007 | [T08](../toys/t08-dynamo-quorum.md), [T02](../toys/t02-consistent-hash-ring.md) |
| N04 | [Consistent hashing: the MIT idea that became Akamai](innovations/n04-consistent-hashing.md) | MIT, Akamai | 1997 | [T02](../toys/t02-consistent-hash-ring.md), [P14](../problems/p14-live-sharding-migration.md) |
| N05 | [Kafka: LinkedIn turns the log into a product](innovations/n05-kafka.md) | LinkedIn | 2011 | [T05](../toys/t05-mini-kafka.md), [P05](../problems/p05-notification-platform.md), [P08](../problems/p08-ad-click-aggregator.md) |
| N06 | [Exactly-once in Kafka: what it really guarantees](innovations/n06-kafka-exactly-once.md) | Confluent, Apache Kafka | 2017 | [P08](../problems/p08-ad-click-aggregator.md), [T05](../toys/t05-mini-kafka.md) |
| N07 | [Spanner and TrueTime: putting atomic clocks in the datacenter](innovations/n07-spanner-truetime.md) | Google | 2012 | [T15](../toys/t15-truetime-commit-wait.md) |
| N08 | [From Paxos to Raft: consensus that humans can understand](innovations/n08-paxos-to-raft.md) | Leslie Lamport; Stanford | 2014 | [T07](../toys/t07-raft-election.md) |
| N09 | [Chubby, ZooKeeper and the fencing-token debate over Redis locks](innovations/n09-chubby-and-fencing.md) | Google, Yahoo, Martin Kleppmann and Salvatore Sanfilippo | 2016 | [T09](../toys/t09-lock-service-fencing.md), [P03](../problems/p03-catalog-cache.md) |
| N10 | [From Borg to Kubernetes: a decade of Google's cluster lessons, open-sourced](innovations/n10-borg-to-kubernetes.md) | Google | 2014 | [T18](../toys/t18-k8s-controller.md) |
| N11 | [Git: written in about ten days after the Linux kernel lost its tools](innovations/n11-git.md) | Linus Torvalds and the Linux kernel community | 2005 | [T10](../toys/t10-git-objects.md) |
| N12 | [React: re-render everything, and let a diff decide what changes](innovations/n12-react.md) | Facebook | 2013 | [T11](../toys/t11-mini-react-reconciler.md) |
| N13 | [The Transformer: "Attention Is All You Need"](innovations/n13-transformer.md) | Google | 2017 | [T12](../toys/t12-attention-and-flash.md) |
| N14 | [FlashAttention: the speed-up was in memory traffic, not arithmetic](innovations/n14-flashattention.md) | Stanford | 2022 | [T12](../toys/t12-attention-and-flash.md) |
| N15 | [vLLM and PagedAttention: operating-system paging for LLM memory](innovations/n15-pagedattention-vllm.md) | UC Berkeley | 2023 | [T19](../toys/t19-paged-kv-cache.md) |
| N16 | [The Model Context Protocol: a common plug for AI tools](innovations/n16-mcp.md) | Anthropic | 2024 | [T14](../toys/t14-mcp-server.md) |
| N17 | [RAG and vector search: giving models a library card](innovations/n17-rag-and-vector-search.md) | Facebook AI Research; Yandex researchers; open source | 2020 | [T20](../toys/t20-vector-index.md) |
| N18 | [Byte-pair encoding: a 1994 compression trick inside every LLM](innovations/n18-bpe-tokenization.md) | Philip Gage; University of Edinburgh; OpenAI | 2016 | [T13](../toys/t13-bpe-tokenizer.md) |
| N19 | [Snowflake: how Twitter made IDs without a database](innovations/n19-snowflake-ids.md) | Twitter, Instagram, Discord | 2010 | [T01](../toys/t01-snowflake-ids.md), [P01](../problems/p01-url-shortener.md) |
| N20 | [Bloom filters and HyperLogLog: being usefully wrong](innovations/n20-bloom-filters-hyperloglog.md) | Burton Bloom; Philippe Flajolet and colleagues | 1970 | [T03](../toys/t03-bloom-and-hyperloglog.md), [P03](../problems/p03-catalog-cache.md) |
| N21 | [Memcache at Facebook: leases, and the stale set you already studied](innovations/n21-memcache-leases.md) | Facebook | 2013 | [P03](../problems/p03-catalog-cache.md), [P01](../problems/p01-url-shortener.md) |
| N22 | [Redis: a log analyser that outgrew MySQL](innovations/n22-redis.md) | Salvatore Sanfilippo (antirez) | 2009 | [T17](../toys/t17-mini-redis.md), [P02](../problems/p02-rate-limiter.md), [P03](../problems/p03-catalog-cache.md) |
| N23 | [Postgres, MVCC and the write-ahead log: a Berkeley project's long road](innovations/n23-postgres-mvcc-wal.md) | UC Berkeley, IBM, the PostgreSQL community | 1986 | [T06](../toys/t06-lsm-kv-store.md), [P04](../problems/p04-idempotent-payments-api.md), [P07](../problems/p07-job-queue.md) |
| N24 | [Go: designed while waiting for a C++ build](innovations/n24-go-language.md) | Google | 2009 | [T04](../toys/t04-mapreduce.md), [P07](../problems/p07-job-queue.md) |
| N25 | [Lamport clocks and vector clocks: ordering events without a shared clock](innovations/n25-lamport-vector-clocks.md) | Leslie Lamport; Colin Fidge and Friedemann Mattern | 1978 | [T08](../toys/t08-dynamo-quorum.md) |
| N26 | [Sagas: a 1987 answer to transactions that take too long](innovations/n26-sagas.md) | Princeton University | 1987 | [P09](../problems/p09-payment-transfer.md) |
| N27 | [Circuit breakers and bulkheads: from Release It! to Hystrix](innovations/n27-circuit-breakers.md) | Michael Nygard; Netflix | 2007 | [T16](../toys/t16-circuit-breaker.md), [P06](../problems/p06-webhook-delivery.md) |
| N28 | [Chaos Monkey: Netflix breaks production on purpose](innovations/n28-chaos-monkey.md) | Netflix | 2011 | [P05](../problems/p05-notification-platform.md), [P06](../problems/p06-webhook-delivery.md) |
| N29 | [Dapper: following one request through thousands of machines](innovations/n29-dapper-tracing.md) | Google, then Twitter, Uber and the OpenTelemetry project | 2010 | [T21](../toys/t21-trace-propagation.md), [P06](../problems/p06-webhook-delivery.md) |
| N30 | [Prometheus: two ex-Googlers rebuild Borgmon at SoundCloud](innovations/n30-prometheus.md) | SoundCloud, then the CNCF | 2012 | [P01](../problems/p01-url-shortener.md), [P02](../problems/p02-rate-limiter.md) |
| N31 | [TCP congestion control: the night the internet slowed a thousandfold](innovations/n31-tcp-congestion-control.md) | Lawrence Berkeley Laboratory | 1988 | [T16](../toys/t16-circuit-breaker.md), [P02](../problems/p02-rate-limiter.md) |
| N32 | [SRE and error budgets: what happens when software engineers run operations](innovations/n32-sre-error-budgets.md) | Google | 2003 | [P05](../problems/p05-notification-platform.md), [P01](../problems/p01-url-shortener.md) |
| N33 | [Jepsen: one engineer checks what databases actually promise](innovations/n33-jepsen.md) | Kyle Kingsbury (Jepsen) | 2013 | [P07](../problems/p07-job-queue.md), [P09](../problems/p09-payment-transfer.md) |
| N34 | [Stripe's idempotency keys: making "retry" safe for money](innovations/n34-stripe-idempotency-keys.md) | Stripe | 2015 | [P04](../problems/p04-idempotent-payments-api.md), [P09](../problems/p09-payment-transfer.md) |
| N35 | [The B-tree: a 1970 idea inside every database you use](innovations/n35-btree.md) | Boeing Scientific Research Laboratories | 1970 | [T06](../toys/t06-lsm-kv-store.md), [P01](../problems/p01-url-shortener.md) |
| N36 | [CAP: a conjecture at a keynote, and why it's usually misquoted](innovations/n36-cap-theorem.md) | UC Berkeley and Inktomi, then MIT | 2000 | [T08](../toys/t08-dynamo-quorum.md), [P11](../problems/p11-chat-presence.md) |
| N37 | [Twitter timelines: from the Fail Whale to fan-out on write](innovations/n37-twitter-timelines.md) | Twitter | 2012 | [P12](../problems/p12-news-feed.md) |
| N38 | [Uber's H3: why the world became hexagons](innovations/n38-uber-h3.md) | Uber | 2018 | [P13](../problems/p13-ride-matching.md), [T02](../toys/t02-consistent-hash-ring.md) |

## How to read them

1. Read the story once, without notes.
2. Answer the **Ask yourself** questions out loud, as if in an interview.
3. When you reach the linked build, come back and reread the root cause. It lands differently once you've written the code.
4. In interviews, use them as evidence: "This is how Discord hit hot partitions, so I'd bucket the key by time."
