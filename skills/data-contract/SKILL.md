---
name: data-contract
description: "Evolve Shopify app configuration and producer/consumer contracts across persistence, metafields, Liquid, Functions, and storefront/admin consumers."
---

# Data Contract

Read [shared workflow](../../references/workflow.md), [contract evolution](../../references/contracts.md), and [Toolkit readiness](../../references/toolkit.md).

Locate every relevant producer, serializer, parser, generated type, and consumer before changing the shape. State ownership, lifecycle, audience, supported legacy values, freshness, and rollback compatibility.

Extend the existing contract when responsibility matches. A widget does not automatically need a new metafield or JSON island. Verify actual Shopify storage/access rules for the configured surface.

Implement an additive or otherwise deliberate migration, validate untrusted values, serialize safely, and update affected producers/consumers together. Preserve absent/null/empty/malformed/legacy distinctions.

Test both sides of the boundary and deployment-order compatibility. Record any intentionally staged transition and its removal condition.
