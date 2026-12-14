# Semantic releases

Pushes to `main` run the package checks and browser fixture suite before the
release step. Semantic Release reads Conventional Commits after the
latest reachable release tag, creates the next tag, and attaches the validated
Claude ZIP, Codex ZIP, and `checksums.json` to the GitHub Release. This
pipeline publishes the toolkit and updates its Git marketplace after
host verification. Shopify app deployment and public directory submission have
their own release flows.

The workflow reads Node.js from `.nvmrc` and pnpm from `package.json`'s
`packageManager` field. Update those files to change the development and release
toolchain together.

The Verify toolkit and Release workflows run `pnpm run check`, which type-checks
the authoring scripts and setup probe before building. Each ZIP contains the
compiled `doctor.js` and its adjacent ESM package marker.

Use these commit types:

- `fix:` for a patch release.
- `feat:` for a minor release.
- `BREAKING CHANGE:` in the commit body or footer for a major release.
- `docs:`, `refactor:`, `test:`, `build:`, `ci:`, and `chore:` for changes that do
  not independently trigger a release.
- For a change that should ship as a patch without a Conventional Commit release
  trigger, add `release:patch` to its PR before merging. Remove it before merge
  to clear that request. The release reads the label as it stood at the GitHub
  merge event. An applicable minor or major commit still takes precedence.
  Semantic Release's `[skip release]` and `[release skip]` markers continue to
  apply to individual commits, including the merge commit for a labeled PR.

Label-triggered release notes list the merged PRs in the release range, with
links. A skipped or unchanged run creates no new tag. If GitHub release metadata
is unavailable, the job fails before tagging so it can be rerun safely.

The first release in the fresh history is v0.3.3. Both source manifests
carry 0.3.3 at its parentless commit. Create the new lightweight v0.3.3 tag
at that commit, then dispatch **Release** on main with **recover_tag** set
to v0.3.3. The dispatch builds, publishes, and verifies the bootstrap.
An automatic push run stops at the baseline gate while the tag or published
release is missing. Keep release-worthy changes off main until the bootstrap
dispatch succeeds. Resume normal version automation after it is published.
The next patch then follows the ordinary Semantic Release workflow.

Release preparation stamps the resolved version and notes into the temporary
runner checkout and generates both packages from it. The GitHub tag and the
attached ZIP manifests carry the release version. Source checkouts and GitHub's
automatic source archives retain the authoring manifest version. Use the ZIPs
attached to the release for installation.

The release job uses the built-in `GITHUB_TOKEN` with `contents: write` to create
the tag and GitHub Release and `pull-requests: read` to read merge metadata.
Generated marketplace files go to `chore/plugin-marketplace`. Keep the tag and
marketplace branch rules compatible with the workflow.

The workflow guard uses the GitHub repository ID so it survives a repository
rename. Semantic Release uses the checkout's `origin`, and recovery uses the
runner's `GITHUB_REPOSITORY`.

Use `pnpm run release:dry-run` with `GITHUB_REPOSITORY=res-sky/shopify-app-skills`
and authenticated `GH_TOKEN` or `GITHUB_TOKEN` to preview the release decision
and notes, including PR labels. `pnpm run package` builds the two local archives
without creating a GitHub Release.

## Git marketplace delivery

After publication, a read-only job downloads the exact tagged ZIPs from the
GitHub Release. It checks each asset against GitHub's digest and
`checksums.json`, validates the package inventory, runs the compiled setup probe,
and installs both packages from an isolated Git marketplace. It checks command
discovery in a fresh Claude Code session and skill discovery in a fresh Codex
thread without a model turn. Job logs include the archive digests and counts.

After both host checks pass, the next job verifies the same receipt and updates
`chore/plugin-marketplace` in the canonical repository. The branch contains the
Claude Code and Codex catalogs named `mix-systems`, the extracted ZIP contents,
and `distribution.json` with the source tag, commit, and archive hashes. Branch
updates use fast-forward pushes. Repeating the same sync leaves the existing
commit in place. A recovered historical version cannot replace the latest
marketplace package.

The release and marketplace use the repository ID and the protected `main`
branch. Release artifacts and the marketplace share the GitHub repository's
visibility. Set the existing Actions variable `TOOLKIT_PRIVATE_MARKETPLACE` to `false`
to pause automatic branch delivery. GitHub Releases and host checks continue.
For a one-time retry or sync of the latest published version, run the **Release**
workflow on `main` with **sync_marketplace** selected. If the release already
exists, the sync verifies that version without creating another tag. No public
directory or managed workspace is configured by this workflow.

Follow the [Git marketplace installation steps](installation.md#git-marketplace-installation).

## Recover a tagged release

If a release run created its Git tag before publishing failed, use **Actions →
Release → Run workflow** on `main`. Set `recover_tag` to the failed tag, such as
`v0.3.4`. Keep the existing tag in place. A normal Semantic Release rerun may
have no work to do because it sees the tag in Git history.

Recovery verifies that the tag matches GitHub and points to a commit on
`origin/main`. It rebuilds from that commit in a temporary directory using the
tag's lockfile and release preparation. Historical tags outside the fresh
main lineage require the archived source and verification records. An existing draft
keeps its release ID and notes. If no draft exists, recovery opens one and
records the tagged commit and its full message in the notes. It keeps valid
assets, replaces incomplete or mismatched copies on the draft, and verifies both ZIPs against
`checksums.json` before publishing. Other draft attachments are left in place.

If recovery stops partway through, dispatch it again with the same tag. A
complete, published release is verified without changing it. A published release
that fails verification or multiple releases for the tag require investigation.
The workflow reports those cases without editing published assets or moving the
tag. A recovery run shares the `main` release workflow's concurrency group.
