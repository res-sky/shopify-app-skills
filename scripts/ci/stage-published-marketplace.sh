#!/usr/bin/env bash
set -e

mode="${1-}"
if [[ "$mode" != verify && "$mode" != publish ]]; then
  echo 'Choose verify or publish.' >&2
  exit 2
fi

directory="$RUNNER_TEMP/toolkit-marketplace"
node scripts/stage-marketplace.ts --tag "$TAG" --commit "$COMMIT" --destination "$directory"
checksum=$(sha256sum "$directory/distribution.json")
digest="${checksum%% *}"

if [[ "$mode" == verify ]]; then
  echo "digest=$digest" >> "$GITHUB_OUTPUT"
else
  test "$digest" = "$VERIFIED_DIGEST"
  node scripts/publish-marketplace.ts --directory "$directory"
fi
