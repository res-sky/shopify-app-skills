#!/usr/bin/env bash
set -e

baseline=$(node --input-type=module -e 'import { RELEASE_BASELINE_TAG } from "./scripts/release.constants.ts"; console.log(RELEASE_BASELINE_TAG)')
commit=$(git rev-parse --verify "refs/tags/$baseline^{commit}")
status_query='.draft == false and .published_at != null and (.assets | length) >= 3'
if ! published=$(gh api "repos/$GITHUB_REPOSITORY/releases/tags/$baseline" --jq "$status_query") || [[ "$published" != true ]]; then
  echo "Publish $baseline with the recovery dispatch before running automatic releases." >&2
  exit 1
fi
remote_commit=$(gh api "repos/$GITHUB_REPOSITORY/git/ref/tags/$baseline" --jq '.object.sha')
if [[ "$remote_commit" != "$commit" ]]; then
  echo "The published $baseline tag differs from the local source root." >&2
  exit 1
fi
