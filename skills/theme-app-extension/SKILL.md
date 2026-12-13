---
name: theme-app-extension
description: "Deliver Shopify app blocks/embeds with merchant settings, safe Liquid configuration, localized assets, theme-editor behavior, and activation/preview verification."
---

# Theme App Extension

Read [shared workflow](../../references/workflow.md), [storefront delivery](../../references/storefront.md), [contract evolution](../../references/contracts.md) when data changes, and [Toolkit readiness](../../references/toolkit.md).

Choose app block versus embed from placement, theme compatibility, merchant enablement, settings and lifecycle needs. Confirm this is an Online Store theme extension target before using Liquid. Extend a matching delivery owner before adding another block or island.

Keep Liquid focused on safe data serialization and mount markup. Preserve merchant settings, localized labels, existing supported templates, and asset/loading boundaries. Do not hide business decisions or dependency graphs in markup.

Validate changed files in the correct app-extension context through the available Shopify validator/CLI. Keep application behavior checks separate from Liquid/schema validation.

Verify disabled/enabled behaviour, preview/editor reload, placement, activation, multiple instances, uninstall effects where relevant, and theme variation on an authorised target. Use `app-launch` for extension promotion and `app-editions` if storefront behaviour depends on shop-level access.
