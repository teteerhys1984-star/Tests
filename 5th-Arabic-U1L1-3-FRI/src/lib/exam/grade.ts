import { allFields, QUESTIONS, ORDERED_QUESTIONS } from "./data";
import type {
  Answer,
  Answers,
  ExamResult,
  Field,
  FieldResult,
  FieldStatus,
  Group,
  SectionId,
} from "./types";

const DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const PUNCT = /[\u060C\u061B\u061F.,;:!?"'«»()[\]{}\-–—_…/\\|←→]/g;

/** تطبيع الحروف فقط (حذف التشكيل وتوحيد صور الألف والياء والتاء المربوطة). */
export function normLetters(s: string, keepHamza = false): string {
  let t = s.replace(DIACRITICS, "").replace(/ٱ/g, "ا");
  if (!keepHamza) {
    t = t.replace(/[أإآ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  }
  return t.replace(/ى/g, "ي").replace(/ة/g, "ه");
}

export function norm(s: string, keepHamza = false): string {
  return normLetters(s, keepHamza).replace(PUNCT, " ").replace(/\s+/g, " ").trim();
}

function stripAl(s: string): string {
  return s.replace(/^ال/, "");
}

function altMatches(alt: string, answerNorm: string, mode: "contains" | "exact", keepHamza: boolean): boolean {
  if (alt.startsWith("re:")) {
    try {
      return new RegExp(normLetters(alt.slice(3), keepHamza), "u").test(answerNorm);
    } catch {
      return false;
    }
  }
  const a = norm(alt, keepHamza);
  if (!a) return false;
  if (mode === "exact") {
    return answerNorm === a || stripAl(answerNorm) === stripAl(a);
  }
  return answerNorm.includes(a);
}

function groupMatches(g: Group, answerNorm: string, mode: "contains" | "exact", keepHamza: boolean): boolean {
  return g.a.some((alt) => altMatches(alt, answerNorm, mode, keepHamza));
}

function roundQuarter(n: number): number {
  return Math.round(n * 4) / 4;
}

export function fmt(n: number): string {
  const r = Math.round(n * 100) / 100;
  return Number.isInteger(r) ? String(r) : String(r);
}

export function isFieldAnswered(f: Field, a: Answer): boolean {
  if (f.kind === "text") return typeof a === "string" && a.trim().length > 0;
  if (f.kind === "multi") return Array.isArray(a) && a.length > 0;
  return typeof a === "number" && a >= 0;
}

export function studentText(f: Field, a: Answer): string {
  if (!isFieldAnswered(f, a)) return "";
  if (f.kind === "text") return String(a).trim();
  if (f.kind === "multi") {
    return (a as number[])
      .slice()
      .sort((x, y) => x - y)
      .map((i) => f.options?.[i] ?? "")
      .join("، ");
  }
  return f.options?.[a as number] ?? "";
}

export function modelText(f: Field): string {
  if (f.kind === "text") return f.model ?? "";
  if (f.kind === "multi") {
    return ((f.correct as number[]) ?? []).map((i) => f.options?.[i] ?? "").join("، ");
  }
  return f.options?.[f.correct as number] ?? "";
}

function statusOf(earned: number, marks: number, answered: boolean): FieldStatus {
  if (!answered) return "blank";
  if (earned >= marks - 0.001) return "correct";
  if (earned > 0) return "partial";
  return "wrong";
}

export function gradeField(f: Field, a: Answer): FieldResult {
  const answered = isFieldAnswered(f, a);
  let earned = 0;
  if (answered) {
    if (f.kind === "mcq" || f.kind === "select") {
      earned = a === f.correct ? f.marks : 0;
    } else if (f.kind === "multi") {
      const sel = new Set(a as number[]);
      const cor = new Set((f.correct as number[]) ?? []);
      const n = f.options?.length ?? 0;
      let ok = 0;
      for (let i = 0; i < n; i++) if (sel.has(i) === cor.has(i)) ok++;
      earned = roundQuarter((f.marks * ok) / Math.max(n, 1));
      if (ok < n) earned = Math.min(earned, f.marks - 0.25 > 0 ? f.marks - 0.25 : f.marks);
    } else {
      const text = norm(String(a), !!f.keepHamza);
      const groups = f.groups ?? [];
      const total = groups.reduce((s, g) => s + (g.w ?? 1), 0) || 1;
      const mode = f.mode ?? "contains";
      let got = 0;
      for (const g of groups) {
        if (groupMatches(g, text, mode, !!f.keepHamza)) got += g.w ?? 1;
      }
      earned = roundQuarter((f.marks * got) / total);
    }
  }
  earned = Math.min(f.marks, Math.max(0, earned));
  return {
    id: f.id,
    marks: f.marks,
    earned,
    status: statusOf(earned, f.marks, answered),
    student: studentText(f, a),
    model: modelText(f),
  };
}

export function gradeExam(name: string, answers: Answers): ExamResult {
  const fields: FieldResult[] = [];
  const sections: ExamResult["sections"] = {
    comprehension: { earned: 0, max: 0 },
    grammar: { earned: 0, max: 0 },
    spelling: { earned: 0, max: 0 },
  };
  const counts: Record<FieldStatus, number> = { correct: 0, partial: 0, wrong: 0, blank: 0 };
  let earned = 0;
  let max = 0;
  for (const q of ORDERED_QUESTIONS) {
    for (const p of q.parts) {
      for (const f of p.fields) {
        const r = gradeField(f, answers[f.id]);
        fields.push(r);
        counts[r.status]++;
        earned += r.earned;
        max += r.marks;
        const s: SectionId = q.section;
        sections[s].earned += r.earned;
        sections[s].max += r.marks;
      }
    }
  }
  return {
    version: 1,
    name,
    earned: Math.round(earned * 100) / 100,
    max: Math.round(max * 100) / 100,
    percent: Math.round((earned / (max || 1)) * 1000) / 10,
    counts,
    sections,
    fields,
  };
}

/** التحقق من أن مجموع العلامات 100 وتوزيع الأقسام صحيح (يُستعمل في الاختبار الذاتي). */
export function selfCheck() {
  const sec: Record<SectionId, number> = { comprehension: 0, grammar: 0, spelling: 0 };
  let total = 0;
  const qCount = QUESTIONS.length;
  for (const f of allFields()) total += f.field.marks;
  const perSection: Record<SectionId, number> = { comprehension: 0, grammar: 0, spelling: 0 };
  for (const q of QUESTIONS) {
    perSection[q.section] += 1;
    for (const p of q.parts) for (const f of p.fields) sec[q.section] += f.marks;
  }
  return { qCount, total, sec, perSection };
}
