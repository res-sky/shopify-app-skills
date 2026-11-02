# Controlled merchant-to-widget fixture

This local Node/SQLite/browser fixture exercises picker cancellation and intent,
service/repository separation, a shop-scoped cache, save invalidation, safe JSON
projection, and one shared open-Shadow-DOM widget in preview/storefront hosts.

Its query-string shop identity, native HTML settings page and fixture picker are
explicit stand-ins. It does not authenticate a merchant, load Polaris/App Bridge,
call Shopify, synchronize metafields, run Liquid, or validate a live theme.
Local SQLite provides actual persistence; its temporary database is owned by
the server and removed when it shuts down. This fixture is never packaged.

Run `node fixtures/pilot/server.mjs --port 4179` from the authoring root.
Open the printed localhost URL. The automated browser suite manages its own
server and records controlled-boundary evidence.
