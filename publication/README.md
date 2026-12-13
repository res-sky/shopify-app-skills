# Public release preparation

This folder tracks package preparation. It is not itself part of either plugin archive. The stable technical plugin ID is `shopify-app-skills`; the user-facing product name is **Shopify App Engineering Toolkit**, and the commercial publisher label is **Mix Systems**.

The [ChatGPT and Codex listing draft](listing-draft.json) uses **Shopify App Skills Toolkit** for the public title. The full product name is used in the packages and the Claude listing. OpenAI allows up to 80 characters in package validation and 30 in the final directory listing. [OpenAI submission limits](https://developers.openai.com/plugins/deploy/submission-errors)

## Prepared in source

- Applied the MIT License with `Copyright (c) 2026 RES SKY LTD`.
- Updated the OpenAI/Codex listing, Claude manifest, maintainer README, release README, notice, icon, and marketplace display label.
- Prepared the skills and their shared references for both hosts. The current source adds app foundation, Admin GraphQL, editions, billing and launch workflows. The package contains instructions and a local setup probe, while commerce and store operations use the consuming app and the host's configured tools.
- Added a square 256 × 256 PNG listing icon and selected `./assets/logo.png` for both host packages. The current icon is retained; no dark icon or brand-color overrides are set.
- The setup skill uses the separate official Shopify AI Toolkit for full Shopify-specific operation and explains how to continue with equivalent verified evidence where available.
- Country targeting is set to all supported countries for OpenAI with `publication.countries: []`. Claude's documented plugin manifest has no per-plugin country field; if the directory portal presents a target setting, select all supported countries there.
- Prepared the website's `/shopify-app-engineering` overview and support pages locally; `/shopify-skills` is a redirect alias. The existing Privacy and Terms records now include Toolkit-specific sections. Overview/support are source-owned; the legal records remain CMS-editable and still need the normal Sanity import/review/publication step. These site changes remain unpublished, and the proposed HTTPS URLs are unverified and absent from the package listing fields.
- The Toolkit support destination uses the site's existing footer support route; there is no new mailbox, form, or response-time promise. The Privacy section states that the package has no data store and that host/provider retention varies by product, plan, and account settings.

`plugin.json` is the canonical source for release identity and OpenAI metadata. `scripts/build.mjs` creates `dist/claude/` as a clean Claude plugin folder/repository root and `dist/openai/` as the portable OpenAI package. The latter is what to upload as a skills-only ZIP for the directory shared by ChatGPT and Codex.

## Historical v0.1.2 package evidence

See [validation history](../docs/validation.md) for current authoring checks.

- `npm run check`: passed; both generated host packages validated and all 16 Node tests passed.
- `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`: passed all 4 controlled-browser journeys. These use the local pilot fixture, not a live Shopify store.
- `npm run package`: created both v0.1.2 archives; their ZIP integrity and file inventories were inspected. `artifacts/checksums.json` records the SHA-256 values.
- The Claude archive contains 17 skills, shared references, the release README, notice, MIT license, PNG/SVG artwork, and a standalone Claude marketplace manifest. The OpenAI archive contains the same 17 skills and shared references, Codex compatibility metadata, and OpenAI skill UI metadata. Neither archive contains authoring tests, fixtures, evaluation results, or the dependency tree.
- `claude plugin validate --strict ./dist/claude` could not run because the Claude CLI is not on PATH. The plugin's own manifest/resource checks passed; Claude's portal validation and scans remain unrun.
- Website preparation: `pnpm run check:static`, all 87 unit tests, and `pnpm run astro:build` passed. The full local browser suite passed 85/85, including the five Toolkit-specific journeys for the footer, legal redirects, and mobile/desktop layout. These checks used local fixtures and do not indicate a website deployment.

| Archive | Size | SHA-256 |
| --- | ---: | --- |
| `artifacts/res-sky-shopify-claude-0.1.2.zip` | 43,679 bytes | `f56d46ad3936b8469966d56370ba62fc1de14f423996ea16acc31dbff25d46eb` |
| `artifacts/res-sky-shopify-openai-0.1.2.zip` | 50,290 bytes | `710d3581e3c854c59271646b367865333aa57a8f6b2fc5218ecac779a7cd4c60` |

## Remaining before store submission

1. Do not treat package validation as store approval. Complete the external portal checks and resolve every platform finding before submitting.
2. Prepare a public GitHub repository with the contents of `dist/claude/` at its root for the Anthropic directory or as a Claude Code marketplace. The current private source repository and GitHub archive releases serve the private distribution path.
3. Publish the source-owned overview/support pages and import/review/publish the updated Privacy and Terms records through the normal Sanity workflow. Verify the proposed public destinations, including the Toolkit sections within the existing legal pages. Add only verified HTTPS URLs to the listing metadata when the pages are live. OpenAI permits skills-only ZIP submissions without those URL fields, but its Directory guidelines still require a clear, published privacy policy; the current live policy does not yet include the Toolkit's practices.
4. Verify the publisher identity in each platform account. **Mix Systems** is the chosen display name; its profile verification is not established by the package.
5. Confirm the portal accepts `requires_local_executor: true` and check the resulting Desktop-only availability. This flag is intentional because the skills operate on the selected local project. OpenAI's current guidance says to contact a representative if the portal rejects the field. The selected country target is all supported countries; confirm the OpenAI portal reflects that choice and select all supported countries in Claude's portal if that option appears.
6. Run the platform-specific validation and skill/security scans, resolve findings, complete required attestations, and publish only after approval. Claude's directory and OpenAI's shared ChatGPT/Codex directory have separate submissions; approval in one does not carry to the other.

This plugin itself does not process payments or make purchases. It has no MCP review cases, server demo, or reviewer credentials to prepare. The platform submission portals may still require account-level identity, eligibility, and policy steps.

## Confirmed publishing routes

- **OpenAI and Codex:** The OpenAI plugin directory is shared by ChatGPT and Codex. The skills-only archive needs no MCP demo, test cases, or reviewer credentials, and current ZIP guidance permits the four listing URL fields to be omitted. The Directory still requires a clear, published privacy policy, and the package requires portal identity checks, skill scans, any local-execution eligibility, and required attestations. Website and support links can be added after their pages are published and verified.
- **Claude:** Host `dist/claude/` as the root of a public GitHub repository and submit that repository through Anthropic's plugin directory portal. A paid Claude plan and portal access are required. Alternatively, add the included marketplace manifest to a public source repo for Claude Code installs, but that is separate from directory submission.

The official platform references used for this preparation are [OpenAI package and submission guidance](https://developers.openai.com/plugins/build/plugins), [OpenAI submission requirements](https://developers.openai.com/plugins/deploy/submission-errors), [submitting Claude Code skills to OpenAI](https://developers.openai.com/plugins/guides/submit-claude-plugin), [Claude plugin publishing](https://code.claude.com/docs/en/plugins/publish), and [Anthropic's plugin pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist).
