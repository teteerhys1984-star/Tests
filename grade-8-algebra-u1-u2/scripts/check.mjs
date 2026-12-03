import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:4173";
const OUT = "screenshots";
mkdirSync(OUT, { recursive: true });

const FULL = {
  q1a: "b",
  q1b: "1/12",
  q1c: "-5/12",
  q1d: "a",
  q2a: "2/3",
  q2b: "1/4",
  q2c: { m1: "r2", m2: "r3", m3: "r4", m4: "r1" },
  q2d: "b",
  q3a: "2/3",
  q3b: "-6",
  q3c1: "5/6",
  q3c2: "1/3",
  q4a: "9/40",
  q4b: "54",
  q4c: "6",
  q5a: "10000",
  q5b: "0.001",
  q5c1: "4.56",
  q5c2: "5",
  q5d: "b",
  q6a: "10^7",
  q6b: "10^3",
  q6c: "10^6",
  q6d: ["o4", "o2", "o3", "o1"],
  q7a: "8/27",
  q7b: "9/16",
  q7c: "25/4",
  q7d1: "-8/27",
  q7d2: "a",
  q8a: "12",
  q8b: "7/8",
  q8c1: "6",
  q8c2: "2",
  q8d: "c",
  q9a1: "48",
  q9a2: "10",
  q9a3: "38",
  q9b: "45/16",
  q9c: ["u2", "u1", "u4", "u3"],
  q10a: "300",
  q10b: "900",
  q10c: "300",
  q10d1: "6",
  q10d2: "2",
};

const VIEWPORTS = [
  { name: "320x568", width: 320, height: 568 },
  { name: "375x667", width: 375, height: 667 },
  { name: "390x844", width: 390, height: 844 },
  { name: "430x932", width: 430, height: 932 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1280x800", width: 1280, height: 800 },
];

async function overflowReport(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const vw = window.innerWidth;
    const offenders = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.right > vw + 1.5 || r.left < -1.5) {
        const style = getComputedStyle(el);
        if (style.position === "fixed" && style.visibility === "hidden") continue;
        offenders.push(
          `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 46)} right=${Math.round(r.right)} left=${Math.round(r.left)}`,
        );
      }
      if (offenders.length > 6) break;
    }
    return {
      scrollWidth: doc.scrollWidth,
      innerWidth: vw,
      horizontalScroll: doc.scrollWidth > vw + 1,
      offenders,
      katexCount: document.querySelectorAll(".katex").length,
      rawDollar: document.body.innerText.includes("$"),
      title: document.title,
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
    };
  });
}

const browser = await chromium.launch();
const results = [];

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.width < 700,
    hasTouch: vp.width < 700,
  });
  const page = await ctx.newPage();
  const row = { viewport: vp.name };

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  row.start = await overflowReport(page);
  await page.screenshot({ path: `${OUT}/start-${vp.name}.png`, fullPage: true });

  // timer must NOT run before Start
  row.timerBeforeStart = await page
    .locator('[role="timer"]')
    .count()
    .catch(() => 0);

  await page.fill("#student-name", "أحمد خالد");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(700);
  row.exam = await overflowReport(page);
  row.timerText = await page.locator('[role="timer"]').innerText();
  row.submitDisabledInitially = await page
    .locator('button:has-text("تسليم الاختبار")')
    .isDisabled();
  await page.screenshot({ path: `${OUT}/exam-${vp.name}.png`, fullPage: false });

  // open the math keyboard on the first input field
  const firstInput = page.locator('input[dir="ltr"]').first();
  await firstInput.click();
  await page.waitForTimeout(500);
  row.keyboard = await page.evaluate(() => {
    const dock = document.querySelector('[aria-label="لوحة المفاتيح الرياضية"]');
    const active = document.activeElement;
    const r = dock ? dock.getBoundingClientRect() : null;
    return {
      dockVisible: !!dock,
      dockTop: r ? Math.round(r.top) : null,
      viewportH: window.innerHeight,
      inputFocused: active && active.tagName === "INPUT",
      inputBottom: active ? Math.round(active.getBoundingClientRect().bottom) : null,
      inputAboveDock:
        !!dock && !!active && active.tagName === "INPUT"
          ? active.getBoundingClientRect().bottom <= r.top + 1
          : null,
      keys: dock ? dock.querySelectorAll("button").length : 0,
    };
  });
  await page.screenshot({ path: `${OUT}/keyboard-${vp.name}.png`, fullPage: false });
  await page.locator('button[aria-label="إغلاق لوحة المفاتيح"]').click();
  await page.waitForTimeout(200);

  // navigate to another question
  await page.locator('button:has-text("التالي")').click();
  await page.waitForTimeout(500);
  row.q2 = await overflowReport(page);

  // seed a complete answer set, reload, and verify persistence + submit gate
  await page.evaluate((full) => {
    const raw = localStorage.getItem("grade-8-algebra-u1-u2:attempt-v1");
    const s = raw ? JSON.parse(raw) : {};
    s.answers = full;
    localStorage.setItem("grade-8-algebra-u1-u2:attempt-v1", JSON.stringify(s));
  }, FULL);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  row.afterReload = await overflowReport(page);
  row.timerAfterReload = await page.locator('[role="timer"]').innerText();
  row.restoredName = await page.locator('header span:text("أحمد خالد")').count();
  row.submitEnabled = !(await page
    .locator('button:has-text("تسليم الاختبار")')
    .isDisabled());

  // immediate submission, no confirmation dialog
  let dialogSeen = false;
  page.on("dialog", async (d) => {
    dialogSeen = true;
    await d.dismiss();
  });
  await page.locator('button:has-text("تسليم الاختبار")').click();
  await page.waitForTimeout(900);
  row.dialogSeen = dialogSeen;
  row.resultsShown = await page.locator('h1:has-text("اختبار الجبر")').count();
  row.score = await page
    .locator('section span:text("/100")')
    .first()
    .innerText()
    .catch(() => null);
  row.results = await overflowReport(page);
  await page.screenshot({ path: `${OUT}/results-${vp.name}.png`, fullPage: true });

  // TXT report download
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 5000 }).catch(() => null),
    page.locator('button:has-text("تحميل التقرير")').first().click(),
  ]);
  row.downloadName = download ? download.suggestedFilename() : null;

  results.push(row);
  await ctx.close();
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
