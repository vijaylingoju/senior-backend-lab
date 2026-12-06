---
id: lld3-splitwise
title: LLD-3 · Expense sharing (Splitwise-style)
track: lld
sessions: 2
summary: Groups, expenses with several split types, balances, and the debt-simplification algorithm interviewers love to ask about.
---
# LLD-3 · Expense sharing

## Requirements

1. Users and groups.
2. Add an expense paid by one user, split among members by: equal, exact amounts, or percentages. Validate that splits add up.
3. Show balances: who owes whom, per group and overall.
4. Settle up: record a payment between two users.
5. Money in integer minor units (paise). Equal splits that don't divide evenly must still sum exactly (who gets the extra paisa?).
6. Concurrent expense additions to the same group must keep balances consistent.

## Twist

<details><summary>Show the twist</summary>

Add "simplify debts": reduce a group's balances to the minimum number of payments (or a close approximation with a greedy max-creditor/max-debtor match). Also add a new split type, "shares" (2 shares, 1 share, ...), without touching existing split code.
</details>

## Evaluation checklist

- [ ] Split types behind an interface returning exact per-user amounts
- [ ] Remainder distribution is deterministic and documented
- [ ] Balances derived from an append-only list of expenses and payments, or maintained incrementally with a clear invariant (and a test that checks it)
- [ ] Concurrency test with `-race`

## Follow-up questions

1. Why does the greedy simplification not always give the true minimum? (The exact problem is NP-hard.)
2. How would multi-currency expenses change the model?
3. How is this similar to the double-entry ledger in [P09](../problems/p09-payment-transfer.md)?
