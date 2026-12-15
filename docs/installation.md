# Installed-host verification

Use the plugin ID in the manifest of the release you install. The published
v0.3.3 archives use `shopify-app-skills`. The first Skill Mix release will use
`skill-mix`; the skill IDs stay the same, so `shopify-app-skills:setup` becomes
`skill-mix:setup`. Earlier archived releases may use `res-sky-shopify`.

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
check is `node scripts/check-codex-host.ts`; it requires the installed Codex CLI
and permission to use its normal local state database. It writes its receipt to
the ignored local path `artifacts/evals/codex-host.json`.

The selected pilot marketplace installation, listing and native skill discovery
passed.

Native discovery does not hot-load the plugin into an already running chat or
prove a complete model-driven Shopify feature. Select the plugin and start or
reload a supported host session when required. The earlier live probe used
Shopify's schema validator and confirmed the store was a development store.
See the [live pilot summary](live-pilot-plan.md).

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
## Git marketplace installation

Register the `mix-systems` marketplace from `res-sky/skill-mix` once.
Use the `chore/plugin-marketplace` branch, which contains the exact released
packages. Access follows the repository's GitHub visibility and permissions.
The commands below install the currently published v0.3.3. After the first
Skill Mix release is listed in the catalog, refresh the marketplace and install
`skill-mix@mix-systems` as a new plugin in each host. Start a fresh session and
use the new namespace. The GitHub release ZIPs remain available to pin v0.3.3.

**Claude Code**

```sh
claude plugin marketplace add 'res-sky/skill-mix#chore/plugin-marketplace'
claude plugin install shopify-app-skills@mix-systems
```

Start a fresh session. Enable auto-update for this marketplace in Claude Code
or run `claude plugin marketplace update mix-systems` and then
`claude plugin update shopify-app-skills@mix-systems`.
[Claude Code private marketplaces](https://code.claude.com/docs/en/plugins/host-marketplace)

**Codex**

```sh
codex plugin marketplace add res-sky/skill-mix --ref chore/plugin-marketplace
codex plugin add shopify-app-skills@mix-systems
```

Start a fresh session. Run
`codex plugin marketplace upgrade mix-systems` to refresh the
Git-backed catalog. For a managed ChatGPT workspace, an authorized admin can
import the repository with the same branch and leave **Path** empty.
The workspace integration then syncs daily.
[Codex marketplaces](https://developers.openai.com/plugins/build/plugins) ·
[Managed workspace GitHub sync](https://help.openai.com/en/articles/20001504-importing-and-syncing-plugin-marketplaces-from-github)
