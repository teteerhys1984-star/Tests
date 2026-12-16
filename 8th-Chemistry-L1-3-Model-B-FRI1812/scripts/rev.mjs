import { chromium } from 'playwright'
import path from 'node:path'
const browser = await chromium.launch()
for (const [tag, w] of [['m', 390], ['d', 1100]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1.5 })
  const page = await ctx.newPage()
  await page.goto('file://' + path.resolve('dist/index.html'))
  await page.fill('#student-name', 'طالب')
  await page.click('button[type=submit]')
  for (let i = 1; i <= 12; i++) {
    const bs = page.locator('.branch')
    for (let b = 0; b < 3; b++) await bs.nth(b).locator('.opt').nth((i + b) % 4).click()
    if (i < 12) await page.click('.action-inner .btn-ghost:last-child')
  }
  await page.click('.btn-submit')
  await page.waitForSelector('.score-card')
  for (const id of ['q9b', 'q10a', 'q12b', 'q7b', 'q2c']) {
    await page.locator('.review #branch-' + id).screenshot({ path: `shots/rev-${tag}-${id}.png` })
  }
  await ctx.close()
}
await browser.close()
