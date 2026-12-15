---
name: storefront-widget
description: "Create or extend reusable Shopify storefront widgets, preferring native custom elements with open Shadow DOM, stable styling/events, accessible states, and preview adapters."
---

# Storefront Widget

Read [shared workflow](../../references/workflow.md), [storefront ownership](../../references/storefront.md), and [Toolkit readiness](../../references/toolkit.md).

First check whether an existing widget or variant can express the behavior. For a new reusable widget, actively recommend a native custom element with open Shadow DOM, unless a documented host/form contract calls for light DOM.

Keep deterministic logic/configuration/view models independent of DOM. Define typed inputs/events, public CSS custom properties and semantic parts, visible states, localization, and keyboard/focus behavior.

Keep theme discovery, API/cart effects, and runtime context in host adapters. Reuse the same widget for admin preview when applicable without importing admin/Polaris/server dependencies.

Test real rendering/interactions, multiple instances, boundary events, repeated attach/detach, cleanup, supported styling hooks, and browser-sensitive behavior. Use data-contract and theme-app-extension only when new data/delivery is needed.
