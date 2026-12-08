import { chromium } from "playwright";

const BASE = process.env.BASE || "http://127.0.0.1:8099";
const problems = [];
const log = (...a) => console.log("•", ...a);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 950 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => problems.push("pageerror: " + e.message));

const opt = (page, i) => page.locator("article button").nth(i);
const dot = (n) => page.click(`[aria-label="السؤال ${n}"]`);

await page.goto(BASE, { waitUntil: "networkidle" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle" });
await page.fill("#student-name", "لمى الحسن");
await page.getByRole("button", { name: "ابدأ الاختبار" }).click();
await page.waitForTimeout(300);

/* ── answer every branch correctly ── */
// 1 · Present Simple
await opt(page, 1).click();
await opt(page, 5).click();
// 2 · vocabulary
await dot(2);
const answers = ["corridor", "library", "school uniform", "playground", "computer lab"];
for (let i = 0; i < 5; i++) await page.locator("article input").nth(i).fill(answers[i]);
// 3 · stages
await dot(3);
await opt(page, 0).click();
await opt(page, 5).click();
// 4 · reading
await dot(4);
for (const i of [0, 5, 10, 12]) await opt(page, i).click();
// 5 · silent h
await dot(5);
await opt(page, 2).click();
await opt(page, 5).click();
// 6 · do / does
await dot(6);
await opt(page, 1).click();
await opt(page, 5).click();
// 7 · word order
await dot(7);
await page.waitForTimeout(300);
// Use data-pool-word attribute to only target pool buttons (not placed ones)
const poolBtn = (w) => page.locator(`article button[data-pool-word="${w}"]`).first();
for (const w of ["I", "borrow", "books", "from", "the", "library"])
  await poolBtn(w).click();
await page.waitForTimeout(200);
// Sentence 2
for (const w of ["We", "play", "in", "the", "playground", "at", "break"])
  await poolBtn(w).click();
// 8 · have to
await dot(8);
await opt(page, 1).click();
await opt(page, 4).click();

await dot(8);
const done = await page.locator("text=/أجبتِ 8 من 8/").count();
if (!done) problems.push("not all questions marked answered");

await page.getByRole("button", { name: "تسليم الاختبار" }).click();
await page.waitForTimeout(600);

const txt = await page.locator("body").innerText();
const expect = ["100%", "42 / 42", "لمى الحسن"];
for (const e of expect) if (!txt.includes(e)) problems.push("results missing: " + e);
const stats = await page.locator("section .grid.grid-cols-3 > div > div").allInnerTexts();
log("stats:", JSON.stringify(stats));
if (stats[0] !== "21") problems.push(`expected 21 correct, got ${stats[0]}`);
if (stats[2] !== "0") problems.push(`expected 0 wrong, got ${stats[2]}`);
if (stats[4] !== "0") problems.push(`expected 0 unanswered, got ${stats[4]}`);
if (!txt.includes("42 / 42")) problems.push("score line is not 42 / 42");
if (!txt.includes("100%")) problems.push("percent is not 100%");

/* explanations only after submit — check they exist now */
const expl = await page.locator("text=التفسير").count();
log("explanation blocks:", expl);
if (expl < 20) problems.push("expected an explanation per branch after submit");

/* ── a blank attempt must score zero ── */
await page.getByRole("button", { name: "اختبار جديد" }).first().click();
await page.waitForTimeout(300);
await page.fill("#student-name", "سارة");
await page.getByRole("button", { name: "ابدأ الاختبار" }).click();
await page.waitForTimeout(300);
await page.click('[aria-label="السؤال 8"]');
await page.getByRole("button", { name: "تسليم الاختبار" }).click();
await page.waitForTimeout(500);
const zero = await page.locator("body").innerText();
if (!zero.includes("0%")) problems.push("blank attempt should be 0%");
const stats2 = await page.locator("section .grid.grid-cols-3 > div > div").allInnerTexts();
log("blank stats:", JSON.stringify(stats2));
if (stats2[4] !== "21") problems.push("blank attempt should have 21 unanswered");
if (!zero.includes("لم تُجب")) problems.push("unanswered answer text missing");

await browser.close();
console.log("\n============ SCORING RESULT ============");
if (problems.length === 0) console.log("ALL SCORING CHECKS PASSED");
else problems.forEach((p) => console.log(" -", p));
