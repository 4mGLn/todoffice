# Playwright CLI reference

From the repository root, set `PWCLI="$PWD/.agents/skills/playwright/scripts/playwright_cli.sh"` as shown in the [skill](../SKILL.md). Use `"$PWCLI" --help` for the full command list or `"$PWCLI" <command> --help` for options.

| Task             | Commands                                                                           |
| ---------------- | ---------------------------------------------------------------------------------- |
| Open or navigate | `open <url>`, `goto <url>`, `go-back`, `go-forward`, `reload`                      |
| Inspect the page | `snapshot`, `snapshot <target>`                                                    |
| Interact         | `click <target>`, `fill <target> <text>`, `press <key>`, `select <target> <value>` |
| Switch tabs      | `tab-list`, `tab-new <url>`, `tab-select <index>`, `tab-close <index>`             |
| Capture evidence | `screenshot`, `console warning`, `requests`, `tracing-start`, `tracing-stop`       |
| End the session  | `close` for a launched browser, `detach` for an attached browser                   |

Pass `-s=<name>` before the command to select a session, or set `PLAYWRIGHT_CLI_SESSION` for the wrapper. An explicit session argument takes precedence.

```bash
"$PWCLI" -s=browser-check snapshot
"$PWCLI" -s=browser-check screenshot
```
