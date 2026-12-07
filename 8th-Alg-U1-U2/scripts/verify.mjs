/* اختبار القبول النهائي — يُشغَّل على dist بعد البناء:
   python3 -m http.server 8099 --directory dist &
   node scripts/verify.mjs
*/
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = "http://127.0.0.1:8099/index.html";
const SHOTS = path.join(__dirname, "..", "shots");
fs.mkdirSync(SHOTS, { recursive: true });

/* مفاتيح الإجابة: لكل سؤال ثلاثة فروع A, B, C */
const KEY = [
  ["1", "3", "4"],
  ["4", "1", "2"],
  ["3", "4", "2"],
  ["4", "3", "1"],
  ["2", "1", "4"],
  ["3", "4", "1"],
  ["2", "3", "4"],
  ["2", "3", "4"],
  ["2", "1", "1"],
  ["3", "2", "1"],
];

const results = [];
const ok = (name, pass, detail = "") => results.push({ name, pass: !!pass, detail });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 950 } });
const page = await ctx.newPage();
const pageErrors = [];
let dialogSeen = false;
page.on("pageerror", (e) => pageErrors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") pageErrors.push(m.text());
});
page.on("dialog", async (d) => {
  dialogSeen = true;
  await d.dismiss();
});

/* ------------------------- واجهة البدء ------------------------- */
await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(900);

const gateBtn = page.getByRole("button", { name: "بدء الاختبار" });
await gateBtn.click();
await page.waitForTimeout(150);
ok(
  "الاختبار لا يبدأ دون اسم الطالب",
  await page.getByText("لا يبدأ الاختبار قبل إدخال اسم الطالب").isVisible()
);
await page.screenshot({ path: path.join(SHOTS, "01-start-desktop.png"), fullPage: true });

/* --------------------------- الاختبار --------------------------- */
await page.fill("#student-name", "أحمد خالد");
await gateBtn.click();
await page.waitForTimeout(400);

const sections = await page.$$("article section");
ok("السؤال يتكوّن من ثلاثة فروع", sections.length === 3, `count=${sections.length}`);

const branchKeys = await page.$$eval("article section > div:first-child > span:first-child", (els) =>
  els.map((e) => e.textContent.trim())
);
ok("الفروع مرقّمة A B C", JSON.stringify(branchKeys) === '["A","B","C"]', JSON.stringify(branchKeys));

const perBranch = await page.$$eval("article section", (secs) =>
  secs.map((s) => {
    const btns = Array.from(s.querySelectorAll("ul li button"));
    return {
      count: btns.length,
      labels: btns.map((b) => b.querySelector("span")?.textContent.trim()),
    };
  })
);
ok(
  "لكل فرع أربعة خيارات",
  perBranch.every((b) => b.count === 4),
  JSON.stringify(perBranch.map((b) => b.count))
);
ok(
  "خيارات كل فرع مرمّقة 1 2 3 4",
  perBranch.every((b) => JSON.stringify(b.labels) === '["1","2","3","4"]'),
  JSON.stringify(perBranch[0]?.labels)
);

const questionTitles = await page.$$eval("article h2", (els) => els.map((e) => e.textContent.trim()));
ok(
  "ترقيم الأسئلة فقط",
  questionTitles.length === 1 && /^السؤال 1 من 10$/.test(questionTitles[0].replace(/\s+/g, " ")),
  questionTitles.join(" | ")
);

const studentText = await page.locator("body").innerText();
ok("لا يظهر اسم وحدة أو درس للطالب", !/الوحدة|الدرس|المنهج/.test(studentText));
ok("لا تظهر الإجابة الصحيحة أو الحل قبل التسليم", !/الإجابة الصحيحة|الحل:|التعليل/.test(studentText));
ok("لا يوجد مؤقت أو بيانات زمنية", !/مؤقت|الوقت المتبقي|ثانية متبقية/.test(studentText));

const katexCount = await page.locator(".katex").count();
ok("كل الرياضيات معروضة عبر KaTeX", katexCount > 6, `katex nodes=${katexCount}`);

const mathDir = await page.locator(".math").first().evaluate((el) => getComputedStyle(el).direction);
ok("اتجاه الرياضيات LTR", mathDir === "ltr", mathDir);
const bidi = await page.locator(".math").first().evaluate((el) => getComputedStyle(el).unicodeBidi);
ok("عزل ثنائي الاتجاه", bidi.includes("isolate"), bidi);

await page.screenshot({ path: path.join(SHOTS, "02-question-desktop.png"), fullPage: true });

