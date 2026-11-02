# Plugin authoring

Maintain provider-neutral workflows under `skills/` and shared contracts under
`references/`. Resolve skill resource paths relative to the skill file, not the
consuming repository. Keep all released resources inside the plugin.

`plugin.json` owns identity/version. `scripts/build.mjs` generates host layouts
and UI metadata; edit their source instead of generated `dist/` files.

Run `pnpm run check`, `pnpm run test:e2e`, and `pnpm run package` after relevant
changes. Tests must verify decisions or observable behavior, not exact prose.
Record actual evidence and distinguish controlled fixtures from live Shopify.
Keep platform identity verification and public submission status separate from
local package checks. Do not claim that an archive passed a platform scan or
review without portal evidence. Do not add a hosted service, telemetry, or
lifecycle hooks without an explicit requirement.
