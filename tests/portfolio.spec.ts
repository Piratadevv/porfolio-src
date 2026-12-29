import { existsSync, readdirSync } from 'node:fs'
import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { email } from '../src/data/profile'
import { projects } from '../src/data/projects'

async function load(page: Page) {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}
async function inspect(page: Page) {
  if (await page.locator('dialog').count())
    await expect(page.locator('dialog')).toHaveCSS('opacity', '1')
  if (await page.locator('.drawer-body').count())
    await expect(page.locator('.drawer-body')).toHaveCSS('opacity', '1')
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect
    .soft(
      audit.violations.map((issue) => [
        issue.id,
        issue.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
      ]),
    )
    .toEqual([])
}
async function fits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy()
}

test('Topology preview, six dossiers and simulated alerts', async ({ page }) => {
  await load(page)
  await page.getByText('Explore Topology').click()
  await expect(page).toHaveURL(/#projects/)
  const soc = page.locator('.node').first()
  await soc.hover()
  await expect(page.locator('.node-position.dim')).toHaveCount(5)
  await expect(page.locator('.selected .project-preview')).toContainText(projects[0].tags[0])
  await soc.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Execution' }).click()
  await expect(dialog.locator('.match')).toHaveCount(2)
  await dialog.getByRole('searchbox').fill('WIN-03')
  await expect(dialog.locator('.stream li')).toHaveCount(1)
  await expect(dialog.locator('.match')).toContainText('100202')
  for (const p of projects) {
    await expect(dialog.locator('h2')).toHaveText(p.title)
    await expect(dialog.locator('.architecture svg[role="img"]')).toBeVisible()
    for (const label of ['Problem', 'Approach', 'Architecture', 'Outcome'])
      await expect(dialog.getByRole('heading', { name: label })).toBeVisible()
    if (p !== projects.at(-1)) await dialog.locator('.next-project').click()
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(soc).toBeFocused()
})

test('Stack and archive open interactive project labs', async ({ page }) => {
  await load(page)
  await page.getByRole('button', { name: 'Stack', exact: true }).click()
  await expect(page.locator('.folder')).toHaveCount(6)
  await page.getByRole('button', { name: /ESP32 RF/ }).click()
  const dialog = page.getByRole('dialog')
  for (const [name, chip] of [
    ['2.4 GHz', 'nRF24L01'],
    ['BLE', 'ESP32'],
    ['433 MHz', 'CC1101'],
  ]) {
    await dialog.getByRole('button', { name, exact: true }).click()
    await expect(dialog.locator('.readout')).toContainText(chip)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.getByRole('button', { name: 'Archive', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(6)
  const lab = page.getByRole('button', { name: /NetFreex/ })
  await lab.hover()
  await expect(page.locator('.thumb')).toContainText('NetFreex')
  await lab.click()
  const homelab = dialog.getByRole('link', { name: 'Open NetFreex' })
  await expect(homelab).toHaveAttribute('href', 'https://data-container.tailb91adf.ts.net/')
  await expect(homelab).toHaveAttribute('rel', 'noopener noreferrer')
  const toggle = dialog.getByRole('switch')
  await toggle.click()
  await expect(dialog.locator('.readout')).toContainText('Blocked')
  await expect(dialog.locator('.readout')).toContainText('0 open')
  await toggle.click()
  await expect(dialog.locator('.readout')).toContainText('24 ms')
  await page.mouse.click(30, 240)
  await expect(dialog).toHaveCount(0)
})

test('Profile destinations and TryHackMe artwork', async ({ page }) => {
  await load(page)
  for (const [name, url] of Object.entries({
    GitHub: 'https://github.com/Piratadevv',
    LinkedIn: 'https://www.linkedin.com/in/abderrahmane-messaoudi/',
    TryHackMe: 'https://tryhackme.com/p/Piratazin',
  })) {
    for (const section of ['#about', '#contact']) {
      const link = page.locator(section).getByRole('link', { name, exact: true })
      await expect(link).toHaveAttribute('href', url)
      await expect(link).toHaveAttribute('target', '_blank')
    }
  }
  await expect(page.locator('.socials .thm-logo')).toHaveCount(2)
  await expect(page.locator('.achievement .thm-logo')).toHaveCount(1)
  await page.keyboard.press('Control+k')
  await page.getByRole('combobox').fill('TryHackMe')
  await expect(page.getByRole('option', { name: /TryHackMe/ }).locator('.thm-logo')).toBeVisible()
})

test('Keyboard palette, jumping, focus and clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await load(page)
  await page.keyboard.press('Control+k')
  const search = page.getByRole('combobox')
  await expect(search).toBeFocused()
  await search.fill('no results xxy')
  await expect(page.locator('.palette p')).toContainText('No results')
  await search.fill('wazuh')
  await search.press('Enter')
  await expect(page.locator('.drawer h2')).toHaveText(projects[0].title)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const button = page.getByRole('button', { name: 'Open command palette' })
  await button.click()
  await expect(search).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
  await page.keyboard.press('Meta+k')
  await expect(search).toBeFocused()
  await search.press('ArrowDown')
  await search.press('ArrowDown')
  await search.press('Enter')
  await expect(page).toHaveURL(/#skills/)
  await expect(page.locator('#skills')).toBeInViewport()
  await page.keyboard.press('Control+k')
  await search.fill('copy')
  await search.press('Enter')
  await expect(page.getByText('Email copied to clipboard')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email)
})

test('All three layouts fit small touch screens and tablet widths', async ({ browser }) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 375, height: 812 },
  })
  const page = await context.newPage()
  await load(page)
  await page.getByRole('button', { name: 'Open menu' }).tap()
  await page.getByRole('navigation', { name: 'Mobile' }).getByText('Projects').tap()
  await expect(page).toHaveURL(/#projects/)
  await expect(page.locator('.cluster')).toHaveCount(4)
  await page.locator('.node').first().tap()
  await expect(page.locator('.drawer')).toBeVisible()
  expect(await page.locator('.drawer').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy()
  await page.getByLabel('Close dossier').tap()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  for (const [view, item] of [
    ['Topology', '.node'],
    ['Stack', '.folder'],
    ['Archive', 'tbody tr'],
  ]) {
    await page.getByRole('button', { name: view, exact: true }).tap()
    await expect(page.locator(item)).toHaveCount(6)
    for (const width of [375, 390, 540, 768, 820, 900, 930, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      )
      await fits(page)
    }
    await page.setViewportSize({ width: 375, height: 812 })
  }
  await context.close()
})

for (const mode of ['dark', 'paper']) {
  test(`${mode} theme, reduced motion and WCAG checks`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await load(page)
    if (mode === 'paper') await page.getByRole('button', { name: /Switch to paper/ }).click()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode)
    await expect(page.locator('animateMotion, .signals')).toHaveCount(0)
    await expect(page.locator('.ambient')).toHaveCount(0)
    expect(await page.locator('html').evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe('auto')
    await inspect(page)
    for (const [view, selector] of [
      ['Stack', '.folder'],
      ['Archive', 'tbody tr'],
      ['Topology', '.node'],
    ]) {
      await page.getByRole('button', { name: view, exact: true }).click()
      await expect(page.locator(selector)).toHaveCount(6)
      await expect(page.locator('#projects > div').last()).toHaveCSS('opacity', '1')
      if (view !== 'Topology') await inspect(page)
    }
    await page.keyboard.press('Control+k')
    await expect(page.getByRole('combobox')).toBeFocused()
    await inspect(page)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.locator('.node').first().focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.drawer')).toBeVisible()
    await inspect(page)
  })
}

test('Logos stay monochrome in both themes, including hover and selection', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  for (const mode of ['dark', 'paper']) {
    if (mode === 'paper') await page.getByRole('button', { name: /Switch to paper/ }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode)
    const hovered = page.locator('#about .thm-logo')
    await hovered.hover()
    const logoColor = await page.locator('.logo svg').evaluate((svg) => getComputedStyle(svg).fill)
    await expect(hovered.locator('path').first()).toHaveCSS('fill', logoColor)
    await page.keyboard.press('Control+k')
    await page.getByRole('combobox').fill('TryHackMe')
    await expect(page.locator('[aria-selected="true"] .thm-logo')).toBeVisible()

    const marks = page.locator(
      '.logo svg, .socials svg, .project-glyph svg, .tile > svg, .achievement .thm-logo, .milestone-icon svg, .results svg:first-child',
    )
    const colors = await marks.evaluateAll((svgs) => {
      const paints = new Set<string>()
      for (const svg of svgs) {
        for (const shape of svg.querySelectorAll('path, rect, circle, line, polyline, polygon')) {
          const { fill, stroke } = getComputedStyle(shape)
          if (fill !== 'none') paints.add(fill)
          if (stroke !== 'none') paints.add(stroke)
        }
      }
      return [...paints]
    })
    expect(colors.length).toBeGreaterThan(0)
    for (const color of colors) expect(color).toMatch(/^rgb\((\d+), \1, \1\)$/)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
})

test('Internship radar keeps the dates visible with or without motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await load(page)
  const status = page.locator('.status')
  const animations = () =>
    status.evaluate((el) =>
      el.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName),
    )
  await expect.poll(animations).toContain('radar-sweep')
  await expect(status.locator('.status-radar')).toHaveAttribute('aria-hidden', 'true')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(animations).toEqual([])
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 812 })
    await expect(status).toBeInViewport({ ratio: 1 })
    await expect(status.locator('time')).toHaveAttribute('datetime', '2027-02')
    await expect(status.locator('time')).toHaveText('Feb 2027')
    await expect(status).toContainText('4–6 months')
  }
})

