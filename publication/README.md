# Public release preparation

This folder tracks package preparation. Future packages and listings use **Skill Mix**, plugin ID `skill-mix`, and publisher **Mix Systems**. The published v0.3.3 Git marketplace package and Claude Directory bundle retain their original identities and checksums.

The [ChatGPT and Codex listing draft](listing-draft.json) uses **Skill Mix** for the public title. Verify its four URLs after the website deployment and before reusing them in a submission ZIP. The future Claude Directory build uses the same title. [OpenAI submission limits](https://developers.openai.com/plugins/deploy/submission-errors)

## Prepared in source

- Applied the MIT License with `Copyright (c) 2026 RES SKY LTD`.
- Updated the OpenAI/Codex listing, Claude manifest, maintainer README, release README, notice, icon, and marketplace display label.
- Prepared the skills and their shared references for both hosts. The current source adds app foundation, Admin GraphQL, editions, billing and launch workflows. The package contains instructions and a local setup probe, while commerce and store operations use the consuming app and the host's configured tools.
- Added a square 256 × 256 PNG listing icon and selected `./assets/logo.png` for both host packages. The current icon is retained; no dark icon or brand-color overrides are set.
- The setup skill uses the separate official Shopify AI Toolkit for full Shopify-specific operation and explains how to continue with equivalent verified evidence where available.
- Country targeting is set to all supported countries for OpenAI with `publication.countries: []`. Claude's documented plugin manifest has no per-plugin country field; if the directory portal presents a target setting, select all supported countries there.
- The website serves the overview at `/skill-mix` and uses the shared footer contact at `/skill-mix#contact-support`. Keep the current Privacy and Terms anchors in listing metadata.
- The Privacy section describes the local package and the data handling of hosts and providers used in the user's setup.

`plugin.json` owns the release identity. `scripts/build.ts` produces the Claude and OpenAI layouts. The Git marketplace publishes those exact versioned layouts from the verified GitHub Release under `plugins/claude` and `plugins/openai`. Use [the OpenAI listing draft](listing-draft.json) when preparing a separate skills-only upload from the release source.

## Release and delivery reference

Use the [GitHub releases](https://github.com/res-sky/skill-mix/releases) index and the [installation instructions](../docs/installation.md#git-marketplace-installation) for the current version. Historical private-pilot provenance is held in the offline release archive.

## Remaining before store submission

1. Do not treat package validation as store approval. Complete the external portal checks and resolve every platform finding before submitting.
2. For Claude, validate the [Claude Directory build](#claude-directory-build) in the official portal. Use the public `res-sky/skill-mix` repository and the immutable bundle tag for the version under review.
3. Verify the public overview, shared footer contact, and current English Privacy and Terms anchors before using the listing URLs.
4. Verify the publisher identity in each platform account. **Mix Systems** is the chosen display name; its profile verification is not established by the package.
5. Prepare the OpenAI public ZIP with the approved shorter title, public release notes, and skills-only metadata in the listing draft. Keep `requires_local_executor: true` and verify the workflows on ChatGPT Desktop. If the portal rejects the flag, contact an OpenAI representative for the submitting organization. Confirm availability in all supported countries in the portal.
6. Run the platform-specific validation and skill/security scans, resolve findings, complete required attestations, and publish only after approval. Claude's directory and OpenAI's shared ChatGPT/Codex directory have separate submissions; approval in one does not carry to the other.

This plugin itself does not process payments or make purchases. It has no MCP review cases, server demo, or reviewer credentials to prepare. The platform submission portals may still require account-level identity, eligibility, and policy steps.

## Confirmed publishing routes

- **OpenAI and Codex:** The OpenAI plugin directory is shared by ChatGPT and Codex. The skills-only archive needs no MCP demo, test cases, or reviewer credentials, and current ZIP guidance permits the four listing URL fields to be omitted. The Directory still requires a clear, published privacy policy, and the package requires portal identity checks, skill scans, any local-execution eligibility, and required attestations.
- **Claude:** Use the reviewed Directory bundle at the root of its tag in the existing repository. Use the paid Claude account or authorized organization that should own the listing. [Claude directory submission](https://claude.com/docs/plugins/submit)

The official platform references used for this preparation are [OpenAI package and submission guidance](https://developers.openai.com/plugins/build/plugins), [OpenAI submission requirements](https://developers.openai.com/plugins/deploy/submission-errors), [submitting Claude Code skills to OpenAI](https://developers.openai.com/plugins/guides/submit-claude-plugin), [Claude plugin publishing](https://code.claude.com/docs/en/plugins/publish), and [Anthropic's plugin pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist).

## Claude Directory build

The **Claude Directory** workflow runs after Release publishes or verifies the current release on `main`. It verifies GitHub Release checksums, applies [the Directory text changes](claude-directory.patch), removes the local setup executable, and verifies the resulting bundle in a clean Claude Code session. The v0.3.3 retry keeps **Mix Systems App Engineering Toolkit** and its approved bytes. Later tags use **Skill Mix**. If a release changes overlapping text or introduces unsupported files, review the bundle changes and update the patch before retrying.

For v0.3.3, CI requires the reviewed 52-file, 23-skill archive, SHA-256 `b28200706f7ce7f036a127c86a90699753c2ab1e43e6e472d9d50954aa2263b7`. The job prints the archive checksum and bundle commit. The bundle commit records the source release tag and commit. Both `claude-v0.3.3` and `claude-latest` initially point to that parentless commit. Later releases create a new immutable `claude-vX.Y.Z` tag and advance the rolling tag. The source `vX.Y.Z` tags and the Git marketplace use their own release flow.

In the Claude portal, enter `res-sky/skill-mix`, use the repository root as the plugin path, and choose the immutable tag for the bundle under review. **Validate** should resolve the commit recorded by CI. The portal passed `claude-v0.3.3` at `5badbc9` under the renamed repository. Revalidate the first Skill Mix bundle separately before any submission. [Claude source validation](https://claude.com/docs/plugins/submit#enter-the-source-and-validate)

### Rolling GitHub releases

The Claude Directory workflow also maintains two published GitHub Release
entries. Both link to the exact host ZIP and checksum inventory on the canonical
stable release, which continues to own `/releases/latest`.

- [Claude Latest](https://github.com/res-sky/skill-mix/releases/tag/claude-latest)
  links to the ordinary Claude Code ZIP. Its Git tag points to the separate
  Directory bundle, at the same commit as the immutable `claude-vX.Y.Z` tag.
- [OpenAI Latest](https://github.com/res-sky/skill-mix/releases/tag/openai-latest)
  links to the Codex ZIP. Its Git tag contains that verified package at the root.

To backfill the entries or recover an interrupted alias update, run the
[Claude Directory workflow](https://github.com/res-sky/skill-mix/actions/workflows/claude-directory.yml)
on `main`. The repository must allow updates to the two rolling tags and
release entries. The workflow uses the current published stable release. The
version stays the same, and the run creates only GitHub release entries.
