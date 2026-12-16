import { chromium } from 'playwright'
import path from 'node:path'
const [,, sel, out, w='390', q='1', dpr='2'] = process.argv
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: +w, height: 900 }, deviceScaleFactor: +dpr })
const page = await ctx.newPage()
await page.goto('file://' + path.resolve('dist/index.html'))
await page.fill('#student-name', 'اختبار')
await page.click('button[type=submit]')
for (let i = 1; i < +q; i++) await page.click('.action-inner .btn-ghost:last-child')
await page.waitForTimeout(400)
await page.locator(sel).first().screenshot({ path: out })
await browser.close()
