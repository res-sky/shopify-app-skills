# Mix Systems Developer Toolkit

Shopify app development skills for coding agents. The package combines an end-to-end delivery workflow with focused guidance for admin and storefront UI, APIs, persistence, background jobs, caching, Shopify Functions, and tests.

## Start with the task

- **setup** checks local prerequisites and whether the current session has the Shopify capabilities the task needs.
- **sdlc** coordinates an authorized feature or repair from repository discovery through implementation, tests, review, and delivery evidence.
- **testing** and **e2e** help select and verify unit, integration, component, and browser coverage.
- Focused skills cover Polaris web components, App Bridge, theme app extensions, Storefront and Ajax APIs, data contracts, queues, repositories, clients, cache boundaries, and Shopify Functions.

Full Shopify-specific operation requires the separate official [Shopify AI Toolkit](https://shopify.dev/docs/apps/build/ai-toolkit). The setup skill checks current-session capabilities, guides manual or authorized assisted setup, and explains what can proceed in limited mode. Installing a toolkit does not prove that its tools loaded in the current conversation.

## Runtime and data

The toolkit contains instructions, reference files, and a read-only setup probe. It does not include a hosted service, MCP server, account system, telemetry service, or Shopify credentials. When you invoke setup, its probe reads the selected project's `package.json` and runs version checks for the local commands required by the selected task. The probe does not install tools, edit project files, or send its results to Mix Systems. Other workflows may read or change the repository, run commands, or use connected Shopify tools through the host agent and permissions you choose. Shopify, the agent host, and connected providers apply their own access and data rules.

The toolkit is independent of Shopify, OpenAI, and Anthropic. It does not claim their endorsement or replace their documentation, platform validation, or your project's standards.

## Build and validate

The source package requires Node.js 24+, the pinned pnpm version, and Python 3 for deterministic ZIP creation. The release archives contain the skills, shared references, package manifests, artwork, README, notice, and MIT license; authoring tools, fixtures, evaluation results, tests, and dependencies are excluded.

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run test:e2e
pnpm run package
```

The generated `dist/claude/` package is prepared for a Claude Code plugin repository. `dist/openai/` is the portable package for the OpenAI plugin directory shared by ChatGPT and Codex. Those directories use the same 17 skills and stable technical identifier, `res-sky-shopify`.

See [validation evidence](docs/validation.md), [evaluation scenarios](docs/forward-test.md), and [release preparation](publication/README.md) for current checks and the remaining account and publication steps.
