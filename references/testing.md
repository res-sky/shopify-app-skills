# Testing contracts

Select evidence for acceptance and risk before writing tests. Discover the actual
runner, environment, fixtures, scripts and CI. A missing harness is a current
observation, not a permanent rule. Create only the minimum justified setup.

| Level | Establishes |
| --- | --- |
| Unit/property | Public pure rules, parsing, normalization, keys and useful invariants. |
| Component/browser | Visible states, events, focus, lifecycle, Shadow DOM/Polaris contracts. |
| Contract | Request/result shape, provider normalization/fallback, serializer/parser compatibility. |
| Integration | Real persistence/transactions, queues, invalidation and coordination when mocks cannot prove them. |
| Function | Deterministic target input/output and relevant artifact/runtime evidence. |
| Browser journey | User-visible app flow and required persisted effects within a declared boundary. |
| Live Shopify | Actual development-store/admin/theme/API/activation behavior. |
| Targeted quality | Relevant security, accessibility, visual, performance, localization properties. |

Not every change needs every level. Build/lint/typecheck and platform validation
are additional gates, not substitutes for behavior or live correctness.

Test meaningful public behavior and real deterministic collaborators. Mock only
the external/nondeterministic boundary the focused test does not own. Do not
mock the module under test, test private mechanics, export internals solely for
tests, or assert trivial pass-through plumbing. Real integration data is needed
for actual constraints, transaction behavior and concurrent effects.

Control time for expiry/retries, isolate data/storage, restore mocks/globals/time,
and clean up leaked asynchronous work. Use domain-shaped fixtures and readable
counterexamples. Property tests extend meaningful examples, not arbitrary noise.

TDD mode: work in vertical slices. Name one observable behavior, demonstrate
the intended failing case, implement the smallest authorized change, verify it,
then refactor under relevant checks before moving to the next behavior. Derive
expected values from a contract, worked example, or fixture independent of the
implementation; do not calculate expectations by calling the code under test
or a helper that repeats its logic. Avoid bulk-writing tests for imagined
behavior. Do not add an unrelated architecture migration merely to make tests
easier.

Run focused regression checks first and the affected required gates before
completion. Fix in-scope failures, disclose unrelated failures and missing tools,
and never invent commands, screenshots or platform validation.

Record command/scenario, environment, controlled/live boundary, actual outcome,
artifact references, failures/flakiness and unrun obligations. A passing retry
does not erase an observed flaky failure. Use [test plan](templates/test-plan.md)
only when the work needs a written matrix.

[Vitest timers](https://vitest.dev/guide/mocking/timers).
