# Public release preparation

This folder tracks package preparation. It is not itself part of either plugin archive. The stable technical plugin ID is `shopify-app-skills`; the user-facing product name is **Shopify App Engineering Toolkit**, and the commercial publisher label is **Mix Systems**.

The [ChatGPT and Codex listing draft](listing-draft.json) uses **Shopify App Skills Toolkit** for the public title. The Git marketplace packages use the full product name. The Claude Directory build uses **Mix Systems App Engineering Toolkit**. OpenAI allows up to 80 characters in package validation and 30 in the final directory listing. [OpenAI submission limits](https://developers.openai.com/plugins/deploy/submission-errors)

## Prepared in source

- Applied the MIT License with `Copyright (c) 2026 RES SKY LTD`.
- Updated the OpenAI/Codex listing, Claude manifest, maintainer README, release README, notice, icon, and marketplace display label.
- Prepared the skills and their shared references for both hosts. The current source adds app foundation, Admin GraphQL, editions, billing and launch workflows. The package contains instructions and a local setup probe, while commerce and store operations use the consuming app and the host's configured tools.
- Added a square 256 × 256 PNG listing icon and selected `./assets/logo.png` for both host packages. The current icon is retained; no dark icon or brand-color overrides are set.
- The setup skill uses the separate official Shopify AI Toolkit for full Shopify-specific operation and explains how to continue with equivalent verified evidence where available.
- Country targeting is set to all supported countries for OpenAI with `publication.countries: []`. Claude's documented plugin manifest has no per-plugin country field; if the directory portal presents a target setting, select all supported countries there.
- Prepared the source-owned `/shopify-app-engineering` overview and support pages for the toolkit. The `/shopify-skills` aliases and the Toolkit anchors in the existing Privacy and Terms records are preserved. Update only those English legal sections in the current Sanity records after content review. The proposed HTTPS pages still need publication and anonymous verification before adding them to package listing fields.
- The Toolkit support page links to the site's existing contact action. The Privacy section describes the local package and the host/provider data handling that depends on the user's setup.

`plugin.json` owns the release identity. `scripts/build.ts` produces the Claude and OpenAI layouts. The Git marketplace publishes those exact versioned layouts from the verified GitHub Release under `plugins/claude` and `plugins/openai`. Use [the OpenAI listing draft](listing-draft.json) when preparing a separate skills-only upload from the release source.

## Release and delivery reference

Use the [GitHub releases](https://github.com/res-sky/shopify-app-skills/releases) index and the [installation instructions](../docs/installation.md#git-marketplace-installation) for the current version. Historical private-pilot provenance is held in the offline release archive.

## Remaining before store submission

1. Do not treat package validation as store approval. Complete the external portal checks and resolve every platform finding before submitting.
2. For Claude, validate the [Claude Directory build](#claude-directory-build) in the official portal. Use the public `res-sky/shopify-app-skills` repository and the immutable bundle tag for the version under review.
3. Review and publish the source-owned overview and support pages. Apply the Toolkit sections to the current English Privacy and Terms records in Sanity, preserving other draft content and heading anchors. Verify those public destinations before adding their HTTPS URLs to the listing metadata. OpenAI makes the URL fields optional for a skills-only ZIP and requires a published, applicable privacy policy and a support contact.
4. Verify the publisher identity in each platform account. **Mix Systems** is the chosen display name; its profile verification is not established by the package.
5. Prepare the OpenAI public ZIP with the approved shorter title, public release notes, and skills-only metadata in the listing draft. Keep `requires_local_executor: true` and verify the workflows on ChatGPT Desktop. If the portal rejects the flag, contact an OpenAI representative for the submitting organization. Confirm availability in all supported countries in the portal.
6. Run the platform-specific validation and skill/security scans, resolve findings, complete required attestations, and publish only after approval. Claude's directory and OpenAI's shared ChatGPT/Codex directory have separate submissions; approval in one does not carry to the other.

This plugin itself does not process payments or make purchases. It has no MCP review cases, server demo, or reviewer credentials to prepare. The platform submission portals may still require account-level identity, eligibility, and policy steps.

## Confirmed publishing routes

- **OpenAI and Codex:** The OpenAI plugin directory is shared by ChatGPT and Codex. The skills-only archive needs no MCP demo, test cases, or reviewer credentials, and current ZIP guidance permits the four listing URL fields to be omitted. The Directory still requires a clear, published privacy policy, and the package requires portal identity checks, skill scans, any local-execution eligibility, and required attestations. Website and support links can be added after their pages are published and verified.
- **Claude:** Use the reviewed Directory bundle at the root of its tag in the existing repository. Use the paid Claude account or authorized organization that should own the listing. [Claude directory submission](https://claude.com/docs/plugins/submit)

The official platform references used for this preparation are [OpenAI package and submission guidance](https://developers.openai.com/plugins/build/plugins), [OpenAI submission requirements](https://developers.openai.com/plugins/deploy/submission-errors), [submitting Claude Code skills to OpenAI](https://developers.openai.com/plugins/guides/submit-claude-plugin), [Claude plugin publishing](https://code.claude.com/docs/en/plugins/publish), and [Anthropic's plugin pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist).

## Claude Directory build

The **Claude Directory** workflow runs after Release publishes or verifies the current release on `main`. To bootstrap the current release or retry its Directory build, run **Claude Directory** on `main` from the Actions tab. It verifies the GitHub Release checksums, applies [the Directory text changes](claude-directory.patch), removes the local setup executable, and verifies the new **Mix Systems App Engineering Toolkit** bundle in a clean Claude Code session. If a later release changes overlapping text or introduces unsupported files, review the bundle changes and update the patch before retrying.

For v0.3.3, CI requires the reviewed 52-file, 23-skill archive, SHA-256 `b28200706f7ce7f036a127c86a90699753c2ab1e43e6e472d9d50954aa2263b7`. The job prints the archive checksum and bundle commit. The bundle commit records the source release tag and commit. Both `claude-v0.3.3` and `claude-latest` initially point to that parentless commit. Later releases create a new immutable `claude-vX.Y.Z` tag and advance the rolling tag. The source `vX.Y.Z` tags and the Git marketplace use their own release flow.

In the Claude portal, choose the plugin bundle source, enter `res-sky/shopify-app-skills`, choose `claude-v0.3.3`, and use the repository root as the plugin path. Select **Validate** and compare the resolved commit with the workflow output. Each later review can use its immutable version tag. Use `claude-latest` only when intentionally following the current validated build. The CI check and portal validation are separate. [Claude source validation](https://claude.com/docs/plugins/submit#enter-the-source-and-validate)
