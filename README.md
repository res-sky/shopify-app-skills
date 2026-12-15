# Skill Mix

Shopify app development skills by Mix Systems. The package combines an end-to-end delivery workflow with focused guidance for admin and storefront UI, APIs, persistence, background jobs, caching, Shopify Functions, and tests.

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

The toolkit contains instructions, reference files, and a read-only setup probe. It does not include a hosted service, MCP server, account system, telemetry service, or Shopify credentials. When you invoke setup, the probe reads the selected project's `package.json` and checks versions of trusted host commands. It reports a project-local Shopify CLI without running it. The probe does not install tools, edit project files, or send its results to Mix Systems. Other workflows may read or change the repository, run commands, or use connected Shopify tools through the host agent and permissions you choose. Shopify, the agent host, and connected providers apply their own access and data rules.

The toolkit is independent of Shopify, OpenAI, and Anthropic. It does not claim their endorsement or replace their documentation, platform validation, or your project's standards.

## Install

Register the `mix-systems` Git marketplace from `chore/plugin-marketplace` and install `skill-mix@mix-systems`. If you already have `shopify-app-skills@mix-systems`, refresh the catalog and install Skill Mix as a new plugin. See the [Git marketplace commands](docs/installation.md#git-marketplace-installation) and [GitHub Releases](https://github.com/res-sky/skill-mix/releases) for standalone packages and checksums, including the original v0.3.3 ZIPs.

## Build and validate

Use `nvm install` to install and select the Node.js version in `.nvmrc`, or `nvm use` if it is already installed. GitHub Actions uses the same file. `package.json` pins `pnpm` through `packageManager` and declares the minimum supported Node.js version in `engines.node`. If you use Corepack to supply pnpm, run `corepack enable` before the pnpm commands. Python 3 is required for deterministic ZIP creation.

```sh
nvm install
pnpm install --frozen-lockfile
pnpm run check
pnpm run test:e2e
pnpm run package
```

To update the development runtime, edit `.nvmrc`. For a pnpm upgrade, update `packageManager` and run `pnpm install` to keep the lockfile aligned. Release archives contain the skills, shared references, manifests, artwork, README, notice and MIT licence.

Node runs the authoring `.ts` scripts directly. `pnpm run typecheck` checks them with TypeScript, and `pnpm run check` runs that check before building and testing. Both release archives ship the setup probe compiled to `skills/setup/scripts/doctor.js` with its own ESM package scope.

The generated `dist/claude/` package is prepared for a Claude Code plugin repository. `dist/openai/` is the portable package for the OpenAI plugin directory shared by ChatGPT and Codex. Both layouts use the same skills and the new technical identifier, `skill-mix`.

See [validation evidence](docs/validation.md), [evaluation scenarios](docs/forward-test.md), [semantic releases](docs/releasing.md), and [release preparation](publication/README.md) for current checks and the remaining account and publication steps.
