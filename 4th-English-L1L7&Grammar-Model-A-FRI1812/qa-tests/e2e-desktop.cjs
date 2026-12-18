const fs = require('fs');
const path = require('path');
const { chromium } = require('/home/user/sandbox/node_modules/playwright');
const { QUESTIONS } = require('/tmp/exam.cjs');
const BASE = process.env.BASE || 'http://127.0.0.1:4182/';
const OUT = '/home/user/sandbox/qa-screens';
const results = [];
let failures = 0;
function check(name, cond, detail) {
  const ok = !!cond;
  if (!ok) failures++;
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail !== undefined && (!ok || process.env.VERBOSE) ? '  → ' + String(detail).slice(0, 500) : ''}`);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  → ' + String(detail).slice(0, 600)}`);
}
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const ANSWER = {}; for (const q of QUESTIONS) for (const b of q.branches) ANSWER[b.id] = b.answer;

async function gotoQuestion(page, number) {
  await page.locator(`button[aria-label^="Question ${number}:"]`).click();
  await page.waitForFunction((n) => document.querySelector('article.question-card')?.id === 'question-' + n, number);
}

async function answerBranch(page, qNum, bIndex, mode) {
  const q = QUESTIONS[qNum - 1]; const b = q.branches[bIndex];
  if (mode === 'skip') return;
  const card = page.locator('article.question-card');
  const branch = card.locator('section.branch-card').nth(bIndex);
  const yes = mode === 'correct';
  if (b.format === 'arabic-to-english' || b.format === 'fix') {
    let val = yes ? b.answer : 'zzz';
    if (yes && b.id === 'Q05a') val = 'grandpa';
    if (yes && b.id === 'Q12a') val = 'Favorite Subject';
    await branch.locator('input').fill(val);
  } else if (b.format === 'type-in') {
    await branch.locator('input.cloze-input').fill(yes ? b.answer : 'zzz');
  } else if (b.format === 'choice') {
    const choice = yes ? b.answer : (b.options || []).find((o) => o !== b.answer);
    await branch.getByRole('button', { name: choice, exact: true }).click();
  } else if (b.format === 'true-false') {
    const choice = yes ? b.answer : (b.answer === 'True' ? 'False' : 'True');
    await branch.getByRole('button', { name: choice, exact: true }).click();
  } else if (b.format === 'order') {
    let tokens = b.answer.replace(/[.!?]+$/, '').split(/\s+/);
    if (!yes) tokens = [...tokens].reverse();
    for (const token of tokens) await branch.getByRole('button', { name: token, exact: true }).click();
    const remaining = await branch.locator('button.chip-btn').count();
    if (remaining !== 0) throw new Error('Order branch did not consume all chips: ' + b.id + ' remaining=' + remaining);
  }
}

async function runPlan(page, planner, { log = false } = {}) {
  for (const q of QUESTIONS) {
    const acts = q.branches.map((_, bi) => planner(q.number, bi));
    if (!acts.some((a) => a !== 'skip')) continue;
    await gotoQuestion(page, q.number);
    for (let bi = 0; bi < 3; bi++) {
      if (acts[bi] !== 'skip') await answerBranch(page, q.number, bi, acts[bi]);
    }
    if (log) process.stdout.write(`Q${q.number} `);
  }
  if (log) console.log('');
}

