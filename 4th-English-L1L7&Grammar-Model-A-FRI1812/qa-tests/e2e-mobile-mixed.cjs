const fs = require('fs');
const path = require('path');
const { chromium } = require('/home/user/sandbox/node_modules/playwright');
const { QUESTIONS } = require('/tmp/exam.cjs');
const BASE = process.env.BASE || 'http://127.0.0.1:4183/';
const OUT = '/home/user/sandbox/qa-screens';
const results = []; let failures = 0;
function check(name, cond, detail) { const ok = !!cond; if (!ok) failures++; results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok ? '  → ' + String(detail).slice(0, 600) : ''}`); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  → ' + String(detail).slice(0, 600)}`); }
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();

async function gotoQuestion(page, number) {
  if (!(await page.locator('#question-map').isVisible())) await page.getByRole('button', { name: 'Show map', exact: true }).click();
  await page.locator(`button[aria-label^="Question ${number}:"]`).click();
  await page.waitForFunction((n) => document.querySelector('article.question-card')?.id === 'question-' + n, number);
}
async function answerBranch(page, qNum, bIndex, mode) {
  if (mode === 'skip') return;
  const q = QUESTIONS[qNum - 1]; const b = q.branches[bIndex]; const yes = mode === 'correct';
  const branch = page.locator('article.question-card section.branch-card').nth(bIndex);
  if (b.format === 'arabic-to-english' || b.format === 'fix') { let v = yes ? b.answer : 'zzz'; if (yes && b.id === 'Q05a') v = 'grandpa'; await branch.locator('input').fill(v); }
  else if (b.format === 'type-in') { await branch.locator('input.cloze-input').fill(yes ? b.answer : 'zzz'); }
  else if (b.format === 'choice') { await branch.getByRole('button', { name: yes ? b.answer : b.options.find((o) => o !== b.answer), exact: true }).click(); }
  else if (b.format === 'true-false') { await branch.getByRole('button', { name: yes ? b.answer : (b.answer === 'True' ? 'False' : 'True'), exact: true }).click(); }
  else if (b.format === 'order') { let t = b.answer.replace(/[.!?]+$/, '').split(/\s+/); if (!yes) t = [...t].reverse(); for (const token of t) await branch.getByRole('button', { name: token, exact: true }).click(); const left = await branch.locator('button.chip-btn').count(); if (left !== 0) throw new Error('chips left ' + b.id + '=' + left); }
}
const planner = (q, b) => { if (q <= 10) return 'correct'; if (q <= 18) return 'incorrect'; if (q === 19) return b === 2 ? 'skip' : 'correct'; return b === 2 ? 'skip' : 'incorrect'; };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce', acceptDownloads: true, locale: 'en-US' });
  await context.addInitScript(() => {
    window.__osc = 0;
    try { const Orig = window.AudioContext; if (Orig) window.AudioContext = class extends Orig { createOscillator() { window.__osc += 1; return super.createOscillator(); } }; } catch (e) {}
  });
  const page = await context.newPage();
  const errors = []; const dialogs = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('dialog', async (d) => { dialogs.push(d.type()); await d.dismiss(); });
  await page.goto(BASE, { waitUntil: 'load' });
  const overflow = async (label) => { const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })); check(`no horizontal overflow on ${label} at 390px`, o.sw <= o.iw + 1, JSON.stringify(o)); };
  await overflow('home');
  const h1Size = await page.locator('h1').evaluate((e) => getComputedStyle(e).fontSize);
  check('hero heading is large on mobile', parseFloat(h1Size) >= 40, h1Size);
  const ctaBox = await page.getByRole('button', { name: 'Start Exam', exact: true }).boundingBox();
  check('Start Exam button is at least 44px tall on mobile', ctaBox && ctaBox.height >= 44, JSON.stringify(ctaBox));
  await page.screenshot({ path: path.join(OUT, 'home-mobile.png'), fullPage: true });

  await page.getByRole('button', { name: 'Turn sounds off', exact: true }).click();
  await page.locator('#student-name').fill('Mobile Pupil');
  await page.getByRole('button', { name: 'Start Exam', exact: true }).click();
  await page.locator('article.question-card').waitFor();
  await page.waitForTimeout(200);
  check('start sound is silent while muted', (await page.evaluate(() => window.__osc)) === 0, await page.evaluate(() => window.__osc));
  check('mobile question map starts collapsed and the question is still fully usable', !(await page.locator('#question-map').isVisible()));
  check('question has 3 working answer parts on mobile', (await page.locator('article.question-card section.branch-card').count()) === 3);
  await overflow('exam');
  await page.screenshot({ path: path.join(OUT, 'exam-mobile.png') });
  await page.getByRole('button', { name: 'Show map', exact: true }).click();
  check('Show map expands a 20-question map on mobile', (await page.locator('.palette-btn').count()) === 20 && (await page.locator('#question-map').isVisible()));
  await page.screenshot({ path: path.join(OUT, 'exam-map-mobile.png') });

  for (const q of QUESTIONS) {
    await gotoQuestion(page, q.number);
    for (let bi = 0; bi < 3; bi++) { const m = planner(q.number, bi); if (m !== 'skip') await answerBranch(page, q.number, bi, m); }
  }
  const oscBefore = await page.evaluate(() => window.__osc);
  await page.getByLabel('Turn sounds on').click();
  await page.locator('aside').evaluate((e) => e.scrollIntoView({ block: 'start' })).catch(() => {});
  await page.screenshot({ path: path.join(OUT, 'exam-last-mobile.png') });
  await page.getByRole('button', { name: 'Submit Exam', exact: true }).last().click();
  await page.locator('h1').filter({ hasText: 'Well done, Mobile Pupil!' }).waitFor({ timeout: 6000 });
  check('mobile submit works and shows results immediately without a dialog', dialogs.length === 0, JSON.stringify(dialogs));
  check('submit sound plays after sound is switched back on', (await page.evaluate(() => window.__osc)) > oscBefore, `${oscBefore} → ${await page.evaluate(() => window.__osc)}`);
  const stats = await page.$$eval('.stat-card', (els) => Object.fromEntries(els.map((e) => [(e.querySelector('.stat-label')?.textContent || '').replace(/\s+/g, ' ').trim(), (e.querySelector('.stat-value')?.textContent || '').replace(/\s+/g, ' ').trim()])));
  check('mixed script scores 32 / 60', stats['Total score'] === '32 / 60', stats['Total score']);
  check('mixed script shows 53.3%', stats['Percentage'] === '53.3%', stats['Percentage']);
  check('mixed script shows 32 correct', stats['Correct answers'] === '32', stats['Correct answers']);
  check('mixed script shows 26 incorrect', stats['Incorrect answers'] === '26', stats['Incorrect answers']);
  check('mixed script shows 2 unanswered', stats['Unanswered parts'] === '2', stats['Unanswered parts']);
  check('mixed results: 32 correct / 26 incorrect / 2 unanswered branch pills', (await page.locator('.review-row .status-pill.correct').count()) === 32 && (await page.locator('.review-row .status-pill.incorrect').count()) === 26 && (await page.locator('.review-row .status-pill.unanswered').count()) === 2, `${await page.locator('.review-row .status-pill.correct').count()}/${await page.locator('.review-row .status-pill.incorrect').count()}/${await page.locator('.review-row .status-pill.unanswered').count()}`);
  const sums = await page.$$eval('a.q-summary', (els) => els.map((e) => (e.textContent || '').replace(/\s+/g, ' ').trim()));
  check('results summary lists 20 questions with correct per-question marks', sums.length === 20 && sums[0].includes('3 / 3') && sums[10].includes('0 / 3') && sums[18].includes('2 / 3') && sums[19].includes('0 / 3'), sums.slice(0, 2).join(' | ') + ' ... ' + sums[18] + ' | ' + sums[19]);
  const q19 = await page.locator('#review-Q19').innerText();
  check('partial credit: Q19 shows 2 / 3 with one unanswered part and explanations', /2 \/ 3/.test(norm(q19)) && q19.includes('Not answered') && q19.includes('Why this is the answer'), norm(q19).slice(0, 120));
  check('wrong answers are shown beside the correct answer in the review', (await page.locator('#review-Q12 .review-row').first().innerText()).includes('zzz'));
  await overflow('results');
  await page.locator('h1').filter({ hasText: 'Well done, Mobile Pupil!' }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(OUT, 'results-mobile.png') });
  await page.locator('#review-Q19').scrollIntoViewIfNeeded();
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, 'results-partial-mobile.png') });
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.getByRole('button', { name: /Download TXT Report/i }).click()]);
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  check('mixed TXT report uses UTF-8, includes the student name, partial marks and unanswered count', dl.suggestedFilename().includes('Mobile-Pupil') && txt.includes('Student Name: Mobile Pupil') && txt.includes('Total Score: 32 / 60') && txt.includes('Percentage: 53.3%') && txt.includes('Unanswered Parts: 2') && txt.includes('2 / 3') && txt.includes('Not answered'), dl.suggestedFilename());
  check('TXT report states the partial-credit rule and includes no timing lines', /partly correct question can earn 1 or 2/.test(txt) && !/\b(timer|countdown|elapsed|time remaining|stopwatch|duration)\b/i.test(txt));

  /* Teacher Area on mobile */
  await page.getByLabel('Open Teacher Area').click();
  await page.locator('#teacher-password').fill('somer173');
  await page.getByRole('button', { name: 'Enter Teacher Area', exact: true }).click();
  await page.locator('h1').filter({ hasText: 'Exam key, marking and results' }).waitFor();
  await overflow('Teacher Area (key)');
  check('Teacher Area opens on mobile with 20 key cards and 60 branches', (await page.locator('article.key-card').count()) === 20 && (await page.locator('.key-branch').count()) === 60);
  await page.screenshot({ path: path.join(OUT, 'teacher-mobile.png'), fullPage: false });
  await page.locator('#teacher-tab-attempts').click();
  await page.locator('#teacher-tab-attempts').scrollIntoViewIfNeeded();
  await overflow('Teacher Area (attempts)');
  check('student attempts are listed on mobile', (await page.locator('article.attempt-card').count()) === 1 && (await page.locator('article.attempt-card').innerText()).includes('Mobile Pupil'));
  await page.locator('article.attempt-card').screenshot({ path: path.join(OUT, 'teacher-attempt-mobile.png') });
  await page.locator('#teacher-tab-key').click();
  await page.locator('#key-Q04').scrollIntoViewIfNeeded();
  await page.locator('#key-Q04').screenshot({ path: path.join(OUT, 'teacher-key-Q04-mobile.png') });
  check('no console errors or page errors on mobile', errors.length === 0, JSON.stringify(errors.slice(0, 4)));
  await browser.close();

  /* PDF sanity (created by the desktop run) */
  const pdfPath = path.join(OUT, 'teacher-guide-print.pdf');
  if (fs.existsSync(pdfPath)) {
    const pdf = fs.readFileSync(pdfPath).toString('latin1');
    check('teacher guide PDF contains multiple pages', (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length >= 3, (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length);
  } else { check('teacher guide PDF exists', false, 'missing'); }

  fs.writeFileSync('/tmp/e2e_mobile_results.txt', results.join('\n'));
  console.log(`\n(TEST 2 MOBILE/MIXED) ${results.length - failures}/${results.length} checks passed; failures=${failures}`);
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error('TEST_CRASH', e); fs.writeFileSync('/tmp/e2e_mobile_results.txt', results.join('\n') + '\nCRASH: ' + e.stack); process.exit(2); });
