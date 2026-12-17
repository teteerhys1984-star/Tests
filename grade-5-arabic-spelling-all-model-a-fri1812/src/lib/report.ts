import { EXAM_TITLE } from "../config";
import { BRANCH_LETTERS, QUESTIONS } from "../data";
import { BRANCH_MARKS, type Answers } from "../data/types";
import { fmt, gradeAll, gradeLabel, type Summary } from "./scoring";

const STATUS_AR = {
  correct: "صحيحة",
  partial: "جزئية",
  wrong: "خاطئة",
  blank: "غير مجابة",
} as const;

export interface ReportMeta {
  startAt?: Date;
  submitAt?: Date;
  elapsedSec?: number;
}

export interface LessonTotal {
  title: string;
  awarded: number;
  max: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * توزيع العلامات على الدروس المرجعية (السؤال التركيبي يُحتسب في كل درس يشمله مرة واحدة) —
 * مصدر واحد للتقرير النصي ولحمولة الإرسال، مطابق لمرجع grade5-math-unit1.
 */
export function lessonTotals(summary: Summary): LessonTotal[] {
  const order: string[] = [];
  const map = new Map<string, { awarded: number; max: number }>();

  for (const q of QUESTIONS) {
    const qAwarded = q.branches.reduce((t, b) => t + summary.results[b.id].marks, 0);
    const qMax = q.branches.length * BRANCH_MARKS;
    const uniqueLessons = Array.from(new Set(q.sources.map((s) => s.lesson)));
    for (const lesson of uniqueLessons) {
      if (!map.has(lesson)) {
        order.push(lesson);
        map.set(lesson, { awarded: 0, max: 0 });
      }
      const entry = map.get(lesson)!;
      entry.awarded += qAwarded;
      entry.max += qMax;
    }
  }

  return order.map((title) => {
    const entry = map.get(title)!;
    return { title, awarded: round2(entry.awarded), max: entry.max };
  });
}

const pad2 = (n: number) => String(Math.floor(Math.max(0, n))).padStart(2, "0");

export function formatDuration(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

export function formatTimestamp(d: Date): string {
  return d.toISOString();
}

export function buildReport(name: string, answers: Answers, meta?: ReportMeta): string {
  const s = gradeAll(answers);
  const lessons = lessonTotals(s);
  const elapsedSec =
    typeof meta?.elapsedSec === "number"
      ? Math.max(0, Math.floor(meta.elapsedSec))
      : meta?.startAt && meta?.submitAt
        ? Math.max(0, Math.floor((meta.submitAt.getTime() - meta.startAt.getTime()) / 1000))
        : null;

  const L: string[] = [];
  const hr = "=".repeat(56);
  L.push(hr);
  L.push("تقرير اختبار الإملاء — الصف الخامس");
  L.push(`(${EXAM_TITLE})`);
  L.push("(الوحدات: الأولى والثانية والثالثة — الفصل الأول)");
  L.push(hr);
  L.push(`اسم الطالبة: ${name}`);
  if (meta?.startAt) L.push(`وقت البدء (UTC): ${formatTimestamp(meta.startAt)}`);
  if (meta?.submitAt) L.push(`وقت التسليم (UTC): ${formatTimestamp(meta.submitAt)}`);
  if (elapsedSec !== null) L.push(`المدة المستغرقة: ${formatDuration(elapsedSec)}`);
  L.push(`العلامة النهائية: ${fmt(s.total)} من ${s.max}`);
  L.push(`النسبة المئوية: ${s.percent}%`);
  L.push(`التقدير: ${gradeLabel(s.percent)}`);
  L.push(`الفروع الصحيحة: ${s.correct}`);
  L.push(`الفروع الجزئية: ${s.partial}`);
  L.push(`الفروع الخاطئة: ${s.wrong}`);
  L.push(`الفروع غير المجابة: ${s.blank}`);
  L.push("");
  L.push("-".repeat(56));
  L.push("توزيع العلامات على الدروس المرجعية:");
  L.push("-".repeat(56));
  for (const l of lessons) {
    L.push(`  • ${l.title}: ${fmt(l.awarded)} من ${l.max}`);
  }
  L.push("");
  for (const q of QUESTIONS) {
    const qMax = q.branches.length * BRANCH_MARKS;
    const qMarks = round2(q.branches.reduce((t, b) => t + s.results[b.id].marks, 0));
    L.push("-".repeat(56));
    L.push(`السؤال ${q.n}  (${fmt(qMarks)} من ${qMax})`);
    L.push("-".repeat(56));
    q.branches.forEach((b, i) => {
      const r = s.results[b.id];
      L.push(`  الفرع ${BRANCH_LETTERS[i]}: ${STATUS_AR[r.status]} — ${fmt(r.marks)} من ${r.max}`);
      L.push(`  السؤال: ${b.prompt}`);
      if (b.kind === "fields" && b.template) L.push(`  النص: ${b.template.replace(/\n/g, " / ")}`);
      if (b.context) L.push(`  النص المعروض: ${b.context.lines.join(" / ")}`);
      L.push(`  إجابة الطالبة: ${r.givenText}`);
      L.push(`  الإجابة الصحيحة: ${r.correctText}`);
      L.push(`  التعليل: ${b.explanation}`);
      L.push(`  القاعدة المرتبطة: ${b.rule}`);
      L.push("");
    });
  }
  return L.join("\r\n");
}

export function downloadReport(name: string, answers: Answers, meta?: ReportMeta) {
  const text = "\uFEFF" + buildReport(name, answers, meta);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const safe = name.trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "_") || "طالبة";
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `تقرير_الإملاء_الصف_الخامس_${safe}.txt`;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
