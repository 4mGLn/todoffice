#!/usr/bin/env node
/** Strict source-wide preview inventory. English fallbacks are missing translations. */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const legacy = new Set(
  'zh en ja ko fr de es th id ru ar pt it pl cs nl ms he hi zh-TW vi tr'.split(' '),
)
const metadata = new Set([
  'HTML_LANGS',
  'AI_LANG_DIRECTIVES',
  'DATE_LOCALES',
  'LANGUAGE_NAMES',
  'AUTONYMS',
  'NUMFMT_LOCALES',
])
// These PDF dictionaries use standalone English seeds with per-locale overrides.
const standaloneEnglish = new Map([
  ['apps/pdf/src/renderer/i18n/cert-sign-strings.ts', 'certSignStrings'],
  ['apps/pdf/src/renderer/i18n/protect-strings.ts', 'protectStrings'],
])
const messages = new Map()
const derived = []
const localeIndex = process.argv.indexOf('--locale')
const selectedLocale = localeIndex === -1 ? undefined : process.argv[localeIndex + 1]
if (localeIndex !== -1 && !['mn-Cyrl', 'mn-Mong'].includes(selectedLocale))
  throw new Error('--locale requires mn-Cyrl or mn-Mong')

const key = (node) =>
  node?.name && (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name))
    ? node.name.text
    : undefined
const parse = (file) =>
  ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
function files(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? files(path.join(dir, e.name))
        : /\.(tsx?|m?js)$/.test(e.name)
          ? [path.join(dir, e.name)]
          : [],
    )
}
function collect(node, sf, file, declarations, seen = new Set()) {
  if (seen.has(node)) return
  seen.add(node)
  if (ts.isStringLiteralLike(node)) {
    const locations = messages.get(node.text) ?? new Set()
    locations.add(
      `${path.relative(root, file)}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`,
    )
    messages.set(node.text, locations)
  } else if (ts.isIdentifier(node)) {
    const initializer = declarations.get(node.text)
    if (initializer) collect(initializer, sf, file, declarations, seen)
  } else if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
    // A selector such as strings.en refers to one locale, not the full table.
    const base = ts.isIdentifier(node.expression) && declarations.get(node.expression.text)
    const name = ts.isPropertyAccessExpression(node)
      ? node.name.text
      : ts.isStringLiteralLike(node.argumentExpression)
        ? node.argumentExpression.text
        : undefined
    if (base && ts.isObjectLiteralExpression(base) && name) {
      const entry = base.properties.find((prop) => key(prop) === name)
      if (entry) collect(entry, sf, file, declarations, seen)
    }
  } else if (ts.isTemplateExpression(node)) {
    derived.push(
      `${path.relative(root, file)}:${sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1}`,
    )
  } else if (ts.isCallExpression(node) && node.expression.getText(sf) === 'format') {
    if (node.arguments[0]) collect(node.arguments[0], sf, file, declarations, seen)
  } else if (
    ts.isCallExpression(node) &&
    ts.isIdentifier(node.expression) &&
    node.expression.text.endsWith('StringsFor') &&
    node.arguments.length === 1 &&
    ts.isStringLiteralLike(node.arguments[0]) &&
    node.arguments[0].text === 'en'
  ) {
    const initializer = declarations.get(node.expression.text)
    if (initializer) collect(initializer, sf, file, declarations, seen)
  } else if (ts.isPropertyAssignment(node)) {
    collect(node.initializer, sf, file, declarations, seen)
  } else if (ts.isShorthandPropertyAssignment(node)) {
    collect(node.name, sf, file, declarations, seen)
  } else {
    ts.forEachChild(node, (child) => collect(child, sf, file, declarations, seen))
  }
}
for (const area of ['apps', 'packages'])
  for (const workspace of fs.readdirSync(path.join(root, area))) {
    const dir = path.join(root, area, workspace, 'src')
    if (!fs.existsSync(dir) || workspace === 'i18n') continue
    for (const file of files(dir)) {
      const sf = parse(file)
      const declarations = new Map()
      for (const stmt of sf.statements)
        if (ts.isVariableStatement(stmt))
          for (const decl of stmt.declarationList.declarations)
            if (decl.initializer && ts.isIdentifier(decl.name))
              declarations.set(decl.name.text, decl.initializer)
      const englishSeed = standaloneEnglish.get(path.relative(root, file).split(path.sep).join('/'))
      if (englishSeed) collect(declarations.get(englishSeed), sf, file, declarations)
      // English shard files export the source dictionary rather than a locale table.
      if (path.basename(file) === 'en.ts' && /(?:i18n|strings-)/.test(file)) {
        for (const initializer of declarations.values())
          collect(initializer, sf, file, declarations)
        continue
      }
      const visit = (node) => {
        if (ts.isObjectLiteralExpression(node)) {
          const names = node.properties.map(key)
          const parentName = ts.isVariableDeclaration(node.parent)
            ? node.parent.name.getText(sf)
            : undefined
          if (
            !metadata.has(parentName) &&
            names.includes('en') &&
            names.filter((n) => legacy.has(n)).length >= 8
          ) {
            const english = node.properties.find((p) => key(p) === 'en')
            if (english && ts.isPropertyAssignment(english))
              collect(english.initializer, sf, file, declarations)
            return
          }
        }
        ts.forEachChild(node, visit)
      }
      visit(sf)
    }
  }
