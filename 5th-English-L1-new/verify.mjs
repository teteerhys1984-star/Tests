import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE || "http://127.0.0.1:8099";
fs.mkdirSync("shots", { recursive: true });

const log = (...a) => console.log("•", ...a);
const problems = [];

const browser = await chromium.launch();

async function shot(page, name, full = false) {
  await page.screenshot({ path: `shots/${name}.png`, fullPage: full });
}

/* ───────────────────────── desktop ───────────────────────── */
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => problems.push("pageerror: " + e.message));
page.on("console", (m) => {
  if (m.type() === "error") problems.push("console: " + m.text());
});

await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(600);

const title = await page.title();
log("title:", title);
if (!title.includes("Grade 5")) problems.push("bad <title>");

const h1 = await page.locator("h1").first().innerText();
log("h1:", h1.replace(/\n/g, " "));
if (!h1.replace(/\s+/g, " ").includes("Grade 5 – English Examination"))
  problems.push("h1 missing required title");

// no class/section field anywhere
const bodyText = await page.locator("body").innerText();
for (const banned of ["الشعبة", "المدرسة:", "رقم الطالب", "البريد", "الهاتف:", "Arena"]) {
  if (bodyText.includes(banned)) problems.push(`banned word on start screen: ${banned}`);
}

await shot(page, "01-start-desktop", true);

// start button disabled without a name
const startBtn = page.getByRole("button", { name: "ابدأ الاختبار" });
if (!(await startBtn.isDisabled())) problems.push("start button not disabled when name empty");

await page.fill("#student-name", "لمى الحسن");
await startBtn.click();
await page.waitForTimeout(500);

const dots = await page.locator('[aria-label^="السؤال "]').count();
log("progress dots:", dots);
if (dots !== 8) problems.push(`expected 8 progress dots, got ${dots}`);

const counter = await page.locator("text=/السؤال 1 من 8/").count();
if (!counter) problems.push("question counter missing");
await shot(page, "02-q1-desktop");

/* answer question 1 (Present Simple) */
const opt = (label) =>
  page.locator("article button", { has: page.locator("span", { hasText: new RegExp(`^${label}$`) }) });
await opt("does").first().click();
await opt("watch").first().click();
await page.waitForTimeout(200);

/* question 2 — vocabulary */
await page.click('[aria-label="السؤال 2"]');
await page.waitForTimeout(300);
const vocabLabels = ["الممر", "المكتبة", "الزي المدرسي", "ساحة اللعب", "مختبر الحاسوب"];
const vocabInputs = await page.locator("article input").count();
log("vocab inputs:", vocabInputs);
if (vocabInputs !== 5) problems.push(`expected 5 vocabulary inputs, got ${vocabInputs}`);
const shownArabic = await page.locator("article").innerText();
for (const w of vocabLabels) if (!shownArabic.includes(w)) problems.push("missing arabic word " + w);
for (const bad of ["corridor", "library", "uniform"]) {
  if (shownArabic.includes(bad)) problems.push("translation leaked before submit: " + bad);
}
await page.locator("article input").nth(0).fill("corridor");
await page.locator("article input").nth(1).fill("the library");
await page.locator("article input").nth(2).fill("uniform");
await page.locator("article input").nth(3).fill("playground");
await page.locator("article input").nth(4).fill("computer lab");
await shot(page, "03-vocab-desktop");

/* question 4 — reading */
await page.click('[aria-label="السؤال 4"]');
await page.waitForTimeout(300);
const passage = await page.locator("article").innerText();
if (!passage.includes("Our school is small")) problems.push("passage not shown");
const badges = await page.$$eval("article button", (bs) =>
  bs.map((b) => b.querySelector("span")?.textContent?.trim()),
);
const hasABCD = ["A", "B", "C", "D"].every((l, i) => badges[i] === l);
if (!hasABCD) problems.push("MCQ letters are not A B C D: " + JSON.stringify(badges.slice(0, 6)));
await shot(page, "04-reading-desktop", true);

