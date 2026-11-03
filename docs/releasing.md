# Private semantic releases

Merges to `main` can produce private GitHub Releases. Semantic Release reads
Conventional Commit messages, synchronizes the package and plugin versions,
builds and validates both host archives, and attaches the Claude ZIP, Codex ZIP,
and `checksums.json` to the GitHub Release. There is no npm publishing step and
the workflow does not submit either package to a plugin store.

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

The workflow checks that `v0.1.3` exists in the checked-out history and that
both manifests at that tag declare version `0.1.3`. It fails before running
Semantic Release if the baseline is missing or incorrect. The release prepare
step updates `package.json`, `plugin.json`, the local marketplace manifests,
and the plugin listing release notes from the generated release notes.

Use `pnpm run release:dry-run` with GitHub authentication configured to inspect
the release decision and generated notes without publishing. `pnpm run package`
builds the two local archives without creating a GitHub Release.
