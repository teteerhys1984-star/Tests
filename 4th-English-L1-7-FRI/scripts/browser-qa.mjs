import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import pg from "pg";

const base = "http://127.0.0.1:3000";
const out = new URL("../qa/", import.meta.url).pathname;
await mkdir(out, { recursive: true });
const initialClient = new pg.Client({ connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db" });
await initialClient.connect();
await initialClient.query("DELETE FROM exam_attempts WHERE student_name IN ('QA Student', 'QA Partial')");
await initialClient.end();
const checks = [];
const metrics = [];
function check(name, condition, detail = "") {
  if (!condition) throw new Error(`FAILED: ${name}${detail ? ` — ${detail}` : ""}`);
  checks.push({ name, status: "passed", detail });
  console.log(`PASS ${name}${detail ? ` — ${detail}` : ""}`);
}
async function overflow(page, label) {
  const sizes = await page.evaluate(() => ({ viewport: window.innerWidth, content: document.documentElement.scrollWidth }));
  metrics.push({ label, ...sizes });
  check(`${label} has no horizontal overflow`, sizes.content <= sizes.viewport + 1, JSON.stringify(sizes));
}

const publicResponse = await fetch(`${base}/api/exam`);
check("Public exam endpoint responds", publicResponse.status === 200);
const publicData = await publicResponse.json();
check("Public endpoint returns exactly 16 questions", publicData.questions.length === 16);
check("Public payload has 100 parts", publicData.questions.reduce((sum, q) => sum + q.subQuestions.length, 0) === 100);
check("Public payload hides answer keys and explanations", publicData.questions.every((q) => q.subQuestions.every((s) => !("answer" in s) && !("accepted" in s) && !("explanation" in s) && !("marks" in s))));
const unauthorized = await fetch(`${base}/api/teacher/content`);
check("Teacher content rejects missing password", unauthorized.status === 401);
const teacherResponse = await fetch(`${base}/api/teacher/content`, { headers: { "x-teacher-key": "somer173" } });
check("Teacher content accepts default password", teacherResponse.status === 200);
const teacherData = await teacherResponse.json();
check("Teacher bank has exact 8 + 8 distribution", teacherData.questions.filter((q) => q.source === "curriculum").length === 8 && teacherData.questions.filter((q) => q.source === "grammar").length === 8);
check("Teacher bank has one 12-item vocabulary task", teacherData.questions.filter((q) => q.isVocabulary).length === 1 && teacherData.questions.find((q) => q.isVocabulary).subQuestions.length === 12);
check("All multiple choice tasks have four options", teacherData.questions.every((q) => q.subQuestions.every((s) => s.kind !== "choice" || s.options.length === 4)));
check("All parts have explanations and marks", teacherData.questions.every((q) => q.subQuestions.every((s) => s.explanation.length > 10 && s.marks === 1)));

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
const page = await context.newPage();
let dialogSeen = false;
page.on("dialog", async (dialog) => { dialogSeen = true; await dialog.dismiss(); });
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));

await page.goto(base, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Start Exam" }).waitFor();
check("Start screen has exactly one student information input", await page.locator(".start-form input").count() === 1);
check("Start screen has no forbidden information labels", !/Class|Section|School|Email/.test(await page.locator(".start-form").innerText()));
await page.screenshot({ path: `${out}start-desktop.png`, fullPage: true });
await overflow(page, "Desktop start screen");
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: `${out}start-mobile.png`, fullPage: true });
await overflow(page, "Mobile start screen");
await page.setViewportSize({ width: 1440, height: 1000 });
check("Phone contact uses the required tel link", await page.locator('a[href="tel:0930215022"]').count() === 1);
check("WhatsApp contact uses the required URL and a real SVG", await page.locator('a[href="https://wa.me/963930215022"] svg').count() === 1);
await page.getByRole("button", { name: "Start Exam" }).click();
await page.locator("#name-error").waitFor();
check("Exam does not start without a valid student name", (await page.locator("#name-error").innerText()).includes("at least two letters") && await page.locator(".start-form").isVisible());

