import { OPTION_LETTERS, QUESTIONS } from "../data/exam";
import type { AnswerValue, Branch, BranchResult, ExamResult, QuestionResult } from "../data/types";
import { detex, fmt, timePlain } from "./math";
import { lessonOverlap, lessonTotals } from "../exam/lessons";

const round2 = (n: number) => Math.round(n * 100) / 100;

/** تطبيع مدخل الطالبة إلى عدد (يقبل الأرقام العربية احتياطاً ويحوّلها) */
function normalizeNum(s: unknown): number | null {
  if (s === undefined || s === null) return null;
  let str = String(s).trim();
  if (!str) return null;
  str = str
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  str = str.replace(/[,\s٬،]/g, "");
  if (!/^\d+$/.test(str)) return null;
  return Number(str);
}

/** الإجابة الصحيحة كنص مقروء */
export function correctPlain(b: Branch): string {
  switch (b.kind) {
    case "mcq": {
      const o = b.options[b.correct];
      if (o.tex) return detex(o.tex);
      if (o.text) return detex(o.text);
      return `الخيار (${OPTION_LETTERS[b.correct]})`;
    }
    case "tf":
      return b.correct ? "صح" : "خطأ";
    case "fill":
      return b.blanks
        .map((bl) => bl.answer.toLocaleString("en-US") + (bl.unitTex ? " " + detex(bl.unitTex) : ""))
        .join(" ، ");
    case "order":
      return detex(b.correct.map((i) => b.items[i]).join(" < "));
  }
}

export function studentPlain(br: BranchResult): string {
  if (br.status === "blank") return "لم تُجب";
  if (br.studentWord) return br.studentWord;
  if (br.studentTex) return detex(br.studentTex);
  return "لم تُجب";
}

/** تصحيح فرع واحد مع العلامات الجزئية */
export function gradeBranch(b: Branch, ans: AnswerValue | undefined): BranchResult {
  const base = { branchId: b.id, max: b.marks };

  if (b.kind === "mcq") {
    if (typeof ans !== "number") return { ...base, earned: 0, status: "blank" };
    const o = b.options[ans];
    const studentTex = o?.tex;
    const studentWord = o?.text ? detex(o.text) : o?.figure ? `الخيار (${OPTION_LETTERS[ans]})` : undefined;
    const ok = ans === b.correct;
    return { ...base, earned: ok ? b.marks : 0, status: ok ? "correct" : "wrong", studentTex, studentWord };
  }

  if (b.kind === "tf") {
    if (typeof ans !== "boolean") return { ...base, earned: 0, status: "blank" };
    const ok = ans === b.correct;
    return { ...base, earned: ok ? b.marks : 0, status: ok ? "correct" : "wrong", studentWord: ans ? "صح" : "خطأ" };
  }

  if (b.kind === "fill") {
    const arr = Array.isArray(ans) ? (ans as string[]) : [];
    const nums = b.blanks.map((_, i) => normalizeNum(arr[i]));
    const answered = nums.some((n) => n !== null);
    if (!answered) return { ...base, earned: 0, status: "blank" };
    const per = b.perBlank ?? b.blanks.map(() => b.marks / b.blanks.length);
    let earned = 0;
    b.blanks.forEach((bl, i) => {
      if (nums[i] === bl.answer) earned += per[i];
    });
    let note: string | undefined;
    if (earned === 0 && b.partial && b.blanks.length === 1 && nums[0] !== null && b.partial.values.includes(nums[0])) {
      earned = b.partial.marks;
      note = b.partial.note;
    }
    earned = round2(earned);
    const studentTex = nums.map((n) => (n === null ? "\\square" : fmt(n))).join(" \\qquad ");
    const status = earned >= b.marks ? "correct" : earned > 0 ? "partial" : "wrong";
    return { ...base, earned, status, studentTex, note };
  }

  /* order */
  if (!Array.isArray(ans)) return { ...base, earned: 0, status: "blank" };
  const perm = ans as number[];
  let count = 0;
  b.correct.forEach((ci, i) => {
    if (perm[i] === ci) count++;
  });
  const earned = round2(count * b.perPosition);
  const studentTex = perm.map((i) => b.items[i]).join(" < ");
  const status = earned >= b.marks ? "correct" : earned > 0 ? "partial" : "wrong";
  return { ...base, earned, status, studentTex };
}

