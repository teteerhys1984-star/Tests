// اختبار متصفح فعلي (Playwright + Chromium). يُشغَّل من مجلد يحوي playwright-core و @sparticuz/chromium.
// الاستعمال: node qa.mjs mobile|desktop   (بعد node scripts/plan.ts وتشغيل خادم ثابت على المنفذ 4175)
import chromium from '@sparticuz/chromium';
import { chromium as pw } from 'playwright-core';
import fs from 'node:fs';

const plan = JSON.parse(fs.readFileSync('/tmp/plan.json', 'utf8'));
const mode = process.argv[2] || 'mobile';
const vp = mode === 'mobile' ? { width: 390, height: 844 } : { width: 1366, height: 768 };
const out = `/tmp/shots/${mode}`;
fs.mkdirSync(out, { recursive: true });
const URL = 'http://localhost:4175/index.html';
const results = [];
const check = (c, m) => { results.push([c, m]); console.log(c ? 'PASS' : 'FAIL', m); };

const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: mode === 'mobile' ? 2 : 1, acceptDownloads: true, locale: 'ar' });
const page = await ctx.newPage();
const errors = [];
let dialogs = 0;
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('dialog', async (d) => { dialogs++; await d.dismiss(); });

const overflow = async (tag) => {
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  check(o.sw <= o.iw + 1, `${tag}: لا تمرير أفقي (${o.sw} ≤ ${o.iw})`);
};

await page.goto(URL);
await page.waitForSelector('#student-name');
await page.screenshot({ path: `${out}/01-landing.png`, fullPage: true });
await overflow('الصفحة الأولى');
await page.click('button:has-text("ابدأ الاختبار")');
check((await page.locator('.err').count()) === 1, 'رسالة خطأ عند ترك الاسم فارغاً');
check((await page.locator('input').count()) === 1, 'حقل إدخال واحد فقط في الصفحة الأولى');
const html0 = await page.content();
check(!html0.includes('الشعبة') && !html0.includes('القسم'), 'لا حقل شعبة/قسم');
check(!/arena/i.test(html0), 'لا ذكر لاسم Arena');
await page.fill('#student-name', 'سارة أحمد');
await page.click('button:has-text("ابدأ الاختبار")');
await page.waitForSelector('.qc');

const fill = async (e) => {
  const part = page.locator(`#p-${e.part}`);
  const idx = Number(e.field.split('.')[1]) - 1;
  const field = part.locator('.field').nth(idx);
  if (e.type === 'choice') await field.locator('.opt').nth(e.index).click();
  if (e.type === 'num') {
    await field.locator('.num-input').fill(e.value);
    if (e.unit) await field.locator('select').selectOption(e.unit);
  }
  if (e.type === 'text') await field.locator('textarea').fill(e.text);
  if (e.type === 'order') {
    for (let i = 0; i < e.order.length; i++) {
      for (let guard = 0; guard < 10; guard++) {
        const texts = await field.locator('.order-t').allInnerTexts();
        const j = texts.findIndex((t) => t.replace(/\s+/g, '').startsWith(e.order[i].replace(/\s+/g, '').slice(0, 12)));
        if (j <= i) break;
        await field.locator('.order-item').nth(j).locator('button').first().click();
      }
    }
  }
};

const byQ = {};
plan.forEach((e) => (byQ[e.q] ||= []).push(e));
for (let q = 1; q <= 10; q++) {
  if (q > 1) { await page.click('.bottombar .btn-primary'); await page.waitForTimeout(250); }
  const heading = await page.locator('.qc-head h2').innerText();
  check(heading === `السؤال ${q}`, `عنوان السؤال ${q} بلا تصنيف: «${heading}»`);
  await page.screenshot({ path: `${out}/q${String(q).padStart(2, '0')}-empty.png`, fullPage: true });
  await overflow(`السؤال ${q} فارغ`);
  check((await page.locator('.katex-error').count()) === 0, `السؤال ${q}: لا أخطاء KaTeX`);
  for (const e of byQ[q]) {
    if (e.part === 'q3c' || e.field === 'q9c.4') continue; // تُترك بلا إجابة عمداً
    await fill(e);
  }
  await page.waitForTimeout(100);
  await page.screenshot({ path: `${out}/q${String(q).padStart(2, '0')}-filled.png`, fullPage: true });
}
const txt = await page.locator('body').innerText();
check(!txt.includes('$'), 'لا علامات $ ظاهرة في واجهة الاختبار');
check(!/\\(frac|mathrm|times|vec|sqrt)/.test(txt), 'لا LaTeX خاماً ظاهراً');
check(!/الإجابة الصحيحة|خطوات الحل|تلميح/.test(txt), 'لا إجابات/حلول/تلميحات في صفحة الاختبار');
check(!/\d+:\d{2}|متبقي|المؤقت/.test(txt), 'لا مؤقت');

