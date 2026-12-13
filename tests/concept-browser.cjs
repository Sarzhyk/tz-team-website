const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.env.TZ_BASE_URL || 'http://localhost:3000'
const widths = [
  [320, 568],
  [360, 780],
  [390, 844],
  [430, 932],
  [1440, 900],
]
async function check(browser, width, height, lang) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 768,
    hasTouch: width < 768,
    reducedMotion: 'reduce',
  })
  const errors = []
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const el = (s) => page.locator(s)
  const click = (s) => el(s).click()
  await page.goto(base + '/concept/' + (lang === 'uk' ? 'uk/' : ''))
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await el('html').getAttribute('lang'), lang)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
  const buttonA = await el('.cta .primary').boundingBox(),
    buttonB = await el('.cta .textLink').boundingBox()
  assert.ok(Math.abs(buttonA.width - buttonB.width) <= 1 && buttonA.height === buttonB.height)
  const plan = await el('.plan').boundingBox()
  assert.ok(plan.y + plan.height <= height)
  await click('#pins button:first-child')
  await el('.tip').waitFor()
  await page.keyboard.press('Escape')
  assert.equal(await el('.tip').count(), 0)
  await click('.hero .next')
  await el('.plan[data-room="1"]').waitFor()
  await click('.plan button:last-child')
  await el('.plan[data-room="2"]').waitFor()
  assert.ok((await el('#pins button').count()) > 0)
  await click('.hero .next')
  await el('.plan[data-room="0"]').waitFor()
  if (width < 768) {
    await click('#openMenu')
    await click('#menu a[href="#uslugi"]')
    assert.equal(await el('#menu').isVisible(), false)
  } else await click('header a[href="#uslugi"]')
  await page.waitForURL('**/#uslugi')
  await el('.service summary').last().click()
  assert.ok(await el('.service p').last().isVisible())
  await el('.compareView input').focus()
  await page.keyboard.press('End')
  assert.equal(await el('.compareView input').inputValue(), '100')
  await el('.compareView input').click({ position: { x: 62, y: 120 } })
  assert.ok(Number(await el('.compareView input').inputValue()) < 40)
  await el('.project').first().click()
  await el('#gallery[open] img').waitFor()
  for (let i = 0; i < 8; i++) {
    if (i === 3) await page.waitForFunction(() => document.querySelector('.stage video')?.readyState >= 2)
    else await page.waitForFunction(() => document.querySelector('.stage img')?.naturalWidth > 0)
    await click('#gallery .next')
  }
  await page.keyboard.press('Escape')
  assert.equal(await el('#gallery').isVisible(), false)
  await click('.about summary')
  await click('.about a[href="#kontakt"]')
  await page.waitForURL('**/#kontakt')
  assert.equal(await el('#kontakt .tel').getAttribute('href'), 'tel:+48732778433')
  await click('#privacyButton')
  await click('#privacy .closeDialog')
  await click('footer .round')
  await page.waitForURL('**/#top')
  await click('.lang summary')
  await click('.lang a[lang="' + (lang === 'uk' ? 'pl' : 'uk') + '"]')
  await page.waitForSelector('html[lang="' + (lang === 'uk' ? 'pl' : 'uk') + '"]')
  await click('.cta .primary')
  await page.waitForURL('**/#kalkulator')
  await click('#kalkulator .primary')
  await page.waitForURL('**/index.html#kalkulator')
  await el('#c27Kind').waitFor()
  assert.equal(await el('html').getAttribute('lang'), lang === 'uk' ? 'pl' : 'uk')
  assert.deepEqual(errors, [])
  console.log(lang, width, 'OK')
  await page.close()
}
;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
  try {
    for (const [width, height] of widths)
      await Promise.all(['pl', 'uk'].map((lang) => check(browser, width, height, lang)))
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
