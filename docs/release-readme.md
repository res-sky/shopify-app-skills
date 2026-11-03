# Mix Systems Developer Toolkit

Shopify app development workflows for coding agents, from repository discovery and planning through implementation, meaningful tests, review, and delivery evidence. Focused skills cover embedded admin interfaces, App Bridge, Polaris web components, storefront widgets and theme app extensions, API selection, data models and contracts, background jobs, caching, Shopify Functions, and E2E testing.

## Start here

Use **setup** to check task-specific prerequisites and Shopify Toolkit capabilities. Use **feature-plan** when you want a scoped plan or handoff without implementation; use **sdlc** for an authorized feature or repair through verification and review. Use **testing** or **e2e** when the task is specifically about test design or browser journeys. For bounded changes, choose the matching focused skill.

Full Shopify-specific operation requires a working, separately installed [Shopify AI Toolkit](https://shopify.dev/docs/apps/build/ai-toolkit). The setup skill checks whether the current session can use the required capabilities and offers manual or authorized assisted recovery. Limited mode identifies which work is still possible and which decisions need a verified Shopify contract.

## Example tasks

- “Add a merchant setting that updates our storefront widget. Trace persistence, cache invalidation, theme delivery, and tests.”
- “Plan a new Shopify app feature as small, dependency-aware slices with acceptance and verification evidence.”
- “Choose between Ajax and Storefront API for this cart operation and explain how to recover if a write times out.”
- “Add product selection to this embedded app with App Bridge and Polaris, preserving cancel and saved-state behavior.”

## What runs and what data is used

This plugin contains instruction and reference files plus a local setup probe. It does not bundle Shopify AI Toolkit, provide a hosted service or MCP server, collect telemetry, or store credentials. When you invoke setup, its probe reads the selected project's `package.json` and runs local command version checks for the requested task. It does not install tools or edit project files, and it does not send results to Mix Systems. Other workflows may inspect or modify a repository, run commands, or use connected Shopify tools through your host agent according to the permissions you grant. The host and connected providers apply their own data handling and access policies.

The toolkit is independent of Shopify and is not sponsored or endorsed by Shopify, OpenAI, or Anthropic. Its references point to canonical platform documentation; check the target project's supported versions and verify changes in its own environment.

## Skills and shared resources

The 18 skills are under `skills/<name>/SKILL.md`. Shared rules and recipes are under `references/`; relative resource links resolve from the skill file, so install the complete package. Existing project policy, framework contracts, and supported platform versions determine project-specific placement and checks.

This package is distributed under the MIT License. Copyright (c) 2026 RES SKY LTD. See `LICENSE` for the complete terms.
