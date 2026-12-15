---
name: setup
description: "Verify or repair Shopify development prerequisites, loaded Toolkit capabilities, and task-specific tooling; offer explicit recovery or limited mode."
---

# Setup

Read [Toolkit readiness](../../references/toolkit.md). Resolve resources from this file's directory.

Inspect the intended task and host before selecting prerequisites. Use read-only project inspection to identify the toolchain and declared versions. For Node projects, inspect `package.json` for engines, package manager and script names. For a fresh or non-Node project, use its project manifests and documented toolchain.

Ask the user to confirm the versions of required commands from their normal terminal when trusted project evidence does not establish them. Node, Git, Shopify CLI and Cargo each provide a standard version command. Check the tools relevant to the task. On Windows, account for package-manager shims when evaluating the results. Record the versions and compare them with the project requirements.

Check whether the separately installed Shopify AI Toolkit is available in the current host session. When authorized, verify the relevant capability with a harmless check. Record the evidence needed to distinguish installation, discovery and successful use.

Keep setup evidence to versions, capabilities and status. Leave authentication with the host or official provider and keep secret values and credential stores out of setup inspection and reports.

If ready, continue without a setup question. Otherwise distinguish missing installation, disabled/unloaded integration, unsupported capability, and transient failure. Offer manual or authorized assisted official setup. Preserve the exact install scope and existing authorization.

Verify tool use after installation/reload and retain a resume note when needed. Continue authorised work when official docs, local schemas and checks establish the required contract. Surface unresolved verification and request a decision only when it changes the scope or available evidence.

For admin runtime setup also consult [admin integration](../../references/admin.md); App Bridge belongs to the application, not the coding assistant's plugin environment.
