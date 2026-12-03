import { rm } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { closeShell, launchShell, waitForPageWithUrl } from './helpers'

test('the Mongol bichig manual scrolls across upright Mongolian columns', async () => {
  const launched = await launchShell({
    lang: 'mn-Mong',
    onboardingSeen: true,
    settings: { aiFeatures: false },
    videoDir: 'mongolian-help',
    recordVideo: false,
  })
  try {
    await launched.page.evaluate(() => window.aiOffice.openHelp('first-steps'))
    const help = await waitForPageWithUrl(launched.app, 'mode=help')
    const reader = help.locator('.help-main')
    const article = help.locator('.help-article')
    const toc = help.locator('.help-toc-item')
    await expect(toc.nth(3)).toBeVisible()
    await expect(article).toHaveAttribute('lang', 'mn-Mong')
    await expect(article).toHaveCSS('writing-mode', 'vertical-lr')
    await expect(help.locator('.help-topic[aria-current="page"]')).toHaveCSS(
      'writing-mode',
      'vertical-lr',
    )
    await expect(help.locator('.help-search')).toHaveCSS('writing-mode', 'horizontal-tb')
    expect(
      await article.evaluate(async () => {
        await document.fonts.ready
        return [...document.fonts].some(
          (font) => font.family === 'Noto Sans Mongolian' && font.status === 'loaded',
        )
      }),
    ).toBe(true)

    const readingOffset = () => reader.evaluate((element) => element.scrollLeft)
    await reader.hover({ position: { x: 40, y: 60 } })
    await help.mouse.wheel(0, 300)
    await expect.poll(readingOffset).toBeGreaterThan(0)

    await toc.nth(3).click()
    const heading = article.locator('.ai-md-h2').nth(3)
    await expect.poll(readingOffset).toBeGreaterThan(300)
    await expect(heading).toBeInViewport()

    await launched.page.evaluate(() => window.aiOffice.setLanguage('en'))
    await expect(article).toHaveAttribute('lang', 'en')
    await expect(article).toHaveCSS('writing-mode', 'horizontal-tb')
    await expect.poll(readingOffset).toBe(0)
  } finally {
    await closeShell(launched.app)
    await rm(launched.userDataDir, { recursive: true, force: true })
  }
})
