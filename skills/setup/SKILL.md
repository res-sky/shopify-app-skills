---
name: setup
description: "Verify or repair Shopify development prerequisites, loaded Toolkit capabilities, and task-specific tooling; offer explicit recovery or limited mode."
---

# Setup

Read [Toolkit readiness](../../references/toolkit.md). Resolve resources from this file's directory.

Inspect the intended task and host before selecting prerequisites. Use the bundled read-only local probe when useful:

    node <this-skill-directory>/scripts/doctor.mjs --project <repository> --surface storefront

The probe reports local evidence only; it cannot prove this chat loaded working Shopify tools. Perform the applicable harmless capability check in the current session.

If ready, continue without a setup question. Otherwise distinguish missing installation, disabled/unloaded integration, unsupported capability, and transient failure. Offer manual or authorized assisted official setup. Preserve the exact install scope and existing authorization.

Verify tool use after installation/reload; retain a resume note when a new session is necessary. After a concrete failure offer explicitly limited operation with its missing checks. Do not bypass an unavailable mandatory contract or claim installation from an unexecuted command.

For admin runtime setup also consult [admin integration](../../references/admin.md); App Bridge belongs to the application, not the coding assistant's plugin environment.
