---
name: app-editions
description: "Design Shopify app editions, limited-feature variants, merchant or staff cohorts, server-side entitlements, feature flags, and compatible rollouts."
---

# App Editions

Read [shared workflow](../../references/workflow.md), [edition and entitlement guidance](../../references/app-editions.md), and [contract evolution](../../references/contracts.md).

Identify whether the user means a code release, Shopify app version, merchant package, account-specific cohort, staff permission, or pricing revision. Establish feature access and its authoritative assignment per shop or user as required. For paid access use the lifecycle in `app-billing`.

Prefer one app and a shared implementation where the app identity, distribution and lifecycle permit it. Define the capability and quota matrix, cohort overrides, enforcement and transition rules. Verify actual Shopify surface restrictions before promising selective extension availability.

Test allowed and denied access across shops and users, downgrade with existing data, stale state, and old/new runtime compatibility. Provide a reversible rollout and distinguish changes to configuration or eligibility from code and billing changes.