test('Dossiers show only their own images and return focus after zooming', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  const dir = 'src/assets/dossiers'
  const files = existsSync(dir) ? readdirSync(dir) : []
  for (const project of projects) {
    const images = (project.images ?? []).filter((image) =>
      files.some((file) => file.startsWith(image.key + '.') && /\.(png|jpe?g|webp|avif)$/.test(file)),
    )
    await page.locator('.node').filter({ hasText: project.shortTitle }).click()
    const drawer = page.locator('.drawer')
    await expect(drawer).toBeVisible()
    const open = drawer.locator('.gallery-open')
    await expect(open).toHaveCount(images.length ? 1 : 0)
    for (const image of images) {
      if (images.length > 1)
        await drawer.getByRole('button', { name: image.caption, exact: true }).click()
      await expect(open.locator('img')).toHaveAttribute('alt', image.alt)
      await open.locator('img').evaluate((img) => (img as HTMLImageElement).decode())
      await open.click()
      const viewer = page.getByRole('dialog', { name: 'Project image' })
      await expect(viewer).toBeVisible()
      await expect(viewer.locator('img')).toHaveAttribute('alt', image.alt)
      await viewer.getByRole('button', { name: 'Zoom in' }).click()
      await expect(viewer.locator('img')).toHaveClass('magnified')
      await viewer.getByRole('button', { name: 'Zoom out' }).click()
      if (images.length > 1) {
        await page.keyboard.press('ArrowRight')
        await expect(viewer.locator('img')).not.toHaveAttribute('alt', image.alt)
        await viewer.getByRole('button', { name: 'Previous image' }).click()
        await expect(viewer.locator('img')).toHaveAttribute('alt', image.alt)
      }
      await page.keyboard.press('Escape')
      await expect(open).toBeFocused()
    }
    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)
  }
})
