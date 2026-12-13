# Installed-host verification

Releases built with the `shopify-app-skills` plugin ID install as a new plugin.
Use the ZIP attached to the intended release and select `shopify-app-skills`
in your host. The skill IDs are unchanged, and their invocations use the new
namespace, such as `shopify-app-skills:setup`. Earlier releases are still
available under the `res-sky-shopify` ID.

See the [published v0.2.0 pilot checks](validation.md#published-v020-pilot-on-13-december-2026)
for the latest evidence under the earlier identity.

## October 2026 installation

Observed on 2026-10-25. Both hosts were initially installed at 0.1.0, then
updated to private 0.1.1 after the live pilot informed E2E guidance.

## Codex

Registered the source directory as the `res-sky-private` local marketplace using
the supported CLI, then installed `res-sky-shopify@res-sky-private`. The plugin
list reports installed and enabled. The installed copy matches all 60 release
files byte-for-byte.

A fresh native app-server process rescanned skills using `skills/list` without
invoking a model. It discovered all 17 skills enabled under the native names
`res-sky-shopify:<skill>`, with no errors for this plugin. The reproducible
check is `node scripts/check-codex-host.mjs`; it requires the installed Codex CLI
and permission to use its normal local state database. See
[the recorded loader result](../evals/results/codex-host.json).

The broad marketplace-list command also reported an existing unrelated invalid
`coinme-frontend` marketplace snapshot. The selected private-marketplace install/list and
native skill-loader checks passed. No unrelated marketplace was changed.

Native discovery does not hot-load the plugin into an already running chat or
prove a complete model-driven Shopify feature. Select the plugin and start or
reload a supported host session when required. Shopify's Toolkit is available
in the current coding environment: its schema validator was exercised separately
in the [read-only live probe](../evals/results/shopify-readiness.json).

## Claude Code

Using pinned Claude Code 2.1.310 through a temporary npm invocation, registered
the same local marketplace and installed the plugin at user scope. The plugin
list reports version 0.1.1 enabled, and all 59 release files match the installed
copy. Shopify's official `shopify-ai-toolkit@claude-plugins-official` version
2.1.2 is installed and enabled at user scope as well.

Claude Code authentication reports `loggedIn: false`. An authenticated model
session and Toolkit capability loading there remain unverified. No login was
fabricated and no credentials were read or requested in chat. The existing
global PATH still has no `claude` executable; the temporary CLI was used for
these checks rather than changing global npm software.

Authenticate through Claude Code's normal account flow, then start a fresh
session and invoke `/res-sky-shopify:setup` followed by a bounded task. Login
and any account/organization consent must use the intended user's account.

## Scope

Installation changes were authorized by the user's request to handle the
remaining steps. A separately approved [development preview](live-pilot-plan.md)
uploaded development configuration/extensions and applied one local database
migration. No product source was changed. No public repository, account-hosted
plugin upload or public submission occurred. Public metadata preparation lives
in [publication](../publication/README.md).
