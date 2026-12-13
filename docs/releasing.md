# Private semantic releases

Pushes to `main` run the package checks and browser fixture suite before the
private release step. Semantic Release reads Conventional Commits after the
latest reachable release tag, creates the next tag, and attaches the validated
Claude ZIP, Codex ZIP, and `checksums.json` to the private GitHub Release. This
pipeline publishes the toolkit. Shopify app deployment and plugin marketplace
submission have their own release flows.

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
- `docs:`, `test:`, `build:`, `ci:`, and `chore:` for changes that do not
  independently trigger a release.

The first release must start from the existing `0.1.3` package baseline. The
annotated `v0.1.3` baseline tag is on commit
`c17286e5cbea613fc09d7f0486aabe60f3477845` and has been pushed to the private
repository. If setting up a fresh copy without that tag, recreate it with:

```sh
git tag -a v0.1.3 c17286e5cbea613fc09d7f0486aabe60f3477845 \
  -m "Baseline for semantic releases"
git push origin v0.1.3
```

The workflow checks the baseline tag and validates both manifests at that tag.
Release preparation stamps the resolved version and notes into the temporary
runner checkout and generates both packages from it. The GitHub tag and the
attached ZIP manifests carry the release version. Source checkouts and GitHub's
automatic source archives retain the authoring manifest version. Use the ZIPs
attached to the release for installation.

The pipeline uses the built-in `GITHUB_TOKEN` with `contents: write` to create
release refs and publish the GitHub Release. It does not commit generated files
to `main`. Keep the version-tag rules compatible with the release workflow, and
make sure a squash-merge title uses the intended Conventional Commit type.

The workflow guard uses the GitHub repository ID so it survives a repository
rename. Semantic Release uses the checkout's `origin`, and recovery uses the
runner's `GITHUB_REPOSITORY`. When the naming change is merged, update local
clones to the new origin after the GitHub rename.

Use `pnpm run release:dry-run` with GitHub authentication configured to inspect
the release decision and generated notes without publishing. `pnpm run package`
builds the two local archives without creating a GitHub Release.

## Recover a tagged release

If a release run created its Git tag before publishing failed, use **Actions →
Release → Run workflow** on `main`. Set `recover_tag` to the failed tag, such as
`v0.2.0`. Keep the existing tag in place. A normal Semantic Release rerun may
have no work to do because it sees the tag in Git history.

Recovery verifies that the tag matches GitHub and points to a commit on
`origin/main`. It rebuilds from that commit in a temporary directory using the
tag's lockfile and release preparation. Earlier tags use their own `.mjs`
prepare hook. Tags with the TypeScript layout use their own `.ts` hook. The
plugin ID in the tagged manifest determines the archive names, so `v0.2.0`
keeps its original `res-sky-shopify`
prefix and releases with the new ID use `shopify-app-skills`. An existing draft
keeps its release ID and notes. If no draft exists, recovery opens one and
records the tagged commit in its notes. It keeps valid assets, replaces any
incomplete or mismatched copies on the draft, and verifies both ZIPs against
`checksums.json` before publishing. Other draft attachments are left in place.

If recovery stops partway through, dispatch it again with the same tag. A
complete, published release is verified without changing it. A published release
that fails verification or multiple releases for the tag require investigation.
The workflow reports those cases without editing published assets or moving the
tag. A recovery run shares the `main` release workflow's concurrency group.
