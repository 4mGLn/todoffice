import { expect, test, type Page } from '@playwright/test'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { buildBook } from '../apps/epub/tests/helpers/book'
import { closeAndSaveVideo, launchShell, waitForPageWithUrl } from './helpers'

const editors = [
  ['docs', 'newDoc', '.ProseMirror'],
  ['sheets', 'newSheet', '.sheet-main'],
  ['slides', 'newSlide', '.app-main'],
  ['pdf', 'newPdf', '.app-main'],
  ['markdown', 'newMarkdown', '.app-main'],
  ['html', 'newHtml', '.app-main'],
  ['mindmap', 'newMindmap', '.mm-stage'],
  ['hwp', 'newHwp', '.hwp-editor-host iframe'],
  ['diagram', 'newDiagram', '.dg-frame'],
] as const

async function capture(page: Page, name: string) {
  await expect(page.locator('html')).toHaveAttribute('lang', 'mn-Mong')
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  await page.screenshot({ path: test.info().outputPath(`${name}.png`), animations: 'disabled' })
}

async function expectHorizontalFooter(page: Page, selector: string) {
  const footer = page.locator(selector)
  await expect(footer).toBeVisible()
  await expect(footer).toHaveCSS('writing-mode', 'horizontal-tb')
  const box = await footer.boundingBox()
  expect(box!.height).toBeLessThanOrEqual(48)
  expect(box!.width).toBeGreaterThan(600)
}

test('Mongol bichig first launch and editor choices are visible', async () => {
  const run = 'mongolian-first-launch'
  const launched = await launchShell({
    lang: 'mn-Mong',
    settings: { aiFeatures: false, autoUpdateCheck: false },
    videoDir: run,
    recordVideo: false,
  })
  const { page } = launched
  try {
    await expect(page.locator('.onb-slide.active .onb-subtitle')).toBeVisible()
    await capture(page, 'first-launch')
    await page.locator('.onb-next').click()
    await expect(page.locator('.onb-slide.active .onb-pick')).toBeVisible()
    const stage = page.locator('.onb-stage')
    await expect
      .poll(() => stage.evaluate((element) => element.scrollWidth - element.clientWidth))
      .toBeLessThanOrEqual(1)
    const sheetToggle = page.locator('[data-item="sheets"]').getByRole('switch')
    await expect(sheetToggle).toBeInViewport()
    await expect(sheetToggle).toHaveAttribute('aria-checked', 'true')
    await sheetToggle.click()
    await expect(sheetToggle).toHaveAttribute('aria-checked', 'false')
    await sheetToggle.click()
    await capture(page, 'editor-choices')
  } finally {
    await closeAndSaveVideo(launched, run)
    await rm(launched.userDataDir, { recursive: true, force: true })
  }
})

test('Mongol bichig keeps each editor workspace visible at a compact width', async () => {
  const run = 'mongolian-workspaces'
  const launched = await launchShell({
    lang: 'mn-Mong',
    onboardingSeen: true,
    settings: { aiFeatures: false, autoUpdateCheck: false },
    videoDir: run,
    recordVideo: false,
  })
  const { app, page } = launched
  const scratch = test.info().outputPath()
  try {
    await mkdir(scratch, { recursive: true })
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1000, 840))
    for (const [kind, open, surface] of editors) {
      await test.step(kind, async () => {
        await page.evaluate(({ open, dir }) => window.aiOffice[open]({ dir }), {
          open,
          dir: scratch,
        })
        const editor = await waitForPageWithUrl(app, `/${kind}/`)
        await expect(editor.locator(surface).first()).toBeVisible()
        if (kind === 'hwp') await expect(editor.locator('.hwp-cover')).toHaveCount(0)
        if (kind === 'diagram') {
          await expect(
            editor.frameLocator('.dg-frame').locator('.geDiagramContainer'),
          ).toBeVisible()
          await expect(editor.locator('.dg-progress')).toHaveCount(0)
        }
        if (kind === 'mindmap') await expectHorizontalFooter(editor, '.mm-foot')
        if (kind === 'diagram') await expectHorizontalFooter(editor, '.dg-foot')
        if (['docs', 'sheets', 'slides', 'pdf', 'markdown', 'html'].includes(kind))
          await expectHorizontalFooter(editor, '.status-bar')
        if (kind === 'markdown' || kind === 'html' || kind === 'mindmap') {
          const saveAs = editor.locator('.qa-save-as')
          await expect(saveAs.locator('span')).toHaveCSS('writing-mode', 'vertical-lr')
          await expect
            .poll(() => saveAs.evaluate((element) => element.scrollWidth - element.clientWidth))
            .toBeLessThanOrEqual(1)
        }
        await capture(editor, kind)
      })
    }

    const epubPath = join(scratch, 'book.epub')
    await writeFile(epubPath, await buildBook())
    await page.evaluate((file) => window.aiOffice.openPath(file), epubPath)
    const epub = await waitForPageWithUrl(app, '/epub/')
    await expect(epub.locator('.epub-main')).toBeVisible()
    await expectHorizontalFooter(epub, '.epub-status')
    await capture(epub, 'epub')
  } finally {
    await closeAndSaveVideo(launched, run)
    await rm(launched.userDataDir, { recursive: true, force: true })
  }
})
