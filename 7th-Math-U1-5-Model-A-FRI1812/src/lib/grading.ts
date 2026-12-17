import type { Answers, Part, Question } from "./types";
import type { MathAns } from "./match";
import type { Item } from "./geo";
import { describeItem } from "./geo";

export interface CritRes {
  label: string;
  marks: number;
  got: number;
  ok: boolean;
  hint?: string;
  student?: string;
  expected?: string;
}
export interface PartResult {
  id: string;
  max: number;
  got: number;
  status: "full" | "partial" | "zero" | "blank";
  crit: CritRes[];
}
export interface Totals {
  parts: Record<string, PartResult>;
  total: number;
  correct: number;
  partial: number;
  wrong: number;
  blank: number;
}

const r2 = (x: number) => Math.round(x * 100) / 100;

export function isAnswered(p: Part, a: unknown): boolean {
  if (a === undefined || a === null) return false;
  switch (p.kind) {
    case "math": {
      const m = a as MathAns;
      return m.steps.some((s) => s.trim()) || !!m.final?.trim();
    }
    case "blanks":
      return Object.values(a as Record<string, string>).some((v) => v && v.trim());
    case "choice":
      return typeof a === "string" && a !== "";
    case "figure":
      return (a as Item[]).length > 0;
  }
}

export function gradePart(p: Part, a: unknown): PartResult {
  const answered = isAnswered(p, a);
  const crit: CritRes[] = [];
  if (p.kind === "math") {
    const m = (a as MathAns) ?? { steps: [], final: null };
    p.rubric.forEach((c) => {
      const ok = answered && !!c.test(m);
      crit.push({ label: c.label, marks: c.marks, got: ok ? c.marks : 0, ok, hint: c.hint });
    });
  } else if (p.kind === "figure") {
    const st = { items: (a as Item[]) ?? [] };
    p.rubric.forEach((c) => {
      const ok = answered && !!c.test(st);
      crit.push({ label: c.label, marks: c.marks, got: ok ? c.marks : 0, ok, hint: c.hint });
    });
  } else if (p.kind === "choice") {
    const ok = answered && a === p.correct;
    const opt = p.options.find((o) => o.id === a);
    const cor = p.options.find((o) => o.id === p.correct);
    crit.push({ label: p.why, marks: p.marks, got: ok ? p.marks : 0, ok, student: opt?.label ?? (opt ? "الشكل " + opt.id : ""), expected: cor?.label ?? "الشكل " + p.correct });
  } else {
    const v = (a as Record<string, string>) ?? {};
    const ids = Object.keys(p.blanks);
    const tw = ids.reduce((s, id) => s + (p.blanks[id].m ?? 1), 0);
    ids.forEach((id, i) => {
      const b = p.blanks[id];
      const w = (p.marks * (b.m ?? 1)) / tw;
      const val = (v[id] ?? "").trim();
      const ok = answered && !!val && b.ok(val);
      const shown = b.type === "select" ? (b.options!.find((o) => o.id === val)?.label ?? "") : val;
      crit.push({ label: `الفراغ ${i + 1}`, marks: w, got: ok ? w : 0, ok, student: shown, expected: b.show });
    });
  }
  const got = r2(crit.reduce((s, c) => s + c.got, 0));
  const status = !answered ? "blank" : got >= p.marks - 0.001 ? "full" : got > 0 ? "partial" : "zero";
  return { id: p.id, max: p.marks, got: status === "full" ? p.marks : got, status, crit };
}

export function gradeAll(questions: Question[], answers: Answers): Totals {
  const parts: Record<string, PartResult> = {};
  let total = 0,
    correct = 0,
    partial = 0,
    wrong = 0,
    blank = 0;
  for (const q of questions)
    for (const p of q.parts) {
      const res = gradePart(p, answers[p.id]);
      parts[p.id] = res;
      total += res.got;
      if (res.status === "full") correct++;
      else if (res.status === "partial") partial++;
      else if (res.status === "zero") wrong++;
      else blank++;
    }
  return { parts, total: r2(total), correct, partial, wrong, blank };
}

export function answerText(p: Part, a: unknown): string {
  if (!isAnswered(p, a)) return "(لم تُجب)";
  switch (p.kind) {
    case "math": {
      const m = a as MathAns;
      return [...m.steps.filter((s) => s.trim()).map((s, i) => `الخطوة ${i + 1}: ${s}`), ...(m.final?.trim() ? [`النتيجة النهائية: ${m.final}`] : [])].join("\n");
    }
    case "blanks": {
      const v = a as Record<string, string>;
      return Object.keys(p.blanks)
        .map((id, i) => {
          const b = p.blanks[id];
          const val = v[id] ?? "";
          const sh = b.type === "select" ? (b.options!.find((o) => o.id === val)?.label ?? "—") : val || "—";
          return `الفراغ ${i + 1}: ${sh}`;
        })
        .join("\n");
    }
    case "choice":
      return p.options.find((o) => o.id === a)?.label ?? `الشكل ${a as string}`;
    case "figure":
      return (a as Item[]).map(describeItem).join("\n");
  }
}
