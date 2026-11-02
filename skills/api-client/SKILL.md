---
name: api-client
description: "Implement or change Shopify API adapters, including explicit Storefront/Ajax provider choice and safe per-operation fallback, authentication, and normalization."
---

# API Client

Read [shared workflow](../../references/workflow.md), [API routing](../../references/apis.md), and the [Toolkit contract](../../references/toolkit.md).

Identify the host surface, operation, required fields/semantics, configured API version, identity/authentication, and existing adapter. Select a primary provider and permitted fallback per operation; honor explicit supported choices.

Verify current fields/targets through official resources and use matching validators for generated platform code. Keep operation definition, transport/authentication, and normalization coherent; return domain-shaped results.

For reads preserve context, completeness, freshness, and access semantics across providers. For writes choose a compatible authoritative cart/target before dispatch. Reconcile uncertain results before retry; never blindly replay a started mutation through another API.

Add request/normalization/error/completeness tests and evidence for fallback and version alignment. Coordinate consumer changes with data-contract.
