---
name: admin-ui
description: "Build or migrate Shopify admin UI with Polaris web components and App Bridge pickers, native workflows, forms, permissions, and authenticated requests."
---

# Admin UI

Read [shared workflow](../../references/workflow.md), [admin surfaces and App Bridge](../../references/admin.md), and [Toolkit readiness](../../references/toolkit.md).

Identify iframe App Home versus an extension target, existing framework/runtime, component initialization/types, App Bridge context, and configured surface/version. Load the matching official guidance.

Prefer supported Polaris web components for new admin UI. Use documented component APIs and app-owned layout styles. For an existing React UI, migrate coherent working slices only when in scope and compatible with its framework.

Check native App Bridge capabilities before recreating an interaction. Choose Resource Picker versus app-specific Picker correctly; preserve selection on cancellation and separate confirmation from persistence.

Keep form/dirty/save/error, native navigation/intents, optional consent, and capability failures coherent. Coordinate authenticated client access with backend authorization. Verify visible interaction, keyboard/focus, pending/error states, and applicable embedded integration.
