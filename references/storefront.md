# Storefront widgets, hosts, and delivery

Choose the smallest existing owner:
- deterministic widget configuration/rules/view models: shared pure logic;
- reusable rendering/styles/events: widget UI/custom element;
- theme discovery, placement, variants, lifecycle: host/controller adapter;
- API/cart effects and enrichment: services/adapters;
- parsing/gates/imports: runtime;
- merchant block/embed settings, safe serialized data, anchor markup: Liquid.

These are responsibilities, not mandatory directory/package names. Reuse or
extend an existing widget/variant before creating another reusable contract.

## Widgets

Actively recommend native custom elements with open Shadow DOM for new reusable
widgets, subject to a documented consuming-project contract. This reduces
theme CSS interference; it is our engineering default, not a Shopify rule.
Use CSS custom properties and stable semantic parts as public customization API.
Keep internal classes private. Open roots support inspection/browser tests.
Choose light DOM/narrow enhancement when established theme/form integration
requires it; record why. Do not migrate unrelated working UI just for notation.

Define typed input/state, accessible names, keyboard/focus, loading/empty/error,
disabled/success states, localization and typed intent events. State where
events originate and whether they bubble/compose across the shadow boundary.
Keep pure logic outside the element wrapper. The host performs API/cart effects.
An admin preview may reuse the widget through an adapter without importing
Polaris/React/server dependencies into the shared widget or storefront bundle.

## Dynamic runtime

Discover owned roots and coalesce relevant DOM/control/section changes. Prevent
duplicate mounts, ignore owned render mutations, reject superseded async results,
and release observers/subscriptions/timers/cached controls on detach. Do not
rediscover the whole document periodically. Bound compatibility polling/retries
when unavoidable, pause appropriate work while inactive, and dispose by owner.

For optional features use cheap data predicates and cached imports where useful.
Avoid static cross-feature imports that download unrelated trees. Small features
do not need gratuitous chunks. Inspect emitted assets after loading changes.

## Theme delivery

Choose app block/embed from merchant placement, enablement, and lifecycle.
Liquid owns safe data serialization and mount markup, not business decisions
or runtime dependency graphs. Extend a matching existing data island/contract.
Use explicit defaults and safe serialization; no private credentials or
unnecessary personal data. Validate as app-extension content, not an unrelated
theme schema. Verify editor/section reload, preview and activation where required.

## Shopper flows and checks

Keep user intent → host operation → authoritative effect → UI reconciliation
explicit. Cancelled/pending/failed/repeated actions have observable states.
Apply [API routing](apis.md), [cache](cache.md) and [contracts](contracts.md).

Cover multiple instances, changed variants/context, replaced/removed/reinserted
roots, late data, stale generations, event boundaries, supported styling hooks,
idle work and cleanup, preview parity and meaningful browser behavior.
[Theme app extensions](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions).
