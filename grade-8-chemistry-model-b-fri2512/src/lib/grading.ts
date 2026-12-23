import { QUESTIONS, type Part } from "@/data/quiz";

/* ============================================================================
   Answer model + grading engine with partial marks.
============================================================================ */

export interface PartAnswer {
  mcq?: string;
  tf?: boolean;
  blanks?: (string | null)[];
  text?: string;
  match?: Record<string, string>;
  classify?: Record<string, string>;
}

export type AnswerMap = Record<string, PartAnswer>;

export interface DetailRow {
  label: string;
  student: string;
  expected: string;
  ok: boolean;
  weight: string;
}

export interface PartResult {
  qIndex: number;
  pIndex: number;
  partId: string;
  marks: number;
  score: number;
  answered: boolean;
  fullyCorrect: boolean;
  details: DetailRow[];
}

export interface ExamResult {
  parts: PartResult[];
  total: number;
  totalMarks: number;
  percent: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
}

/* ------------------------------------------------------------- normalizing - */

const DIGITS: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
};

export function toAsciiDigits(input: string): string {
  return (input ?? "").replace(/[٠-٩۰-۹₀-₉⁰-⁹]/g, (ch) => DIGITS[ch] ?? ch);
}

/** Canonical form for a chemical formula: Al_2(SO_4)_3 ≡ Al₂(SO₄)₃ ≡ Al2(SO4)3 */
export function normalizeFormula(input: string): string {
  let t = toAsciiDigits(input ?? "");
  t = t.replace(/[\s_]/g, "");
  t = t.replace(/[{}\\^]/g, "");
  t = t.replace(/−/g, "-").replace(/–/g, "-");
  return t;
}

/** Canonical form for an electronic distribution: "2 8 3" ≡ "2-8-3" */
export function normalizeDistribution(input: string): string {
  const t = toAsciiDigits(input ?? "");
  const nums = t.match(/\d+/g) ?? [];
  return nums.join("-");
}

/* ------------------------------------------------------------------ helpers - */

const isAnswered = (part: Part, ans: PartAnswer | undefined): boolean => {
  if (!ans) return false;
  switch (part.kind) {
    case "mcq":
      return typeof ans.mcq === "string" && ans.mcq.length > 0;
    case "tf":
      return typeof ans.tf === "boolean";
    case "dropdown":
      return Array.isArray(ans.blanks) && ans.blanks.some((b) => typeof b === "string" && b.length > 0);
    case "input":
      return typeof ans.text === "string" && ans.text.trim().length > 0;
    case "match":
      return !!ans.match && Object.keys(ans.match).length > 0;
    case "classify":
      return !!ans.classify && Object.keys(ans.classify).length > 0;
  }
  return false;
};

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(n * 10 % 1 === 0 ? 1 : 2));

/* ------------------------------------------------------------------ grading - */

