import { chromium, expect, type Page } from '@playwright/test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { branches } from '../src/data/exam';
import type { Attempt } from '../src/types';

const base = process.env.APP_URL ?? 'http://localhost:5173';
const browser = await chromium.launch();
const checks: string[] = [];
const errors: string[] = [];
const external: string[] = [];
const perfect: Attempt = { id: 1, name: 'ليان أحمد', answers: Object.fromEntries(branches.map(b => [b.id, Object.fromEntries(b.criteria.map(c => [c.field, c.expected]))])), current: 0, submitted: true };
const note = (s: string) => { checks.push(s); console.log('PASS', s); };
async function fixture(attempt: Attempt | null, width = 1440, height = 1000, touch = false) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', request => { if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(base).origin) external.push(request.url()); });
  if (attempt) await page.addInitScript(a => { localStorage.setItem('grade-8-algebra-model-a-review:draft', JSON.stringify(a)); if (a.submitted) localStorage.setItem('grade-8-algebra-model-a-review:attempts', JSON.stringify([a])); }, attempt);
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  return { page, context };
}
async function mathSet(page: Page, value: string) {
  await page.locator('[id="1b-first"]').evaluate((element, s) => { const field = element as HTMLElement & { setValue: (v: string) => void }; field.setValue(s); field.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true })); }, value);
  await page.locator('[id="1b-first"]').click();
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('1b-first');
}
try {
  for (const [name, width, height] of [['desktop', 1440, 1000], ['tablet', 820, 1180], ['mobile', 390, 844], ['small-mobile', 320, 740]] as const) {
    const { page, context } = await fixture(null, width, height, width <= 390);
    await expect(page.locator('.art img')).toBeVisible();
    await expect(page.locator('.landing')).toHaveCSS('opacity', '1');
    await page.screenshot({ path: `docs/screenshots/welcome-${name}.png`, fullPage: true });
    assert.equal(await page.locator('.art img').getAttribute('src'), '/images/algebra-cover.webp');
    assert.ok(await page.locator('.art img').evaluate(e => (e as HTMLImageElement).naturalWidth > 1000));
    const metrics = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth, font: getComputedStyle(document.body).fontFamily }));
    assert.ok(metrics.scroll <= metrics.width + 1);
    assert.ok(metrics.font.includes('Cairo'));
    await context.close();
    const result = await fixture(perfect, width, height, width <= 390);
    await expect(result.page.locator('.result-score')).toContainText('100');
    await result.page.screenshot({ path: `docs/screenshots/results-${name}-viewport.png` });
    assert.ok(!/\$|\\(?:frac|sqrt|times)/.test(await result.page.locator('main').innerText()));
    assert.ok(await result.page.locator('.math-inline').evaluateAll(elements => elements.every(e => getComputedStyle(e).direction === 'ltr')));
    await result.page.getByRole('button', { name: 'منطقة المعلّم', exact: true }).click();
    await expect(result.page.locator('.landing')).toHaveCSS('opacity', '1');
    await result.page.screenshot({ path: `docs/screenshots/teacher-login-${name}.png`, fullPage: true });
    await result.page.locator('#entry').fill('somer173');
    await result.page.locator('.start').click();
    await result.page.locator('.teacher-toolbar').waitFor();
    await result.page.screenshot({ path: `docs/screenshots/teacher-${name}-viewport.png` });
    await result.context.close();
  }
  note('fresh desktop, tablet, mobile and 320px screenshots inspected for Cairo, image loading, LTR math, and horizontal overflow');

  const { page, context } = await fixture({ id: 1, name: 'فحص الكتابة', answers: {}, current: 1, submitted: false });
  await page.locator('[data-branch="1b"]').waitFor();
  await mathSet(page, 'x');
  await page.getByRole('tab', { name: 'الكسور والرموز', exact: true }).click();
  await page.getByRole('button', { name: 'إدراج قوة', exact: true }).click();
  await page.getByRole('tab', { name: 'الأعداد والعمليات', exact: true }).click();
  await page.getByRole('button', { name: 'إدراج 2', exact: true }).click();
  assert.ok((await page.locator('[id="1b-first"]').evaluate(e => (e as HTMLElement & { value: string }).value)).includes('x^2'));
  await mathSet(page, '');
  await page.getByRole('button', { name: 'إدراج جذر تربيعي', exact: true }).click();
  await page.getByRole('button', { name: 'إدراج 9', exact: true }).click();
  await page.getByRole('button', { name: 'تحريك لليمين', exact: true }).click();
  await page.getByRole('button', { name: 'إدراج +', exact: true }).click();
  await page.getByRole('button', { name: 'إدراج x', exact: true }).click();
  const root = await page.locator('[id="1b-first"]').evaluate(e => (e as HTMLElement & { value: string }).value);
  assert.ok(root.includes('sqrt') && root.includes('+x'));
  await mathSet(page, '12');
  await page.keyboard.press('End');
  await page.getByRole('button', { name: 'تحريك لليسار', exact: true }).click();
  await page.getByRole('button', { name: 'إدراج 3', exact: true }).click();
  assert.equal(await page.locator('[id="1b-first"]').evaluate(e => (e as HTMLElement & { value: string }).value), '132');
  await page.getByRole('button', { name: 'تحريك لليمين', exact: true }).click();
  await page.getByRole('button', { name: 'إدراج 4', exact: true }).click();
  assert.equal(await page.locator('[id="1b-first"]').evaluate(e => (e as HTMLElement & { value: string }).value), '1324');
  await page.getByRole('button', { name: 'السؤال 4', exact: true }).click();
  await page.locator('[id="4a-answer"]').fill('8');
  await page.getByRole('button', { name: 'تبديل إشارة الإجابة', exact: true }).click();
  await expect(page.locator('[id="4a-answer"]')).toHaveValue('-8');
  await page.getByRole('button', { name: 'تبديل إشارة الإجابة', exact: true }).click();
  await expect(page.locator('[id="4a-answer"]')).toHaveValue('8');
  await page.getByRole('button', { name: 'السؤال 3', exact: true }).click();
  assert.equal(await page.locator('.keyboard').count(), 0);
  note('powers, square roots, symbol tab switching, both cursor buttons and numeric sign toggle work; true/false has no writing panel');
  await context.close();

  const partial = await fixture({ id: 1, name: 'فحص الدرجة الجزئية', current: 1, answers: { '1b': { final: '-11/36' } }, submitted: false });
  await partial.page.getByRole('button', { name: 'تسليم الاختبار', exact: true }).first().click();
  await expect(partial.page.locator('.result-score')).toHaveText('1/ 100');
  assert.deepEqual(await partial.page.locator('.result-stats b').allTextContents(), ['0', '1', '59']);
  await partial.page.getByRole('button', { name: 'منطقة المعلّم', exact: true }).click();
  await partial.page.locator('#entry').fill('somer173');
  await partial.page.locator('.start').click();
  await partial.page.getByRole('tab', { name: 'نسخة للطباعة', exact: true }).click();
  await expect(partial.page.locator('.paper-view [data-question]')).toHaveCount(20);
  await expect(partial.page.locator('.paper-view [data-review-branch]')).toHaveCount(60);
  assert.equal(await partial.page.locator('.correct-answer').count(), 0);
  assert.equal(await partial.page.locator('.worked-solution').count(), 0);
  await partial.page.emulateMedia({ media: 'print' });
  await partial.page.pdf({ path: 'docs/screenshots/exam-paper-print.pdf', format: 'A4', printBackground: true });
  await partial.context.close();
  note('real partial submission shows 1/100 with 0 full, 1 partial, 59 blank; teacher printable exam has 20 questions and 60 branches without solutions');
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  note('no runtime errors or external network services in the tested flows');
  writeFileSync('docs/extra-browser-qa-results.json', JSON.stringify({ status: 'passed', checks, browserErrors: errors, externalRequests: external }, null, 2));
} catch (error) {
  console.error(error);
  writeFileSync('docs/extra-browser-qa-results.json', JSON.stringify({ status: 'failed', checks, error: String(error), browserErrors: errors, externalRequests: external }, null, 2));
  process.exitCode = 1;
} finally { await browser.close(); }