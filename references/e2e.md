# Browser journeys and live integration

Name the journey, environment, actual external dependencies and acceptance
outcome. Reuse the existing supported harness. Playwright is a useful recipe,
not a mandatory plugin connection.

Before starting a live app, inspect its effective startup and predev commands.
Identify migrations, seeds, code generation, workers and external writes; a
script named "dev" can still change a database. Establish the actual development
targets and authorization, reusing prior approval for the same context/scope.
Own the process lifecycle and require visible application readiness in addition
to a CLI "ready" message or an open port.

Use isolated contexts, owned test data/carts, accessible user-facing locators
and retrying assertions. Wait for the intended condition, not arbitrary sleeps.
Inspect trace/console/network evidence before increasing timeouts or retries.
Keep authentication state and sensitive diagnostics private.
Redact GraphiQL keys, signed iframe URL parameters, cookies and tokens before
retaining logs or sharing evidence. Keep only the diagnostics needed to support
the result; check traces and screenshots for incidental private data too.

Assert meaningful persisted/cart effects as well as visible UI. Cover applicable
pick → save → sync → render, dirty navigation/failed save, variant/data changes,
repeated actions, cache expiry, detach/reinsert, denied scopes and retry paths.

A simulated App Bridge picker proves our handling of the fixture response.
A local theme-like page proves that fixture's behavior. Mocked API responses
prove app handling, not current live scopes, publication, markets or versions.
State the exact boundary in the result.

For actual Shopify verification resolve a safe development store/theme/admin
context and needed auth without exposing credentials. Test the app integration,
not Shopify's internal implementation. Do not mutate a production merchant or
treat shared data as disposable fixtures. Clean up only owned test resources.

Match networking to the journey. Shopify CLI localhost mode can serve an embedded
app but cannot receive Shopify-originated webhooks, app proxy requests or Flow
actions, and does not serve a separate test device. Use the supported network
configuration for those checks. Record an empty frame, authentication failure
or failed readiness condition as an unresolved live check rather than a pass.

Keep deterministic controlled journeys suitable for routine CI and scoped live
checks separate where environment/credentials require it. If live evidence is
required but unavailable, keep that obligation visible and continue other checks.

Bind retained browser evidence to the tested source: record the commit when
available, otherwise say the run used an uncommitted tree. If relevant code
changes after the run, rerun the affected journey before using it as completion
evidence.

Sources:
[Playwright best practices](https://playwright.dev/docs/best-practices);
[isolation](https://playwright.dev/docs/browser-contexts);
[Shopify development networking](https://shopify.dev/docs/apps/build/cli-for-apps/networking-options).
