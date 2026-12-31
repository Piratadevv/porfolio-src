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

test('Hero identity, Request CV and Stack as the default project view', async ({
  page,
  context,
}) => {
  await context.route('https://mail.google.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: 'Gmail compose stub' }),
  )
  await load(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Abderrahmane Messaoudi')
  await expect(page.locator('.hero-role')).toHaveText(
    'Cybersecurity Engineering Student | SOC & Network Security',
  )
  await expect(page.locator('.hero-intro')).toContainText(
    'Final-year Cybersecurity & Computer Engineering student in Agadir. I design SOC detection pipelines, hardened infrastructure, and hands-on security tools.',
  )
  await expect(page.locator('.status')).toContainText('Available for PFE Internship')
  await expect(page.locator('.status')).toContainText('Feb 2027')
  await expect(page.locator('.status')).toContainText('4–6 months')
  await expect(page.locator('.hero').getByRole('link', { name: 'View Projects' })).toHaveAttribute(
    'href',
    '#projects',
  )
  await expect(page.locator('.segmented button')).toHaveText([/Projects/, /Stack/, /Archive/])
  await expect(page.getByRole('button', { name: 'Stack', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('.folder')).toHaveCount(6)
  await expect(page.locator('.node')).toHaveCount(0)
  await expect(page.getByText('Download CV')).toHaveCount(0)
  const href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=CV%20Request`
  const request = page.locator('#contact').getByRole('link', { name: 'Request CV', exact: true })
  await expect(request).toHaveAttribute('href', href)
  await expect(request).toHaveAttribute('target', '_blank')
  await expect(request).toHaveAttribute('rel', 'noopener noreferrer')
  await expect(request.locator('.lucide-mail')).toBeVisible()
  const contactPopupPromise = page.waitForEvent('popup')
  await request.click()
  const contactPopup = await contactPopupPromise
  await contactPopup.waitForURL(href)
  await expect(contactPopup).toHaveURL(href)
  await contactPopup.close()
  await page.keyboard.press('Control+k')
  const command = page.getByRole('option', { name: /Request CV/ })
  await expect(command).toBeVisible()
  await expect(command.locator('.lucide-mail')).toBeVisible()
  await expect(page.getByRole('option', { name: /Download CV/ })).toHaveCount(0)
  const palettePopupPromise = page.waitForEvent('popup')
  await command.click()
  const palettePopup = await palettePopupPromise
  await palettePopup.waitForURL(href)
  await expect(palettePopup).toHaveURL(href)
  await palettePopup.close()
})

test('Projects preview, six dossiers and simulated alerts', async ({ page }) => {
  await load(page)
  await page.getByRole('link', { name: 'View Projects' }).click()
  await expect(page).toHaveURL(/#projects/)
  await page.getByRole('button', { name: 'Projects', exact: true }).click()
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
  await page.locator('.folder').filter({ hasText: 'ESP32 RF' }).click()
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
  const lab = page.locator('tbody').getByRole('button', { name: /NetFreex/ })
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

test('Hero terminal lists every project and opens dossiers from rows', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  const terminal = page.locator('.terminal')
  await expect(terminal.locator('.terminal-bar-title')).toHaveText(
    'abderrahmane@kali: ~/projects',
  )
  const prompt = terminal.locator('.terminal-prompt').first()
  await expect(prompt.locator('.terminal-prompt-line')).toHaveCount(2)
  await expect(prompt).toContainText('abderrahmane㉿kali')
  await expect(prompt).toContainText('~/projects')
  await expect(prompt).toContainText('ls -la')
  await expect(terminal.locator('.terminal-entry')).toHaveCount(1)
  await expect(terminal.locator('.terminal-row')).toHaveCount(projects.length)
  for (const [index, project] of projects.entries()) {
    const row = terminal.locator('.terminal-row').nth(index)
    await expect(row).toContainText(String(index + 1).padStart(2, '0'))
    await expect(row).toContainText(`${project.id}/`)
    await expect(row).toContainText(project.shortTitle)
    await expect(row).toContainText(project.domain)
  }
  for (const width of [375, 540, 800, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await expect(terminal).toBeVisible()
    expect(await terminal.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy()
    expect(
      await terminal.locator('.terminal-scroll').evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBeTruthy()
    await fits(page)
  }
  await page.setViewportSize({ width: 1440, height: 850 })
  const terminalBox = await terminal.boundingBox()
  const copyBox = await page.locator('.hero-copy').boundingBox()
  expect(terminalBox!.width).toBeGreaterThanOrEqual(634)
  expect(copyBox!.x + copyBox!.width).toBeLessThanOrEqual(terminalBox!.x)
  await page.setViewportSize({ width: 1366, height: 850 })
  const row = terminal.locator('.terminal-row').first()
  await row.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('h2')).toHaveText(projects[0].title)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(row).toBeFocused()
  const secondRow = terminal.locator('.terminal-row').nth(1)
  await secondRow.focus()
  await page.keyboard.press('Enter')
  await expect(dialog.locator('h2')).toHaveText(projects[1].title)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(secondRow).toBeFocused()
})

test('Hero terminal commands handle ls, help, clear and open', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await load(page)
  const terminal = page.locator('.terminal')
  const input = page.getByRole('textbox', { name: 'Terminal command' })
  await expect(input).toBeVisible()
  await input.fill('ls')
  await input.press('Enter')
  await expect(terminal.locator('.terminal-listing')).toHaveCount(2)
  await expect(terminal.locator('.terminal-listing').last().locator('.terminal-row')).toHaveCount(
    projects.length,
  )
  await expect(input).toHaveValue('')
  await expect(input).toBeFocused()
  const dialog = page.getByRole('dialog')
  await input.fill('open 2')
  await input.press('Enter')
  await expect(dialog.locator('h2')).toHaveText(projects[1].title)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(input).toBeFocused()
  await input.fill('open netfreex')
  await input.press('Enter')
  await expect(dialog.locator('h2')).toHaveText(projects[4].title)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await input.fill('open nope')
  await input.press('Enter')
  await expect(terminal.locator('.terminal-error').last()).toContainText('not found')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await input.fill('help')
  await input.press('Enter')
  await expect(terminal.locator('.terminal-result').last()).toContainText('open <name|index>')
  await expect(terminal.locator('.terminal-result').last()).toContainText('clear')
  await input.fill('clear')
  await input.press('Enter')
  await expect(terminal.locator('.terminal-entry')).toHaveCount(0)
  await expect(terminal.locator('.terminal-row')).toHaveCount(0)
  await input.fill('ls')
  await input.press('Enter')
  await expect(terminal.locator('.terminal-row')).toHaveCount(projects.length)
})

test('Ubuntu typography keeps GohuFont only on the hero title', async ({ page }) => {
  await load(page)
  await page.getByRole('button', { name: 'Stack', exact: true }).click()
  await expect(page.locator('.folder-title').first()).toBeVisible()
  const fonts = await page.evaluate(() => {
    const family = (selector: string) =>
      getComputedStyle(document.querySelector(selector)!).fontFamily
    return {
      body: getComputedStyle(document.body).fontFamily,
      hero: family('.hero h1'),
      section: family('#projects-title'),
      folder: family('.folder-title'),
      terminal: family('.terminal'),
      ready: document.fonts.check('16px "GohuFont 14"'),
    }
  })
  expect(fonts.body).toContain('Ubuntu')
  expect(fonts.hero).toContain('GohuFont')
  expect(fonts.section).toContain('Ubuntu')
  expect(fonts.folder).toContain('Ubuntu')
  expect(fonts.terminal).toContain('JetBrains Mono')
  expect(fonts.ready).toBe(true)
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
  await expect(page.locator('.folder')).toHaveCount(6)
  await page.getByRole('button', { name: 'Projects', exact: true }).tap()
  await expect(page.locator('.cluster')).toHaveCount(4)
  await page.locator('.node').first().tap()
  await expect(page.locator('.drawer')).toBeVisible()
  expect(await page.locator('.drawer').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy()
  await page.getByLabel('Close dossier').tap()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  for (const [view, item] of [
    ['Projects', '.node'],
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
      ['Projects', '.node'],
    ]) {
      await page.getByRole('button', { name: view, exact: true }).click()
      await expect(page.locator(selector)).toHaveCount(6)
      await expect(page.locator('#projects > div').last()).toHaveCSS('opacity', '1')
      if (view !== 'Projects') await inspect(page)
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

test('Internship availability keeps the dates visible', async ({ page }) => {
  await load(page)
  const status = page.locator('.status')
  await expect(status.locator('.status-radar')).toHaveCount(0)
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
  await page.getByRole('button', { name: 'Projects', exact: true }).click()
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