/** تصحيح الاختبار كاملاً */
export function gradeExam(answers: Record<string, AnswerValue>, elapsed: number): ExamResult {
  const questions: QuestionResult[] = QUESTIONS.map((q) => {
    const branches = q.branches.map((b) => gradeBranch(b, answers[b.id]));
    return {
      qid: q.id,
      n: q.n,
      earned: round2(branches.reduce((s, b) => s + b.earned, 0)),
      max: branches.reduce((s, b) => s + b.max, 0),
      branches,
    };
  });
  const all = questions.flatMap((q) => q.branches);
  const score = round2(questions.reduce((s, q) => s + q.earned, 0));
  const total = questions.reduce((s, q) => s + q.max, 0);
  return {
    score,
    total,
    percent: Math.round((score / total) * 1000) / 10,
    correctCount: all.filter((b) => b.status === "correct").length,
    partialCount: all.filter((b) => b.status === "partial").length,
    wrongCount: all.filter((b) => b.status === "wrong").length,
    blankCount: all.filter((b) => b.status === "blank").length,
    elapsed,
    date: Date.now(),
    questions,
  };
}

/** تقرير نصي UTF-8 قابل للتنزيل */
export function buildReport(name: string, r: ExamResult): string {
  const L: string[] = [];
  const sep = "=".repeat(64);
  const thin = "-".repeat(64);
  L.push("اختبار الرياضيات التفاعلي — الصف الخامس الأساسي");
  L.push("النطاق: الوحدة الأولى كاملة (الدروس 1–8) + الوحدة الثانية (الدروس 1–3)");
  L.push(sep);
  L.push(`اسم الطالبة: ${name}`);
  L.push(`تاريخ التسليم: ${new Date(r.date).toLocaleString("en-GB")}`);
  L.push(`الوقت المستغرق: ${timePlain(r.elapsed)}`);
  L.push(`العلامة النهائية: ${r.score} من ${r.total}`);
  L.push(`النسبة المئوية: ${r.percent}%`);
  L.push(
    `الفروع (${r.correctCount + r.partialCount + r.wrongCount + r.blankCount}): صحيحة ${r.correctCount} | جزئية ${r.partialCount} | خاطئة ${r.wrongCount} | غير مجابة ${r.blankCount}`
  );
  L.push(sep);
  L.push("");
  L.push("توزيع العلامات على الدروس:");
  for (const l of lessonTotals(r)) {
    L.push(`  ${l.unit} — الدرس ${l.num}: ${l.title} : ${l.awarded} / ${l.max}`);
  }
  for (const o of lessonOverlap()) {
    L.push(`  ملاحظة التداخل: ${o.note}`);
  }
  L.push("");
  L.push(sep);
  L.push("");

  for (const qr of r.questions) {
    const q = QUESTIONS.find((x) => x.id === qr.qid)!;
    L.push(`السؤال ${q.n}: ${q.title} — ${q.topic}`);
    L.push(`العلامة: ${qr.earned} من ${qr.max}`);
    L.push(`المرجع: ${q.ref.unit} — ${q.ref.lesson} — صفحات ${q.ref.pages}`);
    L.push(`ملف المصدر: ${q.ref.files.join(" ، ")}`);
    L.push(thin);
    for (const br of qr.branches) {
      const b = q.branches.find((x) => x.id === br.branchId)!;
      L.push(`(${b.label}) ${detex(b.prompt)}`);
      L.push(`    إجابة الطالبة: ${studentPlain(br)}`);
      L.push(`    الإجابة الصحيحة: ${correctPlain(b)}`);
      L.push(`    العلامة: ${br.earned} من ${br.max}${br.note ? ` — علامة جزئية: ${br.note}` : ""}`);
      L.push("    الحل خطوة بخطوة:");
      for (const step of b.solution) L.push(`      • ${detex(step)}`);
      L.push(`    القاعدة: ${detex(b.rule)}`);
      L.push("");
    }
    L.push(sep);
    L.push("");
  }

  L.push("إعداد: المهندس سومر شاهين");
  L.push("هاتف: 0930215022");
  L.push("WhatsApp: https://wa.me/963930215022");
  return L.join("\n");
}
