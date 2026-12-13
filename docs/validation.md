# Private pilot verification history

## Release candidate preflight on 13 December 2026

Node.js 24.22.2 and pnpm 11.19.0 passed the frozen install and baseline check.
Both 23-skill packages validated, all 25 Node tests passed, and all four
Playwright fixture journeys passed on localhost. The Node tests cover invocation
through a trusted Cargo symlink and rejection of a symlink into the project.
Both local ZIPs matched the generated SHA-256 inventory. A separate macOS
install downloaded all locked dependencies into an empty store using the
recovery install flags. The private GitHub release and fresh host loading
remain to be verified after merge.

## Review fixes for `a2b9c7b`

Node.js 24.22.2 ran the package checks and regression tests for project-local
command shadowing, interrupted release uploads, and repeat recovery. A CLI
smoke test archived a local `v0.2.0` tag on `a2b9c7b`, rebuilt both ZIPs using
the installed test dependencies, and sent the assets to a mock GitHub API.
The retry verified the existing release and made no writes. GitHub credentials,
fresh registry installation in the recovery runner and remote publication were
outside this check. Playwright could not bind its local fixture server in the
sandbox.

## Expanded workflow authoring checks

Both host packages validated with 23 skills and all 19 Node tests passed. An
isolated repository exercised Semantic Release from the `v0.1.3` baseline with
a `feat:` commit. It created `v0.2.0` on the unchanged source commit, built both
versioned ZIPs and their checksum inventory, and skipped a duplicate release on
retry. The GitHub publisher selected and named all three assets correctly, and
both uploaded payloads matched the recorded checksums when tested against a
mock GitHub API. The isolated check used a local Git remote.

The environment rejected the browser fixture's localhost bind in that run.
GitHub Actions runs the browser suite before publishing. Live app onboarding, billing,
new Function targets and a comparison on a second app are still open. See the
[evaluation scenarios](../evals/scenarios.md).

## October 2026 pilot

Observed on 2026-10-25. These results describe the private source and controlled
pilot; they do not certify every workflow or a public-store submission.
This pilot describes the installed private package version 0.1.1.
The v0.1.2 source with the Mix Systems commercial identity was rebuilt but not
installed in either host during this pilot. The independent evaluation
and four controlled Chrome journeys exercised 0.1.0; fixture code is unchanged.
Version 0.1.1 adds startup, networking and diagnostic guidance learned from the
live attempt, with a
fresh package build, all 15 Node tests, native validation and loader checks.

| Check | Observed result |
| --- | --- |
| `npm run check` | Both host builds and package validation passed; 15 Node tests passed. |
| `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` | 4 Chrome journeys passed; zero retries, failures, flaky results, or skips. |
| Skill-creator `quick_validate.py` | All 17 source skills passed frontmatter validation. |
| Claude Code 2.1.310 `plugin validate dist/claude --strict` | Passed with no findings or advice. The CLI was invoked temporarily, without global installation. |
| Codex install and native loader | Installed/enabled version 0.1.1; a fresh native app-server discovered all 17 namespaced skills from its versioned cache enabled, with zero errors for this plugin. Installed bytes match the release. |
| Claude Code installation | Updated to version 0.1.1; official Shopify Toolkit 2.1.2 is installed at user scope. Installed plugin bytes match the release. Restart/authenticated model invocation remains unverified. |
| Live Shopify read | A 2026-10 schema-validated shop-plan query succeeded through the connected Shopify query tool and confirmed a development store. No mutation ran; execution API version was not exposed by the connector. |
| Setup doctor | Local Node/Git probes passed; Toolkit remained `unknown`; `actionsPerformed` was empty. |
| Independent packaged SDLC evaluation | Reproduced a seeded cache defect, added regressions, repaired it, reviewed the result; 5 fixture Node tests and 4 browser journeys passed. |
| Independent setup/API boundary evaluations | Stopped unsupported API generation without a usable contract; preserved an uncertain cart mutation without replay through another provider. |
| `npm run package` and final ZIP inspection | Both 0.1.1 archives passed integrity, checksum, contained-path, source-byte parity, and inventory checks; each includes 17 skills and required hidden manifests/resources. No authoring fixtures, dependency tree, or personal paths entered the archives. |
| Approved development preview | Startup and extension builds succeeded; one pending local development migration applied. Actual theme homepage/product rendering observed. Embedded Admin UI remained blank; picker and full saved-setting integration checks remain open. |
| Existing Shopify Function suites | 6/6 deterministic custom-discount/shipping-discount tests passed. Live cart/activation outcomes remain unverified. |

The generated archives and their SHA-256 inventory are under `artifacts/`;
see [checksums.json](../artifacts/checksums.json). Claude contains 59 files;
OpenAI contains 60 because it includes an additional compatibility manifest.

Node v26.12.1 and installed Google Chrome were used for the recorded browser
and independent fixture checks. The authoring package requires Node 24+.
Browser execution used a scoped sandbox exception for localhost listening and
Chrome. Servers bound only to loopback and owned temporary SQLite databases.

The package validator checks manifests, field constraints, contained resources,
skill metadata, cross-host inventory/version parity, source-byte parity, and
unwanted source/private-path leakage. It is a targeted validator, not a full
implementation of every host's manifest schema. The native Claude check and
Codex discovery provide separate host evidence.

The browser pilot covers simulated picker selection/cancellation, draft preview,
save failure/retry, SQLite persistence, immediate storefront projection updates,
shop separation, open Shadow DOM styling/events, and widget reconnection.
The resource picker is simulated; shop query parameters are fixture identities.
See [independent evaluation](forward-test.md) and its retained sanitized logs.
The final browser report summary is retained in
[final-browser.json](../evals/results/final-browser.json).

## Remaining obligations

- Complete an authenticated fresh-session model invocation in Claude Code and
  a bounded Shopify task in each target host. Native Codex loader discovery and
  installation in both hosts are complete; existing chats may still need reload.
- Exercise the supported workflows against a development store: real App Bridge
  and Polaris, API/schema validation, theme/Liquid/metafield synchronization,
  actual permission boundaries, and Function build/activation where applicable.
  The approved preview is running, but embedded UI remains blank. Theme page
  rendering and Function builds/tests provide partial evidence; full widget,
  App Bridge and live cart outcomes remain open. See [the live pilot](live-pilot-plan.md).
- Evaluate more domain workflows and a second Shopify app with a different
  business domain. The controlled fixture is not evidence of that portability.
- Compare Toolkit-only assistance with Toolkit plus this plugin on real tasks.
- Finalize publisher identity, ownership/licensing, listing materials, supported
  claims, and platform submission/review before a public release.

The private plugin is installed at user scope in both local hosts. See
[installation evidence](installation.md) and the
[live read receipt](../evals/results/shopify-readiness.json). The separately
approved development preview/startup effects are recorded in the live pilot.
No production deployment, account-hosted plugin upload or public submission
was performed.
