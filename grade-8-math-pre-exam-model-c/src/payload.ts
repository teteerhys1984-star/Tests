/**
 * حمولة الإرسال إلى Google Sheets — بالحقول والبنية المعتمدة في grade5-math-unit1:
 * token, attemptId, examId, examTitle, studentName, startAt, submitAt, elapsedSec,
 * summary, lessons, details, reportText.
 * الملف نقي (بلا DOM) ليعمل في الاختبارات الآلية.
 */
import {
  counted,
  groups,
  items,
  label,
  letters,
  percent,
  pools,
  Result,
  sections,
  sum,
  TOTAL,
} from "./exam";
import { keys } from "./calc";
import { plain } from "./report";
import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN } from "./config";
import type {
  PayloadDetail,
  PayloadLesson,
  PayloadSummary,
  SubmissionPayload,
} from "./sheets";

const GRADE_LABELS: [number, string][] = [
  [95, "ممتاز"],
  [85, "جيد جداً"],
  [75, "جيد"],
  [65, "مقبول"],
  [50, "ضعيف"],
];
function gradeLabel(p: number) {
  const found = GRADE_LABELS.find(([min]) => p >= min);
  return found ? found[1] : "يحتاج إلى دعم";
}

/** نصّ مقروء: يحوّل LaTeX إلى رياضيات مقروءة ويعزل التعبير LTR داخل السطر العربي. */
const rich = (s: string) =>
  s
    .split("$")
    .map((v, j) => (j % 2 ? `\u2066${plain(v)}\u2069` : v))
    .join("");

/** إجابة الطالب كنصّ مقروء. */
export function answerText(r: Result, i: number): string {
  const q = items[i];
  const a = r.answers[i];
  if (q.choices) {
    const j = a[0] === "" || a[0] === undefined ? -1 : Number(a[0]);
    return q.choices[j] ? `${letters[j]}) ${rich(q.choices[j])}` : "—";
  }
  return q.fields
    .map((f, j) => `${rich(f)}: ${a[j] ? a[j].trim() : "—"}`)
    .join(" · ");
}

/** الإجابة الصحيحة / الحل المعتمد لكل سؤال. */
export function correctText(i: number): string {
  return rich(keys[i].answer);
}

function statusOf(r: Result, i: number): PayloadDetail["status"] {
  if (!r.answers[i].some((v) => v.trim())) return "unanswered";
  const s = sum(r.scores[i]);
  if (s === items[i].m) return "correct";
  return s > 0 ? "partial" : "wrong";
}

/** الدرجة المحتسبة لكل فرع (تُطبَّق قواعد «اختر N» في الورقة). */
function awarded(r: Result): number[] {
  const used = counted(r.scores, r.answers);
  return items.map((_, i) => (used[i] ? sum(r.scores[i]) : 0));
}

export function reportTextOf(r: Result): string {
  const got = awarded(r);
  const st = items.map((_, i) => statusOf(r, i));
  const count = (v: string) => st.filter((x) => x === v).length;
  return [
    `اختبار الرياضيات — الصف الثامن (الفصل الأول)`,
    `${EXAM_TITLE}`,
    `اسم الطالب: ${r.name}`,
    `الدرجة النهائية: ${r.total} / ${TOTAL} · ${percent(r.total)}%`,
    `صحيحة: ${count("correct")} · خاطئة: ${count("wrong")} · صحيحة جزئياً: ${count("partial")} · دون إجابة: ${count("unanswered")}`,
    ...sections.map((s, j) => {
      const own = items.flatMap((q, i) => (groups[q.g].section === j ? [i] : []));
      return `${s.nav}: ${sum(own.map((i) => got[i]))} / ${s.marks}`;
    }),
    Object.values(pools).map((p) => p.rule).join(" · "),
    ...items.map((q, i) =>
      [
        `■ ${label(i)} — ${got[i]}/${q.m}`,
        rich(q.t),
        `إجابة الطالب: ${answerText(r, i)}`,
        `الإجابة الصحيحة: ${rich(keys[i].answer)}`,
        `الحل: ${rich(keys[i].solution)}`,
        keys[i].criteria.map((c, j) => `- ${rich(c)}: ${r.scores[i][j]}/${keys[i].weights[j]}`).join("\n"),
      ].join("\n"),
    ),
  ].join("\n\n");
}

export function buildPayload({
  r,
  attemptId,
  startAt,
  submitAt,
  elapsedSec,
}: {
  r: Result;
  attemptId: string;
  startAt: string;
  submitAt: string;
  elapsedSec: number;
}): SubmissionPayload {
  const got = awarded(r);
  const sub = items.map((_, i) => statusOf(r, i));
  const count = (v: string) => sub.filter((x) => x === v).length;
  const groupsStatus = groups.map((_, g) => {
    const own = items.flatMap((q, i) => (q.g === g ? [i] : []));
    if (own.every((i) => got[i] === items[i].m)) return "full";
    return own.some((i) => got[i] > 0) ? "partial" : "wrong";
  });
  const lessonMarks: PayloadLesson[] = sections.map((s, j) => ({
    title: s.nav,
    awarded: sum(items.flatMap((q, i) => (groups[q.g].section === j ? [got[i]] : []))),
    max: s.marks,
  }));
  const percentage = Math.round((r.total / TOTAL) * 100);
  const summary: PayloadSummary = {
    total: r.total,
    max: TOTAL,
    percentage,
    gradeLabel: gradeLabel(percentage),
    fullQuestions: groupsStatus.filter((x) => x === "full").length,
    partialQuestions: groupsStatus.filter((x) => x === "partial").length,
    wrongQuestions: groupsStatus.filter((x) => x === "wrong").length,
    correctSubparts: count("correct"),
    partialSubparts: count("partial"),
    wrongSubparts: count("wrong"),
    unansweredSubparts: count("unanswered"),
  };
  const details: PayloadDetail[] = items.map((q, i) => ({
    q: groups[q.g].section + 1,
    qTitle: groups[q.g].title,
    lessons: sections[groups[q.g].section].nav,
    label: label(i),
    status: sub[i],
    awarded: got[i],
    marks: q.m,
    studentAnswer: answerText(r, i),
    correctAnswer: correctText(i),
  }));
  return {
    token: SHEETS_TOKEN,
    attemptId,
    examId: EXAM_ID,
    examTitle: EXAM_TITLE,
    studentName: r.name,
    startAt,
    submitAt,
    elapsedSec,
    summary,
    lessons: lessonMarks,
    details,
    reportText: reportTextOf(r),
  };
}