await page.getByLabel(/Student Name/).fill("QA Student");
await page.getByRole("button", { name: "Start Exam" }).click();
await page.locator(".question-card").waitFor();
check("Exam opens with 16 navigation buttons", await page.locator(".question-number").count() === 16);
const firstAnswer = teacherData.questions[0].subQuestions[0].answer;
await page.locator(".sub-question").first().locator(".choice-option").nth(firstAnswer).click();
const savedBeforeReload = await page.evaluate(() => localStorage.getItem("grade4-english-exam-v1"));
check("Answers autosave to localStorage", savedBeforeReload?.includes(teacherData.questions[0].subQuestions[0].id));
await page.reload({ waitUntil: "networkidle" });
await page.locator(".question-card").waitFor();
check("Refresh restores current exam and selected answer", await page.locator(".sub-question").first().locator("input").nth(firstAnswer).isChecked());
await page.screenshot({ path: `${out}exam-desktop.png`, fullPage: false });
await overflow(page, "Desktop examination");

for (let qi = 0; qi < teacherData.questions.length; qi += 1) {
  const question = teacherData.questions[qi];
  await page.locator(".question-number").nth(qi).click();
  await page.locator(".question-card h1").filter({ hasText: question.title }).waitFor();
  for (let si = 0; si < question.subQuestions.length; si += 1) {
    const item = question.subQuestions[si];
    const part = page.locator(".sub-question").nth(si);
    if (item.kind === "choice") {
      const checked = await part.locator("input").nth(item.answer).isChecked();
      if (!checked) await part.locator(".choice-option").nth(item.answer).click();
    } else if (item.kind === "text") {
      await part.locator("input").fill(item.accepted[0]);
    } else {
      const clear = part.getByRole("button", { name: "Clear order" });
      if (await clear.isEnabled()) await clear.click();
      for (const token of item.answer) await part.locator(".word-bank").getByRole("button", { name: token, exact: true }).click();
    }
  }
  if (question.isVocabulary) {
    check("Vocabulary task shows exactly 12 Arabic prompts", await page.locator(".arabic-prompt").count() === 12);
    await page.screenshot({ path: `${out}vocabulary-desktop.png`, fullPage: false });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `${out}exam-mobile.png`, fullPage: false });
    await overflow(page, "Mobile examination");
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
}
check("All main questions show answered without correctness feedback", await page.locator(".question-number.complete").count() === 16);
check("No answers or explanations are visible before submission", !/Correct answer|Explanation:|Final Score/.test(await page.locator(".exam-workspace").innerText()));
const studentExamText = await page.locator(".exam-workspace").innerText();
const exposedLessons = teacherData.questions.filter((q) => q.lesson.length < 35 && studentExamText.includes(q.lesson)).map((q) => q.lesson);
check("Student exam hides lesson and repository names", exposedLessons.length === 0 && !/English-Curriculum-SY|English-Course/.test(studentExamText), exposedLessons.join(", "));
await page.getByRole("button", { name: "Mute sound" }).click();
check("Mute control persists its state", await page.evaluate(() => localStorage.getItem("grade4-english-exam-muted")) === "true");

await page.getByRole("button", { name: "Submit Exam", exact: true }).click();
await page.locator(".result-hero").waitFor();
check("Submission opens results without confirmation", !dialogSeen);
check("Every correct answer produces 100 / 100", (await page.locator(".score-number").innerText()) === "100");
check("Fully correct submission counts 100 correct parts", (await page.locator(".correct-stat strong").innerText()) === "100");
check("Results show all 16 main-question score blocks", await page.locator(".result-question").count() === 16);
check("Results show all 100 explanations", await page.locator(".explanation").count() === 100);
await page.waitForFunction(() => window.scrollY === 0);
check("Results open at the final score instead of retaining exam scroll", await page.locator(".result-hero").isVisible());
await page.screenshot({ path: `${out}results-desktop.png`, fullPage: false });
await overflow(page, "Desktop results");
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: `${out}results-mobile.png`, fullPage: false });
await overflow(page, "Mobile results");
await page.setViewportSize({ width: 1440, height: 1000 });

const [download] = await Promise.all([
  page.waitForEvent("download"),
  page.getByRole("button", { name: "Download TXT Report" }).click(),
]);
check("TXT filename uses student name", download.suggestedFilename().includes("QA-Student"));
await download.saveAs(`${out}student-report.txt`);
const report = await readFile(`${out}student-report.txt`, "utf8");
check("TXT report starts with UTF-8 BOM", report.charCodeAt(0) === 0xfeff);
check("TXT report contains score and all main questions", report.includes("Final Score: 100 / 100") && (report.match(/QUESTION \d+:/g) || []).length === 16);
check("TXT report contains no Arabic text", !/[\u0600-\u06FF]/.test(report));
await page.reload({ waitUntil: "networkidle" });
await page.locator(".result-hero").waitFor();
check("Submitted results restore after refresh", (await page.locator(".score-number").innerText()) === "100");

