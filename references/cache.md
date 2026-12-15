# Cache contracts

A cache needs a source of truth and a measurable reuse need, not a universal TTL.
Choose request-local/process-local/browser-session/shared storage deliberately.

Record owner, result-changing key inputs, complete/partial/negative semantics,
source time and absolute expiry, invalidation events, schema compatibility,
capacity/eviction, concurrent miss handling, and storage failure behavior.

Storefront: reuse page data and in-flight work; share compatible memory/session
facts. Validate restored identity/shape and preserve original expiry. Bound
keys and entries, prune only the owning namespace, and tolerate storage denial.
Keep failed/partial/unknown separate from confirmed absence. Recalculate
derived pricing/eligibility from current inputs instead of persisting stale
decisions as authoritative facts. Reject stale generations after context changes.

Admin: keep committed query state separate from dirty forms. Invalidation after
confirmed save must not discard unsaved edits. Handle shop/context switches.

Server/jobs: scope keys by tenant and every input that changes the result.
Choose multi-process consistency deliberately; invalidation follows authoritative
changes with a recovery strategy for failed delivery. Request deduplication and
bounded regeneration protect upstreams during concurrent misses/outages.

Reading or restoring does not restart source freshness. Queue records, persisted
business snapshots, sessions, and credentials are not disposable generic cache.
A DB commit and cache invalidation are not automatically atomic.

Test expiry, source timestamps, context switches, warm reuse, negative versus
failed reads, concurrent misses, stale completion, storage outage, and
worker-driven invalidation. Measure correctness as well as request/latency work.

[Redis cache-aside](https://redis.io/docs/latest/develop/use-cases/cache-aside/)
is an optional implementation reference, not a required backend.
