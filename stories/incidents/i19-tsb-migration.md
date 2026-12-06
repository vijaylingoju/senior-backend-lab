---
id: i19-tsb-migration
title: TSB's weekend migration that took months to undo
track: stories
kind: incident
year: 2018
company: TSB Bank
tags: migrations, big bang, testing, banking
builds: p14, p09
summary: A UK bank moved its customers to a new platform in one weekend. Nearly two million people were locked out, and some saw other people's accounts.
---
# TSB's weekend migration that took months to undo

**April 2018.** TSB, a UK bank, had been sold by Lloyds Banking Group to Spain's Sabadell. It needed to move off Lloyds' IT systems onto a new platform built by Sabadell's technology arm. The plan: migrate everything over one weekend.

## What happened

1. Over the weekend of April 20 to 22, TSB migrated customer data (reported as over a billion records for about 5 million customers) to the new platform.
2. On Monday, online and mobile banking failed for large numbers of customers. Around 1.9 million people were locked out. Some customers saw **other people's account details**. Payments went missing or were duplicated.
3. Problems continued for weeks, and in some areas months. TSB's chief executive resigned.
4. The bill, including compensation, fraud losses (fraudsters exploited the confusion) and remediation, ran to hundreds of millions of pounds. In 2022, UK regulators fined TSB £48.65 million for failures in operational resilience and risk management.

## The root cause

An independent review commissioned by TSB's board (by the law firm Slaughter and May) concluded, in summary, that the new platform **wasn't ready** to support TSB's full customer base, that **testing** didn't establish this, and that the risks weren't properly understood or challenged at board level. The data centers and configurations used in production differed in important ways from what had been tested.

## The lesson for you

- **Big-bang migrations have no rollback.** Once 5 million customers are on the new platform and transacting, "go back" means migrating back under fire.
- **Migrate in slices you can reverse.** By customer percentage, by product, by region. Watch metrics, then expand. That's [P14](../../problems/p14-live-sharding-migration.md)'s whole design.
- **Test the production configuration**, not a similar one. Differences between test and production environments were a recurring theme in the review.
- **Seniors own the "not ready" conversation.** A migration plan with entry and exit criteria gives leadership facts to decide on, instead of a date to defend.

## Ask yourself

1. Write the exit criteria for the first 1% of a migration. What numbers must be true before going to 10%?
2. How would you detect "customer sees another customer's data" automatically during a migration?
3. What's the cheapest rollback you could design for P14 at 50% migrated?

*Sources: Slaughter and May's independent review for TSB's board (2019); FCA and PRA final notices to TSB (December 2022).*
