---
name: e2e
description: "Build, run, or diagnose Shopify admin/storefront browser journeys, isolated fixtures, failure diagnostics, and explicitly scoped live integration checks."
---

# E2E

Read [shared workflow](../../references/workflow.md), [testing contracts](../../references/testing.md), and [browser journeys](../../references/e2e.md). Check task-specific prerequisites through [setup](../../references/toolkit.md).

Name the user journey, its acceptance outcome, environment, and mocked/live boundary. Reuse the repository harness; create only the minimum missing harness justified by the task.

Own isolated users/data/carts, browser state, fixture setup/cleanup, stable user-facing locators, and retrying assertions. Keep authentication state private. Use traces and request/console evidence to diagnose failures; do not hide flakiness with sleeps or larger retry counts.

Cover the meaningful admin/storefront interactions and required persisted effects. Separate controlled App Bridge/API fixtures from verification against a designated development store.

A successful local browser test does not establish live Shopify permissions, activation, or universal theme compatibility. Report actual evidence and keep any required live check open until run or explicitly deferred.
