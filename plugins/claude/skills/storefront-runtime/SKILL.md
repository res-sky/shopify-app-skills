---
name: storefront-runtime
description: "Implement or diagnose dynamic Shopify storefront mounting, variant/theme changes, async races, lifecycle cleanup, scoped discovery, and optional asset loading."
---

# Storefront Runtime

Read [shared workflow](../../references/workflow.md), [storefront ownership](../../references/storefront.md), and [Toolkit readiness](../../references/toolkit.md).

Identify the host/controller lifecycle and reuse existing scoped discovery. Bound observation to owned roots, coalesce changes, and prevent duplicate mounts. Do not rediscover the whole document on an interval.

Guard asynchronous results by identity and generation. Dispose subscriptions, observers, timers, and retained roots when their owner detaches. Suspend appropriate retry/compatibility work when inactive.

Keep optional feature trees behind cheap predicates and cached dynamic imports when useful; inspect emitted assets after changing loading boundaries. Small features do not automatically need extra chunks.

Verify changed variants/context, replaced sections, removed/reinserted roots, late data, stale results, and idle/cleanup behavior. Coordinate cache freshness and API routing through their shared owners.
