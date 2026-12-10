/**
 * اختبار دخان فعلي:
 * 1) يعرض كل مقطع رياضي (بين علامتَي `...`) عبر KaTeX مع throwOnError لاكتشاف أي LaTeX غير صالح.
 * 2) يرندر الشاشات الأربع (البداية، الاختبار، النتائج، منطقة المعلم) عبر react-dom/server
 *    ويتحقق من نصوص إلزامية (زر «تسليم الاختبار»، روابط التواصل، حقل الاسم فقط...).
 */
import katex from "katex";
import { QUESTIONS } from "../src/data/questions";

/* --- بيئة وهمية كافية للتصيير على الخادم --- */
const storageStub = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
};
(globalThis as Record<string, unknown>).window = {
  location: { hash: "" },
  addEventListener: () => {},
  removeEventListener: () => {},
  scrollTo: () => {},
};
(globalThis as Record<string, unknown>).localStorage = storageStub();
(globalThis as Record<string, unknown>).sessionStorage = storageStub();

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) {
    failures++;
    console.error(`✗ ${name} ${detail}`);
  } else console.log(`✓ ${name}`);
}

/* 1) صلاحية كل تعبير KaTeX */
const mathSegments = new Set<string>();
const harvest = (text: string) => text.split(/`([^`]+)`/g).forEach((seg, i) => i % 2 === 1 && mathSegments.add(seg));
for (const q of QUESTIONS) {
  if (q.intro) harvest(q.intro);
  for (const p of q.parts) {
    harvest(p.prompt);
    harvest(p.answerText);
    harvest(p.rule);
    harvest(p.verify);
    p.solution.forEach(harvest);
    (p.options ?? []).forEach((o) => harvest(o.text));
  }
}
let badMath: string[] = [];
for (const tex of mathSegments) {
  try {
    katex.renderToString(tex, { throwOnError: true, strict: false });
  } catch (e) {
    badMath.push(`${tex} ← ${(e as Error).message}`);
  }
}
check(`كل التعابير الرياضية صالحة KaTeX (${mathSegments.size} تعبيراً)`, badMath.length === 0, badMath.join(" | "));

/* 2) تصيير الشاشات */
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import App from "../src/App";
import { QuizScreen } from "../src/components/QuizScreen";
import { ResultsScreen } from "../src/components/ResultsScreen";
import { TeacherArea } from "../src/components/TeacherArea";

const startHtml = renderToString(createElement(App));
check("شاشة البداية تُرندر", startHtml.includes("اختبار الرياضيات الشامل"));
check("حقل واحد فقط: اسم الطالب (لا شعبة/صف/مدرسة/بريد)", startHtml.includes("اسم الطالب") && !startHtml.includes("شعبة") && !startHtml.includes("المدرسة <") && !startHtml.includes("بريد"));
check("روابط التواصل موجودة", startHtml.includes("tel:0930215022") && startHtml.includes("wa.me/963930215022") && startHtml.includes("المهندس سومر شاهين"));
check("لا ذكر لـ Arena", !startHtml.includes("Arena"));

const quizHtml = renderToString(
  createElement(QuizScreen, {
    studentName: "طالب تجريبي",
    answers: {},
    onAnswer: () => {},
    onSubmit: () => {},
    muted: true,
    onToggleMute: () => {},
  }),
);
check("شاشة الاختبار تُرندر", quizHtml.includes("السؤال") && quizHtml.includes("الأول") && quizHtml.includes("طالب تجريبي"));
check("زر التسليم بالنص الحرفي «تسليم الاختبار»", quizHtml.includes("تسليم الاختبار"));
check("حالة الأسئلة بلا كشف صحة (لا عبارات صح/خطأ)", !quizHtml.includes("إجابة صحيحة") && !quizHtml.includes("إجابة خاطئة"));
check("لوحة تنقل بين 15 سؤالاً", [1, 5, 10, 15].every((n) => quizHtml.includes(`aria-label="السؤال ${n}`)));
check("حقول إدخال أرقام LTR", quizHtml.includes('inputmode="decimal"') || quizHtml.includes('inputMode') || quizHtml.includes('class="num-input'));
check("عرض LTR معزول للرياضيات", quizHtml.includes('dir="ltr"') && quizHtml.includes("katex"));

/* تسليم وهمي: إجابات كاملة */
const fullAnswers: Record<string, { choice?: string; fields?: Record<string, string> }> = {};
for (const q of QUESTIONS)
  for (const p of q.parts) {
    if (p.kind === "mcq") fullAnswers[p.id] = { choice: p.options!.find((o) => o.correct)!.key };
    else {
      const f: Record<string, string> = {};
      for (const fd of p.fields!) f[fd.key] = String(fd.accept[0]);
      fullAnswers[p.id] = { fields: f };
    }
  }
const resultsHtml = renderToString(
  createElement(ResultsScreen, { studentName: "طالب تجريبي", answers: fullAnswers, onRetry: () => {}, onHome: () => {} }),
);
check("شاشة النتائج تُرندر وتعطي 100", resultsHtml.includes("طالب تجريبي") && resultsHtml.includes(">100<"));
check("قسم التصحيح التفصيلي موجود (حلول بعد التسليم فقط)", resultsHtml.includes("التصحيح التفصيلي والحلول"));
check("زر تنزيل التقرير", resultsHtml.includes("تنزيل التقرير"));

/* تفاصيل التصحيح لكل سؤال: الحلول والقواعد وخيارات MCQ بالحروف اللاتينية */
import { QuestionDetails } from "../src/components/ResultsScreen";
import { gradeAll } from "../src/lib/grading";
const summary = gradeAll(QUESTIONS, fullAnswers);
const detailsHtml = QUESTIONS.map((q) =>
  renderToString(createElement(QuestionDetails, { q, summary, answers: fullAnswers })),
).join("");
check("كل الفروع الـ64 تعرض خطوات الحل والقاعدة والتحقق", (detailsHtml.match(/خطوات الحل/g) ?? []).length === 64 && (detailsHtml.match(/القاعدة/g) ?? []).length >= 64);
check("إجابة الطالب والإجابة الصحيحة معروضتان لكل فرع", (detailsHtml.match(/إجابتك/g) ?? []).length === 64 && (detailsHtml.match(/الإجابة الصحيحة/g) ?? []).length === 64);
check("خيارات MCQ بحروف A,B,C,D كبيرة", ["A", "B", "C", "D"].every((L) => detailsHtml.includes(`>${L}<`)));
check("كل الفروع صحيحة في حالة الإجابات الكاملة", (detailsHtml.match(/إجابة صحيحة/g) ?? []).length === 64);

const teacherHtml = renderToString(createElement(TeacherArea, { onExit: () => {} }));
check("بوابة المعلم تُرندر (قفل كلمة المرور)", teacherHtml.includes("منطقة المعلم") && teacherHtml.includes("كلمة المرور"));
check("التنبيه الأمني ظاهر (حاجز واجهة فقط)", teacherHtml.includes("حاجز واجهة فقط"));

console.log(failures === 0 ? "\nSSR SMOKE TEST PASSED ✅" : `\n${failures} SMOKE CHECKS FAILED ❌`);
process.exit(failures === 0 ? 0 : 1);
