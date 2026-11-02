---
name: testing
description: "Select, author, run, or diagnose unit, property, component, contract, integration, and Function tests for Shopify app changes; includes focused TDD."
---

# Testing

Read [shared workflow](../../references/workflow.md) and [testing contracts](../../references/testing.md). Use [Toolkit readiness](../../references/toolkit.md) where platform facts or validators are needed.

Identify the behavior and public seam under test, existing harness, affected risk, and what the current evidence cannot prove. Select the smallest useful tests and required integration checks.

For focused TDD, demonstrate one expected failure, implement the authorized behavior, verify it, then refactor. Do not mirror private implementation or export internals solely for tests.

Use domain fixtures, real deterministic collaborators, and mocks at external/nondeterministic boundaries. Control time and isolate storage/dependencies when those affect the claim. Route browser journeys to e2e and target-specific cases to function-change.

Run focused checks first and then required affected-area gates. Diagnose failures from their evidence; preserve unrelated failures without silently expanding the task. Record exact commands, boundaries, outcomes, and unrun checks.
