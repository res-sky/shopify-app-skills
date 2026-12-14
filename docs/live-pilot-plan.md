# Live development-app pilot

## Observed readiness

Before the approved startup on 2026-10-25, a schema-validated read confirmed the
target was a development store. The existing Chrome session opened its Admin
and installed development app. The embedded frame remained blank, and direct
requests to the configured localhost endpoint couldn’t connect.

The selected app used an existing development configuration in the pilot project.
`pnpm run verify:shopify-functions` confirmed that `wasm32-unknown-unknown`
and `wasm32-wasip1` were installed.

## Approved startup (completed)

The user approved the development database and startup command. The command
ran from the pilot project with the approved values represented here by placeholders.

```sh
rtk proxy shopify app dev --config "<app-config>" --store "<development-store>" --use-localhost --localhost-port "<port>" --no-input --no-update
```

The command transmitted the selected app/store identity,
configuration and built extension bundles to Shopify for a development preview,
and started the local app/watch processes. `--no-input` prevents interactive
authentication, `--no-update` retains the configured app URL, and localhost mode
keeps the preview local.

The existing `shopify.web.toml` runs `pnpm exec prisma generate` before startup
and `pnpm exec prisma migrate deploy` before the Remix dev server. Therefore
the user confirmed the existing environment as the development database. CLI
output identified local PostgreSQL and confirmed that one pending development
migration was applied.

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
did not establish the pilot app's widget or asset activation; this was not a
complete network-asset audit and does not prove the extension is disabled.

The embedded Admin frame remained blank after startup, navigation, an ordinary
local login flow and a fresh reload. Its body was empty when inspected. A root
cause was not established. Hydration warnings were observed on the standalone
login page while an automation overlay was present outside the body; this may
be a tooling artifact and is not established as a production app defect. No app
authentication/security checks were disabled and no application code was changed.
The product repository remains clean.

`pnpm run test:functions:deterministic` passed all six local tests across the
existing custom-discount and shipping-discount suites. Live cart results and
merchant activation remain unverified.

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
