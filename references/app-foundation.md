# Shopify app foundation and framework selection

Identify merchant audience, custom or public distribution, App Home or other
extension targets, hosting, authentication mode, and store types before
scaffolding. Verify platform restrictions for the selected distribution and
targets. Use an explicit development app/configuration and development store.

| Project | Implementation starting point |
| --- | --- |
| New hosted embedded app | Shopify CLI and the current official React Router template are the recommended default for most new apps. Validate the generated project's actual commands and dependencies. |
| Existing React Router app | Use its installed `@shopify/shopify-app-react-router` version and existing server integration. Inspect its router, session adapter and app configuration. |
| Existing Remix app | Use its installed `@shopify/shopify-app-remix` API and route conventions. Treat a move to React Router as a separate scoped migration with authentication, session and route parity checks. |
| Other hosted stack | Discover its language, Shopify libraries, existing request/worker boundaries and auth model. Use the SDK supported by that stack or Shopify's documented protocol if no appropriate SDK exists. Ruby/Rails and Node server integrations are different adapters; do not paste React Router helpers into them. |
| Extension-only app | Use Shopify's extension-only option only when the intended distribution, extension targets and capabilities support it and no developer-hosted backend is required. |

For embedded apps verify Shopify-managed installation, declared/optional scopes
and token exchange against Shopify guidance for the selected stack. Reuse the
framework's current primitives. For another app type verify the applicable
authentication flow. Distinguish browser session/ID tokens from Shopify API
access tokens. Validate the request before trusting shop or user identity;
shop and resource authorisation remain separate decisions. Keep access and
refresh tokens server-side, scoped to the verified installation.

Use user-bound access when Shopify employee permissions matter and the
supported offline token flow for authorised background work. Discover the
installed library's token storage, expiration and refresh behaviour. Cover
missing/denied scopes, revoked or expired sessions, uninstall cleanup and
reinstall. Reconcile a job against the current installation before retrying it.
Keep app credentials, redirect URLs, webhook routes and persistence isolated
between development and production. Use [jobs](jobs.md) for durable lifecycle
work and [launch](app-launch.md) for privacy and distribution readiness.

For a first feature, prefer the smallest authenticated read or deliberate test
write with visible results and one failure case. Inspect the dev command for
side effects before running it. Record the app identity, configured versions,
validated scopes, confirmed store behaviour and unauthorised/unrun actions.

Sources: [scaffold an app](https://shopify.dev/docs/apps/build/scaffold-app),
[libraries and templates](https://shopify.dev/docs/api/libraries-and-templates),
[embedded app authentication](https://shopify.dev/docs/apps/build/authentication-authorization/cli-app-authentication),
[React Router package](https://shopify.dev/docs/api/shopify-app-react-router/latest),
[Remix package](https://shopify.dev/docs/api/shopify-app-remix/latest).
