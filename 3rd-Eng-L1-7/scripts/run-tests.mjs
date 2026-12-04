/* Real functional tests for the Grade 3 English Exam (jsdom + the actual React app). */
import { JSDOM } from "jsdom";
import fs from "node:fs";

const bundle = fs.readFileSync("/tmp/exam-test/bundle.js", "utf8");
let passed = 0, failed = 0;
const fail = (msg) => { failed++; console.error("  ✗ FAIL:", msg); };
const ok = (cond, msg) => { if (cond) { passed++; } else fail(msg); };

const dom = new JSDOM(`<!doctype html><html><body><div id="root"></div></body></html>`, {
  url: "http://localhost/",
  runScripts: "outside-only",
  pretendToBeVisual: true,
});
const { window } = dom;
const doc = window.document;

/* stubs for APIs jsdom lacks */
window.__captured = { blobs: [], prints: 0, clicks: [] };
window.scrollTo = () => {};
window.Element.prototype.scrollIntoView = () => {};
window.URL.createObjectURL = (b) => { window.__captured.blobs.push(b); return "blob:mock-" + window.__captured.blobs.length; };
window.URL.revokeObjectURL = () => {};
window.print = () => { window.__captured.prints++; };
window.confirm = () => { throw new Error("confirm() must never be called"); };
window.alert = () => { throw new Error("alert() must never be called"); };
window.HTMLAnchorElement.prototype.click = function () {
  window.__captured.clicks.push({ href: this.getAttribute("href"), download: this.getAttribute("download") });
};

window.eval(bundle);
const T = window.__TEST__;
const { React, createRoot, App, data, engine } = T;
const { QUESTIONS, EXAM_META, TOTAL_MARKS, PASSAGE } = data;

const tick = (ms = 25) => new Promise((r) => setTimeout(r, ms));
const $$ = (sel, root = doc) => [...root.querySelectorAll(sel)];
const $ = (sel, root = doc) => root.querySelector(sel);
const btnByText = (txt) => $$("button").find((b) => b.textContent.trim() === txt);
const btnStartsWith = (txt) => $$("button").find((b) => b.textContent.trim().startsWith(txt));
const click = async (el) => { el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); await tick(); };
const setInput = async (el, value) => {
  const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  set.call(el, value);
  el.dispatchEvent(new window.Event("input", { bubbles: true }));
  await tick();
};
const setSelect = async (el, value) => {
  const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  set.call(el, value);
  el.dispatchEvent(new window.Event("change", { bubbles: true }));
  await tick();
};
const bodyText = () => doc.body.textContent;
const AR = /[\u0600-\u06FF]/;

let root = null;
const mount = async () => {
  root = createRoot($("#root"));
  root.render(React.createElement(App));
  await tick(40);
};
const unmount = async () => { root.unmount(); await tick(); };

const pills = () => $$('nav[aria-label="Question navigation"] button');
const card = () => $("section");
const gotoQ = async (i) => { await click(pills()[i]); };
const answerSubCorrectly = async (q, i, valueOverride) => {
  const sub = q.subs[i];
  const c = card();
  if (sub.kind === "mcq") {
    const letter = String.fromCharCode(97 + i);
    const group = c.querySelector(`[aria-label="Options for part ${letter})"]`);
    const idx = sub.answer.charCodeAt(0) - 65;
    await click(group.querySelectorAll("button")[idx]);
  } else if (sub.kind === "select" || sub.kind === "match") {
    const selects = $$("select", c);
    await setSelect(selects[i], valueOverride ?? sub.answer);
  } else {
    const inputs = $$('input[type="text"]', c);
    await setInput(inputs[i], valueOverride ?? sub.answer);
  }
};

