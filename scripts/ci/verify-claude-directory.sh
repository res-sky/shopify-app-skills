#!/usr/bin/env bash
set -euo pipefail

digest=$(node scripts/verify-claude-directory.ts)
printf 'sha256=%s\n' "$digest" >> "$GITHUB_OUTPUT"
