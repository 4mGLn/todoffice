#!/usr/bin/env bash
set -euo pipefail

if ! command -v npx >/dev/null 2>&1; then
  echo 'Error: npx is required but not found on PATH.' >&2
  exit 1
fi

cli=(npx --yes --package @playwright/cli@0.1.22 playwright-cli)

for arg in "$@"; do
  case "$arg" in
    -s|-s=*|--session|--session=*)
      exec "${cli[@]}" "$@"
      ;;
  esac
done

if [[ -n "${PLAYWRIGHT_CLI_SESSION:-}" ]]; then
  cli+=("-s=$PLAYWRIGHT_CLI_SESSION")
fi

exec "${cli[@]}" "$@"
