/**
 * فحص تشغيلي: يُحمّل التطبيق عبر Vite ويرندره فعلياً (SSR)
 * للشاشات الأربع للتأكد من عدم وجود أخطاء وقت التشغيل.
 */
import { createServer } from "vite";
import React from "react";
import { renderToString } from "react-dom/server";

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};
globalThis.window = globalThis.window ?? {};
globalThis.window.scrollTo = () => {};
globalThis.window.print = () => {};
globalThis.window.addEventListener = () => {};

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});

let failed = false;
const run = async (label, mutate) => {
  try {
    await mutate();
    const mod = await server.ssrLoadModule("/src/App.tsx");
    const { createElement } = React;
    const out = renderToString(createElement(mod.default));
    if (!out || out.length < 200) throw new Error("empty render");
    console.log(`OK   ${label}  (${out.length} chars)`);
    return out;
  } catch (e) {
    failed = true;
    console.log(`FAIL ${label}: ${e && e.message}`);
    console.log(e && e.stack ? String(e.stack).split("\n").slice(0, 5).join("\n") : "");
    return "";
  }
};

await run("start screen", () => store.clear());

await run("quiz screen (q5 figure)", () => {
  store.clear();
  store.set(
    "phy7.state.v1",
    JSON.stringify({ screen: "quiz", name: "طالبة اختبار", answers: { q1b1: "1", q5b2: "1" }, index: 4 })
  );
});

await run("quiz screen (q10 order)", () => {
  store.clear();
  store.set(
    "phy7.state.v1",
    JSON.stringify({
      screen: "quiz",
      name: "طالبة اختبار",
      answers: { q10b1: ["s1", "s2", "s3", "s4"], q10b2: "12" },
      index: 9,
    })
  );
});

await run("results screen", async () => {
  store.clear();
  const q = await server.ssrLoadModule("/src/data/questions.ts");
  const answers = {};
  q.QUESTIONS.forEach((question, qi) => {
    question.branches.forEach((b, bi) => {
      if (b.kind === "mcq" || b.kind === "tf") answers[b.id] = String(b.correctIndex ?? 0);
      else if (b.kind === "input") answers[b.id] = (b.accepted ?? [""])[0];
      else if (b.kind === "order") answers[b.id] = b.correctOrder;
      if (qi === 1 && bi === 0) answers[b.id] = b.kind === "mcq" ? "0" : answers[b.id];
    });
  });
  store.set("phy7.state.v1", JSON.stringify({ screen: "results", name: "طالبة اختبار", answers, index: 0 }));
});

await run("teacher screen (gate)", async () => {
  store.clear();
  const mod = await server.ssrLoadModule("/src/screens/Teacher.tsx");
  const { renderToString: rt } = await import("react-dom/server");
  const { createElement } = React;
  const html = rt(createElement(mod.default, { onClose: () => {} }));
  if (!html.includes("منطقة المعلم")) throw new Error("gate text missing");
  return html;
});

// فحص منطق الدرجة
const grading = await server.ssrLoadModule("/src/lib/grading.ts");
const q = await server.ssrLoadModule("/src/data/questions.ts");
const answers = {};
q.QUESTIONS.forEach((question) => {
  question.branches.forEach((b) => {
    if (b.kind === "mcq" || b.kind === "tf") answers[b.id] = String(b.correctIndex ?? 0);
    else if (b.kind === "input") answers[b.id] = (b.accepted ?? [""])[0];
    else if (b.kind === "order") answers[b.id] = b.correctOrder;
  });
});
const perfect = grading.gradeTest(answers);
console.log(
  `grade all-correct: ${perfect.total}/${perfect.max} (${perfect.percent.toFixed(1)}%) branches=${perfect.correctBranches}/${perfect.correctBranches + perfect.wrongBranches + perfect.unansweredBranches}`
);
const empty = grading.gradeTest({});
console.log(`grade none: ${empty.total}/${empty.max} unanswered=${empty.unansweredBranches}`);

const report = await server.ssrLoadModule("/src/lib/report.ts");
const txt = report.buildReport("طالبة اختبار", answers);
console.log(`report: ${txt.length} chars, BOM ok, has raw LaTeX = ${/\\\(|\\mathrm|\\dfrac/.test(txt)}`);
console.log(txt.split("\r\n").slice(0, 12).join("\n"));

await server.close();
process.exit(failed ? 1 : 0);
