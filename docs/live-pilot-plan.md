# Live development-app pilot

## Observed readiness

Before the approved startup on 2026-10-25, the connected Shopify query tool confirmed a development store.
The user's existing Chrome session opened its Admin and the installed
`re-lift-dev-smakss-02` app without a login prompt. The embedded app frame points
to `https://localhost:3458/` and remained blank. A direct request, repeated
outside the sandbox, failed to connect to port 3458. No certificate warning was
bypassed, and no merchant setting was changed.

The selected app exists in the sibling Re-Lift repository under
`shopify.app.re-lift-dev-smakss-02.toml`. Existing dependencies are present.
`pnpm run verify:shopify-functions` passed: `wasm32-unknown-unknown` and
`wasm32-wasip1` are installed.

## Approved startup (completed)

The user confirmed the development database and this exact command. It was
executed from Re-Lift:

```sh
rtk proxy env SHOPIFY_CLI_AGENT_INFO='n:codex|v:none|p:openai|m:none' SHOPIFY_CLI_AGENT_IDS='s:01a16ec7-dc9a-7080-8292-64c58c72e895' shopify app dev --config re-lift-dev-smakss-02 --store re-lift-dev-02.myshopify.com --use-localhost --localhost-port 3458 --no-input --no-update
```

The command transmitted the selected app/store identity,
configuration and built extension bundles to Shopify for a development preview,
and started the local app/watch processes. `--no-input` prevents interactive
authentication, `--no-update` retains the configured app URL, and localhost mode
does not expose an automatic public tunnel. Current host/model version fields
are unknown, so attribution uses `none` rather than inventing them.

The existing `shopify.web.toml` runs `pnpm exec prisma generate` before startup
and `pnpm exec prisma migrate deploy` before the Remix dev server. Therefore
the user confirmed the existing environment as the development database. CLI
output identified local PostgreSQL and successfully applied one pending
migration, `20261023000000_independent_bxgy`. No setup, seed or reset was run.
Credentials and signed diagnostic links are excluded from retained evidence.

The Shopify CLI workflow explicitly requires confirmation after showing the
exact command, target, transmitted material and side effects. The database
migration is also a concrete effect requiring a confirmed development target.
That confirmation was received and startup completed. Startup is separate from
passing the subsequent live feature checks.

## Observed outcome

CLI reported ready/watching, with the configured Function and UI/theme
extensions built. Theme check reported an `OrphanedSnippet` warning. The theme
preview homepage and an actual product page rendered in Chrome. The product
heading reached its visible readiness condition. The inspected product-page DOM
did not establish Discount Mixer widget or asset activation; this was not a
complete network-asset audit and does not prove the extension is disabled.

The embedded Admin frame remained blank after startup, navigation, an ordinary
local login flow and a fresh reload. Its body was empty when inspected. A root
cause was not established. Hydration warnings were observed on the standalone
login page while an automation overlay was present outside the body; this may
be a tooling artifact and is not established as a production app defect. No app
authentication/security checks were disabled and no application code was changed.
The product repository remains clean.

`pnpm run test:functions:deterministic` passed all 6 tests across the existing
custom-discount and shipping-discount suites. These are local Function tests,
not proof of a live cart result or merchant activation. The preview is left
running for continuation. Sanitized results are in
[live-pilot.json](../evals/results/live-pilot.json); screenshots record the
[blank embedded frame](../evals/results/dev-preview.jpg) and
[rendered theme product page](../evals/results/theme-preview.jpg).

The live run informed private v0.1.1: E2E guidance now checks actual startup
side effects and targets, redacts diagnostic secrets, requires application
readiness beyond CLI/port readiness, and chooses suitable networking for the
journey. Existing controlled-fixture application code did not change.

## Checks after startup

| Check | Current status | Required evidence |
| --- | --- | --- |
| Local app embedded in dev Admin | Startup passed; embedded frame remains blank | Visible app UI with successful local/authenticated requests. |
| App Bridge picker cancellation | Blocked by empty embedded UI | Open native selection flow, cancel, observe unchanged draft/persisted state. |
| Polaris components in actual App Home | Not run | Correct supported elements, usable labels/focus, validation and actual rendered behavior. |
| Saved setting through service/cache/storefront | Not run live | Dedicated test data, confirmed save, immediate projection, isolated shop state and repeatable regression. |
| Theme app extension and Liquid delivery | Partial: build/theme check and theme page rendering observed; widget activation unverified | Dedicated dev theme/preview; schema checks, emitted assets and actual widget behavior. |
| Function scenario and activation | Partial: extension builds and 6 local tests passed; live cart/activation result unverified | Target/version-aligned build and tests, development activation, fixture cart output. |
| Toolkit-only comparison and second app | Not run | Independent tasks and a genuinely different app/domain with measured outcomes. |

Keep live feature tests bounded to dedicated development fixtures and their
approved cleanup. Do not infer success from the local controlled pilot, the
installed extension list, or one successful API read. Record actual failures
and remaining obligations alongside the package validation.
