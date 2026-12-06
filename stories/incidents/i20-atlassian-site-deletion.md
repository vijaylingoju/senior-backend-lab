---
id: i20-atlassian-site-deletion
title: Atlassian deletes 883 sites with the wrong list of IDs
track: stories
kind: incident
year: 2022
company: Atlassian
tags: deletion, scripts, multi-tenancy, restore
builds: p14, p07
summary: A cleanup script got site IDs instead of app IDs and ran in permanent-delete mode. Restoring hundreds of tenants took up to two weeks.
---
# Atlassian deletes 883 sites with the wrong list of IDs

**April 5, 2022.** Around 775 Atlassian customers lost access to Jira, Confluence and other cloud products. For some it lasted up to 14 days. No attacker was involved, and no data was permanently lost in the end, but restoring it was slow and painful.

## The setting

Atlassian was retiring a standalone app (Insight, an asset-management app) because its functionality had moved into Jira Service Management itself. A team needed to delete the old app's data from customer sites where it was installed, using an existing script.

## What happened

1. The team that requested the deletion and the team that ran it exchanged a list of IDs. Because of a communication gap, the list contained the IDs of the **entire cloud sites**, not the IDs of the app installations on them.
2. The deletion script supported two modes: **mark for deletion** (recoverable, used in normal operations) and **permanently delete** (needed for compliance requests). It was run in the wrong mode, with the wrong list.
3. 883 sites were deleted.
4. Atlassian had backups. But its restore processes were designed to restore **one** site at a time (for a single customer's mistake), not hundreds at once in a shared multi-tenant system, where each site's data is mixed with other tenants' in shared databases. Restoring required careful, largely manual work, batch by batch.

## The root cause

- **An identifier that meant different things to two teams**, with no validation that the IDs were of the expected type.
- **A destructive tool with a dangerous mode easy to select** and no dry run showing "this will delete 883 entire sites".
- **Restore processes never exercised at the scale of a bulk mistake.**

## What they changed

Atlassian's post-incident review described adding protections to bulk deletion (including universal soft deletes), faster multi-site restore automation, and improved incident communication with customers.

## The lesson for you

- **Make IDs typed.** In Go, `type SiteID string` and `type AppID string` make it a compile error to pass one as the other. At API boundaries, prefix IDs (`site_...`, `app_...`) and validate.
- **Soft delete first, hard delete later.** A deletion that waits 30 days before becoming permanent turns disasters into tickets.
- **Dry runs that summarise impact.** "This will delete 883 sites (100% of each site's data)" would have been noticed.
- **Test restore at the scale of your worst plausible mistake**, not your most common one.

## Ask yourself

1. Where in your code could two kinds of ID be swapped without the compiler noticing?
2. In P07, how would you design a "delete all jobs for tenant X" admin operation safely?
3. How long would restoring one tenant's data take in a shared Postgres database?

*Source: Atlassian, "Post-Incident Review on the Atlassian April 2022 outage" (2022).*
