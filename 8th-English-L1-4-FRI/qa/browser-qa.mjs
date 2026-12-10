import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";

const baseURL = process.env.QA_BASE_URL || "http://localhost:3000";
const output = "qa/screenshots";
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
const checks = [];

function monitor(page) {
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", async (dialog) => {
    errors.push(`Unexpected confirmation dialog: ${dialog.message()}`);
    await dialog.dismiss();
  });
}

async function shot(page, name, fullPage = false) {
  const dimensions = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, viewport: window.innerWidth }));
  assert.ok(dimensions.content <= dimensions.viewport + 1, `${name} has horizontal overflow: ${dimensions.content} > ${dimensions.viewport}`);
  await page.screenshot({ path: `${output}/${name}.png`, fullPage, animations: "disabled" });
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  const page = await desktop.newPage();
  monitor(page);
  await page.goto(baseURL, { waitUntil: "networkidle" });
  assert.equal(await page.locator("h1").getAttribute("aria-label"), "English Exam – Grade 8");
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  assert.equal(await page.locator("main > .contact-strip-top").count(), 1);
  assert.equal(await page.locator('a[href="tel:0930215022"]').count(), 2);
  assert.equal(await page.locator('a[href="https://wa.me/963930215022"] svg').count(), 2);
  await shot(page, "welcome-desktop");
  checks.push("Desktop welcome, top and bottom contact strips, LTR direction, telephone and WhatsApp SVG links");

  await page.getByLabel("Student Name").fill("Lina Haddad");
  await page.getByRole("button", { name: "Start Exam" }).click();
  await page.locator(".question-card").waitFor();
  assert.equal(await page.locator(".question-map button").count(), 16);
  assert.equal(await page.locator(".option-letter").allTextContents().then((items) => items.join(",")), "A,B,C,D");
  assert.equal(await page.getByText("Correct answer", { exact: true }).count(), 0);
  await shot(page, "exam-desktop");
  checks.push("16-question navigation, English A–D choices, hidden pre-submission key, desktop exam");
  await page.getByRole("button", { name: "Question 3, unanswered" }).click();
  assert.equal(await page.locator(".question-header h1").textContent(), "Sentence Architecture");
  assert.equal(await page.locator(".integrated-segment h2").textContent(), "The Routine Editor");
  assert.equal(await page.locator(".exam-part").count(), 11);
  await page.locator(".integrated-segment").scrollIntoViewIfNeeded();
  await shot(page, "exam-extension-desktop");
  await page.getByRole("button", { name: "Question 1, unanswered" }).click();

  await page.locator("#adjective-plural").fill("kind");
  await page.waitForFunction(() => (localStorage.getItem("english-exam-grade8-version-b-progress") || "").includes("kind"));
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await page.locator("#adjective-plural").inputValue(), "kind");
  assert.equal(await page.getByText("Lina Haddad", { exact: true }).count(), 1);
  const mute = page.getByRole("button", { name: "Mute sound" });
  await mute.click();
  assert.equal(await page.getByRole("button", { name: "Unmute sound" }).count(), 1);
  checks.push("Automatic answer restoration, student restoration, working mute control");

  await page.evaluate(() => {
    const key = "english-exam-grade8-version-b-progress";
    const saved = JSON.parse(localStorage.getItem(key));
    saved.currentQuestion = 0;
    saved.answers = {
      ...saved.answers,
      "adjective-classify": "3",
      "adjective-plural": "kind",
      "adjective-error": "It is fast",
      "adjective-rebuild": "It | is | an | old | airport",
      "adjective-conversation": "cold",
      "ferry-summary": "0",
      "ferry-arrival": "A small market near the harbour",
      "ferry-reference": "2",
      "ferry-true-false": "1",
      "ferry-present-perfect": "has shown",
      "ferry-meaning": "0",
      "future-purpose": "To convey knowledge."
    };
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.locator(".sidebar-submit").click();
  await page.waitForURL(/\/results\/[0-9a-f-]{36}/);
  await page.locator(".score-dial strong").waitFor();
  assert.equal(await page.locator(".score-dial strong").textContent(), "13");
  const metrics = await page.locator(".result-metrics strong").allTextContents();
  assert.deepEqual(metrics, ["11", "1", "145", "1"]);
  assert.equal(await page.locator(".score-dial span").textContent(), "out of 165");
  assert.equal(await page.getByText("Partial credit", { exact: true }).count(), 1);
  await shot(page, "results-desktop");
  const resultsURL = page.url();
  checks.push("Immediate results navigation; exact 13/165 score; 11 correct, 1 incorrect, 145 blank, 1 partial");

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download TXT report" }).click();
  const download = await downloadPromise;
  assert.ok(download.suggestedFilename().includes("Lina-Haddad"));
  const path = await download.path();
  const report = fs.readFileSync(path, "utf8");
  assert.ok(report.includes("Student Name: Lina Haddad"));
  assert.ok(report.includes("Final Score: 13 / 165"));
  assert.ok(report.includes("Integrated Lesson Section: The Present Bridge"));
  assert.ok(report.includes("يعتمد على"));
  assert.ok(report.charCodeAt(0) === 0xfeff);
  checks.push("UTF-8 BOM report, student filename, calculated score and original Arabic prompts");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(resultsURL, { waitUntil: "networkidle" });
  await shot(page, "results-mobile");
  checks.push("Mobile results rendering");

  const teacher = await desktop.newPage();
  monitor(teacher);
  await teacher.setViewportSize({ width: 1440, height: 1000 });
  await teacher.goto(`${baseURL}/teacher`, { waitUntil: "networkidle" });
  await teacher.getByLabel("Teacher Password").fill("incorrect");
  await teacher.getByRole("button", { name: "Open Teacher Area" }).click();
  await teacher.getByText("The password is incorrect. Please try again.").waitFor();
  await teacher.getByLabel("Teacher Password").fill("somer173");
  await teacher.getByRole("button", { name: "Open Teacher Area" }).click();
  await teacher.getByText("All structural checks passed").waitFor();
  await teacher.locator("#overview").scrollIntoViewIfNeeded();
  await shot(teacher, "teacher-desktop");
  assert.equal(await teacher.locator(".distribution-table tbody tr").count(), 16);
  assert.equal(await teacher.locator(".teacher-question").count(), 16);
  assert.ok((await teacher.locator(".distribution-table").textContent()).includes("Lesson 31 — Present Perfect"));
  assert.ok(await teacher.locator(".attempt-record").count() >= 1);
  checks.push("Teacher rejection/login, 16 consolidated source rows with integrated lessons through Lesson 31, and persisted attempt");

  await teacher.goto(`${baseURL}/teacher/print/exam`, { waitUntil: "networkidle" });
  assert.equal(await teacher.locator(".print-question").count(), 16, `${teacher.url()} :: ${(await teacher.locator("body").innerText()).slice(0, 600)}`);
  assert.equal(await teacher.locator(".print-key").count(), 0);
  await teacher.evaluate(() => { window.print = () => { document.body.dataset.printInvoked = "true"; }; });
  await teacher.getByRole("button", { name: "Print document" }).click();
  assert.equal(await teacher.locator("body").getAttribute("data-print-invoked"), "true");
  await teacher.goto(`${baseURL}/teacher/print/key`, { waitUntil: "networkidle" });
  assert.equal(await teacher.locator(".print-question").count(), 16);
  assert.equal(await teacher.locator(".print-part").count(), 157);
  await teacher.goto(`${baseURL}/teacher/print/guide`, { waitUntil: "networkidle" });
  assert.equal(await teacher.locator(".print-question").count(), 16);
  assert.equal(await teacher.getByText("Marking and partial-credit rule", { exact: true }).count(), 157);
  checks.push("Protected printable exam, 157-item answer key and 157-item marking guide");

  await teacher.goto(`${baseURL}/teacher`, { waitUntil: "networkidle" });
  await teacher.setViewportSize({ width: 390, height: 844 });
  await teacher.locator("#overview").scrollIntoViewIfNeeded();
  await shot(teacher, "teacher-mobile");
  checks.push("Mobile Teacher Area rendering");

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mobilePage = await mobile.newPage();
  monitor(mobilePage);
  await mobilePage.goto(baseURL, { waitUntil: "networkidle" });
  await shot(mobilePage, "welcome-mobile");
  await mobilePage.getByLabel("Student Name").fill("Omar Nasser");
  await mobilePage.getByRole("button", { name: "Start Exam" }).click();
  await mobilePage.getByRole("button", { name: "Question 8, unanswered" }).click();
  assert.equal(await mobilePage.locator(".arabic-prompt").count(), 12);
  assert.equal(await mobilePage.locator(".arabic-prompt[dir='rtl']").count(), 12);
  assert.equal(await mobilePage.locator(".question-card .choice-option").count(), 0);
  const saved = await mobilePage.evaluate(() => localStorage.getItem("english-exam-grade8-version-b-progress"));
  assert.ok(!saved.toLowerCase().includes('"class"'));
  assert.ok(!saved.toLowerCase().includes('"section"'));
  await shot(mobilePage, "exam-mobile");
  checks.push("Mobile welcome/exam; exactly 12 RTL vocabulary prompts; no choice fields; no extra student fields");

  assert.deepEqual(errors, []);
  checks.push("No browser runtime errors or confirmation dialogs");
  console.log(JSON.stringify({ status: "passed", checks }, null, 2));
} finally {
  await browser.close();
}
