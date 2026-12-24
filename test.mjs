import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync, mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createRequire } from 'node:module'
const online = process.argv.includes('--online')
const capture = process.argv.includes('--capture')
const temporary = mkdtempSync(join(tmpdir(), 'vm-check-'))
const shots = []
const name = 'rtl-shopping-cart'
const passed = []
let base = (process.env.PREVIEW_ORIGIN || 'https://ethanchen7vm.github.io') + '/' + name + '/'
const problems = new Set()
let child, browser
const test = (result, message) => {
  assert.ok(result, message)
  passed.push(message)
}
try {
  if (!online) {
    child = spawn(process.execPath, ['serve.mjs'], {
      env: { ...process.env, PORT: '0', DEMO_DB: join(temporary, 'check.sqlite') },
      stdio: ['ignore', 'pipe', 'inherit'],
    })
    base = await Promise.race([
      once(child.stdout, 'data').then(([x]) => String(x).trim()),
      once(child, 'exit').then(() => {
        throw Error('Preview unavailable')
      }),
    ])
  }
  const systemBrowser =
    process.env.CHROME_PATH ||
    [
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      '/usr/bin/chromium',
      '/usr/bin/google-chrome',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ].find((x) => existsSync(x))
  browser = await chromium.launch({ executablePath: systemBrowser, headless: true })
  const context = await browser.newContext({
    locale: 'en-US',
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
    acceptDownloads: true,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(online ? 30000 : 6500)
  // Cold loads on Pages may wait for multiple bundles. Keep action assertions independent.
  if (online) page.setDefaultNavigationTimeout(120000)
  page.on('pageerror', (error) => problems.add(error.message))
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().endsWith('/api'))
      problems.add(res.status() + ' ' + res.url())
  })
  const $ = (s) => page.locator(s)
  const click = (s) => $(s).click()
  const fill = (s, v) => $(s).fill(v)
  const txt = async (s) => (await $(s).innerText()).trim()
  const wait = async (s, part) =>
    page.waitForFunction(
      ([selector, text]) => document.querySelector(selector)?.textContent.includes(text),
      [s, part],
    )
  const visit = async (path = '') => {
    const response = await page.goto(base + path, { waitUntil: 'load' })
    assert.ok(response.ok(), String(response.status()) + ' ' + response.url())
    await $('h1').first().waitFor()
    await ready()
  }
  async function ready() {
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    })
  }
  const viewport = async (width, height = width < 600 ? 844 : 900) => {
    await page.setViewportSize({ width, height })
    await ready()
  }
  const fit = async () => {
    const spill = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    assert.equal(
      spill,
      0,
      'Unexpected horizontal overflow at ' + page.viewportSize().width + 'px ' + page.url(),
    )
  }
  const shot = async (label) => {
    await ready()
    if (!capture) return
    mkdirSync('evidence', { recursive: true })
    await page.screenshot({
      path: 'evidence/' + label + '.png',
      fullPage: !(await $('dialog[open]').count()),
      animations: 'disabled',
      caret: 'hide',
    })
    shots.push(label)
  }
  const widths = [320, 360, 390, 430, 768, 1024, 1440]
  async function layout(label) {
    for (const w of widths) {
      await viewport(w)
      await fit()
    }
    test(true, label + ' · no page overflow at ' + widths.join(', ') + ' CSS px')
  }
  await visit('?lang=en')
  await layout('English catalog')
  await shot('overview')
  assert.equal(
    await $('[data-study]').getAttribute('href'),
    'https://ethanchen7vm.github.io/ethanchen7vm/rtl-shopping-cart/',
  )
  await click('#lang')
  await layout('Arabic catalog')
  await shot('arabic')
  for (const w of [390, 1440]) {
    await viewport(w)
    for (const baseline of [true, false]) {
      await visit('?lang=en' + (baseline ? '&baseline=1' : ''))
      await $('.heart').first().click()
      await $('.add').first().click()
      await $('dialog').waitFor()
      assert.match(await txt('.total'), /3,437\.00/)
      if (!baseline && w === 1440) await shot('added')
      await page.keyboard.press('Escape')
      await $('dialog').waitFor({ state: 'hidden' })
      if (w === 1440)
        assert.equal(
          await $('.add')
            .first()
            .evaluate((e) => e === document.activeElement),
          true,
        )
      await click('#lang')
      await click('#bag')
      await $('dialog').waitFor()
      await fit()
      test(
        (await txt('.total')).includes(baseline ? '1,588.00' : '3,437.00'),
        'Cart after switch · ' +
          (baseline ? 'reproduced reset' : 'subtotal retained') +
          ' at ' +
          w,
      )
      if (w === 1440) await shot(baseline ? 'before' : 'after')
      if (!baseline) {
        if (w === 390) await shot('mobile')
        if (w === 1440) {
          await click('.full')
          await wait('dialog', 'للعرض')
          await shot('review')
          await click('.full')
        }
        test(
          (await $('.heart').first().getAttribute('aria-pressed')) === 'true',
          'Favorite retained at ' + w,
        )
        await $('.remove').first().click()
        test(
          (await txt('.total')).includes('1,588.00'),
          'Removing watch restores starting total at ' + w,
        )
        await click('.full')
        assert.ok((await txt('dialog')).includes('للعرض'))
        await page.keyboard.press('Escape')
        await $('.add').last().click()
        await $('[role=alert]').waitFor()
        assert.ok((await txt('#bag')).includes('2'))
      }
    }
  }

  await visit('?lang=en')
  await $('.add').first().click()
  for (let j = 0; j < 8; j++) await $('button[aria-label="Increase"]').first().click()
  assert.ok(await $('button[aria-label="Increase"]').first().isDisabled())
  test(
    (await txt('.total')).includes('18,229.00'),
    'Nine watches hit the quantity limit without losing the two original products',
  )
  await page.keyboard.press('Escape')
  await click('#reset')
  await click('#bag')
  assert.match(await txt('.total'), /1,588\.00/)

  const expectedLocale = (await $('html').getAttribute('lang')) === 'ar' ? 'ar/' : ''
  assert.equal(
    await $('[data-study]').getAttribute('href'),
    'https://ethanchen7vm.github.io/ethanchen7vm/' + expectedLocale + name + '/',
  )
  assert.equal(
    await $('[data-repo]').getAttribute('href'),
    'https://github.com/ethanchen7vm/' + name,
  )
  await fit()

  assert.deepEqual([...problems], [])
  const report = {
    project: name,
    mode: online ? 'published preview' : 'local build',
    browser: 'Chromium ' + browser.version(),
    node: process.version,
    checks: passed,
  }
  if (capture && !online)
    writeFileSync(
      'evidence/checks.json',
      JSON.stringify({ ...report, captures: shots }, null, 2) + '\n',
    )
  console.log(JSON.stringify(report, null, 2))
} finally {
  await browser?.close()
  if (child && child.exitCode === null) {
    const closed = once(child, 'exit')
    child.kill()
    await closed
  }
  rmSync(temporary, { recursive: true, force: true })
}
