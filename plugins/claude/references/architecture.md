# Backend ownership

Map responsibilities into the existing architecture before adding files:

| Owner | Responsibility |
| --- | --- |
| Request/webhook adapter | Correct authentication, parsing, service invocation, response/acknowledgement. |
| Service | Business rules, operation orchestration, transaction intent, async scheduling, invalidation. |
| Repository | Persistence queries/writes and data mapping. |
| Client | Remote operation, authentication/transport, provider errors, normalization. |
| Worker | Minimal job adaptation, service invocation, retry propagation, safe diagnostics. |
| Cache adapter | Storage mechanics under an explicitly owned freshness contract. |

Default: routes/workers call services; services orchestrate repositories/clients.
Do not leak raw ORM/SDK shapes upward or duplicate business rules in transport
adapters. Keep meaningful remote operation definitions, execution, and mapping
together under one owner. Avoid new pass-through layers with no useful contract.

Scope data and authorization by the actual shop/tenant context. Authentication
does not itself establish ownership of every submitted resource ID.
Use the installed ORM/database API; never paste a different version's syntax.

Place transaction intent at the service operation and pass supported transaction
context into repositories. Keep slow network work outside an open DB
transaction. DB commit, queue publication, cache invalidation, and Shopify
synchronization are separate effects; define recovery for the gap that matters.

Prefer extending an existing responsibility. New domain modules, repositories,
queues, or interfaces are justified by ownership/lifecycle, not by every noun
in a request. [Data](data.md), [jobs](jobs.md), and [cache](cache.md) contain
conditional details. Prisma/BullMQ/Redis are optional project recipes.
