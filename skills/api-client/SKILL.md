---
name: api-client
description: "Implement Shopify storefront API adapters, including Liquid, Storefront GraphQL and Ajax provider selection, safe fallback, authentication and normalisation."
---

# API Client

Read [shared workflow](../../references/workflow.md), [API routing](../../references/apis.md), and the [Toolkit contract](../../references/toolkit.md).

Identify the host surface, operation, required fields/semantics, configured API version, identity/authentication, and existing adapter. Select a primary provider and permitted fallback per operation; honor explicit supported choices.

For authenticated Admin GraphQL operations and syncs, use `admin-graphql` and keep those credentials at the server boundary.

Verify current fields/targets through official resources and use matching validators for generated platform code. Keep operation definition, transport/authentication, and normalization coherent; return domain-shaped results.

For reads preserve context, completeness, freshness, and access semantics across providers. For writes choose a compatible authoritative cart/target before dispatch. Reconcile uncertain results before retry; never blindly replay a started mutation through another API.

Add request/normalization/error/completeness tests and evidence for fallback and version alignment. Coordinate consumer changes with data-contract.
