---
name: setup
description: "Verify or repair Shopify development prerequisites, loaded Toolkit capabilities, and task-specific tooling; offer explicit recovery or limited mode."
---

# Setup

Read [Toolkit readiness](../../references/toolkit.md). Resolve resources from this file's directory.

Inspect the intended task and host before selecting prerequisites. Use the bundled read-only local probe when useful:

    node <this-skill-directory>/scripts/doctor.mjs --project <repository> --surface storefront

The probe checks trusted host commands outside the project and reports declared project versions. A project-local Shopify CLI appears as detected without running it. Inspect project tooling before using it for an authorised task. Check version compatibility separately, then perform the applicable harmless capability check in this session. Use the no-manifest result for legitimate non-Node or fresh projects and inspect their actual toolchains.

On Windows, the probe checks native `.exe` commands. If Shopify CLI is installed through an npm `.cmd` shim, verify that installation separately before recommending a reinstall.

If ready, continue without a setup question. Otherwise distinguish missing installation, disabled/unloaded integration, unsupported capability, and transient failure. Offer manual or authorized assisted official setup. Preserve the exact install scope and existing authorization.

Verify tool use after installation/reload and retain a resume note when needed. Continue authorised work when official docs, local schemas and checks establish the required contract. Surface unresolved verification and request a decision only when it changes the scope or available evidence.

For admin runtime setup also consult [admin integration](../../references/admin.md); App Bridge belongs to the application, not the coding assistant's plugin environment.
