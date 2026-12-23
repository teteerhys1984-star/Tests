import { allBranches, questions, TOTAL_MARKS } from "../data/questions";
import { answerKey } from "../data/answers";
import { fmt, grade, isFull, round2, type BranchGrade } from "./grading";

export interface RowResult {
  branchId: string;
  grade: BranchGrade;
}

export interface Results {
  score: number;
  pct: number;
  correct: number;
  wrong: number;
  blank: number;
  rows: Record<string, BranchGrade>;
}

export function computeResults(answers: Record<string, unknown>): Results {
  const rows: Record<string, BranchGrade> = {};
  let score = 0;
  let correct = 0;
  let wrong = 0;
  let blank = 0;

  for (const b of allBranches) {
    const g = grade(b, answers[b.id]);
    rows[b.id] = g;
    score = round2(score + g.awarded);
    if (isFull(g)) correct++;
    else if (g.answered) wrong++;
    else blank++;
  }

  return {
    score,
    pct: Math.round((score / TOTAL_MARKS) * 1000) / 10,
    correct,
    wrong,
    blank,
    rows,
  };
}

const L = (s: string) => s + "\n";

/** تقرير TXT بترميز UTF-8 — بلا أي بيانات وقت. */
export function buildReport(name: string, answers: Record<string, unknown>): string {
  const r = computeResults(answers);
  let out = "";
  out += L("اختبار الدرس الأول: الذرّة — الوحدة الرابعة، الصفحات 123–130");
  out += L("كتاب الفيزياء والكيمياء — الصف السابع");
  out += L("==================================================");
  out += L("اسم الطالب: " + name);
  out += L("العلامة النهائية: " + fmt(r.score) + " من " + TOTAL_MARKS + "  (" + r.pct + "%)");
  out += L(
    "الصحيح: " + r.correct + "  |  الخاطئ: " + r.wrong + "  |  غير المجاب: " + r.blank + "  |  عدد الفروع: " + allBranches.length,
  );
  out += L("");

  for (const q of questions) {
    const qMarks = q.branches.reduce((s, b) => s + b.weight, 0);
    const qGot = q.branches.reduce((s, b) => s + (r.rows[b.id]?.awarded ?? 0), 0);
    out += L("--------------------------------------------------");
    out += L("السؤال " + q.number + "  (العلامة الممنوحة " + fmt(round2(qGot)) + " من " + fmt(qMarks) + ")");
    q.branches.forEach((b, i) => {
      const g = r.rows[b.id];
      const key = answerKey[b.id];
      out += L("");
      out += L("[" + q.number + "." + (i + 1) + "] " + strip(b.prompt));
      out += L("المصدر: " + b.source + " | المستوى: " + b.level + " | العلامة: " + fmt(b.weight));
      g.subs.forEach((s) => {
        out += L("  - " + s.label + ": إجابة الطالب: " + (strip(s.student) || "—"));
        out += L("    الإجابة الصحيحة: " + (strip(s.correct) || "—"));
      });
      out += L("  الشرح: " + strip(key?.explain ?? ""));
      out += L("  العلامة الممنوحة: " + fmt(g.awarded) + " من " + fmt(g.max));
      if (g.awarded > 0 && g.awarded < g.max && key?.partial) {
        out += L("  العلامات الجزئية: " + strip(key.partial));
      }
    });
  }

  out += L("");
  out += L("==================================================");
  out += L("المجموع الكلي: " + fmt(r.score) + " من " + TOTAL_MARKS);
  return out;
}

/** يحوّل الصيغ إلى نص مقروء في التقرير النصي بدل إهمالها. */
export function strip(s: string): string {
  let t = String(s);
  // الرمز الذري: العدد الكلي أعلى والعدد الذري أسفل
  t = t.replace(
    /\^\{([^}]*)\}_\{([^}]*)\}\\mathrm\{([^}]*)\}/g,
    (_m, a, z, x) => `العدد الكلي ${a}، العدد الذري ${z}، رمز ${x}`,
  );
  t = t.replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2");
  t = t.replace(/\$/g, "");
  t = t.replace(/\\mathrm|\\text/g, "");
  t = t.replace(/[{}_]|\^(?!\d)/g, "");
  t = t.replace(/\\,/g, " ");
  return t.replace(/\s+/g, " ").trim();
}
