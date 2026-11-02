---
name: data-model
description: "Evolve Shopify app database schemas and persistence contracts with shop isolation, constraints, indexes, migrations/backfills, transactions, and compatible rollout."
---

# Data Model

Read [shared workflow](../../references/workflow.md), [data and migrations](../../references/data.md), and [backend ownership](../../references/architecture.md).

Inspect the actual ORM/database/version, queries, tenant identifiers, constraints, and migration workflow. Establish invariants and compatibility before changing schema or query contracts.

Preserve shop isolation in reads/writes and relevant uniqueness/relations. Select/index only for demonstrated queries and pagination needs. Place persistence mechanics in repository owners.

Choose an additive/backfill/contract sequence when old/new application versions can coexist. State rollout, rollback/data-recovery limits, transaction ownership, and any coordinated cache/job changes.

Use isolated integration data for constraints, transaction semantics, migrations, and concurrency that unit tests cannot establish. Schema reset, production migration, or destructive cleanup needs its actual authorization.
