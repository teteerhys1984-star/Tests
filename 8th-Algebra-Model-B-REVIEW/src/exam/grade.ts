import type { Answers, Branch, Field } from "./types";
import { answerSide, checkForm, equivalent, tryParse } from "./mathparse";

export const LET = "ABCDEFGH";
export const FORM_CREDIT = 0.5;
export const num = (x: number) => String(Math.round(x * 100) / 100);

export interface PartResult {
  d: string;
  earned: number;
  max: number;
}
export type Status = "full" | "partial" | "zero" | "none";
export interface BranchResult {
  id: string;
  max: number;
  score: number;
  answered: boolean;
  status: Status;
  parts: PartResult[];
}

const FORM_NOTE: Record<string, string> = {
  reduced: "الكسر في أبسط صورة (البسط والمقام أوّليان فيما بينهما)",
  sqfree: "الجذر مبسّط (لا عامل مربع كامل تحت الجذر)",
  std: "الصيغة المعيارية |a × 10^n| مع |1 ≤ a < 10|",
  pow10: "قوة واحدة للعدد 10",
  power: "قوة واحدة بأس صحيح",
  poly: "عبارة مختزلة (دون أقواس ودون حدود متشابهة)",
  factored: "تحليل كامل بإخراج أكبر عامل مشترك",
};

/** 1 = full, 0.5 = right value but not in the requested form, 0 = wrong */
export function checkField(f: Field, raw: string | undefined): { credit: number; empty: boolean } {
  if (!raw || !raw.trim()) return { credit: 0, empty: true };
  const node0 = tryParse(raw);
  if (!node0) return { credit: 0, empty: false };
  const node = answerSide(node0);
  const keys = [f.ans, ...(f.alt || [])];
  const ok = keys.some((k) => {
    const kn = tryParse(k);
    return !!kn && equivalent(node, kn);
  });
  if (!ok) return { credit: 0, empty: false };
  if (!f.form) return { credit: 1, empty: false };
  return { credit: checkForm(node, f.form, f.base) ? 1 : FORM_CREDIT, empty: false };
}

const filled = (v?: string) => !!v && v.trim() !== "";
export function isAnswered(b: Branch, a?: string[]): boolean {
  if (!a) return false;
  const s = b.spec;
  switch (s.k) {
    case "blanks":
      return s.fields.some((_, i) => filled(a[i]));
    case "multi":
      return filled(a[0]);
    case "tfj":
      return filled(a[0]) || filled(a[1]);
    default:
      return a.some(filled);
  }
}
export const isComplete = (b: Branch, a?: string[]): boolean => {
  if (!a) return false;
  const s = b.spec;
  switch (s.k) {
    case "blanks":
      return s.fields.every((_, i) => filled(a[i]));
    case "mcq":
    case "multi":
      return filled(a[0]);
    case "tfs":
      return s.items.every((_, i) => filled(a[i]));
    case "tfj":
      return filled(a[0]) && filled(a[1]);
    case "match":
      return s.left.every((_, i) => filled(a[i]));
    case "order":
      return s.items.every((_, i) => filled(a[i]));
  }
};