function gradePart(part: Part, ans: PartAnswer | undefined): { score: number; details: DetailRow[] } {
  const unit = part.marks;
  const details: DetailRow[] = [];

  switch (part.kind) {
    case "mcq": {
      const chosen = ans?.mcq;
      const correct = chosen === part.answerId;
      const chosenOpt = part.options?.find((o) => o.id === chosen);
      const expectedOpt = part.options?.find((o) => o.id === part.answerId);
      const chosenText = chosenOpt ? chosenOpt.text || `تمثيل لويس (${["أ", "ب", "ج", "د"][part.options!.indexOf(chosenOpt)]})` : "لم تُحدَّد";
      const expectedText = expectedOpt ? expectedOpt.text || `تمثيل لويس (${["أ", "ب", "ج", "د"][part.options!.indexOf(expectedOpt)]})` : "";
      details.push({ label: "الاختيار", student: chosenText, expected: expectedText, ok: correct, weight: `${fmt(unit)}` });
      return { score: correct ? unit : 0, details };
    }

    case "tf": {
      const chosen = ans?.tf;
      const correct = chosen === part.tfAnswer;
      details.push({
        label: "الحكم",
        student: chosen === undefined ? "لم يُحدَّد" : chosen ? "صحيح" : "خطأ",
        expected: part.tfAnswer ? "صحيح" : "خطأ",
        ok: correct,
        weight: `${fmt(unit)}`,
      });
      return { score: correct ? unit : 0, details };
    }

    case "dropdown": {
      const blanks = part.blanks ?? [];
      const per = unit / Math.max(blanks.length, 1);
      let score = 0;
      blanks.forEach((b, i) => {
        const chosen = ans?.blanks?.[i] ?? "";
        const ok = chosen === b.answer;
        if (ok) score += per;
        details.push({
          label: `الفراغ ${i + 1}`,
          student: chosen || "لم يُملأ",
          expected: b.answer,
          ok,
          weight: `${fmt(per)}`,
        });
      });
      return { score, details };
    }

    case "match": {
      const pairs = part.pairs ?? [];
      const per = unit / Math.max(pairs.length, 1);
      let score = 0;
      pairs.forEach((p, i) => {
        const chosen = ans?.match?.[String(i)] ?? "";
        const ok = chosen === p.right;
        if (ok) score += per;
        details.push({ label: p.left, student: chosen || "لم تُطابق", expected: p.right, ok, weight: `${fmt(per)}` });
      });
      return { score, details };
    }

    case "classify": {
      const items = part.items ?? [];
      const per = unit / Math.max(items.length, 1);
      let score = 0;
      items.forEach((it, i) => {
        const chosen = ans?.classify?.[String(i)] ?? "";
        const ok = chosen === it.category;
        if (ok) score += per;
        details.push({ label: it.text, student: chosen || "لم يُصنَّف", expected: it.category, ok, weight: `${fmt(per)}` });
      });
      return { score, details };
    }

    case "input": {
      const spec = part.input!;
      const raw = ans?.text ?? "";
      if (spec.kind === "formula") {
        const student = normalizeFormula(raw);
        const accepted = spec.accept.map(normalizeFormula);
        if (student && accepted.includes(student)) {
          details.push({ label: "الصيغة", student: raw, expected: spec.answerDisplay, ok: true, weight: `${fmt(unit)}` });
          return { score: unit, details };
        }
        if (student && accepted.some((a) => a.toLowerCase() === student.toLowerCase())) {
          details.push({ label: "الصيغة", student: raw, expected: spec.answerDisplay, ok: true, weight: `${fmt(unit)}` });
          return { score: unit, details };
        }
        if (student && (spec.partial ?? []).some((p) => new RegExp(p, "i").test(student))) {
          details.push({ label: "الصيغة", student: raw, expected: spec.answerDisplay, ok: false, weight: `${fmt(unit / 2)}` });
          return { score: unit / 2, details };
        }
        details.push({
          label: "الصيغة",
          student: raw.trim() || "لم تُكتب",
          expected: spec.answerDisplay,
          ok: false,
          weight: "0",
        });
        return { score: 0, details };
      }
      // distribution
      const student = normalizeDistribution(raw);
      const expected = normalizeDistribution(spec.accept[0]);
      const sParts = student ? student.split("-") : [];
      const eParts = expected.split("-");
      let hit = 0;
      eParts.forEach((e, i) => {
        if (sParts[i] === e) hit++;
      });
      const score = student ? unit * (hit / eParts.length) : 0;
      details.push({
        label: "التوزّع الإلكتروني",
        student: raw.trim() || "لم يُكتب",
        expected: spec.answerDisplay,
        ok: score >= unit,
        weight: `${fmt(score)} / ${fmt(unit)}`,
      });
      return { score, details };
    }
  }
  return { score: 0, details };
}

export function gradeExam(answers: AnswerMap): ExamResult {
  const parts: PartResult[] = [];
  QUESTIONS.forEach((q, qIndex) => {
    q.parts.forEach((part, pIndex) => {
      const ans = answers[part.id];
      const answered = isAnswered(part, ans);
      const { score, details } = answered ? gradePart(part, ans) : { score: 0, details: [] };
      parts.push({
        qIndex,
        pIndex,
        partId: part.id,
        marks: part.marks,
        score: Math.round(score * 100) / 100,
        answered,
        fullyCorrect: score >= part.marks - 0.001,
        details: answered
          ? details
          : [{ label: "الفرع", student: "لم تُجب", expected: part.answerText, ok: false, weight: "0" }],
      });
    });
  });

  const total = Math.round(parts.reduce((s, p) => s + p.score, 0) * 100) / 100;
  const totalMarks = parts.reduce((s, p) => s + p.marks, 0);
  return {
    parts,
    total,
    totalMarks,
    percent: Math.round((total / totalMarks) * 1000) / 10,
    correctCount: parts.filter((p) => p.fullyCorrect).length,
    wrongCount: parts.filter((p) => p.answered && !p.fullyCorrect).length,
    unansweredCount: parts.filter((p) => !p.answered).length,
  };
}

