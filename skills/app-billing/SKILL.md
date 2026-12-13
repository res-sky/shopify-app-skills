---
name: app-billing
description: "Design or modify Shopify app pricing, Shopify App Pricing (managed billing), existing Billing API integrations, plan revisions, subscriptions, usage, or migration."
---

# App Billing

Read [shared workflow](../../references/workflow.md), [pricing and billing guidance](../../references/app-billing.md), [feature entitlement guidance](../../references/app-editions.md), and [Toolkit readiness](../../references/toolkit.md).

Inspect distribution, the active billing implementation and real merchant cohorts before choosing a path. Prefer Shopify App Pricing for eligible new public apps. Preserve existing Billing API integrations and offers when they remain supported or until migration is in scope. Verify approved charging rules before proposing a new billing path.

Record stable plan identities, immutable price revisions, effective dates and how provider events or reads map to feature access. Define confirmation, reconciliation and transitions such as trial, pending approval, upgrades, downgrades, cancellation and reinstall using the supported provider contract.

Prove behaviour with test accounts and controlled events first. For a migration, record existing subscribers, usage/caps/promotions, the effective cycle, proof of a single billing owner, and the actual cancellation or rollback boundary. Verify without creating live charges or switching existing merchants unless authorised.