async function checkNoAnswerLeak(page) {
  const t = await page.locator('body').innerText();
  check('no correct-answer / explanation wording before submission', !/Correct answer|Why this is the answer|Explanation:|Answer key|Your score|Percentage|You scored/i.test(t), (t.match(/Correct answer|Why this is the answer|Explanation:|Answer key|Your score|Percentage|You scored/i) || [''])[0]);
  const reviewNodes = await page.locator('.review-row, .review-card, .answer-key-line, .explanation').count();
  check('no review/key elements in the DOM before submission', reviewNodes === 0, reviewNodes);
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true, locale: 'en-US' });
  await context.addInitScript(() => {
    window.__osc = 0;
    try {
      const Orig = window.AudioContext;
      if (Orig) {
        window.AudioContext = class extends Orig {
          createOscillator() { window.__osc += 1; return super.createOscillator(); }
        };
      }
    } catch (e) { window.__audioWrapError = String(e); }
  });
  const page = await context.newPage();
  const consoleErrors = []; const dialogs = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => consoleErrors.push('PAGEERROR ' + e.message));
  page.on('dialog', async (d) => { dialogs.push(d.type() + ':' + d.message()); await d.dismiss(); });
  await page.goto(BASE, { waitUntil: 'load' });

  /* ---------- HOME ---------- */
  check('title is "English Exam – Grade 4"', (await page.title()) === 'English Exam – Grade 4', await page.title());
  const homeInputs = await page.locator('input').count();
  check('exactly one input on the home page', homeInputs === 1, homeInputs);
  const fieldName = await page.locator('input').first().getAttribute('name');
  check('the only field is named studentName', fieldName === 'studentName', fieldName);
  const labels = await page.locator('label').allInnerTexts();
  check('field label is exactly "Student Name"', labels.length === 1 && norm(labels[0]) === 'Student Name', JSON.stringify(labels));
  const homeText = await page.locator('body').innerText();
  check('no Class / Section / Grade Group text on home', !/\b(Class|Section|Grade Group|Class Group)\b/.test(homeText));
  check('contact bar shows the required name and phone', homeText.includes('Engineer Somer Shaheen') && homeText.includes('Phone: 0930215022'));
  check('tel link is correct', (await page.locator('a[href^="tel:"]').first().getAttribute('href')) === 'tel:0930215022');
  check('WhatsApp link is correct', (await page.locator('a[href^="https://wa.me/"]').first().getAttribute('href')) === 'https://wa.me/963930215022');
  const waHasSvg = await page.locator('a[href^="https://wa.me/"]').first().locator('svg').count();
  const waText = norm(await page.locator('a[href^="https://wa.me/"]').first().innerText());
  check('WhatsApp control uses a real SVG icon and no emoji/text', waHasSvg === 1 && waText === '', `svg=${waHasSvg} text="${waText}"`);
  const waBox = await page.locator('a[href^="https://wa.me/"]').first().boundingBox();
  check('WhatsApp icon has a tappable size (>= 40px)', waBox && waBox.width >= 40 && waBox.height >= 40, JSON.stringify(waBox));
  check('footer comes after main content', await page.evaluate(() => { const f = document.querySelector('footer.contact-bar'); const m = document.querySelector('main'); return !!(f && m && (f.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_PRECEDING)); }));
  await page.screenshot({ path: path.join(OUT, 'home-desktop.png'), fullPage: true });

  await page.getByRole('button', { name: 'Start Exam', exact: true }).click();
  const alertText = norm(await page.getByRole('alert').first().innerText());
  check('starting without a name shows a validation message', /type your name/i.test(alertText), alertText);
  await page.locator('#student-name').fill('Yusuf QA');
  await page.getByRole('button', { name: 'Start Exam', exact: true }).click();
  await page.locator('article.question-card').waitFor();
  await page.waitForTimeout(250);

  /* ---------- EXAM ---------- */
  const oscAfterStart = await page.evaluate(() => window.__osc);
  check('locally generated start sound is played (oscillators > 0)', oscAfterStart > 0, oscAfterStart);
  check('20 palette buttons are shown', (await page.locator('.palette-btn').count()) === 20, await page.locator('.palette-btn').count());
  check('first question heading is neutral ("Question 1")', norm(await page.locator('article.question-card h2').innerText()) === 'Question 1', await page.locator('article.question-card h2').innerText());
  check('first question has exactly 3 branch cards', (await page.locator('article.question-card section.branch-card').count()) === 3, await page.locator('article.question-card section.branch-card').count());
  const examText0 = await page.locator('body').innerText();
  check('exam shows no category headings (Vocabulary / Reading / Grammar / Lesson)', !/\b(Vocabulary|Reading|Grammar|Lesson\s*\d|Lesson One|Unit \d)\b/i.test(examText0), (examText0.match(/\b(Vocabulary|Reading|Grammar|Lesson\s*\d|Unit \d)\b/i) || [''])[0]);
  check('no answer texts are displayed before submission (Q1 key absent)', !examText0.includes('good morning') && !examText0.includes('doctor'));
  check('no timer/countdown wording is shown', !/\b(timer|countdown|elapsed|time remaining|time left|stopwatch)\b/i.test(examText0));
  const arabic = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const out = []; let n;
    while ((n = walker.nextNode())) { if (/[\u0600-\u06FF]/.test(n.nodeValue || '')) out.push({ text: n.nodeValue.trim(), inArabicBox: !!n.parentElement?.closest('.arabic-word') }); }
    return out;
  });
  check('Arabic before submission appears only in the 3 Arabic vocabulary prompts of Q1', arabic.length === 3 && arabic.every((a) => a.inArabicBox), JSON.stringify(arabic));
  check('browser text direction is English (ltr)', (await page.locator('html').getAttribute('dir')) === null && (await page.locator('html').getAttribute('lang')) === 'en');
  await page.screenshot({ path: path.join(OUT, 'exam-desktop.png') });
  await checkNoAnswerLeak(page);

  /* progression & indicators */
  await page.locator('article.question-card section.branch-card').nth(1).locator('input').fill('friend');
  check('typing an answer marks that part "Answered"', (await page.locator('article.question-card .answered-chip').count()) === 1, await page.locator('article.question-card .answered-chip').count());
  check('progress counter updates (1 of 60)', /1 of 60 parts answered/.test(norm(await page.locator('aside').innerText())), norm(await page.locator('aside').innerText()).slice(0, 80));
  check('partly answered question is indicated in the map', (await page.locator('.palette-btn.is-partial').count()) === 1, await page.locator('.palette-btn.is-partial').count());

  /* autosave + refresh restoration */
  await page.reload({ waitUntil: 'load' });
  await page.locator('article.question-card').waitFor();
  check('refresh restores the exam view with the student name', /Well done so far, Yusuf QA/.test(norm(await page.locator('body').innerText())));
  check('refresh restores saved progress (1 of 60)', /1 of 60 parts answered/.test(norm(await page.locator('aside').innerText())));
  check('refresh restores the incomplete question as current (Q1)', (await page.locator('article.question-card').getAttribute('id')) === 'question-1');
  await page.locator('button[aria-label^="Question 1:"]').click();
  await page.waitForTimeout(100);
  check('saved typed answer is present after refresh', (await page.locator('article.question-card section.branch-card').nth(1).locator('input').inputValue()) === 'friend');

  /* Answer everything correctly, with a mid-way refresh */
  for (const q of QUESTIONS) {
    await gotoQuestion(page, q.number);
    let started = false;
    for (let bi = 0; bi < 3; bi++) {
      const b = q.branches[bi];
      const already = (await page.locator('article.question-card section.branch-card').nth(bi).locator('.answered-chip').count()) > 0;
      if (!already) { await answerBranch(page, q.number, bi, 'correct'); started = true; }
    }
    if (q.number === 3) {
      await page.reload({ waitUntil: 'load' });
      await page.locator('article.question-card').waitFor();
      check('mid-exam refresh restores all 9 answered parts', /9 of 60 parts answered/.test(norm(await page.locator('aside').innerText())), norm(await page.locator('aside').innerText()).slice(0, 80));
      check('mid-exam refresh lands on the first incomplete question (Q4)', (await page.locator('article.question-card').getAttribute('id')) === 'question-4', await page.locator('article.question-card').getAttribute('id'));
    }
  }
  check('progress reaches 60 of 60 parts answered', /60 of 60 parts answered/.test(norm(await page.locator('aside').innerText())), norm(await page.locator('aside').innerText()).slice(0, 80));
  check('all 20 map buttons show fully answered state', (await page.locator('.palette-btn.is-full').count()) === 20, await page.locator('.palette-btn.is-full').count());
  await gotoQuestion(page, 4);
  await page.screenshot({ path: path.join(OUT, 'exam-choice-desktop.png') });
  await gotoQuestion(page, 3);
  await page.screenshot({ path: path.join(OUT, 'exam-reading-desktop.png') });
  await checkNoAnswerLeak(page);
  const stored = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  const keys = Object.keys(stored).sort();
  check('localStorage holds only progress, attempts and mute preferences', JSON.stringify(keys) === JSON.stringify(['english-grade4-exam-attempts-v1', 'english-grade4-exam-progress-v1', 'english-grade4-muted-v1']), JSON.stringify(keys));
  const progressObj = JSON.parse(stored['english-grade4-exam-progress-v1']);
  check('saved progress has only name, answers, started, submitted', JSON.stringify(Object.keys(progressObj).sort()) === JSON.stringify(['answers', 'name', 'started', 'submitted']), JSON.stringify(Object.keys(progressObj)));
  check('saved data contains no timestamp-like numbers', !/\b1[6-9]\d{11}\b/.test(JSON.stringify(stored)));

  /* ---------- SUBMIT ---------- */
  const oscBeforeSubmit = await page.evaluate(() => window.__osc);
  await page.getByRole('button', { name: 'Submit Exam', exact: true }).first().click();
  await page.locator('h1').filter({ hasText: 'Well done, Yusuf QA!' }).waitFor({ timeout: 5000 });
  check('Submit Exam shows results immediately without any dialog', dialogs.length === 0, JSON.stringify(dialogs));
  check('submission sound is played (oscillators increase)', (await page.evaluate(() => window.__osc)) > oscBeforeSubmit, `${oscBeforeSubmit} → ${await page.evaluate(() => window.__osc)}`);
  const resultText = norm(await page.locator('body').innerText());
  check('results show student name', resultText.includes('Yusuf QA'));
  const stats = await page.$$eval('.stat-card', (els) => Object.fromEntries(els.map((e) => [(e.querySelector('.stat-label')?.textContent || '').replace(/\s+/g, ' ').trim(), (e.querySelector('.stat-value')?.textContent || '').replace(/\s+/g, ' ').trim()])));
  check('results show 60 / 60', stats['Total score'] === '60 / 60', stats['Total score']);
  check('results show 100%', stats['Percentage'] === '100%', stats['Percentage']);
  check('results show 60 correct', stats['Correct answers'] === '60', stats['Correct answers']);
  check('results show 0 incorrect', stats['Incorrect answers'] === '0', stats['Incorrect answers']);
  check('results show 0 unanswered', stats['Unanswered parts'] === '0', stats['Unanswered parts']);
  check('results list all 20 main questions in the summary', (await page.locator('a.q-summary').count()) === 20, await page.locator('a.q-summary').count());
  check('review contains all 20 questions', (await page.locator('section.review-card').count()) === 20, await page.locator('section.review-card').count());
  check('review contains all 60 branches', (await page.locator('.review-row').count()) === 60, await page.locator('.review-row').count());
  check('every branch shows a correct-answer line and an explanation', (await page.locator('.review-row .answer-value').count()) === 120 && (await page.locator('.review-row .explanation').count()) === 60, `${await page.locator('.review-row .answer-value').count()} answers / ${await page.locator('.review-row .explanation').count()} explanations`);
  check('all 60 branches are marked correct on the results page', (await page.locator('.review-row .status-pill.correct').count()) === 60, await page.locator('.review-row .status-pill.correct').count());
  check('student\'s submitted answers are shown', (await page.locator('.review-row').first().innerText()).includes('good morning'));
  check('results show no timing information', !/\b(timer|countdown|elapsed|time remaining|time left|stopwatch|duration)\b/i.test(resultText));
  check('results screen has an English-only interface (Arabic only as the 15 vocabulary prompts)', await page.evaluate(() => {
    const prompts = new Set(); const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const found = [];
    while ((n = walker.nextNode())) { const t = (n.nodeValue || '').trim(); if (/[\u0600-\u06FF]/.test(t)) found.push(t); }
    const allowedFragments = ['صباح الخير', 'صديق', 'طبيب', 'جد', 'نظارات', 'روتين يومي', 'صباح', 'مطبخ', 'شرفة', 'المادة المفضلة', 'مفيد', 'قرية', 'جزيرة', 'هواية', 'قلعة'];
    return found.every((t) => { const stripped = t.replace('Write the English word for the Arabic prompt: ', '').replace(/^Part [a-c]\. /, '').trim(); return allowedFragments.some((f) => stripped === f || stripped.endsWith(f)); });
  }));
  const dirs = await page.locator('section.review-card').first().evaluate((e) => e.getAttribute('dir'));
  check('review passages are marked as English (lang="en")', (await page.locator('.passage-card[lang="en"]').count()) >= 2, await page.locator('.passage-card[lang="en"]').count());
  await page.screenshot({ path: path.join(OUT, 'results-desktop.png') });
  const firstReview = page.locator('section.review-card').first();
  await firstReview.screenshot({ path: path.join(OUT, 'results-review-desktop.png') });

  /* ---------- TXT DOWNLOAD ---------- */
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 10000 }),
    page.getByRole('button', { name: /Download TXT Report/i }).click(),
  ]);
  const dlName = download.suggestedFilename();
  const dlPath = await download.path();
  const buf = fs.readFileSync(dlPath);
  const txt = buf.toString('utf8');
  check('TXT filename includes the student name and .txt', /Yusuf-QA/.test(dlName) && dlName.endsWith('.txt'), dlName);
  check('TXT report is valid UTF-8 and starts with a UTF-8 BOM', buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF && buf.toString('utf8').length > 1500, buf.slice(0, 3).toString('hex'));
  check('TXT report includes name, total score, percentage, correct, incorrect, unanswered', ['Student Name: Yusuf QA', 'Total Score: 60 / 60', 'Percentage: 100%', 'Correct Answers: 60', 'Incorrect Answers: 0', 'Unanswered Parts: 0'].every((s) => txt.includes(s)), txt.slice(0, 500));
  check('TXT report includes 20 question lines and 60 parts', (txt.match(/^Question \d+: \d+ \/ \d+$/gm) || []).length === 20 && (txt.match(/^  Part [abc] — /gm) || []).length === 60, `${(txt.match(/^Question \d+: \d+ \/ \d+$/gm) || []).length} / ${(txt.match(/^  Part [abc] — /gm) || []).length}`);
  check('TXT report includes explanations and no timing lines', (txt.match(/^    Explanation: /gm) || []).length === 60 && !/\b(timer|countdown|elapsed|time remaining|stopwatch|duration)\b/i.test(txt));
  fs.writeFileSync('/home/user/sandbox/qa-screens/Yusuf-QA-perfect-report.txt', txt.slice(1), 'utf8');

  /* ---------- refresh restores results; mute ---------- */
  await page.reload({ waitUntil: 'load' });
  await page.locator('h1').filter({ hasText: 'Well done, Yusuf QA!' }).waitFor();
  check('refresh after submission restores the results page', true);
  await page.getByRole('button', { name: 'Turn sounds off', exact: true }).click();
  check('mute control switches to muted state', (await page.getByRole('button', { name: 'Turn sounds on', exact: true }).getAttribute('aria-pressed')) === 'true');
  await page.reload({ waitUntil: 'load' });
  await page.locator('h1').filter({ hasText: 'Well done, Yusuf QA!' }).waitFor();
  check('mute preference survives a refresh', (await page.getByRole('button', { name: 'Turn sounds on', exact: true }).count()) === 1);
  await page.getByRole('button', { name: 'Turn sounds on', exact: true }).click();
  check('sound can be switched back on', (await page.getByRole('button', { name: 'Turn sounds off', exact: true }).count()) === 1);

  /* ---------- new exam ---------- */
  await page.getByRole('button', { name: /Start a New Exam/i }).click();
  await page.locator('#student-name').waitFor();
  check('Start a New Exam returns to the start page with the name kept', (await page.locator('#student-name').inputValue()) === 'Yusuf QA');
  const savedAfterNew = await page.evaluate(() => JSON.parse(localStorage.getItem('english-grade4-exam-progress-v1')));
  check('a new exam clears all answers but keeps earlier attempts', Object.keys(savedAfterNew.answers).length === 0 && savedAfterNew.submitted === false && (await page.evaluate(() => JSON.parse(localStorage.getItem('english-grade4-exam-attempts-v1')).length)) === 1, JSON.stringify(savedAfterNew).slice(0, 160));

  /* ---------- TEACHER AREA ---------- */
  await page.getByLabel('Open Teacher Area').click();
  await page.getByRole('dialog').waitFor();
  check('Teacher Area opens its own password dialog', true);
  await page.locator('#teacher-password').fill('wrong-pass');
  await page.getByRole('button', { name: 'Enter Teacher Area', exact: true }).click();
  check('a wrong password is rejected with a message', /not correct/i.test(norm(await page.getByRole('alert').first().innerText())));
  check('the dialog stays open after a wrong password', (await page.getByRole('dialog').count()) === 1);
  await page.locator('#teacher-password').fill('somer173');
  await page.getByRole('button', { name: 'Enter Teacher Area', exact: true }).click();
  await page.locator('h1').filter({ hasText: 'Exam key, marking and results' }).waitFor();
  check('the default password somer173 opens the Teacher Area', true);
  const teacherText = norm(await page.locator('body').innerText());
  check('teacher view shows all 20 key cards', (await page.locator('article.key-card').count()) === 20, await page.locator('article.key-card').count());
  check('teacher view shows all 60 key branches', (await page.locator('.key-branch').count()) === 60, await page.locator('.key-branch').count());
  check('teacher view shows the answer key, explanations, marking criteria and partial-credit rule', /Answer key:/.test(teacherText) && /Why this is the answer/.test(teacherText) && /partial credit/i.test(teacherText) && /1 mark/i.test(teacherText));
  check('teacher view cites both repositories with file paths', teacherText.includes('github.com/jakm92331-debug/English-Curriculum-SY') && teacherText.includes('github.com/johntaylorjt8870-cell/English-Course') && teacherText.includes('grade4Lesson1.ts') && teacherText.includes('src/lessons/lesson*/data.ts'));
  check('curriculum and grammar questions are distinguished for the teacher', (await page.locator('.badge-curriculum').count()) === 10 && (await page.locator('.badge-grammar').count()) >= 10, `${await page.locator('.badge-curriculum').count()} curriculum / ${await page.locator('.badge-grammar').count()}`);
  check('every key branch has a source reference with file path and link', (await page.locator('.key-branch .source-ref').count()) === 60 && (await page.locator('.key-branch .source-ref a.source-link').count()) === 60, `${await page.locator('.key-branch .source-ref').count()} / ${await page.locator('.key-branch .source-ref a.source-link').count()}`);
  check('grammar lesson usage table lists all 12 specified lessons', JSON.stringify(await page.locator('.data-table').first().locator('tbody tr td:first-child').allInnerTexts()).includes('Lesson 22') && (await page.locator('.data-table').first().locator('tbody tr').count()) === 12, await page.locator('.data-table').first().locator('tbody tr').count());
  check('teacher view has no student personal-information fields', (await page.locator('input, select, textarea').count()) === 0, await page.locator('input, select, textarea').count());
  check('teacher text has no Class / Section / Grade Group field', !/\b(Class|Section|Grade Group)\b/.test(teacherText));
  const leaked = /khalil|\bsara\b/i.exec(teacherText);
  check('prohibited names do not appear in the teacher view', leaked === null, leaked && leaked[0]);
  await page.locator('#teacher-tab-key').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(OUT, 'teacher-desktop.png') });
  await page.locator('#key-Q16').scrollIntoViewIfNeeded();
  await page.locator('#key-Q16').screenshot({ path: path.join(OUT, 'teacher-key-Q16-desktop.png') });

  await page.locator('#teacher-tab-attempts').click();
  check('student attempts tab lists exactly the saved attempt', (await page.locator('article.attempt-card').count()) === 1 && (await page.locator('article.attempt-card').first().innerText()).includes('Yusuf QA'), await page.locator('article.attempt-card').count());
  const attemptText = norm(await page.locator('article.attempt-card').first().innerText());
  check('attempt shows the score and the full subject breakdown', attemptText.includes('Score 60 / 60') && attemptText.includes('100%') && attemptText.includes('Correct 60'));
  await page.locator('article.attempt-card details summary').first().click();
  check('expanded attempt shows 60 reviewed branches', (await page.locator('article.attempt-card .review-row').count()) === 60, await page.locator('article.attempt-card .review-row').count());
  await page.locator('#teacher-tab-attempts').scrollIntoViewIfNeeded();

  /* print capturing: replace window.print to capture the print DOM synchronously */
  await page.evaluate(() => {
    window.__printCalls = [];
    window.print = function () {
      const root = document.getElementById('print-root');
      window.__printCalls.push({ html: root ? root.innerHTML : '', css: Array.from(document.querySelectorAll('style')).map((s) => s.textContent).join('\n') });
    };
  });
  await page.locator('article.attempt-card').first().getByRole('button', { name: /Print attempt/i }).click();
  await page.waitForFunction(() => window.__printCalls.length === 1);
  let call = await page.evaluate(() => window.__printCalls[0]);
  check('Print attempt produces a print sheet with all 20 questions and 60 parts', (call.html.match(/print-q/g) || []).length === 20 && (call.html.match(/print-branch/g) || []).length === 60 && call.html.includes("Student's answer:"), `${(call.html.match(/print-q/g) || []).length} / ${(call.html.match(/print-branch/g) || []).length}`);
  check('print output contains no timing information', !/\b(timer|countdown|elapsed|time remaining|stopwatch|duration)\b/i.test(call.html));
  await page.waitForFunction(() => !document.getElementById('print-root'));
  await page.getByRole('tab', { name: /Exam key & marking/i }).click();
  await page.getByRole('button', { name: /Print teacher guide/i }).click();
  await page.waitForFunction(() => window.__printCalls.length === 2);
  call = await page.evaluate(() => window.__printCalls[1]);
  check('Print teacher guide produces a print sheet with all 20 questions, 60 parts, sources and marking rules', (call.html.match(/print-q/g) || []).length === 20 && (call.html.match(/print-branch/g) || []).length === 60 && call.html.includes('Marking criteria and partial credit') && call.html.includes('Source map and coverage') && call.css.includes('@media print'), `${(call.html.match(/print-q/g) || []).length} / ${(call.html.match(/print-branch/g) || []).length}`);
  fs.writeFileSync('/tmp/print-guide.json', JSON.stringify(call));
  /* build a PDF from the captured print sheet using the app's own inlined CSS */
  const printPage = await context.newPage();
  await printPage.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>English Exam – Grade 4 · Teacher Guide</title><style>${call.css}</style></head><body><div id="print-root">${call.html}</div></body></html>`, { waitUntil: 'load' });
  await printPage.waitForTimeout(400);
  await printPage.pdf({ path: path.join(OUT, 'teacher-guide-print.pdf'), format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' } });
  const pdfSize = fs.statSync(path.join(OUT, 'teacher-guide-print.pdf')).size;
  check('teacher guide converts to a real multi-page PDF', pdfSize > 50000, `${pdfSize} bytes`);
  await printPage.screenshot({ path: path.join(OUT, 'teacher-guide-print-preview.png') });
  await printPage.close();

  await page.locator('#teacher-tab-attempts').click();
  await page.locator('article.attempt-card').first().getByRole('button', { name: /^Delete$/ }).click();
  check('delete asks for an in-page confirmation', (await page.getByRole('button', { name: /Delete this attempt/ }).count()) === 1);
  await page.getByRole('button', { name: 'Keep it', exact: true }).click();
  check('Keep it leaves the attempt in place', (await page.locator('article.attempt-card').count()) === 1);
  await page.locator('article.attempt-card').first().getByRole('button', { name: /Download TXT/i }).click().catch(() => {});
  await page.getByRole('button', { name: 'Back to start', exact: true }).click();
  await page.locator('#student-name').waitFor();
  check('Back to start returns from the Teacher Area to the student start page', true);
  check('no browser dialogs or alerts were triggered during the whole run', dialogs.length === 0, JSON.stringify(dialogs));
  check('no console or page errors occurred', consoleErrors.length === 0, JSON.stringify(consoleErrors.slice(0, 5)));

  await browser.close();
  fs.writeFileSync('/tmp/e2e_main_results.txt', results.join('\n'));
  console.log(`\n(TEST 1) ${results.length - failures}/${results.length} checks passed; failures=${failures}`);
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error('TEST_CRASH', e); try { fs.writeFileSync('/tmp/e2e_main_results.txt', results.join('\n') + '\nCRASH: ' + e.stack); } catch {} process.exit(2); });
