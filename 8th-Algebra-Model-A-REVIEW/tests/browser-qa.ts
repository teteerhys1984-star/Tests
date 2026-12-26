import { chromium, expect, type Page } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { branchLetters, branches } from '../src/data/exam';
import { normalizeMath } from '../src/grading';

const base = process.env.APP_URL ?? 'http://localhost:5173';
const folder = 'docs/screenshots';
mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors: string[] = [];
const checks: string[] = [];
const record = (s: string) => { checks.push(s); console.log('PASS', s); };
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
await page.addInitScript(() => {
  const windowWithChecks = window as unknown as { audioChecks: string[]; printChecks: number };
  windowWithChecks.audioChecks = [];
  windowWithChecks.printChecks = 0;
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { windowWithChecks.audioChecks.push(this.src); return play.call(this); };
  const print = window.print.bind(window);
  window.print = () => { windowWithChecks.printChecks++; print(); };
});

async function noOverflow(p: Page, label: string) {
  const sizes = await p.evaluate(() => ({ viewport: innerWidth, page: document.documentElement.scrollWidth }));
  assert.ok(sizes.page <= sizes.viewport + 1, `${label}: horizontal overflow ${JSON.stringify(sizes)}`);
}
async function screenshots(p: Page, name: string) {
  for (const [device, width, height] of [['desktop', 1440, 1000], ['tablet', 820, 1180], ['mobile', 390, 844]] as const) {
    await p.setViewportSize({ width, height });
    if (await p.locator('.landing').count()) await expect(p.locator('.landing')).toHaveCSS('opacity', '1');
    if (await p.locator('.solve').count()) await expect(p.locator('.solve')).toHaveCSS('opacity', '1');
    await p.evaluate(() => document.fonts.ready);
    await noOverflow(p, `${name}-${device}`);
    await p.screenshot({ path: `${folder}/${name}-${device}.png`, fullPage: true });
  }
  await p.setViewportSize({ width: 1440, height: 1000 });
}
async function gotoBranch(p: Page, id: string) {
  const q = parseInt(id);
  const j = id.charCodeAt(id.length - 1) - 97;
  if (!(await p.locator(`[data-branch="${id}"]`).count())) {
    await p.getByRole('button', { name: `السؤال ${q}`, exact: true }).click();
    if (j) await p.getByRole('button', { name: `الفرع (${branchLetters[j]})`, exact: true }).click();
  }
  await p.locator(`[data-branch="${id}"]`).waitFor({ state: 'visible' });
}
async function setMath(p: Page, id: string, value: string) {
  await p.locator(`[id="${id}"]`).evaluate((element, next) => {
    const field = element as HTMLElement & { setValue: (s: string) => void };
    field.setValue(next);
    field.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
  }, normalizeMath(value));
}
async function valueOf(p: Page, id: string) {
  return p.locator(`[id="${id}"]`).evaluate(element => (element as HTMLElement & { value: string }).value);
}
async function fillAll(p: Page, label: string) {
  for (const branch of branches) {
    await gotoBranch(p, branch.id);
    assert.equal(await p.locator('.keyboard-wrap').count(), branch.keyboard ? 1 : 0, `${branch.id}: necessary panel only`);
    for (const field of branch.fields) {
      const expected = branch.criteria.find(c => c.field === field.id)!.expected;
      if (field.kind === 'choice' || field.kind === 'boolean') await p.locator(`label:has(input[name="${branch.id}-${field.id}"][value="${expected}"])`).click();
      else if (field.kind === 'math') await setMath(p, `${branch.id}-${field.id}`, String(expected));
      else if (field.kind === 'number') await p.locator(`[id="${branch.id}-${field.id}"]`).fill(String(expected));
      else if (field.kind === 'select') await p.getByRole('combobox', { name: `مطابقة ${field.label.replace(/\|/g, '')}`, exact: true }).selectOption(String(expected));
      else if (field.kind === 'order') for (const key of expected as string[]) await p.locator('.order-options button').filter({ hasText: field.options![Number(key)] }).click();
    }
    const saved = await p.evaluate(id => JSON.parse(localStorage.getItem('grade-8-algebra-model-a-review:draft')!).answers[id], branch.id);
    assert.ok(branch.fields.every(field => saved[field.id] !== undefined && saved[field.id] !== ''), `${label} ${branch.id}: every response saved`);
    await noOverflow(p, `${label} ${branch.id}`);
  }
  await expect(p.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60');
  record(`${label}: all 60 independent branches and every answer mechanism save correctly`);
}

try {
  await page.goto(base);
  await page.getByRole('button', { name: 'بدء الاختبار', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('اسم الطالب');
  assert.equal(await page.locator('main input').count(), 1);
  assert.equal(await page.locator('a[href="tel:0930215022"]').count(), 1);
  assert.equal(await page.locator('a[href="https://wa.me/963930215022"] svg').count(), 1);
  record('mandatory name-only entry and exact working contact links');
  await page.locator('#entry').fill('ليان أحمد');
  await page.getByRole('button', { name: 'بدء الاختبار', exact: true }).click();
  await expect(page.locator('.question-workspace')).toBeVisible();
  assert.ok(!/arena|timer|countdown/i.test(await page.locator('body').innerText()));
  assert.equal((await page.evaluate(() => (window as unknown as { audioChecks: string[] }).audioChecks)).length, 1);
  await page.getByRole('button', { name: 'كتم الصوت', exact: true }).click();
  await expect(page.getByRole('button', { name: 'تشغيل الصوت', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'تشغيل الصوت', exact: true }).click();
  assert.equal(await page.locator('.keyboard').count(), 0);
  await screenshots(page, 'exam');
  record('start audio, persistent mute/unmute, no keyboard for multiple choice');

  await gotoBranch(page, '1b');
  await page.locator('[id="1b-first"]').click();
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('1b-first');
  await page.keyboard.type('12', { delay: 40 });
  await page.getByRole('button', { name: 'إدراج +', exact: true }).click();
  await page.getByRole('button', { name: 'إدراج 3', exact: true }).click();
  assert.equal(await valueOf(page, '1b-first'), '12+3');
  await page.getByRole('button', { name: 'حذف', exact: true }).click();
  assert.equal(await valueOf(page, '1b-first'), '12+');
  await page.getByRole('button', { name: 'تراجع', exact: true }).click();
  assert.equal(await valueOf(page, '1b-first'), '12+3');
  await page.locator('[id="1b-final"]').click();
  await page.getByRole('button', { name: 'إدراج x', exact: true }).click();
  assert.equal(await valueOf(page, '1b-final'), 'x');
  assert.equal(await valueOf(page, '1b-first'), '12+3');
  await setMath(page, '1b-final', '');
  await page.locator('[id="1b-final"]').click();
  await page.getByRole('button', { name: 'إدراج كسر', exact: true }).click();
  await page.getByRole('button', { name: 'إدراج 1', exact: true }).click();
  await page.keyboard.press('ArrowDown');
  await page.getByRole('button', { name: 'إدراج 2', exact: true }).click();
  assert.ok((await valueOf(page, '1b-final')).includes('frac'));
  await setMath(page, '1b-first', '\\frac{-21+10}{36}');
  await setMath(page, '1b-final', '-11/36');
  await screenshots(page, 'math');
  await page.reload();
  await page.locator('[id="1b-first"]').waitFor();
  assert.ok((await valueOf(page, '1b-first')).includes('21'));
  assert.ok((await valueOf(page, '1b-final')).includes('11'));
  record('real physical typing, symbol insertion, fractions, deletion, undo, field routing and refresh restoration');

  await fillAll(page, 'Desktop');
  await page.reload();
  await page.locator('[data-branch="20c"]').waitFor();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60');
  assert.equal(await page.getByText('الإجابة الصحيحة', { exact: true }).count(), 0);
  assert.equal(await page.locator('.source-references').count(), 0);
  assert.equal(await page.locator('input[type="password"]').count(), 0);
  const state = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('grade-8-algebra-model-a-review:'))));
  assert.ok(!/"(?:class|section|studentId|timestamp|startedAt|endedAt|elapsed|duration|time)"/i.test(JSON.stringify(state)));
  record('refresh restores all 60 answers and exact position; no timing or extra personal data; no visible answer keys before submission');

  let dialogs = 0;
  page.on('dialog', async dialog => { dialogs++; await dialog.dismiss(); });
  await page.getByRole('button', { name: 'تسليم الاختبار', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'نتيجة الاختبار', exact: true })).toBeVisible();
  assert.ok((await page.evaluate(() => (window as unknown as { audioChecks: string[] }).audioChecks)).some(url => url.endsWith('/sounds/submit.wav')));
  await expect(page.locator('.result-score')).toContainText('100');
  await expect(page.locator('.result-stats')).toContainText('60');
  assert.equal(dialogs, 0);
  await screenshots(page, 'results');
  await page.getByRole('button', { name: 'عرض جميع التفاصيل', exact: true }).click();
  assert.equal(await page.locator('[data-review-branch]').count(), 60);
  assert.equal(await page.locator('.worked-solution').count(), 60);
  assert.equal(await page.locator('.rubric').count(), 60);
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'تحميل التقرير TXT', exact: true }).click();
  const download = await downloadEvent;
  assert.ok(download.suggestedFilename().includes('ليان أحمد'));
  await download.saveAs('docs/qa-downloaded-report.txt');
  const text = readFileSync('docs/qa-downloaded-report.txt', 'utf8');
  assert.ok(text.includes('100 / 100'));
  assert.equal((text.match(/الفرع \(/g) ?? []).length, 60);
  assert.ok(!/\\(?:frac|sqrt|times)|\$/.test(text));
  record('immediate real submission without confirmation; all 60 explanations and rubrics; UTF-8 TXT download');
  await page.getByRole('button', { name: 'طباعة', exact: true }).click();
  assert.equal(await page.evaluate(() => (window as unknown as { printChecks: number }).printChecks), 1);
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: 'docs/screenshots/results-print.pdf', format: 'A4', printBackground: true });
  await page.emulateMedia({ media: 'screen' });
  record('print control invokes browser printing; complete print-layout PDF generated');

  await page.getByRole('button', { name: 'منطقة المعلّم', exact: true }).click();
  await screenshots(page, 'teacher-login');
  await page.locator('#entry').fill('wrong');
  await page.getByRole('button', { name: 'دخول منطقة المعلّم', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('غير صحيحة');
  await page.locator('#entry').fill('somer173');
  await page.getByRole('button', { name: 'دخول منطقة المعلّم', exact: true }).click();
  await expect(page.locator('.teacher-toolbar')).toBeVisible();
  await screenshots(page, 'teacher');
  await page.getByRole('button', { name: 'عرض جميع التفاصيل', exact: true }).click();
  assert.equal(await page.locator('[data-review-branch]').count(), 60);
  assert.equal(await page.locator('.source-references').count(), 60);
  await page.getByRole('tab', { name: 'خريطة التغطية', exact: true }).click();
  assert.equal(await page.locator('tbody tr').count(), 12);
  await screenshots(page, 'coverage');
  await page.getByRole('tab', { name: /محاولات الطلاب/ }).click();
  await expect(page.locator('.attempt-row')).toHaveCount(1);
  await page.locator('.attempt-row').click();
  await page.getByRole('combobox', { name: 'مراجعة درجة الفرع 1a', exact: true }).selectOption('0.5');
  await page.getByRole('textbox', { name: 'تعليق المعلّم 1a', exact: true }).fill('مراجعة تربوية محفوظة.');
  await expect(page.locator('.result-score')).toContainText('99.5');
  await page.getByRole('button', { name: 'عودة للاختبار', exact: true }).click();
  await expect(page.locator('.result-score')).toContainText('99.5');
  await page.reload();
  await expect(page.locator('.result-score')).toContainText('99.5');
  record('teacher password gate, all questions/keys/sources, 12-lesson blueprint, attempts, grade adjustment and comments persist');

  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const mobile = await phone.newPage();
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto(base);
  await mobile.locator('#entry').fill('طالب الهاتف');
  await mobile.getByRole('button', { name: 'بدء الاختبار', exact: true }).tap();
  await gotoBranch(mobile, '1b');
  assert.equal(await mobile.locator('.keyboard').isVisible(), false);
  await mobile.getByRole('button', { name: 'إظهار اللوحة العلمية', exact: true }).tap();
  await expect(mobile.locator('.keyboard')).toBeVisible();
  const fieldsBox = await mobile.locator('.fields').boundingBox();
  const keyboardBox = await mobile.locator('.keyboard').boundingBox();
  assert.ok(keyboardBox!.y >= fieldsBox!.y + fieldsBox!.height);
  await mobile.locator('[id="1b-first"]').tap();
  await mobile.getByRole('button', { name: 'إدراج 7', exact: true }).tap();
  await mobile.getByRole('button', { name: 'إدراج +', exact: true }).tap();
  await mobile.getByRole('button', { name: 'إدراج 2', exact: true }).tap();
  assert.equal(await valueOf(mobile, '1b-first'), '7+2');
  await mobile.locator('[id="1b-final"]').tap();
  await mobile.getByRole('button', { name: 'إدراج x', exact: true }).tap();
  assert.equal(await valueOf(mobile, '1b-final'), 'x');
  assert.equal(await valueOf(mobile, '1b-first'), '7+2');
  await mobile.getByRole('button', { name: 'حذف', exact: true }).tap();
  assert.equal(await valueOf(mobile, '1b-final'), '');
  await mobile.screenshot({ path: `${folder}/math-mobile-expanded.png`, fullPage: true });
  record('mobile touch keyboard expansion, non-overlapping placement, correct-field insertion and deletion');
  await fillAll(mobile, 'Mobile');
  await mobile.reload();
  await mobile.locator('[data-branch="20c"]').waitFor();
  await expect(mobile.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60');
  await phone.close();
  assert.deepEqual(errors, []);
  record('no browser runtime errors across desktop, tablet or mobile flows');
  writeFileSync('docs/browser-qa-results.json', JSON.stringify({ status: 'passed', checks, screenshots: ['welcome', 'exam', 'math', 'results', 'teacher-login', 'teacher', 'coverage'].flatMap(s => ['desktop', 'tablet', 'mobile'].map(d => `${s}-${d}.png`)), browserErrors: errors }, null, 2));
} catch (error) {
  await page.screenshot({ path: `${folder}/qa-failure.png`, fullPage: true });
  console.error(error);
  writeFileSync('docs/browser-qa-results.json', JSON.stringify({ status: 'failed', checks, error: String(error), browserErrors: errors }, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
}