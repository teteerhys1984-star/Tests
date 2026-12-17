import type { Answers, Branch, BranchResult, Question } from "./types";

/** تطبيع متسامح: إزالة التشكيل والتطويل وتوحيد الهمزات والياء والتاء المربوطة */
export function norm(s: string): string {
  return (s || "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\u0621-\u064A0-9a-zA-Z\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function gradeBranch(br: Branch, vals: string[] | undefined): BranchResult {
  const v = vals ?? [];
  const n = br.blanks.length;
  const w = br.marks / n;
  const per: BranchResult["perBlank"] = br.blanks.map((_, i) => ({
    state: "empty",
    earned: 0,
    weight: w,
    value: v[i] ?? "",
  }));

  // فراغات المجموعات (تبادلية الترتيب)
  const groups = new Map<string, number[]>();
  br.blanks.forEach((b, i) => {
    if (b.group) groups.set(b.group, [...(groups.get(b.group) ?? []), i]);
  });
  const inGroup = new Set<number>();
  groups.forEach((idxs) => {
    const remaining = [...br.blanks[idxs[0]].answers];
    idxs.forEach((i) => {
      inGroup.add(i);
      const val = (v[i] ?? "").trim();
      if (!val) return;
      const k = remaining.indexOf(val);
      if (k >= 0) {
        remaining.splice(k, 1);
        per[i].state = "correct";
        per[i].earned = w;
      } else per[i].state = "wrong";
    });
  });

  br.blanks.forEach((b, i) => {
    if (inGroup.has(i)) return;
    const val = (v[i] ?? "").trim();
    if (!val) return;
    const ok =
      b.kind === "text"
        ? b.answers.some((a) => norm(a) === norm(val))
        : b.answers.includes(val);
    per[i].state = ok ? "correct" : "wrong";
    per[i].earned = ok ? w : 0;
  });

  const earned = r2(per.reduce((s, p) => s + p.earned, 0));
  const answered = per.filter((p) => p.state !== "empty").length;
  let status: BranchResult["status"];
  if (answered === 0) status = "empty";
  else if (per.every((p) => p.state === "correct")) status = "correct";
  else if (earned > 0) status = "partial";
  else status = "wrong";
  return { perBlank: per, earned: status === "correct" ? br.marks : earned, total: br.marks, status };
}

export interface ExamResult {
  total: number;
  max: number;
  percent: number;
  counts: { correct: number; partial: number; wrong: number; empty: number };
  branches: Record<number, BranchResult>;
  questions: Record<number, { earned: number; total: number }>;
}

export function gradeExam(qs: Question[], answers: Answers): ExamResult {
  const branches: Record<number, BranchResult> = {};
  const questions: ExamResult["questions"] = {};
  const counts = { correct: 0, partial: 0, wrong: 0, empty: 0 };
  let total = 0;
  let max = 0;
  for (const q of qs) {
    let qe = 0;
    let qt = 0;
    for (const b of q.branches) {
      const r = gradeBranch(b, answers[String(b.id)]);
      branches[b.id] = r;
      counts[r.status]++;
      qe += r.earned;
      qt += b.marks;
    }
    questions[q.id] = { earned: r2(qe), total: qt };
    total += qe;
    max += qt;
  }
  total = r2(total);
  return { total, max, percent: Math.round((total / max) * 1000) / 10, counts, branches, questions };
}

/** حالة التعبئة (دون كشف الصحة) */
export function fillState(br: Branch, vals: string[] | undefined): "empty" | "partial" | "full" {
  const v = vals ?? [];
  const filled = br.blanks.filter((_, i) => (v[i] ?? "").trim()).length;
  if (filled === 0) return "empty";
  return filled === br.blanks.length ? "full" : "partial";
}

/** تقدير النسبة المئوية — نفس سلّم المرجع grade5-math-unit1 */
export function gradeLabel(p: number): string {
  if (p >= 95) return "ممتاز";
  if (p >= 85) return "جيد جداً";
  if (p >= 75) return "جيد";
  if (p >= 65) return "مقبول";
  if (p >= 50) return "ضعيف";
  return "يحتاج إلى دعم";
}
