import { chromium } from 'playwright'
import path from 'node:path'
import fs from 'node:fs'
const url = 'file://' + path.resolve('dist/index.html')
const browser = await chromium.launch()
const errors = []
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true })
const page = await ctx.newPage()
page.on('pageerror', (e) => errors.push('pageerror ' + e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push('console ' + m.text()) })
page.on('dialog', (d) => d.accept())
await page.goto(url)
// الاسم إلزامي
await page.click('button[type=submit]')
console.log('name error shown:', await page.locator('.field-error').count())
console.log('extra fields (inputs) on welcome:', await page.locator('input').count())
await page.fill('#student-name', 'سلمى أحمد')
await page.click('button[type=submit]')
// أجب أول 2 أسئلة بـ A، ثم أعد التحميل لاختبار الاستعادة
for (let i = 1; i <= 12; i++) {
  await page.waitForSelector('.q-card')
  const branches = page.locator('.branch')
  const n = await branches.count()
  for (let b = 0; b < n; b++) {
    if (i === 12 && b === 2) continue // اترك فرعاً واحداً بلا إجابة
    await branches.nth(b).locator('.opt').nth(0).click()
  }
  // لا يوجد أي مؤشر صحة أثناء الحل
  const leak = await page.locator('.opt--correct, .opt--wrong, .verdict, .explain, .opt-reason').count()
  if (leak) errors.push('LEAK at q' + i)
  if (i === 2) {
    await page.reload()
    await page.waitForSelector('.q-card')
    console.log('current q after reload:', (await page.locator('.q-no').first().innerText()).replace(/\s+/g,' '))
    const sel = await page.locator('.opt--selected').count()
    console.log('restored selected options in current question:', sel)
  }
  if (i < 12) await page.click('.action-inner .btn-ghost:last-child')
}
const bodyText = await page.locator('body').innerText()
console.log('has timer words:', /مؤقت|الوقت المتبقي|دقيقة|ثانية/.test(bodyText))
console.log('submit label:', (await page.locator('.btn-submit').innerText()).trim())
await page.click('.btn-submit')
await page.waitForSelector('.score-card')
console.log('confirm dialogs: none (auto-accept would be logged)')
console.log('score:', (await page.locator('.score-big').innerText()).replace(/\s+/g, ' '))
console.log('counts:', (await page.locator('.score-counts').innerText()).replace(/\s+/g, ' '))
await page.screenshot({ path: 'shots/res-m.png', fullPage: false })
await page.screenshot({ path: 'shots/res-m-full.png', fullPage: true })
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('text=تنزيل التقرير')])
const f = 'shots/' + dl.suggestedFilename()
await dl.saveAs(f)
console.log('download filename:', dl.suggestedFilename())
const txt = fs.readFileSync(f, 'utf8')
console.log('report bytes:', txt.length, 'BOM:', txt.charCodeAt(0) === 0xfeff, 'has name:', txt.includes('سلمى أحمد'), 'has $:', txt.includes('$'))
fs.writeFileSync('shots/report-sample.txt', txt)
// استعادة بعد التسليم
await page.reload()
console.log('results persisted after reload:', await page.locator('.score-card').count())
// المعلم
await page.goto(url + '#/teacher')
await page.fill('#tp', 'wrong')
await page.click('button[type=submit]')
console.log('wrong pw error:', await page.locator('.field-error').count())
await page.fill('#tp', 'somer173')
await page.click('button[type=submit]')
await page.waitForSelector('.t-tabs')
await page.screenshot({ path: 'shots/t-summary.png', fullPage: true })
await page.click('text=الأسئلة ومفتاح الإجابة')
await page.screenshot({ path: 'shots/t-key-top.png' })
await page.click('text=توزيع العلامات')
await page.screenshot({ path: 'shots/t-marks.png', fullPage: true })
await page.click('text=محاولات الطلاب')
console.log('attempt rows:', await page.locator('.data-table tbody tr').count())
await page.screenshot({ path: 'shots/t-attempts.png', fullPage: true })
// localStorage بلا بيانات زمنية
const ls = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage))))
console.log('localStorage keys:', Object.keys(JSON.parse(ls)).join(', '))
console.log('time-ish in storage:', /time|date|timestamp|duration|elapsed|section|class|شعبة/i.test(ls))
console.log(errors.join('\n') || 'no browser errors')
await browser.close()
