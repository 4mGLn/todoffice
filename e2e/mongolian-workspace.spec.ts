import { expect, test, type FrameLocator, type Page } from '@playwright/test'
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

async function expectFileMenuClickable(page: Page, name: string) {
  await page.locator('.ribbon-tab-file').click()
  const menu = page.locator('.file-menu')
  await expect(menu).toBeVisible()
  await expect(menu.locator('.file-menu-label').first()).toHaveCSS('writing-mode', 'vertical-lr')
  await expect(menu.locator('.file-menu-key').first()).toHaveCSS('writing-mode', 'horizontal-tb')
  const commands = await menu.locator('button:enabled').all()
  expect(commands.length).toBeGreaterThan(1)
  for (const command of commands) {
    await expect(command).toBeInViewport({ ratio: 1 })
    await command.click({ trial: true })
  }
  await capture(page, `${name}-file-menu`)
  await page.keyboard.press('Escape')
}

async function expectEmbeddedMongolianFont(frame: FrameLocator) {
  await expect
    .poll(() =>
      frame.locator('html').evaluate(async () => {
        const faces = await document.fonts.load('14px TodOfficeMongolian', 'ᠹᠠᠶᠢᠯ')
        return faces.some((face) => face.status === 'loaded')
      }),
    )
    .toBe(true)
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
    const currentSlide = page.locator('.onb-slide.active')
    await expect(currentSlide.locator('.onb-title')).toHaveText(/TodOffice \p{Script=Mongolian}/u)
    await expect(currentSlide.locator('.onb-subtitle')).toHaveText(/\p{Script=Mongolian}/u)
    await expect(currentSlide.locator('.onb-body')).toHaveCSS('writing-mode', 'vertical-lr')
    await expect(page.locator('.onb-next')).toHaveText(/\p{Script=Mongolian}/u)
    await capture(page, 'first-launch')
    // Jump from welcome without applying the editor choices or enabling AI.
    await page.locator('.onb-dot').nth(2).click()
    await expect(currentSlide).toHaveAttribute('data-step', 'connect')
    const paths = currentSlide.locator('.ai-sub-guide-path')
    await expect(paths).toHaveCount(3)
    for (const path of await paths.all()) {
      await expect(path.locator('.ai-sub-guide-path-title')).toHaveText(/\p{Script=Mongolian}/u)
      await expect(path.locator('.ai-sub-guide-path-body')).toHaveText(/\p{Script=Mongolian}/u)
    }
    await capture(page, 'onboarding-connect')
    await currentSlide.locator('.ai-sub-guide-path[data-path="free"]').click()
    await expect(currentSlide.locator('.free-ai-privacy')).toHaveText(/\p{Script=Mongolian}/u)
    await capture(page, 'onboarding-free')
    await page.locator('.onb-dot').first().click()
    await page.locator('.onb-next').click()
    await expect(currentSlide.locator('.onb-pick')).toBeVisible()
    await expect(currentSlide.locator('.onb-body')).toHaveText(/\p{Script=Mongolian}/u)
    const stage = page.locator('.onb-stage')
    await expect
      .poll(() => stage.evaluate((element) => element.scrollWidth - element.clientWidth))
      .toBeLessThanOrEqual(1)
    const sheetToggle = page.locator('[data-item="sheets"]').getByRole('switch')
    await expect(sheetToggle).toBeInViewport()
    const geometry = await currentSlide.locator('.ec-list .ec-row').evaluateAll((cards) =>
      cards.map((card) => {
        const label = card.querySelector('.ec-row-text')!.getBoundingClientRect()
        const control = card.querySelector('.ec-switch')!.getBoundingClientRect()
        return { box: card.getBoundingClientRect().height, gap: control.top - label.bottom }
      }),
    )
    for (const { box, gap } of geometry) {
      expect(box).toBe(geometry[0].box)
      expect(gap).toBeGreaterThanOrEqual(0)
    }
    await expect(sheetToggle).toHaveAttribute('aria-checked', 'true')
    await sheetToggle.click()
    await expect(sheetToggle).toHaveAttribute('aria-checked', 'false')
    await sheetToggle.click()
    await capture(page, 'editor-choices')
    await launched.app.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows()[0].setSize(760, 800),
    )
    await expect
      .poll(() => stage.evaluate((element) => element.scrollWidth - element.clientWidth))
      .toBeLessThanOrEqual(1)
    await capture(page, 'editor-choices-760')
    await page.locator('.ec-row-ai').getByRole('switch').click()
    await page.locator('.onb-next').click()
    await expect(currentSlide).toHaveAttribute('data-step', 'done')
    await expect(currentSlide.locator('.onb-subtitle')).toHaveText(/\p{Script=Mongolian}/u)
    await capture(page, 'onboarding-done')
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
        if (kind === 'hwp') {
          await expect(editor.locator('.hwp-app')).toHaveAttribute('data-phase', 'ready')
          const studio = editor.frameLocator('.hwp-editor-host iframe')
          await expect(studio.locator('html')).toHaveAttribute('lang', 'mn-Mong')
          await expect(studio.getByText('ᠹᠠᠶᠢᠯ', { exact: true }).first()).toBeVisible()
          await expectEmbeddedMongolianFont(studio)
        }
        if (kind === 'diagram') {
          const diagram = editor.frameLocator('.dg-frame')
          await expect(diagram.locator('.geDiagramContainer')).toBeVisible()
          await expect(
            diagram.locator('.geMenubar').getByText('ᠹᠠᠶᠢᠯ', { exact: true }),
          ).toBeVisible()
          await expectEmbeddedMongolianFont(diagram)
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
        if (kind === 'docs' || kind === 'slides') await expectFileMenuClickable(editor, kind)
        if (kind === 'html') {
          await app.evaluate(({ BrowserWindow }) =>
            BrowserWindow.getAllWindows()[0].setSize(760, 760),
          )
          const status = editor.locator('.status-bar')
          await expect(status.locator('.zoom-value')).toBeInViewport({ ratio: 1 })
          await status.locator('.zoom-btn').last().click()
          await expect(status.locator('.zoom-value')).not.toHaveText('100%')
          await expect
            .poll(() => editor.evaluate(() => document.documentElement.scrollWidth - innerWidth))
            .toBeLessThanOrEqual(1)
          await capture(editor, 'html-760-status')
          await app.evaluate(({ BrowserWindow }) =>
            BrowserWindow.getAllWindows()[0].setSize(1000, 840),
          )
        }
      })
    }

    const epubPath = join(scratch, 'book.epub')
    await writeFile(epubPath, await buildBook())
    await page.evaluate((file) => window.aiOffice.openPath(file), epubPath)
    const epub = await waitForPageWithUrl(app, '/epub/')
    await expect(epub.locator('.epub-main')).toBeVisible()
    await expectHorizontalFooter(epub, '.epub-status')
    await capture(epub, 'epub')
    await expectFileMenuClickable(epub, 'epub')
  } finally {
    await closeAndSaveVideo(launched, run)
    await rm(launched.userDataDir, { recursive: true, force: true })
  }
})
