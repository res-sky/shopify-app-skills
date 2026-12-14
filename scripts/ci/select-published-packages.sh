#!/usr/bin/env bash
set -e

tag="$RECOVER_TAG"
if [[ "$MARKETPLACE_ONLY" == true ]]; then
  tag=$(gh api "repos/$GITHUB_REPOSITORY/releases/latest" --jq .tag_name)
elif [[ -z "$tag" ]]; then
  tag=$(git for-each-ref --count=1 --points-at "$GITHUB_SHA" --sort=-version:refname \
    --format='%(refname:short)' 'refs/tags/v*')
  if [[ -z "$tag" ]]; then
    echo 'This commit did not publish a release.'
    exit 0
  fi
fi

if ! [[ "$tag" =~ ^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]]; then
  echo 'Choose a stable release tag.' >&2
  exit 1
fi
baseline=$(node --input-type=module -e 'import { RELEASE_BASELINE_TAG } from "./scripts/release.constants.ts"; console.log(RELEASE_BASELINE_TAG)')
git rev-parse --verify "refs/tags/$baseline^{commit}" >/dev/null
commit=$(git rev-parse --verify "refs/tags/$tag^{commit}")
git merge-base --is-ancestor "$commit" HEAD
if ! git merge-base --is-ancestor "refs/tags/$baseline" "$commit"; then
  echo 'This tag is outside the fresh release history.' >&2
  exit 1
fi
printf 'tag=%s\ncommit=%s\n' "$tag" "$commit" >> "$GITHUB_OUTPUT"
