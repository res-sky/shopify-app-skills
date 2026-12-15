# Webhooks and background delivery

Verify actual Shopify authentication, payload/version, shop identity and event
semantics. Request adaptation and acknowledgement remain thin; apply current
provider constraints rather than an invented universal timing limit.

Workers adapt a small versionable job contract to a service operation. Prefer
stable identifiers sufficient to reload current state; decide explicitly when
the event snapshot itself must be preserved. Do not serialize SDK/session
objects or private credentials into arbitrary job data/logs.

Define duplicate/out-of-order effects, retryable versus terminal failures,
bounded backoff/concurrency, cancellation/deadline needs, and terminal diagnostics.
Rethrow appropriate failures so the actual runner can retry.

Deduplicating enqueue IDs does not prove exactly-once business effects. Test
failure after the first persistent or external effect and a later retry.
Choose durable idempotency/checkpoints/reconciliation for the requirement.
An outbox is justified by a real commit/publication delivery gap, not by every
background task. Preserve job/dependency readiness and cache invalidation.

Separate failed work, unresolved status and successful completion. Record safe
IDs/statuses without tokens, raw payloads, or unnecessary merchant/customer data.
[BullMQ idempotent jobs](https://docs.bullmq.io/patterns/idempotent-jobs).