/* ================= PART 1 — static data / compliance ================= */
console.log("\n[1] Static data & compliance checks");
ok(QUESTIONS.length === 10, "exactly 10 main questions");
ok(TOTAL_MARKS === 56, "56 total marks");
ok(QUESTIONS.every((q) => q.subs.every((s) => s.mark === 1)), "every subpart worth 1 mark");
const covered = new Set(QUESTIONS.flatMap((q) => q.lessons));
ok([1, 2, 3, 4, 5, 6, 7].every((n) => covered.has(n)), "all seven lessons represented");
ok(QUESTIONS[0].lessons[0] === 7 && QUESTIONS[1].lessons[0] === 3, "questions mixed, not in lesson order");
const vocab = QUESTIONS.flatMap((q) => q.subs).filter((s) => s.kind === "vocab");
ok(vocab.length === 14, "exactly 14 vocabulary items");
const expected = {
  1: ["عائلة", "صديق"], 2: ["العلوم", "غدًا"], 3: ["مكتبة", "بين"], 4: ["عين", "يشمّ"],
  5: ["مختبر", "كرة السلة"], 6: ["دائمًا", "أبدًا"], 7: ["رسوم متحركة", "برنامج مسابقات"],
};
for (const [lesson, words] of Object.entries(expected)) {
  const got = vocab.filter((v) => v.lesson === Number(lesson)).map((v) => v.ar).sort();
  ok(JSON.stringify(got) === JSON.stringify([...words].sort()), `lesson ${lesson} has exactly its two required Arabic words`);
}
ok(QUESTIONS.filter((q) => q.stimulus === "passage").length === 1, "exactly one reading passage");
ok(!AR.test(PASSAGE.text.join(" ")), "passage is English only");
let arabicLeak = false, writingLeak = false, badLabels = false;
for (const q of QUESTIONS) {
  for (const s of [q.title, q.type, q.instruction]) if (AR.test(s)) arabicLeak = true;
  if (/write about|paragraph|describe your|compose|write sentences/i.test(q.instruction + q.title)) writingLeak = true;
  for (const sub of q.subs) {
    if (AR.test(sub.prompt)) arabicLeak = true;
    if (sub.kind !== "vocab" && AR.test(sub.explain)) arabicLeak = true;
    if (/write about|paragraph|describe your|compose/i.test(sub.prompt)) writingLeak = true;
    for (const o of sub.options ?? []) {
      if (!"ABCD".includes(o.key)) badLabels = true;
      if (AR.test(o.text)) arabicLeak = true;
    }
    for (const c of sub.choices ?? []) if (AR.test(c)) arabicLeak = true;
  }
}
ok(!arabicLeak, "Arabic appears only in the vocabulary question prompts/explanations");
ok(!writingLeak, "no writing/paragraph tasks anywhere");
ok(!badLabels, "MCQ labels are A–D only");
ok(EXAM_META.durationSec === 2400, "40-minute duration");
ok(engine.normalizeWord("  The LAB. ") === "lab", "normalization: article/case/punctuation");
const vLab = vocab.find((v) => v.ar === "مختبر");
ok(engine.isVocabCorrect(vLab, "LAB") && engine.isVocabCorrect(vLab, "laboratory"), "lab/laboratory accepted");
ok(engine.isVocabCorrect(vocab.find((v) => v.ar === "رسوم متحركة"), "Cartoon"), "cartoon singular accepted");
ok(engine.isVocabCorrect(vocab.find((v) => v.ar === "برنامج مسابقات"), "the quiz show"), "quiz show with article accepted");
ok(engine.isVocabCorrect(vocab.find((v) => v.ar === "كرة السلة"), "Basket Ball"), "basket ball accepted");
ok(!engine.isVocabCorrect(vocab.find((v) => v.ar === "دائمًا"), "alwayss"), "misspelling rejected");
const fullAnswers = {};
for (const q of QUESTIONS) for (const s of q.subs) fullAnswers[s.id] = s.answer;
const gFull = engine.gradeAttempt(fullAnswers);
ok(gFull.score === 56 && gFull.percent === 100 && gFull.unanswered === 0, "grading: all-correct = 56/56");
ok(engine.gradeAttempt({}).unanswered === 56, "grading: empty = 56 unanswered");

/* ================= PART 2 — full-mark student flow ================= */
console.log("\n[2] Student flow (perfect attempt)");
await mount();
ok($("#student-name"), "welcome shows the student name field");
ok($$("input").length === 1, "student name is the ONLY input on welcome");
ok(!/class name|section|school name|group/i.test(bodyText()), "no class/section/school fields on welcome");
const startBtn = btnByText("Start Exam");
ok(startBtn && startBtn.disabled, "Start Exam disabled until a name is entered");
await setInput($("#student-name"), "Test Student");
ok(!btnByText("Start Exam").disabled, "Start Exam enabled after name");
ok(!localStorageCurrent(), "no attempt stored before Start");
await click(btnByText("Start Exam"));
ok(pills().length === 10, "exam view shows 10 navigation pills");
ok(localStorageCurrent()?.name === "Test Student", "attempt saved to localStorage on start");
ok(/40:00|39:59/.test(bodyText()), "timer starts at 40:00");
ok(btnByText("Submit Exam"), "button text is exactly 'Submit Exam'");

