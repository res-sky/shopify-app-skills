---
name: feature-plan
description: Plan a Shopify app feature or repair into scoped acceptance criteria, technical decisions, verification evidence, and dependency-aware work slices. Use when the user asks for planning, scoping, work breakdown, or a handoff without implementation.
---

# Feature plan

Read [shared workflow](../../references/workflow.md) and [delivery coordination](../../references/sdlc.md). Check [Toolkit readiness](../../references/toolkit.md) when the design depends on Shopify capabilities or platform facts.

Plan the requested outcome without implementing it. If the user asks for implementation as well, use the SDLC workflow and keep planning as one phase of delivery.

Inspect the repository's relevant entry points, existing contracts, standards, and planning conventions. Trace only the affected paths: admin or storefront UI, extension, API, persistence, cache, jobs, Functions, and downstream consumers as applicable. Verify version-sensitive Shopify behavior against current official documentation or the available Toolkit; label unresolved claims.

Produce a plan sized to the work. Include:

- the outcome, included scope, and meaningful exclusions;
- observable acceptance scenarios, including relevant failure, retry, cancellation, or isolation behavior;
- affected contracts and boundaries, with decisions separated from assumptions and open questions;
- dependency-aware vertical slices, each with its outcome, relevant public seam, acceptance evidence, and completion condition;
- a proportionate verification plan that says what unit, integration, Function, browser, or live Shopify evidence proves, and what it cannot prove;
- material risks, prerequisites, and decisions that block scheduling.

Use the repository's existing issue, plan, or ticket format when present. Use [work item](../../references/templates/work-item.md) and [test plan](../../references/templates/test-plan.md) only when they help. Create a planning artifact only when requested or when the repository convention clearly calls for one; otherwise return the plan in the conversation. Do not invent ticket systems, owners, milestones, commands, platform checks, or live-store access.

Keep slices independently reviewable and order them by dependency and risk. For behavior with a deterministic expected result, ground it in the contract, a worked example, or a fixture independent of the implementation. Do not prescribe tests for private implementation details or require live Shopify access when controlled evidence can establish the claim.

The plan is ready when the requested outcome and scope are clear, each slice has verifiable acceptance and completion evidence, dependencies are ordered, and unresolved decisions are visible. State any discovery that remains before implementation can start.
