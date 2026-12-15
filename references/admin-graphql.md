# GraphQL Admin API contracts

Use the project's installed authenticated client and API version. Confirm
required scopes and protected-data access, online/offline token requirements,
shop ownership, ID type and resource prerequisites. Select only fields used.
Never send a server Admin token to the browser, theme, or Function inputs.

Treat HTTP/network failures, top-level GraphQL errors, partial `data` and the
mutation's `userErrors` (or target-specific equivalent) explicitly. An HTTP
success alone does not establish a successful mutation. Preserve useful field,
code and retry evidence without exposing unnecessary data. Reconcile an
uncertain write against authoritative state unless the operation documents a
compatible idempotency guarantee. Coordinate capacity by shop/app and inspect
the returned GraphQL cost and throttle metadata when present. Use bounded
retry/backoff for recoverable responses and preserve other shops' capacity.

Use connection cursors and `pageInfo` for bounded interactive reads or incremental
jobs. Preserve a stable sort/filter and scope cursors to the shop and query.
Detect non-advancing pages, checkpoint progress, and define how inserts, deletes
and duplicates affect a long-running sync. For large jobs check if the selected
version supports the bulk operation and its constraints. Track the operation ID
and terminal status, handle partial results explicitly, stream large JSONL
results and make local application resumable. Use [jobs](jobs.md) when webhook
and worker delivery need to reconcile. Avoid retrying an entire incremental
write batch after a partial success without a durable record of prior effects.

For API upgrades, inventory HTTP clients, configuration, webhook versions,
generated types, Function/extension versions and selected operations. Validate
against the intended versions, regenerate affected contracts, and test the
changed semantics rather than changing all version strings together. Inspect the
effective version where Shopify exposes it and document any fall-forward.

Sources: [Admin GraphQL](https://shopify.dev/docs/api/admin-graphql),
[API limits](https://shopify.dev/docs/api/usage/limits),
[pagination](https://shopify.dev/docs/api/usage/pagination-graphql),
[bulk queries](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries),
[API versioning](https://shopify.dev/docs/api/usage/versioning).