function localStorageCurrent() {
  try { return JSON.parse(window.localStorage.getItem("g3u1exam:current")); } catch { return null; }
}

for (let qi = 0; qi < 10; qi++) {
  await gotoQ(qi);
  const q = QUESTIONS[qi];
  ok(AR.test(card().textContent) === (q.n === 8), `Arabic visible only on Q8 (checked Q${q.n})`);
  for (let i = 0; i < q.subs.length; i++) await answerSubCorrectly(q, i);
}
ok(pills().every((p) => p.className.includes("pill-full")), "all pills show answered state");
ok(!bodyText().includes("Correct answer"), "no answers revealed before submission");
ok(!/score/i.test(bodyText()), "no marks/score shown before submission");
ok(Object.keys(localStorageCurrent().answers).length === 56, "all 56 answers auto-saved");

await click(btnByText("Submit Exam"));
ok(bodyText().includes("56 / 56") && bodyText().includes("100%"), "results show 56/56 and 100% immediately");
ok(bodyText().includes("Test Student"), "results show student name");
ok($$(".breakdown-card").length === 10, "results list all 10 questions");
ok(/Time taken/i.test(bodyText()), "time taken shown");
await click(btnByText("Expand all"));
ok(bodyText().includes("Cartoons are moving pictures"), "explanations visible after submission");
ok(bodyText().includes("Correct answer"), "correct answers visible after submission");

await click(btnByText("Download TXT Report"));
ok(window.__captured.blobs.length === 1, "TXT report blob created");
const reportBytes = new Uint8Array(await window.__captured.blobs[0].arrayBuffer());
ok(reportBytes[0] === 0xef && reportBytes[1] === 0xbb && reportBytes[2] === 0xbf, "report is UTF-8 with BOM (EF BB BF bytes)");
const report = await window.__captured.blobs[0].text();
ok(report.includes("Test Student") && report.includes("56 / 56"), "report contains name and score");
ok(report.includes("عائلة") && report.includes("برنامج مسابقات"), "report contains the Arabic vocabulary prompts");
ok(!/class name|section\s*:|school name/i.test(report), "report has no class/section fields");
ok(window.__captured.clicks.some((c) => c.download?.startsWith("English_Exam_Report_")), "report download triggered with filename");

/* ================= PART 3 — restoration, partial credit, expiry ================= */
console.log("\n[3] Restoration, partial credit, auto-submit");
await unmount(); await mount();
ok(bodyText().includes("56 / 56"), "submitted attempt restored to results after reload");
await click(btnByText("New Attempt"));
ok($("#student-name"), "New Attempt returns to welcome");
await setInput($("#student-name"), "Sara Partial");
await click(btnByText("Start Exam"));
await answerSubCorrectly(QUESTIONS[0], 0);            // q1a correct
await answerSubCorrectly(QUESTIONS[0], 1);            // q1b correct first…
{ // change q1b to a wrong option (A instead of C)
  const group = card().querySelector('[aria-label="Options for part b)"]');
  await click(group.querySelectorAll("button")[0]);
}
await gotoQ(2); await answerSubCorrectly(QUESTIONS[2], 0); // q3a correct
await gotoQ(7);
await answerSubCorrectly(QUESTIONS[7], 0);            // v1 correct
await answerSubCorrectly(QUESTIONS[7], 1, "alwayss"); // v2 wrong
await click(btnByText("Submit Exam"));
ok(bodyText().includes("3 / 56"), "partial attempt scores 3/56");
ok(bodyText().includes("5%"), "percentage 5%");
const recSara = JSON.parse(window.localStorage.getItem("g3u1exam:history"))[0];
ok(recSara.correct === 3 && recSara.incorrect === 2 && recSara.unanswered === 51, "correct/incorrect/unanswered = 3/2/51");
await click(btnByText("Expand all"));
ok(bodyText().includes("1/4"), "Q1 partial credit shown as 1/4");

