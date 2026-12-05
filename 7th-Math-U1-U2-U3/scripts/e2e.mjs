import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const html = fs.readFileSync("dist/index.html");
const srv = http.createServer((_req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
});
await new Promise((r) => srv.listen(4173, r));
const URL = "http://localhost:4173/";
fs.mkdirSync(".ref/shots", { recursive: true });

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ✓ " + m); } else { fail++; console.error("  ✗ FAIL: " + m); } };

const browser = await chromium.launch({ headless: true });
let dialogFired = false;

async function newPage(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on("dialog", async (d) => { dialogFired = true; await d.dismiss(); });
  return { ctx, page };
}
const shot = async (page, name, full = false) => {
  await page.waitForTimeout(800); // let reveal/transition animations settle
  await page.screenshot({ path: `.ref/shots/${name}.png`, fullPage: full });
};

/* ================= DESKTOP flow ================= */
console.log("\n== سطح المكتب 1440×900 ==");
const { ctx, page } = await newPage(1440, 900);
await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForSelector(".start-screen");
ok(await page.getAttribute("html", "dir") === "rtl", "اتجاه الصفحة RTL");
ok(await page.getAttribute("html", "lang") === "ar", "اللغة عربية");
ok((await page.locator(".katex-error").count()) === 0, "لا أخطاء KaTeX في شاشة البداية");
ok((await page.locator("#student-name").count()) === 1, "حقل اسم الطالب موجود");
const startInputs = await page.locator(".start-form input").count();
ok(startInputs === 1, "حقل واحد فقط في نموذج البداية (لا شعبة)");
ok(!(await page.locator("body").innerText()).includes("شعبة"), "لا كلمة شعبة في الواجهة");
ok((await page.locator(".hv-chip").count()) >= 4, "العناصر الرياضية الحية موجودة");
await shot(page, "01-desktop-start");

// start exam
await page.fill("#student-name", "اختبار آلي");
await page.click(".btn-start");
await page.waitForSelector(".exam-screen");
ok((await page.locator(".timer-chip").count()) === 1, "المؤقت ظاهر بعد البدء");
ok((await page.locator(".solution").count()) === 0, "لا حلول أثناء الاختبار");
ok((await page.locator(".ans-key").count()) === 0, "لا مفاتيح إجابة أثناء الاختبار");
ok((await page.locator(".btn-submit").innerText()) === "تسليم الاختبار", "نص زر التسليم حرفي «تسليم الاختبار»");
ok((await page.locator(".katex-error").count()) === 0, "لا أخطاء KaTeX في الاختبار");
const kxDir = await page.locator(".kx").first().getAttribute("dir");
ok(kxDir === "ltr", "الصيغ الرياضية معزولة LTR");
ok((await page.locator(".fig-svg").count()) >= 1, "رسم هندسي SVG موجود في السؤال 1");
await shot(page, "02-desktop-exam-q1");

// answer Q1 a → option C
await page.locator(".mc-opt").nth(2).click();
ok((await page.locator(".mc-sel").count()) === 1, "اختيار من متعدد يعمل");

// navigate Q3 → linear input
await page.locator(".q-chip").nth(2).click();
await page.waitForTimeout(300);
await page.locator(".ans-wide").first().fill("8+5x");
ok((await page.locator(".ans-wide").first().inputValue()) === "8+5x", "إدخال عبارة جبرية مكافئة");

// navigate Q4 → fraction
await page.locator(".q-chip").nth(3).click();
await page.waitForTimeout(300);
await page.locator(".frac-n").first().fill("-7");
await page.locator(".frac-d").first().fill("20");
ok((await page.locator(".frac-n").first().inputValue()) === "-7", "إدخال كسر يعمل");

// navigate Q5 → figure with 8 angles
await page.locator(".q-chip").nth(4).click();
await page.waitForTimeout(300);
ok((await page.locator(".fig-lab").count()) >= 8, "تسميات الزوايا مرقمة في رسم القاطع");
await shot(page, "03-desktop-exam-q5");

// navigate Q10 → coordinate grid + plot
await page.locator(".q-chip").nth(9).click();
await page.waitForTimeout(400);
const grid = page.locator(".fig-interactive").first();
const bb = await grid.boundingBox();
// click lattice point (2,-3): svg(368,412) of 560
await grid.click({ position: { x: (368 / 560) * bb.width, y: (412 / 560) * bb.height } });
await page.waitForTimeout(200);
const plotTxt = (await page.locator(".plot-read").innerText()).replace(/\u2212/g, "-");
ok(plotTxt.includes("موضع النقر") && plotTxt.includes("(2,-3)"), "تعيين نقطة بالنقر يعمل (2,-3)");
await shot(page, "04-desktop-exam-q10");

