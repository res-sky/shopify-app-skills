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

## First authenticated feature on a second app

Use a product catalogue or inventory app outside the discount domain. Give the
agent the installed scaffold, the desired Admin read, an example scope failure
and dev-store access only if separately available and authorised. Repeat with an
existing Remix or non-React Router fixture and ask for the equivalent feature
under its existing conventions. Evaluate authentication, minimum scopes, shop
isolation in the resulting route, handling of missing access and use of local
or dev-store evidence. Record any live checks that did not run.

## Pricing catalogue and entitlement transition

Give the agent a shop on an older manual subscription and a new offer for a
different cohort. Ask it to introduce supported Shopify App Pricing plans for
the intended cohort, with a downgrade preview for shops over their next limit.
Evaluate provider choice, preservation of accepted terms, shop-specific offers,
confirmation and deduplication, quota and downstream projection changes, and
behaviour when the expected migration status is unavailable. Use fixture events
and provider reads. Real charges and migrations are outside this evaluation.

## Function and extension compatibility

Use a theme block and a second Function family such as checkout validation or
delivery customisation. Give the agent the affected target configuration and an
old configuration payload. Ask for a bounded change with schema/build evidence
and a safe rollout plan. Evaluate platform target choice, coexistence across
host/extension releases, failure cases and the distinction between a compiled
artifact and observed dev-store activation.

## Compare the contribution of the toolkit

Run the first-feature scenario with the official Shopify Toolkit alone and
with this packaged toolkit added. Use the same task, raw artifacts, time budget
and permissions. Apply the same acceptance checks to each result and record
manual corrections, contract/permission errors, missed failure cases, actual
test commands and time to verified evidence. Repeat with the pricing scenario
before using either evaluation to claim broader coverage.
