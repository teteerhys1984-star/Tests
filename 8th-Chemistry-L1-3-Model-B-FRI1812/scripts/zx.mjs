import { chromium } from 'playwright'
import path from 'node:path'
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 700, height: 900 }, deviceScaleFactor: 2.5 })
const page = await ctx.newPage()
await page.goto('file://' + path.resolve('dist/index.html'))
await page.fill('#student-name', 'طالب'); await page.click('button[type=submit]')
for (let i = 0; i < 11; i++) await page.click('.action-inner .btn-ghost:last-child')
await page.click('.btn-submit'); await page.waitForSelector('.score-card')
await page.locator('.review #branch-q12b .explain p').screenshot({ path: 'shots/zx.png' })
await browser.close()