/** Converts rich markup (#H_2O# / @y = 2(n)^2@) into readable plain text. */
export function plainSci(input: string): string {
  return (input ?? "")
    .replace(/[#@]/g, "")
    .replace(/->/g, "→")
    .replace(/_/g, "")
    .replace(/\^\{([0-9+\-]+)\}/g, "($1)")
    .replace(/\^([0-9]*[+\-])/, "($1)")
    .replace(/\^(\d)/g, (_m, d: string) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)] ?? d)
    .replace(/\{|\}/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Builds the plain-text (UTF-8) report downloaded after submission. */
export function buildReport(name: string, result: ExamResult, answers: AnswerMap): string {
  const L: string[] = [];
  const stars = "=".repeat(62);
  L.push(stars);
  L.push("الكيمياء – الصف الثامن — تقرير نتيجة الاختبار");
  L.push("الوحدة الأولى: الدروس الأول حتى الرابع (الصفحات 3 – 29)");
  L.push(stars);
  L.push(`اسم الطالب: ${name}`);
  L.push(`العلامة: ${result.total} من ${result.totalMarks}`);
  L.push(`النسبة المئوية: ${result.percent}%`);
  L.push(`الفروع الصحيحة: ${result.correctCount}`);
  L.push(`الفروع الخاطئة: ${result.wrongCount}`);
  L.push(`الفروع غير المجابة: ${result.unansweredCount}`);
  L.push(`عدد الأسئلة الرئيسية: 12 — عدد الفروع: 36`);
  L.push("");
  QUESTIONS.forEach((q, qi) => {
    L.push("-".repeat(62));
    L.push(`السؤال ${qi + 1}`);
    q.parts.forEach((part, pi) => {
      const res = result.parts.find((r) => r.partId === part.id)!;
      L.push("");
      L.push(`  ${qi + 1}-${["أ", "ب", "ج"][pi]}  [${res.score} / ${part.marks}]  ${part.topic}`);
      L.push(`  السؤال: ${plainSci(part.prompt)}`);
      const ans = answers[part.id];
      const studentLine = describeStudentAnswer(part, ans);
      L.push(`  إجابة الطالب: ${studentLine}`);
      L.push(`  الإجابة الصحيحة: ${plainSci(part.answerText)}`);
      L.push(`  الشرح: ${plainSci(part.explain)}`);
      L.push(`  معيار التصحيح: ${part.criteria}`);
      L.push(`  المصدر: ${part.source.lesson} — ${part.source.pages} — الملف: ${part.source.file}`);
    });
  });
  L.push("");
  L.push(stars);
  L.push("المهندس سومر شاهين — 0930215022");
  L.push(stars);
  return L.join("\r\n");
}

export function describeStudentAnswer(part: Part, ans: PartAnswer | undefined): string {
  if (!ans) return "لم تُجب";
  switch (part.kind) {
    case "mcq": {
      const opt = part.options?.find((o) => o.id === ans.mcq);
      if (!opt) return "لم تُحدَّد";
      return opt.text ? plainSci(opt.text) : `تمثيل لويس (${["أ", "ب", "ج", "د"][part.options!.indexOf(opt)]})`;
    }
    case "tf":
      return ans.tf === undefined ? "لم يُحدَّد" : ans.tf ? "صحيح" : "خطأ";
    case "dropdown":
      return (ans.blanks ?? []).map((b, i) => `الفراغ ${i + 1}: ${b ? plainSci(b) : "—"}`).join(" | ");
    case "input":
      return ans.text?.trim() || "لم تُكتب";
    case "match":
      return (part.pairs ?? [])
        .map((p, i) => `${plainSci(p.left)} ← ${ans.match?.[String(i)] ?? "—"}`)
        .join(" | ");
    case "classify":
      return (part.items ?? [])
        .map((it, i) => `${plainSci(it.text)} ← ${ans.classify?.[String(i)] ?? "—"}`)
        .join(" | ");
  }
  return "—";
}
