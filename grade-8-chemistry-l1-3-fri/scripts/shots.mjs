/**
 * لقطات فعلية للمتصفح + فحوص عرض (KaTeX، الخطوط، التجاوز الأفقي، أخطاء الكونسول).
 * التشغيل:  node scripts/shots.mjs   (مع خادم dist يعمل على 4173)
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:4173/";
const OUT = "shots";
mkdirSync(OUT, { recursive: true });

const errors = [];
const notes = [];

// This visual-test harness must never send its sample student to live Sheets.
const mockSheets = async (route) => route.fulfill({
  status: 200,
  contentType: "application/json",
  headers: { "Access-Control-Allow-Origin": "*" },
  body: JSON.stringify({ ok: true }),
});

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.route("https://script.google.com/macros/**", mockSheets);
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(600);

const probe = async (label) => {
  const r = await page.evaluate(() => {
    const katex = document.querySelectorAll(".katex");
    let fontOk = false;
    let sample = null;
    if (katex.length) {
      const s = getComputedStyle(katex[0]);
      fontOk = /KaTeX/.test(s.fontFamily);
      sample = s.fontFamily;
    }
    const chem = document.querySelector(".chem");
    const chemDir = chem ? getComputedStyle(chem).direction : null;
    const chemBidi = chem ? getComputedStyle(chem).unicodeBidi : null;
    const arabicOk = document.fonts.check('16px "IBM Plex Sans Arabic"');
    const monoOk = document.fonts.check('14px "IBM Plex Mono"');
    return {
      katexCount: katex.length,
      katexFontOk: fontOk,
      katexFontFamily: sample,
      chemDir,
      chemBidi,
      arabicOk,
      monoOk,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      title: document.title,
      hasTimer: !!document.querySelector("[data-timer], .timer, .countdown"),
      dir: document.documentElement.dir,
    };
  });
  notes.push({ label, ...r });
  return r;
};

/* --------------------- 1) شاشة البداية --------------------- */
await probe("start-desktop");
await page.screenshot({ path: `${OUT}/01-start-desktop.png`, fullPage: true });

/* --------------------- 2) واجهة الاختبار --------------------- */
await page.fill("#student-name", "سارة أحمد");
await page.click('button[type="submit"]');
await page.waitForTimeout(500);
await probe("exam-q1-desktop");
await page.screenshot({ path: `${OUT}/02-exam-q1-desktop.png`, fullPage: true });

/* الانتقال إلى السؤال الذي يحوي إتمام الصيغة (الثاني في الترتيب المعروض) */
await page.locator('button[aria-label="السؤال 3"]').locator("visible=true").first().click();
await page.waitForTimeout(500);
await probe("exam-q3-formula");
await page.screenshot({ path: `${OUT}/03-exam-formula-desktop.png`, fullPage: true });

/* سؤال تمثيل لويس (السؤال 8 في الترتيب) */
await page.locator('button[aria-label="السؤال 8"]').locator("visible=true").first().click();
await page.waitForTimeout(500);
await probe("exam-q8-lewis");
await page.screenshot({ path: `${OUT}/04-exam-lewis-desktop.png`, fullPage: true });

/* --------------------- 3) إجابات ثم تسليم --------------------- */
const fill = async (selector, value) => {
  const el = page.locator(selector).first();
  if ((await el.count()) > 0) await el.fill(value);
};

// إجابة كاملة عبر الواجهة نفسها لكل الأسئلة
for (let i = 1; i <= 10; i += 1) {
  await page.locator(`button[aria-label="السؤال ${i}"]`).locator("visible=true").first().click();
  await page.waitForTimeout(120);
  // خيارات: اضغط أول خيار في كل مجموعة
  const mcq = page.locator('button[aria-pressed]:not([aria-label])');
  const n = await mcq.count();
  for (let k = 0; k < n; k += 1) {
    const t = (await mcq.nth(k).textContent()) ?? "";
    if (t.trim().length > 5) {
      await mcq.nth(k).click({ timeout: 1500 }).catch(() => {});
    }
  }
  // حقول رقمية
  const inputs = page.locator('input[inputmode="numeric"]');
  const ic = await inputs.count();
  for (let k = 0; k < ic; k += 1) await inputs.nth(k).fill(String((k % 9) + 1)).catch(() => {});
  // نصوص قصيرة
  const tas = page.locator("textarea");
  const tc = await tas.count();
  for (let k = 0; k < tc; k += 1) await tas.nth(k).fill("إجابة تجريبية للاختبار").catch(() => {});
}
await page.screenshot({ path: `${OUT}/05-exam-answered.png`, fullPage: true });

await page.click('button:has-text("مراجعة الإجابات")');
await page.waitForTimeout(300);
await page.click('button:has-text("تأكيد التسليم والتصحيح")');
await page.waitForTimeout(700);
await probe("results-desktop");
await page.screenshot({ path: `${OUT}/06-results-desktop.png`, fullPage: true });

/* --------------------- 4) منطقة المعلم --------------------- */
await page.click('button[aria-label="منطقة المعلم"]');
await page.waitForTimeout(300);
await page.fill('input[type="password"]', "somer173");
await page.click('button:has-text("دخول")');
await page.waitForTimeout(400);
await probe("teacher-verify");
await page.screenshot({ path: `${OUT}/07-teacher-verify.png`, fullPage: true });

await page.click('button:has-text("خريطة التغطية")');
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/08-teacher-coverage.png`, fullPage: true });

await page.click('button:has-text("بنك الأسئلة والمفاتيح")');
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT}/09-teacher-bank.png`, fullPage: true });

/* --------------------- 5) الجوال --------------------- */
const mob = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const mp = await mob.newPage();
await mp.route("https://script.google.com/macros/**", mockSheets);
mp.on("pageerror", (e) => errors.push("MOBILE PAGEERROR: " + e.message));
await mp.goto(BASE, { waitUntil: "networkidle" });
await mp.waitForTimeout(500);
await mp.screenshot({ path: `${OUT}/10-start-mobile.png`, fullPage: true });

await mp.fill("#student-name", "سارة");
await mp.click('button[type="submit"]');
await mp.waitForTimeout(500);
await mp.screenshot({ path: `${OUT}/11-exam-mobile.png`, fullPage: true });

await mp.locator('button[aria-label="السؤال 3"]').locator("visible=true").first().click();
await mp.waitForTimeout(400);
const mprobe = await mp.evaluate(() => ({
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  katexCount: document.querySelectorAll(".katex").length,
}));
notes.push({ label: "exam-mobile", ...mprobe });
await mp.screenshot({ path: `${OUT}/12-exam-formula-mobile.png`, fullPage: true });

await mp.locator('button[aria-label="السؤال 6"]').locator("visible=true").first().click();
await mp.waitForTimeout(400);
await mp.screenshot({ path: `${OUT}/13-exam-match-mobile.png`, fullPage: true });

console.log(JSON.stringify({ notes, errors }, null, 2));
await browser.close();
