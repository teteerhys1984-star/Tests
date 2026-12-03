import { chromium } from "playwright";
import fs from "node:fs";

const BASE = "http://localhost:4173";
const FULL = {
  q1a: "b", q1b: "1/12", q1c: "-5/12", q1d: "a",
  q2a: "2/3", q2b: "1/4", q2c: { m1: "r2", m2: "r3", m3: "r4", m4: "r1" }, q2d: "b",
  q3a: "2/3", q3b: "-6", q3c1: "5/6", q3c2: "1/3",
  q4a: "9/40", q4b: "54", q4c: "6",
  q5a: "10000", q5b: "0.001", q5c1: "4.56", q5c2: "5", q5d: "b",
  q6a: "10^7", q6b: "10^3", q6c: "10^6", q6d: ["o4", "o2", "o3", "o1"],
  q7a: "8/27", q7b: "9/16", q7c: "25/4", q7d1: "-8/27", q7d2: "a",
  q8a: "12", q8b: "7/8", q8c1: "6", q8c2: "2", q8d: "c",
  q9a1: "48", q9a2: "10", q9a3: "38", q9b: "45/16", q9c: ["u2", "u1", "u4", "u3"],
  q10a: "300", q10b: "900", q10c: "300", q10d1: "6", q10d2: "2",
};

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
const page = await ctx.newPage();
const out = {};
page.on("pageerror", (e) => (out.pageErrors = [...(out.pageErrors || []), String(e).slice(0, 160)]));

await page.goto(BASE, { waitUntil: "networkidle" });

// ---- start exam
await page.fill("#student-name", "سارة العلي");
await page.waitForTimeout(150);
out.nameFilled = await page.inputValue("#student-name");
await page.locator('button[type="submit"]:has-text("ابدأ الاختبار")').click();
await page.waitForTimeout(500);
out.examVisible = await page.locator('h2:has-text("جمع وطرح الكسور")').count();
out.noFeedbackOnExam = await page.evaluate(() => {
  const t = document.body.innerText;
  return ["الإجابة الصحيحة", "الحل المفصّل", "القاعدة الرياضية"].filter((w) => t.includes(w));
});

// ---- keyboard typing at the caret
await page.locator('input[dir="ltr"]').first().click();
await page.waitForTimeout(400);
for (const k of ["5", "÷", "2"]) {
  await page.locator(`button[aria-label="إدراج ${k}"]`).click();
}
out.keyboardTyped = await page.locator('input[dir="ltr"]').first().inputValue();
await page.locator('button[aria-label="إغلاق لوحة المفاتيح"]').click();
await page.waitForTimeout(200);

// ---- seed full answers, reload, submit
await page.evaluate((full) => {
  const raw = localStorage.getItem("grade-8-algebra-u1-u2:attempt-v1");
  const s = raw ? JSON.parse(raw) : {};
  s.answers = full;
  localStorage.setItem("grade-8-algebra-u1-u2:attempt-v1", JSON.stringify(s));
}, FULL);
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(400);
out.submitEnabled = !(await page.locator('button:has-text("مراجعة وتسليم")').isDisabled());
await page.locator('button:has-text("مراجعة وتسليم")').click();
await page.waitForTimeout(400);
out.reviewVisible = await page.locator('h1:has-text("المراجعة النهائية قبل التسليم")').count();
out.reviewConfirmEnabled = !(await page.locator('button:has-text("تأكيد التسليم النهائي")').isDisabled());
await page.locator('button:has-text("تأكيد التسليم النهائي")').click();
await page.waitForTimeout(700);
out.resultsHeading = await page.locator("h1").first().innerText();
const slip = await page.locator("section").first().innerText();
out.scoreSlip = slip.split("\n").slice(0, 12);
out.scoreIs100 = await page.evaluate(() => {
  const spans = [...document.querySelectorAll("span")];
  return spans.some((s) => s.textContent.trim() === "100" && /text-\[clamp/.test(s.className));
});

// ---- TXT report (capture the anchor filename actually used by the app)
await page.evaluate(() => {
  window.__dlName = null;
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    window.__dlName = this.download;
    return orig.call(this);
  };
});
const [dl] = await Promise.all([
  page.waitForEvent("download", { timeout: 8000 }).catch(() => null),
  page.locator('button:has-text("تحميل التقرير")').first().click(),
]);
out.downloadName = dl ? dl.suggestedFilename() : null;
out.appFilename = await page.evaluate(() => window.__dlName);
out.downloadFailure = dl ? await dl.failure() : "no-event";
if (dl) {
  const p = await dl.path();
  const buf = fs.readFileSync(p);
  out.reportBytes = buf.length;
  out.reportBom = buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
  const txt = buf.toString("utf8");
  out.reportHead = txt.split("\n").slice(0, 12);
  out.reportChecks = {
    hasSolution: txt.includes("الحل:"),
    hasRule: txt.includes("القاعدة:"),
    hasRef: txt.includes("المصدر:"),
    hasScore: txt.includes("النتيجة: 100 / 100"),
    hasName: txt.includes("سارة العلي"),
    hasContact: txt.includes("0930215022"),
    questionBlocks: (txt.match(/السؤال \d+ —/g) || []).length,
  };
  fs.writeFileSync("/tmp/report.txt", buf);
}

// ---- teacher area from the results page
await page.locator('button:has-text("لوحة المعلم")').first().click();
await page.waitForTimeout(300);
await page.fill("#teacher-pw", "wrong");
await page.locator('button[type="submit"]:has-text("دخول")').click();
await page.waitForTimeout(200);
out.wrongPasswordRejected = await page.locator("text=كلمة المرور غير صحيحة").count();
await page.fill("#teacher-pw", "somer173");
await page.locator('button[type="submit"]:has-text("دخول")').click();
await page.waitForTimeout(400);
out.teacherUnlocked = await page.locator("text=قواعد منح الدرجات الجزئية").count();
out.teacherAnswerKeyCount = await page.locator("text=الإجابة الصحيحة").count();
out.teacherDisclaimer = await page.locator("text=حاجز على مستوى المتصفح").count();
out.teacherOverflow = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
}));
await page.screenshot({ path: "screenshots/teacher.png", fullPage: false });

await browser.close();
console.log(JSON.stringify(out, null, 2));
