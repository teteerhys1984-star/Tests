import type {
  Answers, ArrowAnswer, ArrowPart, CalcAnswer, CalcPart, CalcStep, ClozePart, McqPart, MatchPart,
  Part, PartResult, Question, ResultAlt, TfAnswer, TfPart,
} from "./types";
import { lawNorm, norm, normUnit, numbersIn, parseResult } from "./mathText";

const r2 = (n: number) => Math.round(n * 100) / 100;

function status(earned: number, max: number, answered: boolean): PartResult["status"] {
  if (!answered) return "none";
  if (earned >= max - 1e-9) return "full";
  if (earned > 1e-9) return "partial";
  return "wrong";
}

export function isAnswered(p: Part, a: unknown): boolean {
  if (a === undefined || a === null) return false;
  switch (p.kind) {
    case "mcq":
      return typeof a === "number" && a >= 0;
    case "cloze":
    case "match":
      return Array.isArray(a) && (a as number[]).some((x) => x >= 0);
    case "tf":
      return Array.isArray(a) && (a as TfAnswer[]).some((x) => x && x.v !== null);
    case "calc": {
      const c = a as Partial<CalcAnswer>;
      return (c.lines ?? []).some((l) => l.trim()) || (c.finals ?? []).some((l) => l.trim()) || c.dir != null;
    }
    case "arrow": {
      const x = a as ArrowAnswer;
      return x.dir != null || x.len > 0;
    }
  }
}

/** 0 = لم يُجَب، 1 = جزئي، 2 = مكتمل (دون كشف الصحة) */
export function completion(p: Part, a: unknown): 0 | 1 | 2 {
  if (!isAnswered(p, a)) return 0;
  switch (p.kind) {
    case "mcq":
      return 2;
    case "cloze":
    case "match": {
      const arr = a as number[];
      const n = p.kind === "cloze" ? p.parts.filter((x) => typeof x !== "string").length : p.rows.length;
      return arr.filter((x) => x >= 0).length >= n ? 2 : 1;
    }
    case "tf": {
      const arr = a as TfAnswer[];
      const ok = p.items.every((it, i) => arr[i] && arr[i].v !== null && (arr[i].v === true || !it.fix || arr[i].fix !== null));
      return ok ? 2 : 1;
    }
    case "calc": {
      const c = a as CalcAnswer;
      const finalsOk = p.steps.every((_, i) => (c.finals[i] ?? "").trim() || false);
      const dirOk = !p.dir || c.dir !== null;
      const linesOk = !p.sheet || c.lines.some((l) => l.trim());
      return finalsOk && dirOk && linesOk ? 2 : 1;
    }
    case "arrow": {
      const x = a as ArrowAnswer;
      return x.dir != null && x.len > 0 ? 2 : 1;
    }
  }
}

function gradeMcq(p: McqPart, a: unknown): PartResult {
  const ans = typeof a === "number" ? a : -1;
  const earned = ans === p.correct ? p.marks : 0;
  return {
    id: p.id, earned, max: p.marks, status: status(earned, p.marks, ans >= 0),
    detail: [{ label: "الاختيار", earned, max: p.marks }],
  };
}

function gradeCloze(p: ClozePart, a: unknown): PartResult {
  const arr = (Array.isArray(a) ? a : []) as number[];
  const blanks = p.parts.filter((x) => typeof x !== "string") as { opts: string[]; correct: number }[];
  const each = p.marks / blanks.length;
  let earned = 0;
  const detail = blanks.map((b, i) => {
    const ok = arr[i] === b.correct;
    if (ok) earned += each;
    return { label: `الفراغ ${i + 1}`, earned: ok ? each : 0, max: each };
  });
  return { id: p.id, earned: r2(earned), max: p.marks, status: status(earned, p.marks, isAnswered(p, a)), detail };
}

