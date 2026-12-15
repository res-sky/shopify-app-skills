---
name: storefront-flow
description: "Implement Shopify shopper interactions across widgets, product selection, API/cart effects, error recovery, and authoritative reconciliation; not Shopify Flow automation."
---

# Storefront Flow

Read [shared workflow](../../references/workflow.md), [storefront ownership](../../references/storefront.md), [API routing](../../references/apis.md), and [Toolkit readiness](../../references/toolkit.md).

Define observable states and the authoritative resource/cart identity. Keep widget intent, host orchestration, and API transport separate, with explicit pending/success/error and duplicate-action behavior.

Select the provider before dispatch. A timeout or rejected started write may have committed; reconcile before retry and never replay it automatically through another transport.

Reject superseded/disconnected results, preserve relevant market/locale/customer/variant context, and update dependent UI/cache from authoritative outcomes. Keep existing theme/cart integration when it satisfies the contract.

Verify the full interaction and persisted/cart outcome with focused cases and e2e where needed. Cover cancellation, repeated clicks, partial failure, context change, and a lost response after a successful write.
