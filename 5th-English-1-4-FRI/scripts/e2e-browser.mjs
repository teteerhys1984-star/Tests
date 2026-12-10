/* Browser end-to-end check (requires Playwright, installed outside the project).
   Usage: BASE=http://localhost:3100 node e2e-browser.mjs   (answers JSON at /tmp/answers.json) */
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE || "http://localhost:3100";
const answers = JSON.parse(fs.readFileSync("/tmp/answers.json", "utf8"));
fs.mkdirSync("/tmp/shots", { recursive: true });
const log = (ok, msg) => console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);

const browser = await chromium.launch();

async function run(label, viewport) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true });
  const page = await ctx.newPage();
  const dialogs = [];
  page.on("dialog", (d) => {
    dialogs.push(d.message());
    d.dismiss();
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(BASE + "/");
  await page.waitForSelector("text=Start Exam");
  await page.screenshot({ path: `/tmp/shots/${label}-welcome.png`, fullPage: true });
  const welcomeText = await page.innerText("body");
  log(!/\b(class|section|timer)\b/i.test(welcomeText.replace(/classroom/gi, "")), `${label}: welcome has no Class/Section/timer text`);
  log((await page.locator("input").count()) === 1, `${label}: exactly one input (Student Name) on welcome`);
  log(await page.locator('a[href="tel:0930215022"]').isVisible(), `${label}: tel link visible`);
  log((await page.locator('a[href="https://wa.me/963930215022"] svg').count()) === 1, `${label}: WhatsApp SVG icon link`);
  log(welcomeText.includes("Engineer Somer Shaheen"), `${label}: contact name`);

  await page.click("text=Start Exam");
  log(await page.locator("text=Please enter your name").isVisible(), `${label}: empty name blocked with message`);
  await page.fill("#student-name", "A1");
  await page.click("text=Start Exam");
  log(await page.locator("text=Please use letters only").isVisible(), `${label}: invalid name blocked`);
  await page.fill("#student-name", "Layla Hassan");
  await page.click("text=Start Exam");
  await page.waitForURL("**/exam");
  await page.waitForSelector("text=Question 1 of 16");

  const titles = [];
  for (let i = 0; i < 16; i++) {
    titles.push(await page.locator("h2").first().innerText());
    if (i === 0) await page.screenshot({ path: `/tmp/shots/${label}-exam-q1.png`, fullPage: true });
    if (i < 15) await page.click("text=Next →");
  }
  log(titles.length === 16 && new Set(titles).size === 16, `${label}: navigated 16 distinct questions: ${titles.join(" | ")}`);
  await page.click("text=← Previous");
  await page.click('button[aria-label^="Question 4,"]');
  await page.waitForSelector("text=Words in English");
  await page.screenshot({ path: `/tmp/shots/${label}-exam-vocab.png`, fullPage: true });
  const arCount = await page.locator("bdi.ar").count();
  log(arCount === 12, `${label}: 12 Arabic vocabulary prompts rendered (${arCount})`);
  const dirOk = await page.locator("bdi.ar").first().evaluate((el) => getComputedStyle(el).direction === "rtl" && getComputedStyle(el).unicodeBidi.includes("isolate"));
  log(dirOk, `${label}: Arabic prompt is rtl + isolate`);
  const bodyDir = await page.evaluate(() => getComputedStyle(document.body).direction);
  log(bodyDir === "ltr", `${label}: body direction ltr`);
  await page.locator("input[type=text]").nth(0).fill("tongue");
  await page.locator("input[type=text]").nth(1).fill("canteen");

  await page.click('button[aria-label^="Question 5,"]');
  await page.locator('button[role=radio]:has-text("True")').first().click();
  const letters = await page.locator(".opt-letter").allInnerTexts();
  log(letters.every((l) => ["A", "B", "C", "D"].includes(l)), `${label}: MCQ letters are A-D only (${letters.join("")})`);
  await page.click('button[aria-label^="Question 15,"]');
  await page.locator(".chip-pool .chip").first().click();
  log((await page.locator(".chip-area .chip.placed").count()) === 1, `${label}: order chip placed`);
  const t = await page.innerText("body");
  log(!/correct answer|explanation|well done|score/i.test(t), `${label}: no feedback text during exam`);

  await page.reload();
  await page.waitForSelector("text=Question 15 of 16");
  log((await page.locator(".chip-area .chip.placed").count()) === 1, `${label}: progress + question restored after reload`);
  await page.click('button[aria-label^="Question 4,"]');
  log((await page.locator("input[type=text]").nth(0).inputValue()) === "tongue", `${label}: typed answer restored after reload`);

  await page.click("text=Sound: On");
  log(await page.locator("text=Sound: Off").isVisible(), `${label}: sound toggle works`);

  await page.evaluate((a) => {
    const k = "english-exam-grade5-state-v1";
    const s = JSON.parse(localStorage.getItem(k));
    s.answers = a;
    s.current = 0;
    localStorage.setItem(k, JSON.stringify(s));
  }, answers);
  await page.reload();
  await page.waitForSelector("text=Question 1 of 16");
  const submit = page.locator("button", { hasText: "Submit Exam" });
  log((await submit.innerText()).trim() === "Submit Exam", `${label}: button text is exactly "Submit Exam"`);
  await submit.click();
  await page.waitForURL("**/results", { timeout: 5000 });
  log(dialogs.length === 0, `${label}: no dialog/confirmation on submit`);
  await page.waitForSelector("text=Download TXT Report");
  const resText = await page.innerText("body");
  await page.screenshot({ path: `/tmp/shots/${label}-results.png`, fullPage: true });
  log(resText.includes("97.5"), `${label}: results show 97.5 (expected)`);
  log(resText.includes("Layla Hassan"), `${label}: student name on results`);
  log(/Correct answers/.test(resText) && /Incorrect answers/.test(resText) && /Unanswered/.test(resText), `${label}: counts displayed`);
  await page.locator("details.rq > summary").first().click();
  await page.locator("details.rq > summary").nth(3).click();
  await page.screenshot({ path: `/tmp/shots/${label}-results-open.png`, fullPage: false });
  log(!/duration|elapsed|time taken|time spent|started at|finished at|submitted at/i.test(resText), `${label}: no exam-time data in results`);

  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("text=Download TXT Report")]);
  const file = "/tmp/shots/" + dl.suggestedFilename();
  await dl.saveAs(file);
  const buf = fs.readFileSync(file);
  const txt = buf.toString("utf8");
  log(dl.suggestedFilename() === "English-Exam-Grade-5-Report-Layla-Hassan.txt", `${label}: report filename ${dl.suggestedFilename()}`);
  log(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, `${label}: report is UTF-8 (BOM)`);
  log(txt.includes("اللسان") && txt.includes("Final Score: 97.5 / 100"), `${label}: report has Arabic prompts and score`);
  log(!/duration|elapsed|time taken|time spent|started at|finished at|submitted at/i.test(txt), `${label}: no exam-time data in report`);

  const ls = await page.evaluate(() => {
    const st = JSON.parse(localStorage.getItem("english-exam-grade5-state-v1"));
    return JSON.stringify({ lsKeys: Object.keys(localStorage), stateKeys: Object.keys(st), attemptKeys: Object.keys(JSON.parse(localStorage.getItem("english-exam-grade5-attempts-v1"))[0]) });
  });
  log(!/class|section|time|duration/i.test(ls), `${label}: localStorage keys have no class/section/time data ${ls}`);

  await page.reload();
  await page.waitForSelector("text=Download TXT Report");
  log(true, `${label}: results survive reload`);

  await page.goto(BASE + "/teacher");
  await page.waitForSelector("text=Teacher Login");
  await page.screenshot({ path: `/tmp/shots/${label}-teacher-login.png` });
  await page.fill("#pw", "wrong");
  await page.click("text=Log In");
  log(await page.locator("text=Incorrect password").isVisible(), `${label}: wrong password rejected`);
  await page.fill("#pw", "somer173");
  await page.click("text=Log In");
  await page.waitForSelector("text=Exam structure checks");
  await page.screenshot({ path: `/tmp/shots/${label}-teacher-overview.png`, fullPage: true });
  const tt = await page.innerText("body");
  log((await page.locator(".bad-dot").count()) === 0, `${label}: all teacher structure checks green`);
  log(/Total marks: 100/.test(tt), `${label}: teacher shows total 100`);
  await page.click("text=Questions and Answer Key");
  await page.waitForSelector("text=Model answer:");
  await page.screenshot({ path: `/tmp/shots/${label}-teacher-key.png` });
  await page.click("button[role=tab]:has-text('Marking Guide')");
  await page.waitForSelector("text=How marks are awarded");
  await page.click("button[role=tab]:has-text('Student Attempts')");
  await page.waitForSelector("text=Layla Hassan");
  await page.screenshot({ path: `/tmp/shots/${label}-teacher-attempts.png` });
  await page.click("text=View answers");
  await page.waitForSelector("text=Print Report");
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => (document.body.dataset.print = "key"));
  const keyVisible = await page.locator(".print-key").isVisible();
  const examHidden = !(await page.locator(".print-exam").isVisible());
  await page.evaluate(() => (document.body.dataset.print = "exam"));
  const examVisible = await page.locator(".print-exam").isVisible();
  await page.evaluate(() => (document.body.dataset.print = "report"));
  const repVisible = await page.locator(".print-report").isVisible();
  const contactHidden = !(await page.locator(".contact-strip").isVisible());
  log(keyVisible && examHidden && examVisible && repVisible && contactHidden, `${label}: print layouts (exam/key/report) switch correctly`);
  await page.emulateMedia({ media: "screen" });

  log(errors.length === 0, `${label}: no page errors ${errors.join(";")}`);
  await ctx.close();
}

await run("desktop", { width: 1280, height: 900 });
await run("mobile", { width: 390, height: 844 });
await browser.close();
