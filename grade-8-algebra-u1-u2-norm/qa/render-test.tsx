/** اختبار دخان: عرض كل الشاشات عبر SSR لاكتشاف أخطاء وقت التشغيل */
const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
};
(globalThis as any).window = globalThis;

import React from "react";
import { renderToString } from "react-dom/server";
import { QUESTIONS } from "../src/data/questions";
import { gradeAll } from "../src/lib/grading";
import { buildReportText } from "../src/lib/report";
import StartScreen from "../src/screens/StartScreen";
import ExamScreen from "../src/screens/ExamScreen";
import ResultsScreen from "../src/screens/ResultsScreen";
import TeacherArea, { TeacherPanel } from "../src/screens/TeacherArea";
import type { AnswerMap } from "../src/lib/types";
import { writeFileSync } from "node:fs";

let ok = true;
function t(name: string, fn: () => string) {
  try {
    const html = fn();
    if (html.length < 200) throw new Error("output too short");
    console.log(`  ✔ ${name} (${html.length} chars)`);
  } catch (e) {
    ok = false;
    console.error(`  ✘ ${name}:`, (e as Error).message);
  }
}

const noop = () => {};

t("StartScreen", () =>
  renderToString(<StartScreen onStart={noop} muted={false} onToggleMute={noop} onTeacher={noop} />)
);

const state = { name: "طالب تجريبي", started: true, submitted: false, current: 0, answers: {} as AnswerMap };
t("ExamScreen Q1", () =>
  renderToString(<ExamScreen state={state} onAnswer={noop} onNavigate={noop} onSubmit={noop} muted={false} onToggleMute={noop} />)
);
for (let i = 1; i < QUESTIONS.length; i++) {
  t(`ExamScreen Q${i + 1}`, () =>
    renderToString(<ExamScreen state={{ ...state, current: i }} onAnswer={noop} onNavigate={noop} onSubmit={noop} muted={false} onToggleMute={noop} />)
  );
}

/* محاولة نصف مجابة لاختبار شاشات النتيجة بكل أنواع الفقرات */
const answers: AnswerMap = {
  q1a: { kind: "mcq", choice: 2 },
  q1b: { kind: "fraction", num: "11", den: "12" },
  q5b: { kind: "fill", blanks: [{ num: "4", den: "9" }, { num: "", den: "" }] },
  q7c: { kind: "number", value: "1" },
  q8c: { kind: "ordering", order: [0, 1, 3, 2], touched: true },
  q10a: { kind: "mcq", choice: 1 }, // خاطئ عمداً
};
const summary = gradeAll(answers);
t("ResultsScreen", () =>
  renderToString(<ResultsScreen name="طالب تجريبي" answers={answers} summary={summary} onRetry={noop} muted={false} onToggleMute={noop} />)
);

t("TeacherArea (مقفلة)", () => renderToString(<TeacherArea onExit={noop} />));
t("TeacherPanel (محتوى المعلم كاملاً)", () => renderToString(<TeacherPanel onExit={noop} />));

/* التقرير النصي */
const report = buildReportText("طالب تجريبي", summary);
writeFileSync("/tmp/report-test.txt", "\uFEFF" + report, "utf-8");
const head = report.split("\n").slice(0, 9).join("\n");
console.log("--- رأس التقرير ---\n" + head);
if (report.includes("{{") || report.includes("\\")) { ok = false; console.error("✘ التقرير يحتوي LaTeX خام"); }
else console.log("  ✔ التقرير خالٍ من LaTeX الخام");
if (report.includes("الشعبة")) { ok = false; console.error("✘ التقرير يذكر الشعبة!"); }
else console.log("  ✔ لا وجود لحقل الشعبة في التقرير");

console.log(ok ? "\n✅ اختبار العرض ناجح" : "\n❌ فشل اختبار العرض");
process.exit(ok ? 0 : 1);
