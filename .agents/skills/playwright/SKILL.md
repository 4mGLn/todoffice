---
name: playwright
description: Automate real browsers from the terminal with Playwright CLI and verify TodOffice GUI flows using the repository's Electron checks and Playwright tests.
license: Apache-2.0
---

# Playwright

## Verify TodOffice

Run these from the repository root. Follow the [desktop GUI verification guide](../../../docs/gui-verification.md) for the build, the `playwright-cli` executable on `PATH`, Linux display setup, and native interaction limits.

```sh
npm run verify:gui -- --list
npm run verify:gui -- --case=home
npm run verify:gui -- --case=docs --screenshots
npm run test:e2e -- docs-mongolian-vertical
```

Use the focused checks for the existing Home and Docs flows. They launch the built app with AI disabled in a disposable profile and write `summary.json` and available screenshots under `output/playwright/`. Use the closest `test:e2e` spec for other Electron regressions. For AI-related scenarios, use existing stubs and follow the repository rules for real subscription tests.

## Drive a browser from the terminal

Use the [wrapper](scripts/playwright_cli.sh) with Bash and `npx`. It runs `@playwright/cli@0.1.22` and can install it into the npm cache on first use. From the repository root, save the wrapper path before entering an artifact directory.

```bash
PWCLI="$PWD/.agents/skills/playwright/scripts/playwright_cli.sh"
mkdir -p output/playwright/browser-check
cd output/playwright/browser-check
"$PWCLI" -s=browser-check open https://example.com --browser=chrome
"$PWCLI" -s=browser-check snapshot
```

Interact with the refs in the current snapshot. Take a fresh snapshot after navigation, opening or closing menus and dialogs, switching tabs, or seeing a stale ref. Capture evidence when useful and close the named session when done with `"$PWCLI" -s=browser-check close`.

- [CLI reference](references/cli.md) for commands and session selection.
- [Browser workflows](references/workflows.md) for form interactions, diagnostics and troubleshooting.
