import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";

const html = fs.readFileSync("dist/index.html");
const srv = http.createServer((_req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
});
await new Promise((resolve) => srv.listen(4173, "0.0.0.0", resolve));
const url = "http://127.0.0.1:4173/";
fs.mkdirSync(".ref/shots", { recursive: true });
let pass = 0, fail = 0;
const ok = (condition, message) => {
  if (condition) { pass++; console.log("  ✓ " + message); }
  else { fail++; console.error("  ✗ FAIL: " + message); }
};
const browser = await chromium.launch({ headless: true });

async function context(width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, acceptDownloads: true, deviceScaleFactor: 1 });
  const requests = [];
  await ctx.route("https://script.google.com/**", async (route) => {
    requests.push({ body: route.request().postData(), headers: route.request().headers() });
    await route.fulfill({ status: 200, contentType: "text/plain;charset=utf-8", body: '{"ok":true}' });
  });
  const page = await ctx.newPage();
  page.on("dialog", (dialog) => void dialog.dismiss());
  return { ctx, page, requests };
}
const shot = (page, name, fullPage = false) => page.screenshot({ path: `.ref/shots/${name}.png`, fullPage });
const noOverflow = async (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth <= 1);

console.log("\n== سطح المكتب 1440×900 ==");
const { ctx, page, requests } = await context(1440, 900);
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForSelector(".start-screen");
ok(await page.getAttribute("html", "dir") === "rtl", "RTL واللغة العربية");
ok(await page.locator(".katex-error").count() === 0, "لا أخطاء KaTeX في البداية");
ok(await noOverflow(page), "لا تجاوز أفقي في البداية");
await shot(page, "01-desktop-start");

await page.fill("#student-name", "طالب تجريبي");
await page.click(".btn-start");
await page.waitForSelector(".exam-screen");
ok(await page.locator(".solution, .ans-key").count() === 0, "لا حلول أو مفاتيح أثناء الحل");
ok(await page.locator(".fig-svg").count() >= 1, "رسم المصدر ظاهر");
await page.locator(".mc-opt").nth(2).click();
await page.locator(".q-chip").nth(2).click();
await page.locator(".ans-wide").first().fill("8+5x");
await page.locator(".q-chip").nth(3).click();
await page.locator(".frac-n").first().fill("-7");
await page.locator(".frac-d").first().fill("20");
await page.locator(".q-chip").nth(0).click();
await shot(page, "02-desktop-exam");

await page.reload({ waitUntil: "networkidle" });
await page.waitForSelector(".resume-card");
ok((await page.locator(".resume-card").innerText()).includes("طالب تجريبي"), "حفظ واستعادة التقدم");
await page.click(".resume-card .btn-primary");
await page.locator(".q-chip").nth(2).click();
ok(await page.locator(".ans-wide").first().inputValue() === "8+5x", "استعادة العبارة الجبرية بعد التحديث");

await page.click(".exam-bottom .btn-submit");
await page.waitForSelector(".review-modal");
ok(await page.locator(".review-q-nav .q-chip").count() === 10, "مراجعة الأسئلة العشرة قبل التسليم");
ok(await page.locator(".review-modal .ans-key, .review-modal .solution").count() === 0, "المراجعة لا تكشف المفاتيح أو الحلول");
ok((await page.locator(".review-modal-body").innerText()).includes("8+5x"), "إجابة الطالب ظاهرة في المراجعة");
await shot(page, "03-desktop-review");
await page.keyboard.press("Escape");
ok(await page.locator(".review-modal").count() === 0, "إغلاق المراجعة والعودة للتعديل");
await page.click(".exam-bottom .btn-submit");
await page.locator(".review-modal-foot .btn-submit").click();
await page.waitForSelector(".results-screen");
await page.waitForSelector(".submit-success");
ok((await page.locator(".score-big").innerText()).trim() === "6", "التصحيح النهائي 6/100 للإجابات التجريبية");
ok(await page.locator(".solution").count() > 0, "الشروحات والتغذية الراجعة بعد التسليم");
ok(await page.locator(".marks-breakdown").count() === 1, "توزيع الوحدات والدروس ظاهر");
ok(requests.length === 1, "إرسال تلقائي واحد إلى نقطة نهاية Google Sheets");
const payload = JSON.parse(requests[0].body);
ok(requests[0].headers["content-type"] === "text/plain;charset=utf-8", "نوع المحتوى text/plain;charset=utf-8");
ok(payload.details.length === 73 && payload.lessons.length === 13 && payload.summary.max === 100, "بنية الحمولة: 73 تفصيلاً و13 درساً و100 علامة");
ok(payload.studentName === "طالب تجريبي" && payload.attemptId, "بيانات تجريبية ومعرّف محاولة مستقل");
await shot(page, "04-desktop-results");

const [download] = await Promise.all([page.waitForEvent("download"), page.click("text=تنزيل تقرير TXT")]);
await download.saveAs(".ref/report.txt");
const report = fs.readFileSync(".ref/report.txt", "utf8");
ok(report.charCodeAt(0) === 0xfeff && report.includes("طالب تجريبي"), "تقرير TXT بترميز UTF-8 واسم الطالب");
ok((report.match(/الإجابة الصحيحة:/g) ?? []).length === 73, "التقرير يشمل كل الأجزاء الصحيحة");
await page.click(".submission-panel .btn");
await page.waitForFunction(() => document.querySelector(".submission-panel")?.classList.contains("submit-success"));
ok(requests.length === 2 && JSON.parse(requests[1].body).attemptId === payload.attemptId, "إعادة الإرسال تستخدم attemptId نفسه");

await page.click(".results-top .teacher-link");
await page.fill("#tpw", "wrongpass");
await page.click(".login-card .btn-primary");
ok(await page.locator(".login-err").count() === 1, "رفض كلمة مرور المعلم الخاطئة");
await page.fill("#tpw", "somer173");
await page.click(".login-card .btn-primary");
await page.waitForSelector(".teacher-screen");
ok(await page.locator(".marks-breakdown").count() === 1, "دخول المعلم وتوزيع العلامات");
await page.click("text=محاولات الطلاب");
ok(await page.locator(".attempts-table tbody tr").count() === 1, "المحاولة التجريبية محفوظة محلياً");
await ctx.close();

console.log("\n== الهاتف 390×844 ==");
const mobile = await context(390, 844);
await mobile.page.goto(url, { waitUntil: "networkidle" });
await mobile.page.fill("#student-name", "طالب الهاتف التجريبي");
await mobile.page.click(".btn-start");
await mobile.page.waitForSelector(".exam-screen");
ok(await noOverflow(mobile.page), "لا تجاوز أفقي في سؤال الهاتف");
await mobile.page.locator(".mc-opt").nth(2).click();
await mobile.page.click(".exam-bottom .btn-submit");
await mobile.page.waitForSelector(".review-modal");
ok(await noOverflow(mobile.page), "لا تجاوز أفقي في مراجعة الهاتف");
await shot(mobile.page, "05-mobile-review");
await mobile.page.locator(".review-modal-foot .btn-submit").click();
await mobile.page.waitForSelector(".results-screen");
await mobile.page.waitForSelector(".submit-success");
ok(await noOverflow(mobile.page), "لا تجاوز أفقي في نتائج الهاتف");
await shot(mobile.page, "06-mobile-results");
await mobile.ctx.close();

await browser.close();
srv.close();
console.log(`\n==============================`);
console.log(`اختبار المتصفح: ${pass} ناجح ، ${fail} فاشل`);
console.log(`==============================`);
process.exit(fail > 0 ? 1 : 0);
