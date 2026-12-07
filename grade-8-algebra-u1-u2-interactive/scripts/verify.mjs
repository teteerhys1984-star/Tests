import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const configText = await readFile(path.join(root, "src", "config.ts"), "utf8");
const EXAM_ID = /EXAM_ID\s*=\s*["']([^"']+)["']/.exec(configText)?.[1];
const SHEETS_URL = /SHEETS_URL\s*=\s*["']([^"']+)["']/.exec(configText)?.[1];
assert.ok(EXAM_ID, "EXAM_ID must be defined in src/config.ts");
assert.ok(SHEETS_URL, "SHEETS_URL must be defined in src/config.ts");
const htmlPath = path.join(root, "dist", "index.html");
const html = await readFile(htmlPath, "utf8");
const server = createServer((_request, response) => {
  response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  response.end(html);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const address = server.address();
if (!address || typeof address === "string") throw new Error("Could not start the local verification server");
const baseUrl = `http://127.0.0.1:${address.port}/`;

let browser;
const pageErrors = [];
const sheetsCalls = [];
const observedExternalRequests = [];
try {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  browser = await chromium.launch(executablePath ? { executablePath } : {});
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.route("https://fonts.googleapis.com/**", (route) => route.abort());
  await context.route("https://fonts.gstatic.com/**", (route) => route.abort());
  await context.route("https://script.google.com/**", async (route) => {
    const request = route.request();
    observedExternalRequests.push(request.url());
    assert.equal(request.url(), SHEETS_URL, "Only the configured Sheets endpoint is allowed");
    assert.equal(request.method(), "POST");
    assert.equal(request.headers()["content-type"], "text/plain;charset=utf-8");
    const payload = request.postDataJSON();
    sheetsCalls.push(payload);
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ ok: true }),
    });
  });

  const page = await context.newPage();
  page.on("pageerror", (error) => pageErrors.push(String(error)));
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  assert.match(await page.title(), /Grade 8 Algebra U1 & U2/);
  assert.equal(await page.getByRole("button", { name: "بدء الاختبار" }).isVisible(), true);

  await page.fill("#student-name", "Mock Student");
  await page.getByRole("button", { name: "بدء الاختبار" }).click();
  assert.equal(await page.locator("article section").count(), 3);
  assert.equal(await page.locator("article section ul li button").count(), 12);
  assert.doesNotMatch(await page.locator("main").last().innerText(), /الإجابة الصحيحة|التعليل:|الحل:/);

  await page.getByRole("button", { name: "الفرع A — الخيار 1" }).click();
  const savedState = await page.evaluate((key) => localStorage.getItem(key), `${EXAM_ID}:state-v1`);
  assert.ok(savedState, "Quiz state must be namespaced and saved locally");
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await page.locator("#student-name").count(), 0, "Reload should restore the in-progress quiz");
  assert.equal(await page.getByRole("button", { name: "الفرع A — الخيار 1" }).getAttribute("aria-pressed"), "true");

  await page.getByRole("button", { name: "مراجعة قبل التسليم" }).click();
  assert.match(await page.locator("main").last().innerText(), /مراجعة ما قبل التسليم/);
  assert.match(await page.locator("main").last().innerText(), /29 فروع بلا إجابة/);
  assert.doesNotMatch(await page.locator("main").last().innerText(), /الإجابة الصحيحة|التعليل:|الحل:/);
  await page.getByRole("button", { name: "العودة إلى الأسئلة" }).click();

  const key = [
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
  for (let qi = 0; qi < key.length; qi++) {
    for (let bi = 0; bi < 3; bi++) {
      const branch = ["A", "B", "C"][bi];
      await page.getByRole("button", { name: `الفرع ${branch} — الخيار ${key[qi][bi]}` }).click();
    }
    if (qi < key.length - 1) await page.getByRole("button", { name: "التالي", exact: true }).click();
  }
  await page.getByRole("button", { name: "مراجعة قبل التسليم" }).click();
  assert.match(await page.locator("main").last().innerText(), /أُجيب عن جميع الفروع/);
  await page.getByRole("button", { name: "تأكيد التسليم النهائي" }).click();
  await page.locator('[data-send-status="success"]').waitFor({ state: "visible", timeout: 10000 });
  assert.match(await page.locator("[data-send-status]").innerText(), /تأكيد استلام النتيجة من الخادم/);
  const resultsText = await page.locator("main").last().innerText();
  assert.match(resultsText, /100 \/ 100/);
  assert.match(resultsText, /مراجعة الأسئلة والحلول/);
  assert.equal(await page.locator("article.print-sheet").count(), 10);
  assert.equal(sheetsCalls.length, 1);
  assert.equal(sheetsCalls[0].examId, EXAM_ID);
  assert.equal(sheetsCalls[0].summary.total, 100);
  assert.equal(sheetsCalls[0].details.length, 30);
  assert.equal(sheetsCalls[0].reportText.includes("التعليل:"), true);

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "تنزيل التقرير (TXT)" }).click(),
  ]);
  const downloadedPath = await download.path();
  const downloadedText = await readFile(downloadedPath, "utf8");
  assert.equal(downloadedText.charCodeAt(0), 0xfeff);
  assert.match(downloadedText, /العلامة النهائية بعد التقريب: 100 من 100/);
  assert.doesNotMatch(downloadedText, /\$|\\dfrac|\\sqrt/);

  await page.evaluate(() => { window.location.hash = "#teacher"; });
  await page.locator("#teacher-pass").waitFor({ state: "visible" });
  await page.fill("#teacher-pass", "incorrect");
  await page.getByRole("button", { name: "دخول" }).click();
  assert.equal(await page.getByText("كلمة المرور غير صحيحة.").isVisible(), true);
  await page.fill("#teacher-pass", "somer173");
  await page.getByRole("button", { name: "دخول" }).click();
  assert.match(await page.locator("body").innerText(), /توزيع الأسئلة على الدروس/);
  assert.match(await page.locator("body").innerText(), /محاولات الطلاب \(1\)/);
  assert.match(await page.locator("body").innerText(), /مصدر النسخة/);

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await mobileContext.route("https://fonts.googleapis.com/**", (route) => route.abort());
  await mobileContext.route("https://fonts.gstatic.com/**", (route) => route.abort());
  await mobileContext.route("https://script.google.com/**", (route) => route.abort());
  const mobile = await mobileContext.newPage();
  await mobile.goto(baseUrl, { waitUntil: "networkidle" });
  const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 1, `Horizontal overflow on mobile: ${overflow}px`);
  assert.equal(await mobile.getByRole("button", { name: "بدء الاختبار" }).isVisible(), true);

  assert.equal(pageErrors.length, 0, pageErrors.join("\n"));
  assert.deepEqual(sheetsCalls.map((call) => call.examId), [EXAM_ID]);
  assert.deepEqual(observedExternalRequests, [SHEETS_URL]);
  console.log("PASS: built app, save/restore, pre-submit review, scoring, TXT, teacher gate, mobile, Mock Sheets confirmation");
  await mobileContext.close();
  await context.close();
} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
