# Mix Systems Developer Toolkit

Shopify app development skills for coding agents. The package combines an end-to-end delivery workflow with focused guidance for admin and storefront UI, APIs, persistence, background jobs, caching, Shopify Functions, and tests.

## Start with the task

- **setup** checks local prerequisites and whether the current session has the Shopify capabilities the task needs.
- **app-foundation** takes a new app from framework and distribution choice to a first authenticated operation, and helps maintain installation, scopes and sessions in an existing app.
- **admin-graphql** covers authenticated queries, mutations, syncs, pagination, bulk operations and API upgrades.
- **app-editions** designs feature access for tiers and cohorts. **app-billing** handles Shopify App Pricing, existing Billing API integrations, price revisions and subscription transitions.
- **feature-plan** scopes a request and turns it into dependency-aware, verifiable implementation slices without implementing it.
- **sdlc** coordinates an authorized feature or repair from repository discovery through implementation, tests, review, and delivery evidence.
- **testing** and **e2e** help select and verify unit, integration, component, and browser coverage.
- **app-launch** covers hosted deployments, Shopify configuration and extension releases, and custom distribution or App Store readiness.
- Focused skills cover Polaris and App Bridge, theme app extensions, Storefront and Ajax APIs, multi-shop backend code, and Shopify Functions including discounts, cart transforms, checkout validation, and delivery or payment customisation.

Full Shopify-specific operation requires the separate official [Shopify AI Toolkit](https://shopify.dev/docs/apps/build/ai-toolkit). The setup skill checks current-session capabilities, guides manual or authorized assisted setup, and explains what can proceed in limited mode. Installing a toolkit does not prove that its tools loaded in the current conversation.

## Runtime and data

The toolkit contains instructions, reference files, and a read-only setup probe. It does not include a hosted service, MCP server, account system, telemetry service, or Shopify credentials. When you invoke setup, its probe reads the selected project's `package.json` and runs version checks for the local commands required by the selected task. The probe does not install tools, edit project files, or send its results to Mix Systems. Other workflows may read or change the repository, run commands, or use connected Shopify tools through the host agent and permissions you choose. Shopify, the agent host, and connected providers apply their own access and data rules.

The toolkit is independent of Shopify, OpenAI, and Anthropic. It does not claim their endorsement or replace their documentation, platform validation, or your project's standards.

## Build and validate

The source package requires Node.js 24+, pnpm 11.19.0, and Python 3 for deterministic ZIP creation. The `packageManager` field pins pnpm for reproducible authoring. With Corepack, run `corepack enable` once, then use the pnpm commands below. Corepack is not bundled with Node.js 25 or newer, so install Corepack separately on those versions or install the pinned pnpm directly. To upgrade intentionally, use `corepack use pnpm@<version>` and then run `pnpm install` so the manifest and lockfile stay aligned. The release archives contain the skills, shared references, package manifests, artwork, README, notice, and MIT license; authoring tools, fixtures, evaluation results, tests, and dependencies are excluded.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm run check
pnpm run test:e2e
pnpm run package
```

The generated `dist/claude/` package is prepared for a Claude Code plugin repository. `dist/openai/` is the portable package for the OpenAI plugin directory shared by ChatGPT and Codex. Those directories use the same skills and stable technical identifier, `res-sky-shopify`.

See [validation evidence](docs/validation.md), [evaluation scenarios](docs/forward-test.md), [private semantic releases](docs/releasing.md), and [release preparation](publication/README.md) for current checks and the remaining account and publication steps.
