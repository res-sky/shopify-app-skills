# Persistence and migration

Inspect the installed ORM/database version and authoritative schema, query
owners, tenant IDs and deployment workflow. Use their current configured API.
Prisma is a recipe, not a universal requirement or reason to paste latest syntax.

Establish shop isolation and resource ownership in reads/writes and relevant
uniqueness/relations. Use narrow domain projections, meaningful pagination and
indexes derived from actual queries. Keep remote SDK shapes out of persistence
and public service contracts.

Transaction intent belongs to the business operation; repositories use its
supported transaction context and do not silently start their own competing
transaction. Keep slow remote work outside a DB transaction. State concurrent
update and conflict behavior where material.

For old/new application coexistence consider expand → backfill → contract.
Make backfills resumable/idempotent where needed, record data compatibility and
rollout/rollback limits, and coordinate cache/job/projection schema changes.
Do not promise a code rollback restores destructive data changes.

Use isolated integration evidence for constraints, tenant scoping, transaction
semantics, migrations and concurrency that mock query assertions cannot prove.
Schema reset, live migration, and cleanup require their actual scope/authority.
[Transaction concepts](https://www.prisma.io/docs/orm/fundamentals/transactions).