function gradeMatch(p: MatchPart, a: unknown): PartResult {
  const arr = (Array.isArray(a) ? a : []) as number[];
  const each = p.marks / p.rows.length;
  let earned = 0;
  const detail = p.rows.map((r, i) => {
    const ok = arr[i] === r.correct;
    if (ok) earned += each;
    return { label: `البند ${i + 1}`, earned: ok ? each : 0, max: each };
  });
  return { id: p.id, earned: r2(earned), max: p.marks, status: status(earned, p.marks, isAnswered(p, a)), detail };
}

function gradeTf(p: TfPart, a: unknown): PartResult {
  const arr = (Array.isArray(a) ? a : []) as TfAnswer[];
  let earned = 0;
  const detail: PartResult["detail"] = [];
  p.items.forEach((it, i) => {
    const x = arr[i];
    const ok = !!x && x.v === it.truth;
    const e = ok ? it.marks : 0;
    earned += e;
    detail.push({ label: `العبارة ${i + 1}`, earned: e, max: it.marks });
    if (it.fix) {
      const fe = ok && !it.truth && x.fix === it.fix.correct ? it.fix.marks : 0;
      earned += fe;
      detail.push({ label: `تصحيح العبارة ${i + 1}`, earned: fe, max: it.fix.marks });
    }
  });
  return { id: p.id, earned: r2(earned), max: p.marks, status: status(earned, p.marks, isAnswered(p, a)), detail };
}

function matchAlt(cand: { value: number; unit: string }, alts: ResultAlt[]) {
  for (const alt of alts) {
    const tol = alt.tol ?? 0.005;
    const diff = Math.abs(cand.value - alt.value);
    const ok = alt.value === 0 ? diff < 1e-9 : diff / Math.abs(alt.value) <= tol;
    if (ok) {
      const unitOk = alt.units.some((u) => normUnit(u) === cand.unit);
      return { unitOk };
    }
  }
  return null;
}

function gradeCalc(p: CalcPart, a: unknown): PartResult {
  const ans: CalcAnswer = (a as CalcAnswer) ?? { lines: [], finals: [], dir: null };
  const lines = ans.lines.filter((l) => l.trim());
  const normLines = lines.map(lawNorm);
  const unionNums: number[] = lines.flatMap((l) => numbersIn(l));
  const hasSubstitutionEvidence = lines.some((l) => numbersIn(l).length >= 2);

  // مرشحو النتيجة: حقول النتيجة + ذيل كل سطر
  const lineTails = lines.map((l) => parseResult(l)).filter((x): x is { value: number; unit: string } => !!x);
  const detail: PartResult["detail"] = [];
  let earned = 0;
  const finalVals: (number | null)[] = [];

  p.steps.forEach((st: CalcStep, i: number) => {
    const fin = parseResult(ans.finals[i] ?? "");
    finalVals.push(fin ? fin.value : null);
    const cands = [...(fin ? [fin] : []), ...lineTails];
    let alts = st.res;
    if (st.ecf && i > 0 && finalVals[i - 1] !== null) alts = [...alts, ...st.ecf(finalVals[i - 1] as number)];

    let best: { unitOk: boolean } | null = null;
    for (const c of cands) {
      const m = matchAlt(c, alts);
      if (m && (!best || (m.unitOk && !best.unitOk))) best = m;
    }
    const tag = p.steps.length > 1 ? ` (${i + 1})` : "";

    if (p.sheet) {
      if (st.marks.law > 0) {
        const ok = (st.lawRe ?? []).some((re) => normLines.some((l) => new RegExp(re).test(l)));
        const e = ok ? st.marks.law : 0;
        earned += e;
        detail.push({ label: `القانون${tag}`, earned: e, max: st.marks.law });
      }
      if (st.marks.sub > 0) {
        const bySet = (st.sub ?? []).some((set) =>
          set.every((n) => unionNums.some((u) => Math.abs(u - n) < 1e-6 * Math.max(1, Math.abs(n))))
        );
        const ok = bySet || (!!best && hasSubstitutionEvidence);
        const e = ok ? st.marks.sub : 0;
        earned += e;
        detail.push({ label: `التعويض${tag}`, earned: e, max: st.marks.sub });
      }
    }
    const ve = best ? st.marks.val : 0;
    earned += ve;
    detail.push({ label: `القيمة العددية${tag}`, earned: ve, max: st.marks.val });
    const ue = best && best.unitOk ? st.marks.unit : 0;
    earned += ue;
    detail.push({ label: `الوحدة${tag}`, earned: ue, max: st.marks.unit });
  });

  if (p.dir) {
    const ok = ans.dir === p.dir.correct;
    const e = ok ? p.dir.marks : 0;
    earned += e;
    detail.push({ label: "الجهة", earned: e, max: p.dir.marks });
  }
  return { id: p.id, earned: r2(earned), max: p.marks, status: status(earned, p.marks, isAnswered(p, a)), detail };
}