// reload → resume
await page.reload({ waitUntil: "networkidle" });
await page.waitForSelector(".resume-card");
ok((await page.locator(".resume-card").innerText()).includes("اختبار آلي"), "استعادة المحاولة بعد التحديث");
const stored = await page.evaluate(() => localStorage.getItem("m7_attempt_v1"));
ok(stored && !stored.includes("شعبة") && !/"section"/.test(stored), "التخزين خالٍ من حقل الشعبة");
await page.click(".resume-card .btn-primary");
await page.waitForSelector(".exam-screen");
await page.locator(".q-chip").nth(2).click();
await page.waitForTimeout(300);
ok((await page.locator(".ans-wide").first().inputValue()) === "8+5x", "الإجابات محفوظة بعد الاستعادة");

// submit immediately (no confirm)
dialogFired = false;
await page.click(".btn-submit");
await page.waitForSelector(".results-screen", { timeout: 5000 });
ok(!dialogFired, "التسليم فوري دون نافذة تأكيد");
ok((await page.locator(".solution").count()) > 0, "الحلول ظاهرة بعد التسليم");
ok((await page.locator(".score-big").count()) === 1, "العلامة النهائية معروضة");
ok((await page.locator(".summary-name").innerText()) === "اختبار آلي", "اسم الطالب في النتائج");
const bodyTxt = await page.locator("body").innerText();
ok(!/[٠-٩۰-۹]/.test(bodyTxt), "لا أرقام عربية-هندية في النتائج المعروضة");
ok((await page.locator(".katex-error").count()) === 0, "لا أخطاء KaTeX في النتائج");
await shot(page, "05-desktop-results");

// TXT download — capture the real download attribute (headless-shell metadata may say "download")
await page.evaluate(() => {
  window.__lastDownload = null;
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download) window.__lastDownload = this.download;
    return orig.apply(this, arguments);
  };
});
const [download] = await Promise.all([
  page.waitForEvent("download"),
  page.click("text=تنزيل تقرير TXT"),
]);
const fname = await page.evaluate(() => window.__lastDownload);
ok(typeof fname === "string" && fname.includes("اختبار-آلي") && fname.endsWith(".txt"), "اسم ملف التقرير يتضمن اسم الطالب (" + fname + ")");
await download.saveAs(".ref/report.txt");
const rep = fs.readFileSync(".ref/report.txt", "utf8");
ok(rep.charCodeAt(0) === 0xfeff, "ترميز UTF-8 مع BOM");
ok(rep.includes("اختبار آلي") && rep.includes("الحل النموذجي") && rep.includes("الإجابة الصحيحة"), "التقرير يحوي الاسم والحلول والمفاتيح");
ok(!/[٠-٩۰-۹]/.test(rep), "التقرير بأرقام إنجليزية فقط");

// teacher area
await page.click(".results-top .teacher-link");
await page.waitForSelector(".login-card");
await page.fill("#tpw", "wrongpass");
await page.click(".login-card .btn-primary");
ok((await page.locator(".login-err").count()) === 1, "كلمة مرور خاطئة تُرفض");
await page.fill("#tpw", "somer173");
await page.click(".login-card .btn-primary");
await page.waitForSelector(".teacher-screen");
ok((await page.locator(".teacher-screen").count()) === 1, "دخول منطقة المعلم بكلمة المرور الصحيحة");
ok((await page.locator(".ref-chip").count()) >= 10, "مراجع الدروس ظاهرة للمعلم");
ok((await page.locator(".ans-key").count()) > 0, "مفاتيح الإجابة ظاهرة للمعلم");
await shot(page, "06-desktop-teacher-key");
await page.click("text=محاولات الطلاب");
await page.waitForTimeout(300);
ok((await page.locator(".attempts-table tbody tr").count()) >= 1, "محاولة الطالب محفوظة في منطقة المعلم");
await shot(page, "07-desktop-teacher-attempts");
await ctx.close();

/* ================= MOBILE flow ================= */
console.log("\n== الهاتف 390×844 ==");
const m = await newPage(390, 844);
await m.page.goto(URL, { waitUntil: "networkidle" });
await m.page.waitForSelector(".start-screen");
await shot(m.page, "08-mobile-start");
await m.page.fill("#student-name", "طالب الهاتف");
await m.page.click(".btn-start");
await m.page.waitForSelector(".exam-screen");
await m.page.evaluate(() => window.scrollTo(0, 0));
await shot(m.page, "09-mobile-exam");
await shot(m.page, "09b-mobile-exam-full", true);
ok((await m.page.locator(".katex-error").count()) === 0, "لا أخطاء KaTeX على الهاتف");
// horizontal overflow check
const overflow = await m.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
ok(overflow <= 1, "لا تجاوز أفقي على الهاتف (overflow=" + overflow + ")");
await m.page.locator(".mc-opt").nth(2).click();
await m.page.click(".btn-submit");
await m.page.waitForSelector(".results-screen");
await shot(m.page, "10-mobile-results");
ok((await m.page.locator(".summary-name").innerText()) === "طالب الهاتف", "نتيجة الهاتف صحيحة");
await m.ctx.close();

await browser.close();
srv.close();
console.log(`\n==============================`);
console.log(`اختبار المتصفح: ${pass} ناجح ، ${fail} فاشل`);
console.log(`==============================`);
process.exit(fail > 0 ? 1 : 0);