const catalogs = {}
for (const filename of [
  'mongolian-sourced-catalogs.ts',
  'mongolian-ui-drafts.ts',
  'mongolian-cyrillic.ts',
]) {
  const catalogFile = parse(path.join(root, 'packages/i18n/src', filename))
  for (const stmt of catalogFile.statements)
    if (ts.isVariableStatement(stmt))
      for (const decl of stmt.declarationList.declarations) {
        if (!decl.initializer || !ts.isObjectLiteralExpression(decl.initializer)) continue
        catalogs[decl.name.getText(catalogFile)] = Object.fromEntries(
          decl.initializer.properties
            .filter(ts.isPropertyAssignment)
            .map((p) => [key(p), p.initializer.text]),
        )
      }
}
const sourcedTraditional = catalogs.TRADITIONAL_MESSAGES
const sourcedCyrillic = catalogs.CYRILLIC_MESSAGES
catalogs.TRADITIONAL_MESSAGES = { ...catalogs.DRAFT_TRADITIONAL_MESSAGES, ...sourcedTraditional }
catalogs.CYRILLIC_MESSAGES = { ...sourcedCyrillic, ...catalogs.DRAFT_CYRILLIC_MESSAGES }
const tokensFile = parse(path.join(root, 'packages/i18n/src/mongolian.ts'))
const unchangedTokens = new Map()
for (const stmt of tokensFile.statements)
  if (ts.isVariableStatement(stmt))
    for (const decl of stmt.declarationList.declarations) {
      if (['UNCHANGED_TOKENS', 'CYRILLIC_UNCHANGED_TOKENS'].includes(decl.name.getText(tokensFile)))
        unchangedTokens.set(
          decl.name.getText(tokensFile),
          new Set(decl.initializer.arguments[0].elements.map((e) => e.text)),
        )
    }
const source = [...messages.keys()]
  .filter((text) => !unchangedTokens.get('UNCHANGED_TOKENS').has(text))
  .sort()
const templateTokens =
  /\{\{\w+\}\}|\{\w+\}|[\u2318\u21e7\u2325\u2303]+[\w\u2190-\u2193]*|(?:Ctrl\+|Alt\+|Shift\+|Cmd\+)+[\w\u2190-\u2193]+/g
const tokens = (text) => (text.match(templateTokens) ?? []).sort().join('\n')
const report = {
  status: 'preview-incomplete',
  method:
    'English leaves in locale tables and English shards, including local constants and format templates',
  sourceMessages: source.length,
  dynamicTemplatesRequiringReview: [...new Set(derived)].sort(),
  locales: Object.fromEntries(
    [
      ['mn-Cyrl', 'CYRILLIC_MESSAGES'],
      ['mn-Mong', 'TRADITIONAL_MESSAGES'],
    ]
      .filter(([lang]) => !selectedLocale || selectedLocale === lang)
      .map(([lang, name]) => {
        const sourced = lang === 'mn-Cyrl' ? sourcedCyrillic : sourcedTraditional
        const catalog = catalogs[name]
        const localSource =
          lang === 'mn-Cyrl'
            ? source.filter((text) => !unchangedTokens.get('CYRILLIC_UNCHANGED_TOKENS').has(text))
            : source
        const missing = localSource.filter((text) => !Object.hasOwn(catalog, text))
        const invalid =
          lang === 'mn-Cyrl'
            ? localSource.filter(
                (text) =>
                  Object.hasOwn(catalog, text) &&
                  (typeof catalog[text] !== 'string' ||
                    !/\p{Script=Cyrillic}/u.test(catalog[text]) ||
                    tokens(text) !== tokens(catalog[text])),
              )
            : []
        return [
          lang,
          {
            catalogEntries: Object.keys(catalog).length,
            sourceMessages: localSource.length,
            unchangedTokens: source.length - localSource.length,
            sourceBackedMessages: localSource.filter(
              (text) => Object.hasOwn(sourced, text) && catalog[text] === sourced[text],
            ).length,
            draftMessages: localSource.filter(
              (text) => Object.hasOwn(catalog, text) && catalog[text] !== sourced[text],
            ).length,
            draftReview: 'native-review-required',
            translatedMessages: localSource.length - missing.length,
            missingMessages: missing.map((text) => ({
              text,
              locations: [...messages.get(text)].sort(),
            })),
            invalidMessages: invalid.map((text) => ({
              text,
              translation: catalog[text],
              locations: [...messages.get(text)].sort(),
            })),
          },
        ]
      }),
  ),
}
const outputIndex = process.argv.indexOf('--json')
if (outputIndex !== -1) {
  const target = process.argv[outputIndex + 1]
  if (!target) throw new Error('--json requires an output path')
  fs.writeFileSync(path.resolve(target), `${JSON.stringify(report, null, 2)}\n`)
}
for (const [lang, value] of Object.entries(report.locales))
  console.log(
    `${lang}: ${value.translatedMessages}/${value.sourceMessages} messages mapped (${value.draftMessages} drafts); ${value.missingMessages.length} missing; ${value.invalidMessages.length} invalid; ${report.dynamicTemplatesRequiringReview.length} dynamic templates require review`,
  )
if (
  Object.values(report.locales).some((v) => v.missingMessages.length || v.invalidMessages.length) ||
  report.dynamicTemplatesRequiringReview.length
)
  process.exitCode = 1