await click(btnByText("New Attempt"));
await setInput($("#student-name"), "Restored Kid");
await click(btnByText("Start Exam"));
await answerSubCorrectly(QUESTIONS[0], 0);
await unmount(); await mount();
ok(pills().length === 10, "in-progress attempt restores to exam view");
ok(bodyText().includes("Welcome back, Restored Kid"), "restore toast shown");
{
  const group = card().querySelector('[aria-label="Options for part a)"]');
  ok(group.querySelectorAll("button")[0].getAttribute("aria-pressed") === "true", "saved answer restored (q1a still selected)");
}
{ // force expiry
  const cur = localStorageCurrent();
  cur.startedAt = Date.now() - 2500 * 1000;
  window.localStorage.setItem("g3u1exam:current", JSON.stringify(cur));
}
await unmount(); await mount();
ok(/time expired/i.test(bodyText()), "expired attempt auto-submitted on reload");
ok(bodyText().includes("1 / 56"), "auto-submitted attempt keeps saved answers (1/56)");
ok(bodyText().includes("40:00"), "time taken capped at 40:00");

/* ================= PART 4 — Teacher Area ================= */
console.log("\n[4] Teacher Area");
await click(btnByText("Teacher Area"));
ok($("#teacher-pw"), "teacher password gate shown");
ok(!bodyText().includes("Exam overview"), "answer key hidden before unlock");
await setInput($("#teacher-pw"), "wrong-pass");
await click(btnByText("Unlock"));
ok(bodyText().includes("Wrong password"), "wrong password rejected");
await setInput($("#teacher-pw"), "somer173");
await click(btnByText("Unlock"));
ok(bodyText().includes("Exam overview & marking criteria"), "correct password unlocks answer key");
ok($$(".key-card").length === 10, "answer key contains all 10 questions");
ok(bodyText().includes("grade3-unit1-lesson7-vocabulary.html"), "curriculum source references present");
ok(bodyText().includes("accepted: laboratory, lab"), "accepted alternatives listed");
ok(bodyText().includes("1 mark per subpart") || bodyText().includes("1 mark"), "marks per subpart shown");
for (const w of Object.values(expected).flat()) ok(bodyText().includes(w), `answer key shows Arabic word ${w}`);
await click(btnStartsWith("Attempts ("));
ok(bodyText().includes("3 attempts"), "attempts table lists 3 records");
ok($$("tbody tr").length === 3, "3 attempt rows");
const testRow = $$("tbody tr").find((r) => r.textContent.includes("Test Student"));
await click(testRow.querySelector("button"));
ok(bodyText().includes("Test Student") && $$(".breakdown-card").length === 10, "attempt detail shows full breakdown");
await click(btnByText("TXT report"));
ok(window.__captured.blobs.length === 2, "teacher can download the attempt TXT");
await click(btnByText("All attempts"));
const delBtn = $$("tbody tr")[2].querySelectorAll("button")[1];
await click(delBtn);
await click($$("tbody tr")[2].querySelectorAll("button")[1]);
ok($$("tbody tr").length === 2, "delete attempt works (two-step)");
await click(btnByText("Clear all"));
await click(btnByText("Click again to clear all"));
ok(bodyText().includes("No attempts yet"), "clear all works");
await click(btnByText("Print"));
ok(window.__captured.prints === 1, "print button calls window.print()");
await click(btnByText("Exit"));
ok(bodyText().includes("1 / 56"), "exit returns to student results");

/* ================= PART 5 — mute, contacts, branding ================= */
console.log("\n[5] Mute, contact strip, branding");
await click(btnByText("New Attempt"));
const mute = $('button[aria-label="Mute sounds"]');
ok(mute, "mute control present");
await click(mute);
ok(JSON.parse(window.localStorage.getItem("g3u1exam:prefs")).muted === true, "mute preference saved");
ok($('button[aria-label="Unmute sounds"]'), "icon switches to unmute");
const tel = $('a[href="tel:0930215022"]');
const wa = $('a[href="https://wa.me/963930215022"]');
ok(tel && tel.textContent.includes("0930215022"), "clickable phone link");
ok(wa && wa.querySelector("svg"), "WhatsApp link with genuine SVG icon");
ok(bodyText().includes("Eng. Somer Shaheen"), "engineer name in contact strip");
ok(!/arena/i.test(bodyText()), "no Arena branding in student interface");
ok(!/class name|section\s*:|school name/i.test(bodyText()), "no class/section fields on welcome");

console.log(`\n================ RESULT: ${passed} passed, ${failed} failed ================`);
process.exit(failed ? 1 : 0);
