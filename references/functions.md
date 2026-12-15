# Shopify Function changes

Inspect target, extension/API version, generated input/output contracts,
language, compiler, scenario runner, deployment status, and current implementation.
Load current target-specific docs/types with the Toolkit. Do not apply a
historical size/network/runtime statement to every Function.

| Requirement | Verify before changing it |
| --- | --- |
| Product, order or shipping discount | Supported Discount API class/targets, automatic vs code-based setup, combination/selection, customer/cart eligibility, quantity/rounding, and activation. Check shared product/order vs delivery inputs and implementations separately where configured. |
| Cart and checkout validation | Validation target, error placement/message, relevant buyer/checkout context and interaction with other rules. |
| Cart transform | Allowed expansion/merge/update operations, eligibility and how transformed lines interact with dependent rules. |
| Delivery or payment customisation | Correct family and output operations and their availability on the target checkout/store. Handle options that are absent or already unavailable. |
| Fulfilment, routing or another Function API | Verify current availability, inputs, operations, invocation order, store eligibility and any API-specific validation or activation. |

Inspect `shopify.extension.toml`, input selections, generated schema/types and
the configured build as a unit. Use the current CLI/template for the chosen
target and supported language. JavaScript/TypeScript and Rust have different
toolchains, generated bindings and performance trade-offs. Keep existing
language and fixtures unless there is a measured reason to change them. Use
current documented eligibility for network/fetch support and distinguish its
configured target from the deterministic run stage. Cover missing input,
malformed or older configuration, and the target's required failure output.

Preserve established qualification, partial quantities, selection/priority,
rounding, identifiers, malformed metadata behavior, and other real domain
invariants. Extend the owning path rather than adding a parallel one.

Keep deterministic input/output scenarios around changed behavior, boundaries,
legacy input and failure cases. Use property/invariant cases when useful.
Run configured language checks, tests and the actual supported build. Measure
artifact/runtime budgets when affected instead of relying on compilation alone.

Find affected admin/storefront/preview consumers and contract projections;
verify behavior parity where they represent the same business decision.
Keep app-specific discount logic and formatting policies local.

Report target/version, executed scenarios, artifact evidence, and any live
activation/integration gaps. Activating/deploying a Function is separate from
authoring/testing its code and requires its actual authorization.

Use the relevant installed CLI build, local runner or replay, and type/schema
generation without retaining private Shopify cart inputs. Check a development
store's actual eligibility, activation and outcomes when live proof is needed.
For per-shop feature availability, keep the projection into the Function's
supported inputs explicit and agree on behaviour while it is stale or missing.

Sources: [Shopify Functions](https://shopify.dev/docs/apps/build/functions),
[Discount Function API](https://shopify.dev/docs/api/functions/latest/discount),
[network access](https://shopify.dev/docs/apps/build/functions/network-access),
[Shopify CLI app commands](https://shopify.dev/docs/api/shopify-cli/app).