/* كتم/تشغيل الصوت */
await page.getByRole("button", { name: "كتم الصوت" }).click();
ok("زر كتم الصوت يعمل", await page.getByRole("button", { name: "تشغيل الصوت" }).isVisible());
await page.getByRole("button", { name: "تشغيل الصوت" }).click();

/* ---------------------- الحفظ التلقائي ---------------------- */
let branchSections = await page.$$("article section");
await (await branchSections[0].$$("ul li button"))[0].click();
await page.waitForTimeout(250);
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(600);
const afterReload = await page.$$eval("article section", (secs) =>
  secs.map((s) => Array.from(s.querySelectorAll("ul li button")).map((b) => b.getAttribute("aria-pressed")))
);
ok("استعادة المحاولة بعد تحديث الصفحة", afterReload[0]?.[0] === "true", JSON.stringify(afterReload[0]));

/* ---------------------- الإجابة والتصحيح ---------------------- */
for (let qi = 0; qi < KEY.length; qi++) {
  const secs = await page.$$("article section");
  for (let bi = 0; bi < 3; bi++) {
    const btns = await secs[bi].$$("ul li button");
    const labels = await secs[bi].$$eval("ul li button > span:first-child", (els) =>
      els.map((e) => e.textContent.trim())
    );
    const idx = labels.indexOf(KEY[qi][bi]);
    if (idx >= 0) await btns[idx].click();
    await page.waitForTimeout(40);
  }
  if (qi < KEY.length - 1) {
    await page.getByRole("button", { name: "التالي", exact: true }).click();
    await page.waitForTimeout(120);
  }
}

const progressText = (await page.locator("body").innerText()).replace(/\n/g, " ");
ok("يظهر عدد الأفرع المجابة فقط", /الأفرع المجابة:\s*30 من 30/.test(progressText));
await page.screenshot({ path: path.join(SHOTS, "03-last-question.png"), fullPage: true });

/* ------------------------- التسليم ------------------------- */
console.log(
  "STATE_BEFORE_SUBMIT",
  await page.evaluate(() => localStorage.getItem("algebra8.state.v1"))
);
await page.getByRole("button", { name: "تسليم الاختبار" }).click();
await page.waitForTimeout(700);
ok("الانتقال للنتائج دون نافذة تأكيد", !dialogSeen);

const resText = (await page.locator("body").innerText()).replace(/\n/g, " ");
ok("العلامة من 100", resText.includes("100 / 100"), resText.slice(0, 240));
ok("النسبة معروضة", resText.includes("100%"));
ok("كل الأفرع صحيحة", /فرع صحيح\s*30 \/ 30/.test(resText));
ok("لا خاطئ ولا غير مجاب", /فرع خاطئ\s*0 \/ 30/.test(resText) && /لم يُجب\s*0 \/ 30/.test(resText));
ok("اسم الطالب في النتائج", resText.includes("أحمد خالد"));

const reviewCount = await page.locator("article.print-sheet").count();
ok("مراجعة العشرة أسئلة بعد التسليم", reviewCount === 10, `count=${reviewCount}`);
const branchBlocks = await page.locator("article.print-sheet section").count();
ok("عرض حلول الأفرع الثلاثين", branchBlocks === 30, `count=${branchBlocks}`);
const reviewKatex = await page.locator("article.print-sheet .katex").count();
ok("حلول مرسومة بـ KaTeX", reviewKatex > 100, `katex=${reviewKatex}`);

/* تنزيل التقرير النصي */
await page.evaluate(() => {
  window.__captured = null;
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    window.__captured = { download: this.download };
    return orig.call(this);
  };
});
const [dl] = await Promise.all([
  page.waitForEvent("download"),
  page.getByRole("button", { name: /تنزيل التقرير/ }).click(),
]);
const report = fs.readFileSync(await dl.path(), "utf8");
const capturedName = await page.evaluate(() => window.__captured?.download ?? "");
ok(
  "اسم ملف التقرير يحوي اسم الطالب",
  capturedName.includes("أحمد خالد") && capturedName.endsWith(".txt"),
  capturedName
);
ok("التقرير يحوي الاسم والعلامة", report.includes("أحمد خالد") && report.includes("100 من 100"));
ok("التقرير بلا LaTeX خام", !report.includes("\\dfrac") && !report.includes("$"));
ok("التقرير بلا بيانات زمنية", !/\d{1,2}:\d{2}/.test(report) && !/تاريخ|وقت/.test(report));
ok("التقرير يحوي حلول الفروع", report.includes("الفرع A)") && report.includes("التعليل:"));

await page.screenshot({ path: path.join(SHOTS, "04-results-desktop.png"), fullPage: true });

