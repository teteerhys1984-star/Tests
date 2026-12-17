import { chromium } from "playwright";
import fs from "fs";
const URL = "file:///home/user/sandbox/dist/index.html";
const demo = JSON.parse(fs.readFileSync("/tmp/demo.json", "utf8"));
const out = "/tmp/shots";
fs.mkdirSync(out, { recursive: true });
const log = (...a) => console.log(...a);
const browser = await chromium.launch();
const errors = [];

async function gq(page, i) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("button", { name: `السؤال ${i}`, exact: true }).click();
}
async function worldClick(page, svg, view, x, y) {
  const box = await svg.boundingBox();
  const px = box.x + ((x - view.x0) / (view.x1 - view.x0)) * box.width;
  const py = box.y + ((view.y1 - y) / (view.y1 - view.y0)) * box.height;
  await page.mouse.click(px, py);
}

// ===== 1) الجوال: بدء + تفاعل فعلي مع أدوات الرسم =====
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "ar" });
  const page = await ctx.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => m.type() === "error" && errors.push("console: " + m.text()));
  await page.goto(URL);
  await page.screenshot({ path: `${out}/m-start.png` });
  const startBtn = page.getByRole("button", { name: "ابدأ الاختبار" });
  log("start disabled w/o name:", await startBtn.isDisabled());
  await page.fill("#nm", "لينا أحمد");
  await startBtn.click();
  await page.waitForSelector(".board");
  // Q1 = u3a: رسم القطرين
  const view = { x0: 0, y0: 0, x1: 10.5, y1: 6.5 };
  const svg = page.locator(".board svg.fig-svg").first();
  await page.getByRole("button", { name: "قطعة مستقيمة" }).first().click();
  await worldClick(page, svg, view, 1, 1);
  await worldClick(page, svg, view, 9, 5);
  await worldClick(page, svg, view, 7, 1);
  await worldClick(page, svg, view, 3, 5);
  await page.getByRole("button", { name: "نقطة", exact: true }).first().click();
  await worldClick(page, svg, view, 5, 3);
  await page.screenshot({ path: `${out}/m-q1-board.png`, fullPage: true });
  const items = await page.locator(".added-list li").allTextContents();
  log("board items:", items);
  // فراغات
  await page.fill('[aria-label="فراغ p1"]', "DC");
  await page.fill('[aria-label="فراغ p2"]', "BC");
  await page.fill('[aria-label="فراغ m1"]', "MC");
  await page.fill('[aria-label="فراغ c"]', "مركز تناظر");
  // حفظ تلقائي واستعادة
  await page.reload();
  await page.waitForSelector(".board");
  log("restored items after reload:", (await page.locator(".added-list li").allTextContents()).length, "| p1 =", await page.inputValue('[aria-label="فراغ p1"]'));
  // محرر الرياضيات: السؤال 2 (u1b) الجزء أ
  await gq(page, 2);
  await page.waitForSelector(".mathws");
  const inp = page.locator(".mathws .math-input").first();
  await inp.click();
  await inp.fill("7×5=35");
  await page.getByRole("button", { name: "كسر" }).first().click();
  await page.screenshot({ path: `${out}/m-q2-math.png`, fullPage: true });
  log("after fraction button:", await inp.inputValue());
  await page.getByRole("button", { name: "＋ إضافة خطوة" }).first().click();
  await page.keyboard.type("6*(-3)=-18");
  await page.getByRole("button", { name: "＋ إضافة النتيجة النهائية" }).first().click();
  await page.keyboard.type("17");
  await page.screenshot({ path: `${out}/m-q2-math2.png`, fullPage: true });
  await ctx.close();
}

// ===== 2) الجوال: لقطات لكل الأسئلة بإجابات نموذجية =====
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "ar" });
  const page = await ctx.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  await page.goto(URL);
  await page.evaluate((d) => localStorage.setItem("math7.exam.v1", JSON.stringify({ name: "سلمى", phase: "exam", qi: 0, answers: {} })), demo);
  await page.reload();
  for (let i = 1; i <= 15; i++) {
    await gq(page, i);
    await page.waitForTimeout(150);
    log("q",i); await page.screenshot({ path: `${out}/m-empty-q${i}.png`, fullPage: true });
  }
  await ctx.close();
}

// ===== 3) الحاسوب: إجابات نموذجية، تسليم، نتائج، تقرير، معلم =====
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, locale: "ar" });
  const page = await ctx.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => m.type() === "error" && errors.push("console: " + m.text()));
  await page.goto(URL);
  await page.evaluate((d) => localStorage.setItem("math7.exam.v1", JSON.stringify({ name: "سلمى خالد", phase: "exam", qi: 0, answers: d })), demo);
  await page.reload();
  for (const i of [1, 3, 5, 10]) {
    await gq(page, i);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${out}/d-q${i}.png`, fullPage: true });
  }
  log("header text:", (await page.locator("header").first().innerText()).replace(/\n/g, " | "));
  await page.getByRole("button", { name: "تسليم الاختبار" }).first().click();
  await page.waitForSelector("text=تنزيل تقرير TXT");
  await page.screenshot({ path: `${out}/d-results.png`, fullPage: true });
  const resText = await page.locator("body").innerText();
  log("results has 100:", /100/.test(resText), "| perc:", /100%/.test(resText));
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "تنزيل تقرير TXT" }).click()]);
  const p = await dl.path();
  const txt = fs.readFileSync(p, "utf8");
  log("download name:", dl.suggestedFilename(), "| size:", txt.length, "| has name:", txt.includes("سلمى خالد"), "| has $:", txt.includes("$"), "| has \\:", txt.includes("\\"));
  fs.writeFileSync("/tmp/report.txt", txt);
  // لا حقول وقت/شعبة في التخزين
  const store = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  log("storage keys:", Object.keys(JSON.parse(store)), "| has شعبة:", /شعبة|قسم|section|time|date/i.test(store));
  // المعلم
  await page.goto(URL + "#/teacher");
  await page.fill("#pw", "wrong");
  await page.getByRole("button", { name: "دخول" }).click();
  log("wrong pw msg:", await page.locator("text=كلمة المرور غير صحيحة").count());
  await page.fill("#pw", "somer173");
  await page.getByRole("button", { name: "دخول" }).click();
  await page.waitForSelector("text=الأسئلة ومفتاح الإجابة");
  await page.screenshot({ path: `${out}/d-teacher.png`, fullPage: false });
  await page.getByRole("button", { name: /محاولات الطالبات/ }).click();
  log("attempts rows:", await page.locator("tbody tr").count());
  await ctx.close();
}
log("ERRORS:", errors.length ? errors : "none");
await browser.close();