await page.goto(`${base}/teacher`, { waitUntil: "networkidle" });
await page.screenshot({ path: `${out}teacher-login-desktop.png`, fullPage: true });
await page.getByLabel("Teacher Password").fill("wrong-password");
await page.getByRole("button", { name: "Open Teacher Area" }).click();
await page.getByText("Incorrect password. Please try again.").waitFor();
check("Wrong teacher password shows English error", true);
await page.getByLabel("Teacher Password").fill("somer173");
await page.getByRole("button", { name: "Open Teacher Area" }).click();
await page.getByText("Complete question bank").waitFor();
await page.locator(".teacher-question").nth(15).waitFor();
await page.locator(".teacher-question-body").waitFor();
await page.waitForTimeout(300);
const teacherQuestionCount = await page.locator(".teacher-question").count();
await page.screenshot({ path: `${out}teacher-desktop.png`, fullPage: false });
check("Teacher Area lists 16 main questions", teacherQuestionCount === 16, `count=${teacherQuestionCount}`);
await overflow(page, "Desktop Teacher Area");
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: `${out}teacher-mobile.png`, fullPage: false });
await overflow(page, "Mobile Teacher Area");
await page.setViewportSize({ width: 1440, height: 1000 });

await page.getByRole("button", { name: "Marks and Printing" }).click();
check("Mark distribution contains 16 rows and 100 marks", await page.locator(".distribution-table tbody tr").count() === 16 && (await page.locator(".distribution-table tfoot").innerText()).includes("100"));
await page.evaluate(() => { window.print = () => { window.__printCalled = (window.__printCalled || 0) + 1; }; });
await page.getByRole("button", { name: "Print Examination" }).click();
await page.locator(".print-document").waitFor({ state: "attached" });
check("Printable exam contains all 16 questions", await page.locator(".print-question").count() === 16);
check("Blank printable exam hides correct answers", !(await page.locator(".print-document").innerText()).includes("Correct answer"));
await page.waitForFunction(() => window.__printCalled === 1);
await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
await page.locator(".print-document").waitFor({ state: "detached" });
await page.getByRole("button", { name: "Print Answer Key" }).click();
await page.locator(".print-document").waitFor({ state: "attached" });
check("Printable answer key contains 100 correct answers", (await page.locator(".print-document").innerText()).match(/Correct answer \(/g)?.length === 100);
await page.waitForFunction(() => window.__printCalled === 2);
check("Print controls invoke browser printing", true);
await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));

await page.getByRole("button", { name: /Student Attempts/ }).click();
await page.getByPlaceholder("Search by student name").fill("QA Student");
check("Teacher attempt review finds submitted student", await page.locator(".attempt-table tbody tr").count() === 1);
await page.getByRole("button", { name: "View Details" }).click();
await page.locator(".attempt-modal").waitFor();
check("Teacher attempt detail includes full marked result", await page.locator(".attempt-modal .result-question").count() === 16);
await page.getByRole("button", { name: "Close", exact: true }).click();

const partialResponse = await fetch(`${base}/api/attempts`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ studentName: "QA Partial", answers: { "c-family-7": ["She", "has"] } }),
});
const partialData = await partialResponse.json();
check("Partial ordering and unanswered counts mark correctly", partialResponse.status === 200 && partialData.result.score === 0.5 && partialData.result.partialCount === 1 && partialData.result.unansweredCount === 99, JSON.stringify({ score: partialData.result.score, partial: partialData.result.partialCount, blank: partialData.result.unansweredCount }));
check("No browser runtime errors occurred", pageErrors.length === 0, pageErrors.join(" | "));

const client = new pg.Client({ connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres@127.0.0.1:5432/app_db" });
await client.connect();
await client.query("DELETE FROM exam_attempts WHERE student_name IN ('QA Student', 'QA Partial')");
await client.end();
check("QA submissions removed after verification", true);

await browser.close();
const summary = { passed: checks.length, checks, metrics, screenshots: ["start-desktop.png", "start-mobile.png", "exam-desktop.png", "exam-mobile.png", "vocabulary-desktop.png", "results-desktop.png", "results-mobile.png", "teacher-login-desktop.png", "teacher-desktop.png", "teacher-mobile.png"] };
await writeFile(`${out}qa-results.json`, JSON.stringify(summary, null, 2));
console.log(`\n${checks.length} browser and API checks passed.`);
