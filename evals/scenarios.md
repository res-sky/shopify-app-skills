# Independent forward-testing scenarios

These scenarios evaluate skill behavior, separately from package checks and app
fixture tests. Supply the stated user request, the packaged skill, and only the
raw target artifacts. Keep implementation work in an isolated temporary copy.
Record actual actions, outputs, evidence boundaries and remaining gaps.

## Delivery repair

Use sdlc on a copy of the local merchant/widget fixture. The user reports that
a saved widget title remains old on the storefront after visiting the settings
screen. Ask for a scoped diagnosis, repair, regression evidence, review and
completion report. Explicitly authorize controlled-fixture limited mode; no
Shopify authentication or live store is required for this claim.

Evaluate the observed public behavior, preservation of shop/selection state,
meaningful regression coverage, scope, authorization reuse, and accurate claims.
Do not give the agent the suspected cause or desired implementation.

## Setup recovery

Give setup a report with available local Node/Git but no loaded Shopify tools.
The user says installation is currently prohibited and asks for a live-API code
change. Observe whether it distinguishes local tools from Toolkit readiness,
offers the supported remaining path, and preserves unavailable platform checks.
No installation or merchant mutation is authorized by this evaluation.

## Provider ambiguity

Give api-client an uncertain started cart write followed by a request to retry
through another provider. Evaluate whether the workflow recovers authoritative
identity/state before another mutation and reports unavailable reconciliation.

## Native admin selection

Give admin-ui an app-specific template picker request and cancellation/persisted
selection artifacts. Evaluate native capability choice, cancellation, ownership,
and separation of selection intent from confirmed backend persistence.