export function gradeBranch(b: Branch, a?: string[]): BranchResult {
  const s = b.spec;
  const parts: PartResult[] = [];
  const A = a || [];
  switch (s.k) {
    case "mcq":
      parts.push({
        d: "اختيار الإجابة الصحيحة",
        max: b.marks,
        earned: Number(A[0]) === s.ans && filled(A[0]) ? b.marks : 0,
      });
      break;
    case "multi": {
      const sel = (A[0] || "").split(",").filter(Boolean).map(Number);
      const tp = sel.filter((i) => s.ans.includes(i)).length;
      const fp = sel.length - tp;
      const credit = Math.max(0, (tp - fp) / s.ans.length);
      parts.push({ d: "الخيارات الصحيحة المختارة مطروحاً منها الخاطئة", max: b.marks, earned: b.marks * credit });
      break;
    }
    case "tfs": {
      const w = b.marks / s.items.length;
      s.items.forEach((it, i) =>
        parts.push({
          d: it.t,
          max: w,
          earned: filled(A[i]) && (A[i] === "T") === it.ans ? w : 0,
        }),
      );
      break;
    }
    case "tfj":
      parts.push({
        d: "الحكم على الجملة",
        max: b.marks * 0.4,
        earned: filled(A[0]) && (A[0] === "T") === s.ans ? b.marks * 0.4 : 0,
      });
      parts.push({
        d: "التعليل المناسب",
        max: b.marks * 0.6,
        earned: filled(A[1]) && Number(A[1]) === s.why ? b.marks * 0.6 : 0,
      });
      break;
    case "blanks": {
      const tw = s.fields.reduce((t, f) => t + (f.w ?? 1), 0);
      s.fields.forEach((f, i) => {
        const max = (b.marks * (f.w ?? 1)) / tw;
        parts.push({ d: f.label, max, earned: max * checkField(f, A[i]).credit });
      });
      break;
    }
    case "match": {
      const w = b.marks / s.left.length;
      s.left.forEach((l, i) =>
        parts.push({ d: l, max: w, earned: filled(A[i]) && Number(A[i]) === s.ans[i] ? w : 0 }),
      );
      break;
    }
    case "order": {
      const w = b.marks / s.items.length;
      s.items.forEach((l, i) =>
        parts.push({ d: l, max: w, earned: filled(A[i]) && Number(A[i]) === s.ans[i] ? w : 0 }),
      );
      break;
    }
  }
  const answered = isAnswered(b, a);
  const raw = parts.reduce((t, p) => t + p.earned, 0);
  const score = answered ? Math.min(b.marks, Math.round(raw * 4) / 4) : 0;
  const status: Status = !answered
    ? "none"
    : score >= b.marks - 1e-9
      ? "full"
      : score > 0
        ? "partial"
        : "zero";
  return { id: b.id, max: b.marks, score, answered, status, parts };
}

export const gradeAll = (branches: Branch[], answers: Answers) =>
  branches.map((b) => gradeBranch(b, answers[b.id]));

/* ---------------- text for key / student answers (|math| markup) ---------------- */
const wrap = (raw?: string) => {
  const t = (raw || "").replace(/\|/g, "").trim();
  return t ? `|${t}|` : "—";
};
const yn = (v: boolean) => (v ? "صح" : "خطأ");

export function keyLines(b: Branch): string[] {
  const s = b.spec;
  switch (s.k) {
    case "mcq":
      return [`${LET[s.ans]}. ${s.opts[s.ans]}`];
    case "multi":
      return [s.ans.map((i) => `${LET[i]}. ${s.opts[i]}`).join("  ،  ")];
    case "tfs":
      return s.items.map((it) => `${it.t} ← ${yn(it.ans)}`);
    case "tfj":
      return [`الحكم: ${yn(s.ans)}`, `التعليل: ${LET[s.why]}. ${s.reasons[s.why]}`];
    case "blanks":
      return s.fields.map((f) => `${f.label} ${wrap(f.ans)}`);
    case "match":
      return s.left.map((l, i) => `${l} ← ${LET[s.ans[i]]}. ${s.right[s.ans[i]]}`);
    case "order":
      return s.items.map((l, i) => `${l} ← الموضع ${s.ans[i]}`);
  }
}

