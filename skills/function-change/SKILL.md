---
name: function-change
description: "Build, migrate or debug Shopify Functions for discounts (product, order or shipping), checkout validation, cart transforms, delivery/payment customisation, or other supported targets."
---

# Function Change

Read [shared workflow](../../references/workflow.md), [Function delivery](../../references/functions.md), [testing](../../references/testing.md), and [Toolkit readiness](../../references/toolkit.md).

Identify the business rule and select or confirm the exact target, API version, store/distribution eligibility, language/toolchain, and scenario runner. Use the configured schema, input query, generated types and output operations as one contract. Refer to the target guide before generating an extension or changing its network access.

Prefer extending the existing owner. For discounts trace setup/activation, classes, combination and input configuration through the emitted candidates. For other targets test the actual output operations, execution context and interactions. Keep business invariants and preview/runtime behaviour consistent where both implement the same rule.

Add deterministic input/output scenarios, including important boundary and malformed/legacy contract cases. Run the configured build/tests and measure applicable artifact/runtime constraints after meaningful changes.

Report target/version, executed scenarios, built artifact evidence, and any live activation/smoke gap. Deployment or changing a merchant's active Function is a separate authorized action.
