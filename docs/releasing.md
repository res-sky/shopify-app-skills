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

Use `pnpm run release:dry-run` with GitHub authentication configured to inspect
the release decision and generated notes without publishing. `pnpm run package`
builds the two local archives without creating a GitHub Release.
