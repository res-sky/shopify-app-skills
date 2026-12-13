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

[[ "$tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]
commit=$(git rev-parse --verify "refs/tags/$tag^{commit}")
git merge-base --is-ancestor "$commit" HEAD
if ! git merge-base --is-ancestor v0.3.1 "$commit"; then
  echo 'This historical package predates the marketplace layout.'
  exit 0
fi
printf 'tag=%s\ncommit=%s\n' "$tag" "$commit" >> "$GITHUB_OUTPUT"
