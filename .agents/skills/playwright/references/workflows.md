# Browser workflows

Set `PWCLI` to the absolute wrapper path as shown in the [skill](../SKILL.md). Start in a dedicated directory under `output/playwright/` so the CLI's snapshots, screenshots, and traces stay with the run. Use a distinct session for each concurrent check.

## Interact with a page

Open the target URL and take a snapshot. Use `fill`, `click`, or `press` with the refs from that snapshot. Use synthetic values for test forms. After submitting, opening a dialog, or changing tabs, take another snapshot to confirm what changed and obtain current refs.

## Diagnose a UI flow

Reproduce the interaction and inspect `console warning` and `requests` if relevant. If the cause is unclear, start a trace before reproducing the issue and stop it after capturing the failure. Prefer normal interaction commands. Use `eval` or `run-code` when you need an assertion or inspection the ordinary commands cannot express.

Use `--browser=chrome` with a local Chrome installation. If the wrapper reports a missing browser, follow the `install-browser` command printed in the error. Use `--headed` when you need a visible standalone browser and a display is available. Close the session you opened or detach from the session you attached to.
