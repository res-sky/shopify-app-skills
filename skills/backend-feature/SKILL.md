---
name: backend-feature
description: "Design or implement Shopify backend behavior with clear route/service/repository/client/worker ownership, transaction intent, asynchronous work, and domain contracts."
---

# Backend Feature

Read [shared workflow](../../references/workflow.md), [backend ownership](../../references/architecture.md), and [Toolkit readiness](../../references/toolkit.md) where relevant.

Trace the user operation and existing owners before creating files. Keep request/job adaptation thin, business orchestration in services, database access in repositories, and remote operations in clients.

State transaction intent at the application operation and use the installed ORM's supported context. Keep slow remote work outside an open database transaction. Preserve domain contracts instead of leaking ORM/SDK response shapes.

Define synchronous versus queued work, shop scoping, partial failures, and cache/synchronization consequences. Adapt paths/libraries to the project; avoid pass-through layers or unrelated architecture migrations.

Use data-model, api-client, webhook-job, and cache-strategy where their responsibilities apply. Verify business behavior and the integration properties mocks cannot establish.