function gradeArrow(p: ArrowPart, a: unknown): PartResult {
  const x = a as ArrowAnswer | undefined;
  // تمنح علامة الجهة مستقلة عن علامة الطول، بما يطابق العلامات الجزئية في المصدر.
  const dOk = !!x && x.dir === p.correct.dir;
  const lOk = !!x && Number.isFinite(x.len) && Math.abs(x.len - p.correct.len) < 1e-6;
  const de = dOk ? p.marksDir : 0;
  const le = lOk ? p.marksLen : 0;
  return {
    id: p.id, earned: de + le, max: p.marks, status: status(de + le, p.marks, isAnswered(p, a)),
    detail: [
      { label: "الجهة والحامل", earned: de, max: p.marksDir },
      { label: "الطول (الشدة)", earned: le, max: p.marksLen },
    ],
  };
}

export function gradePart(p: Part, a: unknown): PartResult {
  switch (p.kind) {
    case "mcq": return gradeMcq(p, a);
    case "cloze": return gradeCloze(p, a);
    case "match": return gradeMatch(p, a);
    case "tf": return gradeTf(p, a);
    case "calc": return gradeCalc(p, a);
    case "arrow": return gradeArrow(p, a);
  }
}

export interface ExamResult {
  parts: Record<string, PartResult>;
  total: number;
  max: number;
  correct: number;
  partial: number;
  wrong: number;
  none: number;
}

export function gradeExam(questions: Question[], answers: Answers): ExamResult {
  const parts: Record<string, PartResult> = {};
  let total = 0, max = 0, correct = 0, partial = 0, wrong = 0, none = 0;
  for (const q of questions) {
    for (const p of q.parts) {
      const r = gradePart(p, answers[p.id]);
      parts[p.id] = r;
      total += r.earned;
      max += r.max;
      if (r.status === "full") correct++;
      else if (r.status === "partial") partial++;
      else if (r.status === "wrong") wrong++;
      else none++;
    }
  }
  return { parts, total: r2(total), max, correct, partial, wrong, none };
}

export interface LessonTotal {
  title: string;
  awarded: number;
  max: number;
}

/** العلامات حسب الدرس؛ كل سؤال يُسند إلى درسه مرة واحدة فقط. */
export function lessonTotals(questions: Question[], result: ExamResult): LessonTotal[] {
  const totals = new Map<number, { title: string; awarded: number; max: number }>();
  for (const q of questions) {
    const item = totals.get(q.source.lessonNo) ?? { title: q.source.lessonTitle, awarded: 0, max: 0 };
    for (const p of q.parts) {
      const partResult = result.parts[p.id];
      if (!partResult) continue;
      item.awarded += partResult.earned;
      item.max += partResult.max;
    }
    totals.set(q.source.lessonNo, item);
  }
  return [...totals.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, item]) => ({ ...item, awarded: r2(item.awarded) }));
}

/** حدود التقديرات المعتمدة في المنصة. */
export function gradeLabel(percentage: number): string {
  if (percentage >= 95) return "Excellent";
  if (percentage >= 85) return "Very Good";
  if (percentage >= 75) return "Good";
  if (percentage >= 65) return "Acceptable";
  if (percentage >= 50) return "Weak";
  return "Needs Support";
}

export { norm };
