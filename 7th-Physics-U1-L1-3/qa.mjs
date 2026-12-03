import { chromium } from "playwright";
import fs from "node:fs";

const BASE = "http://127.0.0.1:8123/index.html";
const answers = JSON.parse(fs.readFileSync("/tmp/correct-answers.json", "utf8"));
const results = [];
const errors = [];

async function overflowCheck(page, label) {
  const data = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));
  results.push({ label, ...data, ok: data.sw <= data.iw + 1 });
}

async function main() {
  const browser = await chromium.launch();

  for (const [w, h] of [
    [320, 680],
    [390, 844],
    [768, 1024],
    [1280, 800],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`[${w}] ${m.text()}`);
    });
    page.on("pageerror", (e) => errors.push(`[${w}] PAGEERROR ${e.message}`));

    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    await overflowCheck(page, `intro-${w}`);
    await page.screenshot({ path: `qa-shots/shot-intro-${w}.png` });

    await page.fill("#student-name", "أحمد العلي");
    await page.click('button[type="submit"]');
    await page.waitForTimeout(400);
    await overflowCheck(page, `exam-${w}`);
    const svgCount = await page.locator("svg").count();
    const submitDisabled = await page
      .locator('button:has-text("تسليم الاختبار"):visible')
      .first()
      .isDisabled();
    results.push({ label: `exam-${w}`, svgCount, submitDisabled });
    await page.screenshot({ path: `qa-shots/shot-exam-${w}.png` });

    const nextBtn = page.locator('button:has-text("السؤال التالي")').first();
    await nextBtn.click();
    await page.waitForTimeout(150);
    await nextBtn.click();
    await page.waitForTimeout(300);
    await overflowCheck(page, `exam-q3-${w}`);
    const railBtn = page.locator('button[aria-label="السؤال 3"]:visible');
    results.push({ label: `nav-${w}`, railVisible: (await railBtn.count()) > 0 });
    if (w === 320 || w === 1280) {
      await page.screenshot({ path: `qa-shots/shot-q3-${w}.png` });
    }
    await ctx.close();
  }

  for (const [w, h] of [
    [320, 680],
    [390, 844],
    [1280, 800],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errors.push(`[results ${w}] ${e.message}`));
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.evaluate((payload) => {
      const state = {
        version: 1,
        phase: "exam",
        name: "أحمد العلي",
        startEpoch: Date.now() - 4_700_000,
        answers: payload,
        submittedAt: null,
        result: null,
        currentQuestion: 0,
      };
      localStorage.setItem("physics7.exam.v1", JSON.stringify(state));
    }, answers);
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(300);

    const timerText = await page
      .locator("text=/\\d{2}:\\d{2}:\\d{2}/")
      .first()
      .innerText()
      .catch(() => "not-found");
    results.push({ label: `timer-${w}`, timerText });

    await page.locator('button:has-text("تسليم الاختبار"):visible').first().click();
    await page.waitForTimeout(1400);
    await overflowCheck(page, `results-${w}`);
    const header = await page.locator("h1").first().innerText();
    results.push({ label: `results-${w}-header`, header });
    await page.screenshot({ path: `qa-shots/shot-results-${w}.png` });
    if (w === 390) await page.screenshot({ path: `qa-shots/shot-results-full.png`, fullPage: true });

    await page.reload({ waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    const recovered = await page.locator('button:has-text("تنزيل تقرير النتيجة"):visible').count();
    results.push({ label: `results-recovery-${w}`, recovered });
    await ctx.close();
  }

  await browser.close();
  console.log(JSON.stringify({ results, errors }, null, 2));
}

main().catch((e) => {
  console.error("QA_FAILED", e);
  process.exit(1);
});
