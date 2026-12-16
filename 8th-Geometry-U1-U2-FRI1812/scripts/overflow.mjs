import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [360, 390, 768, 1366]) {
  const page = await b.newPage({ viewport: { width: w, height: 800 } });
  await page.goto('file:///home/user/sandbox/dist/index.html');
  await page.fill('input[placeholder="اكتب اسمك الكامل"]', 'اختبار');
  await page.click('text=ابدأ الاختبار');
  const bad = [];
  for (let q = 1; q <= 15; q++) {
    await page.click(`.qnav button[aria-label="السؤال ${q}"]`);
    await page.waitForTimeout(60);
    const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (o > 1) bad.push(`q${q}:+${o}`);
  }
  // type with symbol bar
  await page.click('.qnav button[aria-label="السؤال 1"]');
  const inp = page.locator('.part input.blank').nth(4); await inp.click(); await page.click('.symbar button:has-text("∥")');
  console.log(w, 'overflow:', bad.join(' ') || 'none', '| symbol inserted:', JSON.stringify(await inp.inputValue()), '| timer-like text:', await page.locator('text=/\\d+:\\d\\d/').count());
  await page.close();
}
await b.close();
