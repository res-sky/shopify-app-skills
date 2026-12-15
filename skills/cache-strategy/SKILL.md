---
name: cache-strategy
description: "Design, modify, or diagnose Shopify storefront/admin/server caching, freshness, invalidation, context keys, request deduplication, and failure behavior."
---

# Cache Strategy

Read [shared workflow](../../references/workflow.md) and [cache contracts](../../references/cache.md). Use [Toolkit readiness](../../references/toolkit.md) when platform facts affect the cache.

Identify the authoritative source and measurable repeated work before adding a cache. Select request/process/browser/shared storage from the actual consistency and lifecycle needs.

Define context keys, complete/partial/negative semantics, source timestamps/expiry, invalidation events, capacity, concurrent miss handling, and storage failure behavior. Preserve original freshness when restoring values.

Keep unsaved admin state separate from server query cache and source facts separate from derived storefront decisions. Do not turn failure into absence, extend source expiry on read, or treat queue/business records as disposable cache.

Test expiry, invalidation, context changes, concurrent misses, storage denial/outage, and stale in-flight completion. Record correctness and request/latency/idle-work evidence.