await page.reload();
await page.waitForSelector('.qc');
const cur = await page.locator('.qc-head h2').innerText();
check(cur === 'السؤال 10', `استعيد موضع السؤال بعد إعادة التحميل: ${cur}`);
await page.locator('.qn').nth(1).click();
await page.waitForTimeout(200);
check((await page.locator('#p-q2a .num-input').inputValue()) === '15', 'استعيدت إجابة رقمية');
check((await page.locator('#p-q2a .opt.sel').count()) === 1, 'استعيد اختيار الخيار');
await page.locator('.qn').nth(0).click();
await page.waitForTimeout(150);
check((await page.locator('#p-q1a .order-saved').count()) === 1, 'استعيد ترتيب الخطوات');
const stored = await page.evaluate(() => JSON.stringify(Object.keys(localStorage)) + localStorage.getItem('phys8.session.v1'));
check(!/الشعبة|section/i.test(stored) && !/\d{13}/.test(stored), 'التخزين بلا شعبة ولا بيانات زمنية');
await page.locator('.qn').nth(2).click();
await page.waitForTimeout(150);
check((await page.locator('.qn').nth(2).locator('.dot').count()) === 3, 'حالة الفروع الثلاثة ظاهرة في شريط التنقل');
await page.screenshot({ path: `${out}/q03-after-reload.png`, fullPage: true });

const submitBtn = page.locator('.topbar button:has-text("تسليم الاختبار")');
check((await submitBtn.innerText()) === 'تسليم الاختبار', 'نص زر التسليم');
await submitBtn.click();
await page.waitForSelector('.score-hero');
check(dialogs === 0, 'لا نافذة تأكيد عند التسليم');
check((await page.locator('[role=dialog]').count()) === 0, 'لا نافذة وسيطة');
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/results-top.png`, fullPage: false });
await overflow('النتائج');
const rt = await page.locator('body').innerText();
const mark = rt.match(/العلامة:\s*([\d.]+)\s*\/\s*100/);
console.log('العلامة المعروضة:', mark && mark[1]);
check(mark && Math.abs(Number(mark[1]) - 96.5) < 0.01, `العلامة 96.5 المتوقعة: ${mark && mark[1]}`);
check(rt.includes('سارة أحمد'), 'اسم الطالب في النتائج');
check(/غير مجابة/.test(rt), 'عدّاد غير المجابة');
await page.click('.rd-tools button');
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/results-full.png`, fullPage: true });
check((await page.locator('.katex-error').count()) === 0, 'النتائج: لا أخطاء KaTeX');
check(!(await page.locator('body').innerText()).includes('$'), 'النتائج: لا علامات $');
const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("تنزيل تقرير TXT")')]);
const fname = dl.suggestedFilename();
const buf = fs.readFileSync(await dl.path());
console.log('اسم الملف:', fname, 'حجم:', buf.length);
check(fname.includes('سارة'), 'اسم الطالب في اسم الملف');
check(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, 'UTF-8 مع BOM');
const report = buf.toString('utf8');
check(report.includes('سارة أحمد') && report.includes('96.5 / 100'), 'التقرير يحوي الاسم والعلامة');
check(!/\\[a-z]+/.test(report) && !report.includes('$'), 'التقرير بلا LaTeX خام');
fs.writeFileSync(`${out}/report.txt`, report);

await page.goto(URL + '#/teacher');
await page.waitForSelector('#pw');
await page.screenshot({ path: `${out}/teacher-gate.png`, fullPage: true });
await page.fill('#pw', 'wrong');
await page.click('button:has-text("دخول")');
check((await page.locator('.err').count()) === 1, 'كلمة مرور خاطئة تُرفض');
await page.fill('#pw', 'somer173');
await page.click('button:has-text("دخول")');
await page.waitForSelector('.tabs');
await page.screenshot({ path: `${out}/teacher-key.png`, fullPage: false });
await overflow('المعلم: المفتاح');
const tkey = await page.locator('body').innerText();
check(tkey.includes('الأخطاء الشائعة') && tkey.includes('معايير العلامات الجزئية') && tkey.includes('الإجابات البديلة'), 'المعلم: عناصر المفتاح');
check(tkey.includes('منقول من الكتاب') && tkey.includes('مسألة جديدة صيغت للتقييم') && tkey.includes('رسم أعيد إنشاؤه'), 'المعلم: تمييز المصادر');
check(!tkey.includes('حاجز واجهة') && !tkey.includes('وليس حماية') && !tkey.includes('مشروع ثابت'), 'المعلم: لا ملاحظات/تحذيرات في منطقة المعلم');
check((await page.locator('.warn-note').count()) === 0, 'المعلم: لا صندوق ملاحظات ظاهر');
check((await page.locator('.katex-error').count()) === 0, 'المعلم: لا أخطاء KaTeX');
await page.screenshot({ path: `${out}/teacher-key-full.png`, fullPage: true });
await page.click('button[role=tab]:has-text("محاولات")');
await page.waitForSelector('.att-tbl');
await page.click('.att-tbl button:has-text("عرض التفاصيل")');
await page.waitForSelector('.attempt-detail');
await page.screenshot({ path: `${out}/teacher-attempts.png`, fullPage: false });
check((await page.locator('.att-tbl tbody tr').count()) === 1, 'المعلم: محاولة الطالب ظاهرة');
await page.click('button[role=tab]:has-text("الفحص")');
await page.waitForTimeout(150);
await page.screenshot({ path: `${out}/teacher-settings.png`, fullPage: true });
check(!(await page.locator('body').innerText()).includes('غير مطابق'), 'المعلم: فحص البنية كله مطابق');

check(errors.length === 0, `لا أخطاء console (${errors.length}) ${errors.slice(0, 3).join(' | ')}`);
const failed = results.filter((r) => !r[0]).length;
console.log(`\n${mode}: ${results.length - failed}/${results.length} نجحت`);
await browser.close();
process.exit(failed ? 1 : 0);