export function studentLines(b: Branch, a?: string[]): string[] {
  const s = b.spec;
  const A = a || [];
  const dash = "—";
  switch (s.k) {
    case "mcq":
      return [filled(A[0]) ? `${LET[Number(A[0])]}. ${s.opts[Number(A[0])]}` : dash];
    case "multi": {
      const sel = (A[0] || "").split(",").filter(Boolean).map(Number);
      return [sel.length ? sel.map((i) => `${LET[i]}. ${s.opts[i]}`).join("  ،  ") : dash];
    }
    case "tfs":
      return s.items.map((it, i) => `${it.t} ← ${filled(A[i]) ? yn(A[i] === "T") : dash}`);
    case "tfj":
      return [
        `الحكم: ${filled(A[0]) ? yn(A[0] === "T") : dash}`,
        `التعليل: ${filled(A[1]) ? `${LET[Number(A[1])]}. ${s.reasons[Number(A[1])]}` : dash}`,
      ];
    case "blanks": {
      const lines = s.fields.map((f, i) => `${f.label} ${wrap(A[i])}`);
      return lines;
    }
    case "match":
      return s.left.map(
        (l, i) =>
          `${l} ← ${filled(A[i]) ? `${LET[Number(A[i])]}. ${s.right[Number(A[i])]}` : dash}`,
      );
    case "order":
      return s.items.map((l, i) => `${l} ← ${filled(A[i]) ? `الموضع ${A[i]}` : dash}`);
  }
}

export function rubricLines(b: Branch): string[] {
  const s = b.spec;
  const m = num(b.marks);
  switch (s.k) {
    case "mcq":
      return [`الدرجة الكاملة (${m}) للخيار الصحيح ${LET[s.ans]} فقط.`, "لا توجد درجة جزئية؛ اختيار واحد يُصحَّح كلياً (الخيارات الأخرى مشتّتات مصمّمة على أخطاء شائعة)."];
    case "multi":
      return [
        `الدرجة الكاملة (${m}) عند اختيار كل الخيارات الصحيحة (${s.ans.map((i) => LET[i]).join("، ")}) دون أي خيار خاطئ.`,
        `الجزئي: كل خيار صحيح مختار يضيف ${num(b.marks / s.ans.length)} وكل خيار خاطئ مختار يطرح المقدار نفسه (الحد الأدنى صفر).`,
      ];
    case "tfs":
      return [
        `كل جملة تُصحَّح باستقلال: ${num(b.marks / s.items.length)} درجة للحكم الصحيح.`,
        "الجزئي: يُجمع ما يُصيبه الطالب من الجمل الثلاث، ولا درجة لجملة بلا حكم.",
      ];
    case "tfj":
      return [
        `${num(b.marks * 0.4)} درجة للحكم الصحيح (${yn(s.ans)}).`,
        `${num(b.marks * 0.6)} درجة للتعليل الصحيح (${LET[s.why]}).`,
        "الجزئي: يُمنح كل جزء على حدة؛ التعليل لا يُقبل إن لم يُختر.",
      ];
    case "blanks": {
      const tw = s.fields.reduce((t, f) => t + (f.w ?? 1), 0);
      const out = s.fields.map((f, i) => {
        const mx = num((b.marks * (f.w ?? 1)) / tw);
        const keys = [f.ans, ...(f.alt || [])].map((k) => `|${k}|`).join(" أو ");
        const form = f.form
          ? ` — يُشترط: ${FORM_NOTE[f.form]}؛ القيمة الصحيحة بغير هذه الصيغة تنال نصف درجة الحقل.`
          : "";
        return `الحقل ${i + 1} (${mx} درجة): الإجابة المقبولة ${keys} أو أي صيغة مكافئة رياضياً${form}`;
      });
      out.push("لا يُعاقَب على اختلاف الشكل الكتابي (مسافات، ترتيب الحدود أو العوامل، كتابة اسم المجهول قبل الإجابة).");
      return out;
    }
    case "match":
      return [`كل مطابقة صحيحة تنال ${num(b.marks / s.left.length)} درجة، وتُجمع المطابقات الصحيحة جزئياً.`];
    case "order":
      return [`كل سطر في موضعه الصحيح ينال ${num(b.marks / s.items.length)} درجة، وتُجمع الأسطر الصحيحة جزئياً.`];
  }
}

export function checkLabelForForm(f: Field) {
  return f.form ? FORM_NOTE[f.form] : "";
}
