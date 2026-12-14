---
name: admin-graphql
description: "Implement Shopify GraphQL Admin API queries, mutations, pagination, bulk imports or syncs, calculated-cost throttling, and API-version upgrades."
---

# Admin GraphQL

Read [shared workflow](../../references/workflow.md), [Admin GraphQL contracts](../../references/admin-graphql.md), and [Toolkit readiness](../../references/toolkit.md).

Identify the app installation, access mode, scopes, API version, shop and resource ownership. Validate the operation and its variables against the configured schema and use the existing server-side client. Route shopper cart or Online Store API selection to `api-client`.

Handle transport failures, GraphQL errors, partial data and mutation-specific errors as distinct outcomes. Choose cursor or bulk processing from volume, supported operation shapes and completion requirements. Handle throttling and retries without repeating uncertain writes.

Test pagination progress, scope denial, throttled responses, result mapping and partial failures as applicable. Record the validated version and distinguish schema checks from execution on a development store.
