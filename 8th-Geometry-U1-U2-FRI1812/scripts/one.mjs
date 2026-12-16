import { chromium } from 'playwright';
const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1366, height: 900 } });
await page.goto('file:///home/user/sandbox/dist/index.html#/teacher');
await page.fill('input[type=password]', 'somer173'); await page.click('button:has-text("دخول")'); await page.waitForSelector('.tq');
const figs = page.locator('.tq').nth(0).locator('.figbox'); await figs.nth(0).screenshot({ path: '/home/user/sandbox/shots/q1fig2.png' });
const f7 = page.locator('.tq').nth(6).locator('.figbox'); await f7.nth(0).screenshot({ path: '/home/user/sandbox/shots/q7fig2.png' });
await b.close();
