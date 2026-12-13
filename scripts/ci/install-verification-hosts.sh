#!/usr/bin/env bash
set -e

pnpm install --frozen-lockfile
npm install --prefix "$RUNNER_TEMP/toolkit-hosts" --no-package-lock --no-audit --no-fund \
  @anthropic-ai/claude-code@2.1.310 @openai/codex@0.163.0
echo "$RUNNER_TEMP/toolkit-hosts/node_modules/.bin" >> "$GITHUB_PATH"