/* --------------------- منطقة المعلم --------------------- */
await page.evaluate(() => {
  window.location.hash = "#teacher";
});
await page.waitForTimeout(400);
await page.fill("#teacher-pass", "wrong-pass");
await page.getByRole("button", { name: "دخول" }).click();
await page.waitForTimeout(200);
ok("كلمة مرور خاطئة مرفوضة", await page.getByText("كلمة المرور غير صحيحة").isVisible());

await page.fill("#teacher-pass", "somer173");
await page.getByRole("button", { name: "دخول" }).click();
await page.waitForTimeout(400);

const teacherText = await page.locator("body").innerText();
ok("منطقة المعلم تعرض الوحدات والدروس", /الوحدة الأولى/.test(teacherText) && /الدرس الثاني/.test(teacherText));
ok("منطقة المعلم تعرض مراجع الملفات", /src\/data\/unit1\/lesson02\.ts/.test(teacherText));
ok("منطقة المعلم تعرض مفاتيح الفروع", /المفاتيح:\s*A1/.test(teacherText.replace(/\n/g, " ")));
ok("منطقة المعلم تعرض الأخطاء الشائعة", /Common errors/i.test(teacherText));
const teacherCards = await page.locator("article.print-sheet").count();
ok("عشرة أسئلة بمفاتيحها في منطقة المعلم", teacherCards === 10, `count=${teacherCards}`);
await page.screenshot({ path: path.join(SHOTS, "05-teacher-desktop.png"), fullPage: true });

/* الطباعة */
await page.emulateMedia({ media: "print" });
const printHidden = await page.evaluate(() => {
  const el = document.querySelector(".no-print");
  return el ? getComputedStyle(el).display === "none" : false;
});
ok("عناصر الواجهة تختفي عند الطباعة", printHidden);
await page.pdf({ path: path.join(SHOTS, "06-teacher-print.pdf"), format: "A4", printBackground: true });
const pdfSize = fs.statSync(path.join(SHOTS, "06-teacher-print.pdf")).size;
ok("توليد ملف طباعة PDF", pdfSize > 20000, `size=${pdfSize}`);
await page.emulateMedia({ media: "screen" });

await page.getByRole("button", { name: /محاولات الطلاب/ }).click();
await page.waitForTimeout(300);
const attemptsText = await page.locator("body").innerText();
ok("سجل محاولات الطلاب يعرض الاسم والعلامة", attemptsText.includes("أحمد خالد") && attemptsText.includes("100"));
await page.screenshot({ path: path.join(SHOTS, "07-teacher-attempts.png"), fullPage: true });

/* ------------------------- الهاتف ------------------------- */
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
const mp = await mobile.newPage();
mp.on("pageerror", (e) => pageErrors.push("mobile: " + String(e)));
await mp.goto(BASE, { waitUntil: "networkidle" });
await mp.waitForTimeout(800);
await mp.screenshot({ path: path.join(SHOTS, "08-start-mobile.png"), fullPage: true });
await mp.fill("#student-name", "سارة العلي");
await mp.getByRole("button", { name: "بدء الاختبار" }).click();
await mp.waitForTimeout(400);

const overflow = await mp.evaluate(() => ({
  scroll: document.documentElement.scrollWidth,
  inner: window.innerWidth,
}));
ok("لا فيض أفقي على الهاتف", overflow.scroll <= overflow.inner + 1, JSON.stringify(overflow));

const mBranches = await mp.$$eval("article section", (s) => s.length);
const mOptions = await mp.$$eval("article section", (secs) =>
  secs.every((s) => s.querySelectorAll("ul li button").length === 4)
);
ok("ثلاثة فروع بأربعة خيارات على الهاتف", mBranches === 3 && mOptions, `${mBranches}/${mOptions}`);
await mp.screenshot({ path: path.join(SHOTS, "09-question-mobile.png"), fullPage: true });

await mp.getByRole("button", { name: "تسليم الاختبار" }).click();
await mp.waitForTimeout(600);
await mp.screenshot({ path: path.join(SHOTS, "10-results-mobile.png"), fullPage: true });
const mRes = (await mp.locator("body").innerText()).replace(/\n/g, " ");
ok("نتائج فارغة صحيحة على الهاتف", /لم يُجب\s*30 \/ 30/.test(mRes) && mRes.includes("0 / 100"));

/* ------------------------ جمع النتائج ------------------------ */
ok("لا أخطاء JavaScript", pageErrors.length === 0, pageErrors.slice(0, 3).join(" | "));

await browser.close();

let failed = 0;
for (const r of results) {
  if (!r.pass) failed++;
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.detail ? "  → " + r.detail : ""}`);
}
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed === 0 ? 0 : 1);
