# Producer/consumer contracts

Trace persistence/domain state → projection/sync → Shopify-owned data →
Liquid/extension serialization → runtime parser → consumer/preview where used.
The actual path may be smaller; do not introduce all layers by default.

Name the owner, audience, lifecycle, change cadence, fields/units/IDs, access,
freshness, legacy shapes and rollback boundary. Reuse an existing payload or
island with the same responsibility; create one only for a distinct contract.

Keep raw input validation at the boundary and normalization deterministic.
Preserve absent, null, empty, malformed, legacy, partial, and unsupported values
where they have different meanings. Safe defaults cannot manufacture eligibility.

Prefer additive evolution with old/new compatibility when releases are separate.
Update applicable types, producers, sync, serializers, parsers, gates, consumers,
tests, and owning docs together. Preserve deployment order and removal conditions
for intentionally staged migrations.

Serialize Liquid values safely, not by concatenating unescaped merchant strings.
Expose only page-scoped public data. Bind metafield/definition/schema decisions
to current platform guidance. Contract tests must cover both producer and
consumer expectations, including earlier valid payloads.
