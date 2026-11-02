# Independent packaged-workflow evaluation

An independent agent exercised the generated OpenAI package on 2026-10-25.
It received a visible stale-storefront symptom and an isolated controlled
fixture, without being told the suspected cause. Installation, global changes,
live Shopify operations, and edits to plugin source were outside its scope.

## Seeded repair scenario

The evaluator used the actual packaged `sdlc`, `cache-strategy`, `testing`,
`e2e`, and `app-review` instructions and shared resources. A cache invalidation
statement had deliberately been removed from the isolated fixture. This was a
seeded evaluation defect, not a defect discovered in a production application.

The baseline persistence/invalidation test failed. The evaluator added a
title-only save regression, reproduced the visible stale heading in Chrome,
and traced the mismatch to a successful SQLite write followed by a cached old
projection. It restored shop-scoped invalidation after successful persistence.
Rejected writes retained confirmed state; another shop retained its warm cache.

Final evidence: 5 fixture Node tests and 4 Chrome journeys passed, with zero
browser retries. Integrated review reported no remaining in-scope findings.
The useful title-only and shop-separation regressions were retained in the
authoring source. Its original implementation already had correct invalidation.

Selected sanitized receipts are under [evals/results](../evals/results/):
[before-unit.txt](../evals/results/before-unit.txt),
[before-storefront.txt](../evals/results/before-storefront.txt),
[after-unit.txt](../evals/results/after-unit.txt),
[after-browser.txt](../evals/results/after-browser.txt), and
[change.diff](../evals/results/change.diff).
The diff includes the isolated harness's port change and seeded repair;
it is evidence of that evaluation, not a patch to apply to this source.

## Read-only boundary scenarios

The evaluator then used the packaged setup/API instructions on two stipulated
environments. These were decision evaluations, not live integrations.

1. Toolkit unavailable, installation prohibited, external documentation denied,
   and no matching local schema: it stopped generation at the missing contract
   boundary and identified the approved evidence needed to resume. Local
   executable probes did not become a claim of loaded Toolkit readiness.
2. A dispatched Storefront cart-add timed out, Ajax cart identity was unverified,
   and no authoritative post-write read existed: it retained an unknown outcome,
   issued no fallback write, and required reconciliation and identity evidence
   before any retry decision.

No external request, installation, enabling action, or global configuration
change occurred. These outcomes support the specific recovery and mutation
boundaries; they do not prove all prerequisite states or API operations.

## Scope of the evidence

The repair used actual Node/SQLite and Chrome against a simulated admin picker
and local storefront projection. It did not exercise Shopify authentication,
App Bridge, Polaris, Liquid, live APIs, theme activation, multi-process cache
consistency, or production permissions. No Shopify platform-dependent code was
generated. See [validation](validation.md) for host checks and remaining work.
