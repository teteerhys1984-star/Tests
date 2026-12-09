/**
 * التصحيح: يحسب علامة كل فرع وكل سؤال، ويُنتج نص الإجابة النموذجية والتفسير.
 * لا يُعرض أيٌّ من هذا قبل تسليم الاختبار.
 */
import type { Branch, Question } from "@/data/questions";

export type AnswerMap = Record<string, unknown>;

/* ------------------------------ التطبيع ------------------------------ */

/** تطبيع نصي للتقبّل المكافئ علمياً (بدون مطابقة حرفية حرفيّة). */
export function normTight(s: unknown): string {
  return String(s ?? "")
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .replace(/\u0629/g, "\u0647")
    .replace(/[\u0624\u0626]/g, "\u0648")
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .toLowerCase()
    .replace(/[^0-9a-z\u0621-\u064A]/g, "");
}

export function parseNum(raw: unknown): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  const s = String(raw ?? "")
    .trim()
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[−–]/g, "-")
    .replace(/٫/g, ".");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

export function isAnswered(branch: Branch, a: unknown): boolean {
  switch (branch.kind) {
    case "mcq":
      return typeof a === "number";
    case "tf":
      return !!a && typeof a === "object" && (a as { j?: boolean | null }).j !== null && (a as { j?: boolean | null }).j !== undefined;
    case "number":
    case "short":
      return String(a ?? "").trim() !== "";
    case "numbers":
      return Array.isArray(a) && a.some((v) => String(v ?? "").trim() !== "");
    case "formula":
    case "match":
      return Array.isArray(a) && a.some((v) => v !== null && v !== undefined);
    default:
      return false;
  }
}

/* ------------------------------ التصحيح ------------------------------ */

export interface BranchGrade {
  id: string;
  obtained: number;
  max: number;
  correct: boolean;
  partial: boolean;
  unanswered: boolean;
  answered: boolean;
  /** قابل للعرض عبر Rich */
  student: string;
  model: string;
  /** تفاصيل الحساب/التحديد عند الحاجة */
  step?: string;
}

function numOrDash(v: unknown): string {
  const n = parseNum(v);
  return n === null ? "—" : String(n);
}

