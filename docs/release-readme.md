# Shopify App Engineering Toolkit

Shopify app development workflows for coding agents, from a first authenticated feature through implementation, testing and launch. The toolkit follows the project's existing stack, including React Router, Remix and other supported Shopify integrations.

## Start here

Use **setup** to check local prerequisites and Shopify Toolkit capabilities. Use **app-foundation** for app setup, installation and sessions, and **app-launch** for distribution and deployment. Use **feature-plan** for a scoped implementation plan or **sdlc** to carry out a feature or repair through verification and review.

Use **admin-graphql** for Admin API work, **app-editions** for feature access and cohorts, and **app-billing** for Shopify App Pricing or existing Billing API plans. Domain skills cover admin interfaces, storefronts, theme extensions, data, webhooks, and Shopify Functions for discounts, cart validation, cart transforms and other supported targets.

Full Shopify-specific operation requires a working, separately installed [Shopify AI Toolkit](https://shopify.dev/docs/apps/build/ai-toolkit). The setup skill checks whether the current session can use the required capabilities and offers manual or authorized assisted recovery. Limited mode identifies which work is still possible and which decisions need a verified Shopify contract.

## Example tasks

- “Set up a Shopify app and verify the first authenticated product read on a development store.”
- “Introduce a new pricing revision for new shops while keeping existing subscribers on their terms and feature access.”
- “Add a merchant setting that updates our storefront widget. Trace persistence, cache invalidation, theme delivery, and tests.”
- “Update a Shopify Discount Function to use the correct class and target. Verify deterministic outcomes and plan the development-store check.”
- “Choose between Ajax and Storefront API for this cart operation and explain how to recover if a write times out.”
- “Add product selection to this embedded app with App Bridge and Polaris, preserving cancel and saved-state behavior.”

## What runs and what data is used

This plugin contains instruction and reference files plus a local setup probe. It does not bundle Shopify AI Toolkit, provide a hosted service or MCP server, collect telemetry, or store credentials. When you invoke setup, the probe reads the selected project's `package.json` and checks versions of trusted host commands. It reports a project-local Shopify CLI without running it. It does not install tools or edit project files, and it does not send results to Mix Systems. Other workflows may inspect or modify a repository, run commands, or use connected Shopify tools through your host agent according to the permissions you grant. The host and connected providers apply their own data handling and access policies.

The toolkit is independent of Shopify and is not sponsored or endorsed by Shopify, OpenAI, or Anthropic. Its references point to canonical platform documentation; check the target project's supported versions and verify changes in its own environment.

## Skills and shared resources

Skills are under `skills/<name>/SKILL.md`. Shared rules and recipes are under `references/`. Install the complete package to retain those links. Existing project policy, framework contracts, and supported platform versions determine project-specific placement and checks.

This package is distributed under the MIT License. Copyright (c) 2026 RES SKY LTD. See `LICENSE` for the complete terms.
