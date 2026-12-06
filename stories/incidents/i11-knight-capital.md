---
id: i11-knight-capital
title: Forty-five minutes, one stale server, about $460 million
track: stories
kind: incident
year: 2012
company: Knight Capital
tags: deployments, feature flags, dead code, trading
builds: p09, p14
summary: A deployment missed one of eight servers, a reused flag woke up code that had been dead for nine years, and it traded until the firm was nearly gone.
---
# Forty-five minutes, one stale server, about $460 million

**August 1, 2012.** In the first 45 minutes of trading, Knight Capital, then one of the largest market makers in US equities, sent millions of unintended orders and executed over four million trades in 154 stocks. The loss was about $460 million according to the SEC's later order. Knight needed an emergency rescue and was soon acquired. It is the most expensive deployment bug most engineers have heard of.

## The setting

Knight's order router, SMARS, received orders from clients and broke them into child orders for the market. For a new NYSE program launching that day, engineers added new code. The new code **reused an old flag** that had once activated a function called Power Peg, which hadn't been used since 2003 but was **still in the codebase**. Years earlier, a refactor had also moved the check that told Power Peg when a parent order was fully filled, so Power Peg no longer knew when to stop.

## What happened

1. In the days before, a technician deployed the new code manually to the eight SMARS servers. **One server didn't get it.** There was no second review of the deployment and no automated check that all servers matched.
2. On the morning of August 1, orders for the new program arrived with the reused flag set.
3. On seven servers, the flag triggered the new code, as intended.
4. On the eighth server, the flag triggered **Power Peg**. Without its fill tracking, it sent child orders endlessly.
5. Before the market opened, automated emails had flagged an error related to Power Peg. They weren't treated as an alarm.
6. Engineers tried to fix it during trading. At one point they removed the new code from the seven good servers, which made those servers run Power Peg too, making it worse.

## The root cause

- **Dead code left in production** for nine years.
- **A flag reused** with a new meaning.
- **A manual deployment** with no verification that every server ran the same version.
- **No kill switch** and no procedure for stopping an automated trading system in an emergency.

## What changed

The SEC fined Knight and its order spelled out the failures in risk controls. Across the industry, this incident is a standard example in discussions of deployment automation, feature-flag hygiene and the need for kill switches.

## The lesson for you

- **Never reuse a flag's meaning.** Retire flags, delete them, and delete the code behind them. A flag with two meanings in two versions is a landmine during every deploy.
- **Deploys must be verifiable.** Every instance should report its version (a `/version` endpoint or a metric label), and the deploy isn't done until all of them agree.
- **Systems that move money need a big red button** that a human can press in seconds, and that has been tested.
- **Mid-incident changes can make it worse.** Seniors stabilise first (stop the bleeding), then diagnose.

## Ask yourself

1. Can you tell, right now, which version is running on each instance of a service you own?
2. How would you stop all outgoing payouts in your P09 system within 30 seconds?
3. Which feature flags in your code could be deleted today?

*Source: SEC Administrative Proceeding File No. 3-15570, In the Matter of Knight Capital Americas LLC (2013).*
