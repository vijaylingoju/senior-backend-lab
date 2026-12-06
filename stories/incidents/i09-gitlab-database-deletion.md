---
id: i09-gitlab-database-deletion
title: rm -rf on the wrong server, and five backups that didn't work
track: stories
kind: incident
year: 2017
company: GitLab
tags: postgres, backups, replication, operations
builds: p14, p07
summary: A tired engineer fighting replication lag deleted the primary database's data directory. Then the team found out which backups actually worked.
---
# rm -rf on the wrong server, and five backups that didn't work

**January 31, 2017.** GitLab.com lost about six hours of production data: projects, issues, merge requests, comments and user accounts created in that window. What turned a bad mistake into a famous one was what the team found when they reached for their backups. GitLab live-streamed the recovery and published everything, which is why the industry still learns from it.

## The setting

GitLab.com ran PostgreSQL with a primary (db1) and a replica (db2). That evening, a spam attack caused heavy database load, and replication to db2 fell so far behind that it stopped.

## What happened

1. An engineer worked late into the night trying to get db2 replicating again. Restarting replication required an empty data directory on db2, so the plan was to wipe it and run `pg_basebackup` again.
2. After several failed attempts and confusing errors, the engineer ran `rm -rf` on the data directory. In the wrong terminal. **On db1, the primary.**
3. They noticed within seconds and stopped it, but by then around 300 GB had been deleted.
4. The team turned to backups:
   - **Daily `pg_dump` backups** were producing files of a few bytes. The backup job ran a `pg_dump` binary from PostgreSQL 9.2 against a 9.6 database, which failed. Failure emails were being sent, but were rejected by the receiving mail server because they weren't signed correctly (DMARC), so no one saw them.
   - **Disk snapshots** in the cloud provider weren't enabled for the database servers.
   - **Replication** isn't a backup: deletes replicate too, and db2 was broken anyway.
   - What saved them was an **LVM snapshot taken about six hours earlier**, by hand, by the same engineer, to refresh the staging environment.
5. Restoring from that copy took many hours because of slow disks in the staging environment.

## The root cause

The trigger was a human mistake under pressure. The cause was a system where **no backup had ever been restored to prove it worked**, alerts about failing backups went nowhere, and destructive commands ran with nothing between a tired person and the primary.

## What they changed

Among the published actions: regular automated restore tests, monitoring of backup health, distinct prompts and hostnames to make primaries obvious, and process changes for working on production databases.

## The lesson for you

- **A backup you haven't restored is a hope, not a backup.** The senior version of "we have backups" is "we restored last Tuesday's backup into a scratch database in 40 minutes and checked row counts".
- **Replication protects against hardware loss, not against mistakes.** Point-in-time recovery from WAL archives (you studied WAL) protects against mistakes.
- **Alerts must reach a human.** Silent failure of a safety system is common because nobody tests the alert path.
- **Fatigue is a production risk.** Seniors stop, hand over, or ask for a second pair of eyes before running something destructive at midnight.

## Ask yourself

1. For your lab Postgres, how would you restore to 5 minutes before a bad `DELETE`?
2. Your P14 migration plan has rollback steps. Have you tested them?
3. Which alert in your systems would fail silently if email or Slack delivery broke?

## Build it, break it

In [P14](../../problems/p14-live-sharding-migration.md), the migration plan includes a backup and a restore test before touching data. Do it for real.

*Source: GitLab's public "Postmortem of database outage of January 31" (2017).*
