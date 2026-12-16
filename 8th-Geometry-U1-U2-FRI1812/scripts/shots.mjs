import { chromium } from 'playwright';
const url = 'file:///home/user/sandbox/dist/index.html';
const b = await chromium.launch();
const errors = [];
for (const [name, vp] of [['d', { width: 1366, height: 900 }], ['m', { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp, locale: 'ar' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(name + ' ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(name + ' console: ' + m.text()); });
  await page.goto(url);
  await page.screenshot({ path: `/tmp/shots/${name}-start.png` });
  await page.fill('input[placeholder="اكتب اسمك الكامل"]', 'سارة أحمد');
  await page.click('text=ابدأ الاختبار');
  await page.waitForSelector('.qmain');
  await page.screenshot({ path: `/tmp/shots/${name}-q1.png`, fullPage: true });
  // fill some blanks of Q1
  const inputs = page.locator('.part input.blank');
  await inputs.nth(0).fill('ABC'); await inputs.nth(1).fill('M'); await inputs.nth(2).fill('N'); await inputs.nth(3).fill('المبرهنة الأولى');
  for (const q of [3, 5, 7, 8, 10, 11, 12, 15]) {
    await page.click(`.qnav button[aria-label="السؤال ${q}"]`);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `/tmp/shots/${name}-q${q}.png`, fullPage: true });
  }
  // board drawing in q12
  await page.click('.qnav button[aria-label="السؤال 12"]');
  const svg = page.locator('.boardsvg');
  await svg.scrollIntoViewIfNeeded();
  await page.click('.tool:has-text("نقطة")');
  const box = await svg.boundingBox();
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.click('.tool:has-text("مثلث")');
  for (const [fx, fy] of [[0.2, 0.8], [0.4, 0.8], [0.3, 0.6]]) await page.mouse.click(box.x + box.width * fx, box.y + box.height * fy);
  await page.screenshot({ path: `/tmp/shots/${name}-board.png` });
  await page.reload();
  await page.waitForSelector('.qmain');
  console.log(name, 'restored inputs after reload:', await page.locator('.part input.blank').first().inputValue(), '| q=', await page.locator('.qhead h2').innerText());
  await page.click('button:has-text("تسليم الاختبار") >> nth=0');
  await page.waitForSelector('.scorecard');
  await page.screenshot({ path: `/tmp/shots/${name}-results.png`, fullPage: true });
  await page.goto(url + '#/teacher');
  await page.fill('input[type=password]', 'somer173');
  await page.click('button:has-text("دخول")');
  await page.waitForSelector('.tq');
  await page.screenshot({ path: `/tmp/shots/${name}-teacher.png`, fullPage: false });
  await page.click('.tab:has-text("التوثيق")');
  await page.screenshot({ path: `/tmp/shots/${name}-qa.png`, fullPage: true });
  await ctx.close();
}
console.log('errors', errors);
await b.close();
