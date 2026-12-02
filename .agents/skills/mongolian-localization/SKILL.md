---
name: mongolian-localization
description: Audit and maintain TodOffice's Mongol bichig (mn-Mong) and Mongolian Cyrillic (mn-Cyrl) translations together during development, testing, or verification of user-facing changes, and during full translation audits.
---

# Mongolian localization

Compare both Mongolian editions across the repository at the start and end of work that affects user-facing text or in-app help. In ordinary work, fix gaps on the surfaces the task adds or changes and report the remaining backlog. In a requested full translation pass, work through the existing gaps as well. Respect read-only requests.

## Compare the inventories

Run this Bash block from the repository root and capture its JSON stdout in a scratch report. Read the counts first, then inspect the records for the affected surfaces. The checker scans English dictionary entries. Review inline labels, tooltips, accessible names, menu items, errors, and dynamic messages on the changed surfaces as well. In a full audit, extend that review across TodOffice-managed surfaces. Identify operating-system dialogs and vendor-owned menus separately when reporting coverage.

```bash
(
  report=$(mktemp "${TMPDIR:-/tmp}/todoffice-mongolian.XXXXXX") || exit 1
  trap 'rm -f -- "$report"' EXIT
  status=0
  npm run check:mongolian-coverage -- --json "$report" >&2 || status=$?
  if [ "$status" -gt 1 ] || [ ! -s "$report" ]; then
    echo "Mongolian coverage checker failed to produce a report (exit $status)." >&2
    exit 1
  fi
  node --input-type=module - "$report" "$status" <<'NODE'
import { readFileSync } from 'node:fs'

const [file, status] = process.argv.slice(2)
const { locales, dynamicTemplatesRequiringReview } = JSON.parse(readFileSync(file, 'utf8'))
const traditional = locales?.['mn-Mong']
const cyrillic = locales?.['mn-Cyrl']
if (![traditional, cyrillic].every(locale =>
  Array.isArray(locale?.missingMessages) && Array.isArray(locale?.invalidMessages),
) || !Array.isArray(dynamicTemplatesRequiringReview)) {
  throw new Error('Expected a coverage report for both Mongolian locales.')
}
const hasFindings = Boolean(
  traditional.missingMessages.length || cyrillic.missingMessages.length ||
  traditional.invalidMessages.length || cyrillic.invalidMessages.length ||
  dynamicTemplatesRequiringReview.length,
)
if (status !== (hasFindings ? '1' : '0')) {
  throw new Error('Coverage checker exit status disagrees with its report.')
}

const traditionalKeys = new Set(traditional.missingMessages.map(({ text }) => text))
const cyrillicKeys = new Set(cyrillic.missingMessages.map(({ text }) => text))
const missing = {
  both: traditional.missingMessages.filter(({ text }) => cyrillicKeys.has(text)),
  traditionalOnly: traditional.missingMessages.filter(({ text }) => !cyrillicKeys.has(text)),
  cyrillicOnly: cyrillic.missingMessages.filter(({ text }) => !traditionalKeys.has(text)),
}
console.log(JSON.stringify({
  counts: Object.fromEntries(Object.entries(missing).map(([group, rows]) => [group, rows.length])),
  missing,
  invalid: { 'mn-Mong': traditional.invalidMessages, 'mn-Cyrl': cyrillic.invalidMessages },
  dynamicTemplatesRequiringReview,
}, null, 2))
NODE
)
```

A checker exit of 1 with matching findings means the strict coverage check found work to do. The comparison can still produce a report. Use the exact English text and reported source locations, including case, whitespace, and punctuation. Approved invariant tokens are excluded per locale by the checker. A one-sided gap can correspond to an invariant token or an invalid mapping in the other locale, so check the effective lookup before using that edition for reference. The checker validates Cyrillic script and template tokens. Manually review traditional-script mappings for script, shaping controls, and template tokens.

## Fill the gaps

- Trace each message to its UI action and lookup. Use the existing draft catalogs in `packages/i18n/src/mongolian-ui-drafts.ts` for Mongol bichig and `packages/i18n/src/mongolian-cyrillic.ts` for Cyrillic. Respect the precedence in `packages/i18n/src/mongolian.ts` and keep source-backed entries and their provenance intact. Route new hard-coded UI text through the owning module's localization path and follow the repository's requirements for established locales.
- Use the English source and UI context to establish the meaning. Compare the other Mongolian edition for terminology, then write naturally in each script. Script conversion alone does not establish translation quality. Use familiar Cyrillic loanwords when a literal rendering is awkward. Use `Ашиглаж эхлэх` for the Getting started group and `Түргэн эхлүүлэх` for Quick start in the matching context. Mark uncertain wording for native-speaker review.
- Preserve interpolation placeholders, keyboard shortcuts, meaningful symbols, and necessary formatting. Keep technical names unchanged where appropriate. Count ordinary English fallback as missing.
- For help, use the registry topic ID to align the English, `mn-Mong`, and `mn-Cyrl` articles under `apps/shell/src/renderer/src/i18n/help/`. Compare group labels and topic titles in `help-titles.ts`, then check the corresponding Markdown files under `topics/` for missing text, headings, steps, tables, code, images, and `help://` destinations. Match instructions to the labels users see in each edition.

## Verify and report

- Rerun the comparison. Check that the targeted keys no longer fall back and that the change introduced no new gaps. Report both locales, the remaining gap counts by group, invalid mappings or dynamic messages, and any unverified areas. Keep a failed or unavailable scan visible in the result.
- Run `npm run check:help-langs`, the affected workspace tests, and the affected type checks for dictionary changes. The help check covers article presence, structure, and basic content signals. Review titles and translation meaning in context.
- Exercise the changed screens and help in a freshly built Electron app with both locales when available. Use the relevant `e2e/mongolian-*.spec.ts` or `e2e/interface-language-menu.spec.ts` checks. Confirm that traditional-script text shapes and flows top to bottom in left-to-right columns on vertical interfaces, and that Cyrillic labels display horizontally. Record automated checks, actual runtime checks, and native-speaker review separately. See [Mongolian support](../../../docs/mongolian-support.md) for the documented preview boundaries.
