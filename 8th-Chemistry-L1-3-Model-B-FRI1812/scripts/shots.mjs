import { chromium } from 'playwright'
import path from 'node:path'
const url = 'file://' + path.resolve('dist/index.html')
const browser = await chromium.launch()
const errors = []
async function run(tag, vp) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(tag + ' pageerror ' + e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(tag + ' console ' + m.text()) })
  await page.goto(url)
  await page.screenshot({ path: `/tmp/shots/${tag}-welcome.png`, fullPage: true })
  await page.fill('#student-name', 'سلمى أحمد')
  await page.click('button[type=submit]')
  for (let i = 1; i <= 12; i++) {
    await page.waitForSelector('.q-card')
    await page.waitForTimeout(350)
    await page.screenshot({ path: `/tmp/shots/${tag}-q${i}.png`, fullPage: true })
    if (i < 12) await page.click('.action-inner .btn-ghost:last-child')
  }
  await ctx.close()
}
await run('m', { width: 390, height: 844 })
await run('d', { width: 1280, height: 900 })
console.log(errors.join('\n') || 'no browser errors')
await browser.close()
