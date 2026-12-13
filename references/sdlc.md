# Delivery coordination

Establish the target outcome: implemented/verified behavior, delivery material,
an authorized PR action, or another explicitly requested result. Use the
smallest route that can establish it:

intake/preflight → clarify/diagnose if needed → scope/acceptance/plan →
domain implementation → focused/integration/browser evidence → review →
in-scope remediation/revalidation → delivery evidence.

Guided mode uses requested checkpoints. Continuous mode proceeds through
accepted internal work without stopping at phase or agent completion.
Both honor material decisions, host/project gates, and existing authorization.
Neither pre-authorizes unknown external mutations.

For substantive work maintain scope, acceptance criteria, dependencies,
ownership, statuses, validation evidence, blockers, and next action. The
[work item template](templates/work-item.md) is optional. Keep original source
evidence separate from settled decisions. Create artifacts only as needed.

Choose packaged skills by responsibility:
- app-foundation: initial scaffold, installation, scopes and sessions;
- app-editions/app-billing: feature access, commercial terms and migration;
- backend-feature/data-model: operations and persistence;
- admin-graphql/api-client/webhook-job: admin API, storefront API and background delivery;
- data-contract/cache-strategy: producers, consumers, freshness;
- admin-ui: Polaris and App Bridge;
- storefront-widget/runtime/theme-app-extension/flow: shopper surfaces;
- function-change: target-specific Functions;
- testing/e2e: verification;
- app-review/app-launch: code-change review, deployment and distribution readiness.

Only invoke components actually available in the package/environment. A tool
or workflow name is not proof it ran. Delegate only when host policy and
authorization allow it and ownership is clear; sequential execution is valid.
One coordinator integrates results and verifies handoffs before unblocking work.

Every non-trivial slice gets specification/standards/test review; add relevant
security, UI, i18n, contract, and integration checks. Return findings to their
owners and keep working on in-scope fixes. Do not silently expand the feature.

Done means acceptance is established, required evidence is recorded, blocking
findings are resolved, relevant docs/contracts are current, and delivery status
matches the actual authorized target. Unrun required checks remain obligations
until executed or explicitly deferred. Use complete-with-risks only for clearly
disclosed accepted limitations; do not convert a required failed gate into a pass.
