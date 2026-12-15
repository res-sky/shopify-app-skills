---
name: webhook-job
description: "Implement or diagnose Shopify webhook/background processing with verified intake, shop context, idempotent effects, bounded retries, and service ownership."
---

# Webhook Job

Read [shared workflow](../../references/workflow.md), [jobs and delivery](../../references/jobs.md), [backend ownership](../../references/architecture.md), and [Toolkit readiness](../../references/toolkit.md).

Trace intake to the service and persistent effects. Verify the appropriate request authentication, event contract/version, shop identity, duplicates/order, and required acknowledgement behavior against current Shopify guidance.

Keep request/worker adapters thin. Define a minimal versionable job payload and idempotent service operation, retryable versus terminal errors, bounded backoff/concurrency, and safe diagnostics.

Analyze partial completion, enqueue/commit gaps, and stale jobs. Use the existing queue and durable reconciliation/idempotency design when sufficient; introduce an outbox or other machinery only for a demonstrated delivery requirement.

Test duplicate/retried/out-of-order delivery, failures after an effect, malformed jobs, shop separation, and relevant real queue/persistence behavior. Coordinate cache invalidation with cache-strategy.
