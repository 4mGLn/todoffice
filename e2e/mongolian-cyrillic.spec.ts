import { expect, test } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { htmlLang } from '@genoffice/i18n'
import { buildBook } from '../apps/epub/tests/helpers/book'
import { closeAndSaveVideo, launchShell, waitForPageWithUrl } from './helpers'

const editors = [
  ['docs', 'newDoc'],
  ['sheets', 'newSheet'],
  ['slides', 'newSlide'],
  ['pdf', 'newPdf'],
  ['markdown', 'newMarkdown'],
  ['html', 'newHtml'],
  ['mindmap', 'newMindmap'],
  ['hwp', 'newHwp'],
  ['diagram', 'newDiagram'],
] as const

test('first-run onboarding renders Mongolian Cyrillic', async () => {
  const run = 'mongolian-cyrillic-onboarding'
  const launched = await launchShell({
    lang: 'mn-Cyrl',
    settings: { aiFeatures: false, autoUpdateCheck: false },
    videoDir: run,
    recordVideo: false,
  })
  try {
    await expect(launched.page.getByText('TodOffice-д тавтай морил', { exact: true })).toBeVisible()
    await expect(launched.page.getByText('Нээлттэй эхийн оффисын программ')).toBeVisible()
  } finally {
    await closeAndSaveVideo(launched, run)
  }
})

test('the Cyrillic first-session guide names the controls in the built editor', async () => {
  const run = 'mongolian-cyrillic-first-steps'
  const launched = await launchShell({
    lang: 'mn-Cyrl',
    onboardingSeen: true,
    settings: { aiFeatures: false, autoUpdateCheck: false },
    videoDir: run,
    recordVideo: false,
  })
  const { app, page } = launched
  try {
    await page.evaluate(() => window.aiOffice.openHelp('first-steps'))
    const help = await waitForPageWithUrl(app, 'mode=help')
    const article = help.locator('.help-article')
    await expect(article).toHaveAttribute('lang', 'mn-Cyrl')
    await expect(article.getByRole('heading', { level: 1 })).toHaveText(
      'Дагаж хийж сурах: эхний хичээл',
    )
    await expect(article.locator('p').filter({ hasText: /^Шалгалт —/ })).toHaveCount(6)
    await expect(article.getByText('Бичвэрийн чиглэл', { exact: true })).toBeVisible()

    await page.evaluate(() => window.aiOffice.newDoc())
    const docs = await waitForPageWithUrl(app, '/docs/')
    await docs.getByRole('button', { name: 'Байршил', exact: true }).click()
    await expect(docs.getByRole('combobox', { name: 'Бичвэрийн чиглэл' })).toBeVisible()
  } finally {
    await closeAndSaveVideo(launched, run)
  }
})

test('Cyrillic language is applied when opening each editor from Home', async () => {
  const run = 'mongolian-cyrillic-editors'
  const launched = await launchShell({
    lang: 'mn-Cyrl',
    onboardingSeen: true,
    settings: { aiFeatures: false, autoUpdateCheck: false },
    videoDir: run,
    recordVideo: false,
  })
  const { app, page } = launched
  const scratch = test.info().outputPath()
  try {
    await mkdir(scratch, { recursive: true })
    await expect(page.getByText('AI баримт бичиг', { exact: true })).toBeVisible()
    for (const [kind, open] of editors) {
      await test.step(kind, async () => {
        await page.evaluate(({ open, dir }) => window.aiOffice[open]({ dir }), {
          open,
          dir: scratch,
        })
        const editor = await waitForPageWithUrl(app, `/${kind}/`)
        await expect(editor.locator('html')).toHaveAttribute('lang', htmlLang('mn-Cyrl'))
        if (kind === 'diagram') {
          await expect(editor.locator('.dg-frame')).toHaveAttribute('title', /Диаграм/i)
          const diagram = editor.frameLocator('.dg-frame')
          await expect(diagram.locator('html')).toHaveAttribute('lang', 'mn-Cyrl')
          await expect(
            diagram.locator('.geMenubar').getByText('Файл', { exact: true }),
          ).toBeVisible()
        } else if (kind === 'hwp') {
          await expect(editor.locator('.hwp-app')).toHaveAttribute('data-phase', 'ready')
          const studio = editor.frameLocator('.hwp-editor-host iframe')
          await expect(studio.locator('html')).toHaveAttribute('lang', 'mn-Cyrl')
          await expect(studio.getByText('Файл', { exact: true }).first()).toBeVisible()
        } else if (kind === 'sheets') {
          await expect(
            editor.locator('.ribbon-tabs').getByRole('button', { name: 'Нүүр', exact: true }),
          ).toBeVisible()
        } else {
          await expect(
            editor.getByRole('button', { name: /^Хадгалах(?:$| \()/ }).first(),
          ).toBeVisible()
        }
      })
    }

    const epubPath = join(scratch, 'book.epub')
    await writeFile(epubPath, await buildBook())
    await page.evaluate((file) => window.aiOffice.openPath(file), epubPath)
    const epub = await waitForPageWithUrl(app, '/epub/')
    await expect(epub.locator('html')).toHaveAttribute('lang', htmlLang('mn-Cyrl'))
    await expect(epub.getByRole('button', { name: 'Хадгалах', exact: true })).toBeVisible()
  } finally {
    await closeAndSaveVideo(launched, run)
  }
})