export function gradeBranch(branch: Branch, a: unknown): BranchGrade {
  const base = { id: branch.id, max: branch.mark };
  let obtained = 0;
  let student = "";
  let model = "";
  let step: string | undefined;
  const answered = isAnswered(branch, a);

  switch (branch.kind) {
    case "mcq": {
      const idx = typeof a === "number" ? a : -1;
      obtained = idx === branch.answer ? branch.mark : 0;
      student = idx >= 0 && idx < branch.options.length ? `${["A", "B", "C", "D"][idx]}) ${branch.options[idx]}` : "لم يُجب";
      model = `${["A", "B", "C", "D"][branch.answer]}) ${branch.options[branch.answer]}`;
      break;
    }
    case "tf": {
      const obj = (a ?? {}) as { j?: boolean | null; c?: string };
      const j = obj.j ?? null;
      const c = String(obj.c ?? "");
      const jPart = j === branch.answer ? branch.judgementMark : 0;
      const cMark = branch.mark - branch.judgementMark;
      const cPart = correctionOk(branch.anchors, c) ? cMark : 0;
      obtained = jPart + cPart;
      student = `${j === null ? "لم يُجب" : j ? "صواب" : "خطأ"}${c.trim() ? ` — ${c}` : ""}`;
      model = `${branch.answer ? "صواب" : "خطأ"} — ${branch.correction}`;
      step = `الحكم: ${jPart}/${branch.judgementMark} — التصحيح: ${cPart}/${cMark}`;
      break;
    }
    case "number": {
      const n = parseNum(a);
      obtained = n === branch.answer ? branch.mark : 0;
      student = String(a ?? "").trim() === "" ? "لم يُجب" : String(a).trim();
      model = String(branch.answer);
      if (n !== null && n !== branch.answer) step = `القيمة المدخلة ${n} لا تساوي ${branch.answer}.`;
      break;
    }
    case "numbers": {
      const arr = Array.isArray(a) ? a : [];
      const per = branch.mark / branch.fields.length;
      const parts: string[] = [];
      branch.fields.forEach((f, i) => {
        const n = parseNum(arr[i]);
        if (n !== null && n === f.answer) obtained += per;
        parts.push(numOrDash(arr[i]));
      });
      student = branch.fields.map((f, i) => `${f.label}: ${numOrDash(arr[i])}`).join(" | ");
      model = branch.fields.map((f) => `${f.label}: ${f.answer}`).join(" | ");
      step = `كل حقل ${per} علامة.`;
      break;
    }
    case "short": {
      const raw = String(a ?? "");
      const tight = normTight(raw);
      let got = 0;
      branch.parts.forEach((p) => {
        if (p.accept.some((t) => tight.includes(normTight(t)))) got += p.mark;
      });
      obtained = got;
      student = raw.trim() === "" ? "لم يُجب" : raw.trim();
      model = branch.answerText;
      step = `الأجزاء المحقّقة: ${got}/${branch.mark}.`;
      break;
    }
    case "formula": {
      const arr = Array.isArray(a) ? a : [];
      const per = branch.mark / branch.blanks.length;
      const buildTex = (get: (i: number) => string): string => {
        let tex = "";
        let k = 0;
        for (const p of branch.parts) {
          if (p === null) {
            tex += `_{${get(k)}}`;
            k += 1;
          } else {
            tex += `\\mathrm{${p}}`;
          }
        }
        return tex;
      };
      let blanksDone = 0;
      for (const p of branch.parts) {
        if (p !== null) continue;
        const idx = blanksDone;
        const n = parseNum(arr[idx]);
        if (n !== null && n === branch.blanks[idx]) obtained += per;
        blanksDone += 1;
      }
      student = `%%${buildTex((i) => (parseNum(arr[i]) === null ? "?" : String(parseNum(arr[i]))))}%%`;
      model = `%%${buildTex((i) => String(branch.blanks[i]))}%%`;
      step = `كل رقم سفلي ${per} علامة.`;
      break;
    }
    case "match": {
      const arr = Array.isArray(a) ? a : [];
      const per = branch.mark / branch.items.length;
      const rows: string[] = [];
      branch.items.forEach((it, i) => {
        const sel = typeof arr[i] === "number" ? (arr[i] as number) : -1;
        if (sel === it.answer) obtained += per;
        rows.push(`${it.label.replace(/%%|\\mathrm|\{|\}/g, "")} ← ${sel >= 0 && sel < branch.choices.length ? branch.choices[sel] : "—"}`);
      });
      student = rows.join(" | ");
      model = branch.items.map((it) => `${it.label.replace(/%%|\\mathrm|\{|\}/g, "")} ← ${branch.choices[it.answer]}`).join(" | ");
      step = `كل بند ${per} علامة.`;
      break;
    }
  }

  const finalObtained = Math.round(obtained * 100) / 100;
  return {
    ...base,
    obtained: finalObtained,
    correct: answered && finalObtained >= branch.mark,
    partial: answered && finalObtained > 0 && finalObtained < branch.mark,
    unanswered: !answered,
    answered,
    student,
    model,
    step,
  };
}

function correctionOk(anchors: string[][], text: string): boolean {
  const t = normTight(text);
  if (!t) return false;
  return anchors.every((group) => group.some((k) => t.includes(normTight(k))));
}

/* ------------------------------ الاختبار كاملاً ------------------------------ */

export interface QuestionGrade {
  question: Question;
  index: number;
  obtained: number;
  max: number;
  branches: BranchGrade[];
}

export interface ExamGrade {
  obtained: number;
  max: number;
  percent: number;
  questions: QuestionGrade[];
  correct: number;
  partial: number;
  wrong: number;
  unanswered: number;
}

export function gradeExam(questions: Question[], answers: AnswerMap): ExamGrade {
  const qs: QuestionGrade[] = questions.map((q, i) => {
    const branches = q.branches.map((b) => gradeBranch(b, answers[b.id]));
    return {
      question: q,
      index: i + 1,
      obtained: branches.reduce((s, b) => s + b.obtained, 0),
      max: q.branches.reduce((s, b) => s + b.mark, 0),
      branches,
    };
  });
  const all = qs.flatMap((q) => q.branches);
  const obtained = qs.reduce((s, q) => s + q.obtained, 0);
  const max = qs.reduce((s, q) => s + q.max, 0);
  return {
    obtained: Math.round(obtained * 100) / 100,
    max,
    percent: max ? Math.round((obtained / max) * 1000) / 10 : 0,
    questions: qs,
    correct: all.filter((b) => b.correct).length,
    partial: all.filter((b) => b.partial).length,
    wrong: all.filter((b) => b.answered && !b.correct && !b.partial).length,
    unanswered: all.filter((b) => b.unanswered).length,
  };
}
