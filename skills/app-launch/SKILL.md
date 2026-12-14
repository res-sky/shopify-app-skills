---
name: app-launch
description: "Prepare a Shopify app for development, custom distribution, or Shopify App Store release, including hosting, Shopify configuration and extensions, privacy, CI and rollback."
---

# App Launch

Read [shared workflow](../../references/workflow.md), [deployment and distribution](../../references/app-launch.md), and [Toolkit readiness](../../references/toolkit.md). Use `app-foundation` for installation/authentication and `app-billing` when charging merchants.

Identify the distribution route, app records, environments, versions, extension inventory, required host and Shopify deploy steps, and acceptance scope. Check platform requirements for the chosen app, distribution and data access. Review mandatory privacy callbacks and any protected customer data approval for public distribution.

Plan compatible sequencing across migrations, hosted code and Shopify app versions. Use the project's CI and explicit target configuration. Confirm the active identity, approved provider authentication and intended environment without collecting secret values. Define smoke evidence and rollback per component before deploying an authorised target.

Distinguish CI/build, development-store acceptance, deployment and Shopify review status. Use `app-review` for a code-change review. Report any outstanding acceptance, approval or distribution action against the actual release target.
