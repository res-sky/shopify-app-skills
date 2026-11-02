---
name: function-change
description: "Implement or change Shopify Functions with current target/version contracts, deterministic scenarios, measured artifacts, and applicable preview/storefront parity."
---

# Function Change

Read [shared workflow](../../references/workflow.md), [Function delivery](../../references/functions.md), [testing](../../references/testing.md), and [Toolkit readiness](../../references/toolkit.md).

Inspect the actual extension target, API version, generated schema/types, language/toolchain, and existing scenario runner. Verify current target-specific capabilities and limits rather than assuming every Function has identical restrictions.

Prefer extending the established qualification/accounting path. Preserve business invariants and affected consumer/preview behavior; do not export Discount Mixer-specific rules as generic Shopify semantics.

Add deterministic input/output scenarios, including important boundary and malformed/legacy contract cases. Run the configured build/tests and measure applicable artifact/runtime constraints after meaningful changes.

Report target/version, executed scenarios, built artifact evidence, and any live activation/smoke gap. Deployment or changing a merchant's active Function is a separate authorized action.
