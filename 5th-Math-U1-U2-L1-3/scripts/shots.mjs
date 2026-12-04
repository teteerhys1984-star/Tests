import { chromium } from "playwright";
import http from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

mkdirSync("screenshots", { recursive: true });
const html = readFileSync("dist/index.html");
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(html);
});
await new Promise((r) => server.listen(4173, r));
const URL = "http://localhost:4173/";

const results = [];
const check = (c, m) => {
  results.push([c, m]);
  if (!c) console.error("FAIL:", m);
};

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const errors = [];

async function newPage(ctx) {
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return p;
}

/* ---------- سطح المكتب ---------- */
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await newPage(desktop);
let dialogSeen = false;
page.on("dialog", (d) => {
  dialogSeen = true;
  d.dismiss();
});

await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
await page.screenshot({ path: "screenshots/01-desktop-home.png", fullPage: true });

const katexCount = await page.locator(".katex").count();
check(katexCount > 20, `KaTeX مُصيّر فعلياً (${katexCount} عنصر)`);
const homeText = await page.evaluate(() => document.body.innerText);
check(!/[٠-٩۰-۹]/.test(homeText), "لا أرقام هندية في الواجهة");
check(!homeText.includes("شعبة"), "لا شعبة في DOM");
check(!/\$|\\times|\\frac|\\circ|\\text\{/.test(homeText), "لا تسريب لأوامر LaTeX أو $");

await page.fill("#student-name", "سارة");
await page.getByRole("button", { name: /بدء الاختبار/ }).click();
await page.waitForSelector(".exam-head");
check(true, "بدء الاختبار ينقل لشاشة الأسئلة");

/* إجابة ثم استعادة بعد تحديث */
await page.locator(".branch").first().locator(".opt").nth(2).click();
await page.waitForTimeout(200);
await page.reload({ waitUntil: "networkidle" });
await page.waitForSelector(".exam-head");
const selectedAfterReload = await page.locator(".opt-selected").count();
check(selectedAfterReload >= 1, "استعادة الإجابة بعد تحديث الصفحة");
const nameAfter = await page.locator(".name-text").innerText();
check(nameAfter === "سارة", "استعادة اسم الطالبة");
await page.screenshot({ path: "screenshots/02-desktop-exam-q1.png", fullPage: true });

/* إدخال قيمة في فراغ */
await page.locator(".blank-input").first().fill("600000");
const blankVal = await page.locator(".blank-input").first().inputValue();
check(blankVal === "600000", "إدخال الفراغات يعمل");

for (const [n, file] of [[2, "03-desktop-q2-grid"], [8, "04-desktop-q8-protractor"], [9, "05-desktop-q9-geometry"]]) {
  await page.getByRole("button", { name: `السؤال ${n}`, exact: true }).click();
  await page.waitForTimeout(350);
  await page.screenshot({ path: `screenshots/${file}.png`, fullPage: true });
}

/* سؤال الترتيب: تحريك عدد بالسهم */
await page.getByRole("button", { name: "السؤال 3", exact: true }).click();
await page.waitForTimeout(300);
const orderBefore = await page.locator(".order-val").first().innerText();
await page.locator(".order-item").first().locator(".order-btn").nth(1).click();
await page.waitForTimeout(200);
const orderAfter = await page.locator(".order-val").first().innerText();
check(orderBefore !== orderAfter, "أسهم ترتيب الأعداد تعمل");

/* التسليم الفوري */
await page.getByRole("button", { name: /تسليم الاختبار/ }).click();
await page.waitForSelector(".summary-card", { timeout: 5000 });
check(!dialogSeen, "التسليم فوري بلا نافذة تأكيد");
check(true, "الانتقال المباشر لصفحة النتائج");
await page.waitForTimeout(700);
await page.screenshot({ path: "screenshots/06-desktop-results.png", fullPage: false });
await page.screenshot({ path: "screenshots/06b-desktop-results-full.png", fullPage: true });
const resText = await page.evaluate(() => document.body.innerText);
check(!/[٠-٩۰-۹]/.test(resText), "لا أرقام هندية في النتائج");
check(resText.includes("الحل خطوة بخطوة"), "الحلول تظهر بعد التسليم");

/* تنزيل تقرير TXT */
const [download] = await Promise.all([
  page.waitForEvent("download"),
  page.getByRole("button", { name: /تنزيل التقرير/ }).click(),
]);
const dlPath = await download.path();
const txt = readFileSync(dlPath, "utf8");
check(download.suggestedFilename().endsWith(".txt"), "التقرير بصيغة TXT");
check(txt.includes("سارة") && !txt.includes("شعبة") && !/[٠-٩۰-۹]/.test(txt), "محتوى التقرير سليم (اسم، بلا شعبة، أرقام إنجليزية)");
check(txt.includes("الإجابة الصحيحة") && txt.includes("الحل خطوة بخطوة"), "التقرير يتضمن الحلول والإجابات");

/* منطقة المعلم */
await page.goto(URL + "#teacher", { waitUntil: "networkidle" });
await page.waitForSelector('input[type="password"]');
await page.fill('input[type="password"]', "wrong");
await page.getByRole("button", { name: "دخول", exact: true }).click();
await page.waitForSelector(".gate-error");
check(true, "كلمة مرور خاطئة تُرفض");
await page.fill('input[type="password"]', "somer173");
await page.getByRole("button", { name: "دخول", exact: true }).click();
await page.waitForSelector(".teacher-tabs");
check(true, "كلمة المرور الصحيحة تفتح منطقة المعلم");
await page.waitForTimeout(300);
await page.screenshot({ path: "screenshots/07-desktop-teacher.png", fullPage: false });
await page.getByRole("tab", { name: /محاولات الطالبات/ }).click();
await page.waitForTimeout(300);
const attText = await page.evaluate(() => document.body.innerText);
check(attText.includes("سارة"), "سجل المحاولات يعرض محاولة الطالبة");
await page.screenshot({ path: "screenshots/08-desktop-teacher-attempts.png", fullPage: true });

/* ---------- الهاتف ---------- */
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const mp = await newPage(mobile);
await mp.goto(URL, { waitUntil: "networkidle" });
await mp.waitForTimeout(300);
await mp.screenshot({ path: "screenshots/09-mobile-home.png", fullPage: true });
await mp.fill("#student-name", "لين");
await mp.getByRole("button", { name: /بدء الاختبار/ }).click();
await mp.waitForSelector(".exam-head");
await mp.waitForTimeout(300);
await mp.screenshot({ path: "screenshots/10-mobile-exam-q1.png", fullPage: true });
await mp.getByRole("button", { name: /التالي/ }).click();
await mp.waitForTimeout(400);
const mobileQ2 = await mp.evaluate(() => document.body.innerText.includes("خريطة النقاط"));
check(mobileQ2, "زر التالي ينقل للسؤال 2 على الهاتف");
await mp.screenshot({ path: "screenshots/11-mobile-exam-q2.png", fullPage: true });
await mp.getByRole("button", { name: /تسليم الاختبار/ }).click();
await mp.waitForSelector(".summary-card");
await mp.waitForTimeout(600);
await mp.screenshot({ path: "screenshots/12-mobile-results.png", fullPage: false });
const ov = await mp.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
check(ov.sw <= ov.iw + 1, `لا تجاوز أفقي على الهاتف (scrollWidth=${ov.sw}, innerWidth=${ov.iw})`);

/* ---------- فتح الملف المستقل مباشرة file:// ---------- */
const fp = await newPage(desktop);
await fp.goto(pathToFileURL("dist/math-exam-grade5.html").href, { waitUntil: "load" });
await fp.waitForTimeout(500);
const fileKatex = await fp.locator(".katex").count();
check(fileKatex > 20, `الملف المستقل يعمل مباشرة file:// (${fileKatex} KaTeX)`);
await fp.screenshot({ path: "screenshots/13-standalone-file.png" });

check(errors.length === 0, `لا أخطاء برمجية في الطرفية (${errors.length})`);
if (errors.length) console.error(errors.slice(0, 5));

await browser.close();
server.close();

const passed = results.filter((r) => r[0]).length;
console.log(`\n=== الفحص البصري والتفاعلي: ${passed}/${results.length} ناجح ===`);
console.log("الصور في مجلد screenshots/");
process.exit(results.every((r) => r[0]) ? 0 : 1);