/* question 7 — word order */
await page.click('[aria-label="السؤال 7"]');
await page.waitForTimeout(300);
await page.getByRole("button", { name: "I", exact: true }).click();
await page.waitForTimeout(150);
await page.getByRole("button", { name: "borrow", exact: true }).click();
await page.waitForTimeout(150);
await shot(page, "05-order-desktop");

/* last question → submit */
await page.click('[aria-label="السؤال 8"]');
await page.waitForTimeout(300);
const submitBtn = page.getByRole("button", { name: "تسليم الاختبار" });
if ((await submitBtn.count()) !== 1) problems.push("submit button missing on last question");
await shot(page, "06-last-desktop");
await submitBtn.click();
await page.waitForTimeout(700);

const resultsText = await page.locator("body").innerText();
if (!resultsText.includes("لمى الحسن")) problems.push("student name missing on results");
if (!resultsText.includes("الإجابة الصحيحة")) problems.push("correct answers not shown after submit");
const scoreShown = await page.locator("text=العلامة النهائية").count();
if (!scoreShown) problems.push("final mark missing");
await shot(page, "07-results-desktop", true);

/* reload → results restored */
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(500);
const restored = await page.locator("text=العلامة النهائية").count();
if (!restored) problems.push("attempt not restored after reload");
log("restore after reload: ok");

/* TXT download */
const dl = page.waitForEvent("download");
await page.getByRole("button", { name: "تنزيل التقرير (TXT)" }).click();
const file = await dl;
const path = await file.path();
const txt = fs.readFileSync(path, "utf8");
if (!txt.includes("لمى الحسن")) problems.push("TXT missing name");
if (!txt.includes("الشعبة")) {
  /* good */
} else problems.push("TXT contains class field");
if (!txt.includes("الإجابة") && !txt.includes("الصواب")) problems.push("TXT missing answers");
if (/[0-9]{1,2}:\[0-9]{2}/.test(txt)) problems.push("TXT contains a clock time");
log("TXT bytes:", txt.length, "| bom:", txt.charCodeAt(0) === 0xfeff);

/* teacher area */
await page.getByRole("button", { name: "منطقة المعلم" }).click();
await page.waitForTimeout(300);
await page.locator('input[type="password"]').fill("wrong");
await page.getByRole("button", { name: "دخول" }).click();
await page.waitForTimeout(200);
const errShown = await page.locator("text=كلمة المرور غير صحيحة").count();
if (!errShown) problems.push("wrong-password message missing");
await page.locator('input[type="password"]').fill("somer173");
await page.getByRole("button", { name: "دخول" }).click();
await page.waitForTimeout(400);
const teacherText = await page.locator("body").innerText();
for (const need of ["الأسئلة الثمانية", "مفردات سؤال المفردات", "خريطة تغطية", "سومر شاهين"])
  if (!teacherText.includes(need)) problems.push("teacher area missing: " + need);
if (!teacherText.includes("somer173") && !teacherText.includes("حاجز واجهة"))
  problems.push("security note missing");
await shot(page, "08-teacher-desktop", true);
await ctx.close();

/* ───────────────────────── mobile ───────────────────────── */
const mctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const m = await mctx.newPage();
m.on("pageerror", (e) => problems.push("mobile pageerror: " + e.message));
await m.goto(BASE, { waitUntil: "networkidle" });
await m.waitForTimeout(500);
await shot(m, "10-start-mobile", true);
await m.fill("#student-name", "لمى الحسن");
await m.getByRole("button", { name: "ابدأ الاختبار" }).click();
await m.waitForTimeout(400);
await shot(m, "11-q1-mobile", true);
await m.click('[aria-label="السؤال 2"]');
await m.waitForTimeout(300);
await shot(m, "12-vocab-mobile", true);
await m.click('[aria-label="السؤال 4"]');
await m.waitForTimeout(300);
await shot(m, "13-reading-mobile", true);

/* horizontal overflow check */
const overflow = await m.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);
log("mobile horizontal overflow px:", overflow);
if (overflow > 1) problems.push("horizontal overflow on mobile: " + overflow);
await mctx.close();

await browser.close();

console.log("\n================ RESULT ================");
if (problems.length === 0) console.log("ALL CHECKS PASSED");
else {
  console.log("PROBLEMS:");
  problems.forEach((p) => console.log(" -", p));
}
