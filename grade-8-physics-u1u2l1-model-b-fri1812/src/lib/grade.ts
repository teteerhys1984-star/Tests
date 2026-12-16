import { QUESTIONS } from "@/data/exam";
import { KEYS } from "@/data/keys";
import type { AnswerMap, Branch, BranchAnswer, BranchGrade, CalcKey, Key } from "@/data/types";
import { closeTo, lawMatches, parseNumber, substMatches } from "./mathparse";

const r2 = (x: number) => Math.round(x * 100) / 100;

const FAMILY: Record<string, [string, number]> = {
  C: ["q", 1], "μC": ["q", 1e-6], m: ["l", 1], cm: ["l", 0.01], N: ["f", 1], "N·m": ["m", 1],
};

export function isAnswered(b: Branch, a?: BranchAnswer): boolean {
  if (!a) return false;
  switch (b.kind) {
    case "calc":
      return !!(a.lines?.some((l) => l.trim()) || Object.values(a.res ?? {}).some((x) => x.v?.trim()));
    case "mcq": return !!a.choice;
    case "cloze": return Object.values(a.b ?? {}).some((x) => x !== undefined && x !== "");
    case "tf": return Object.values(a.s ?? {}).some((x) => !!x.t);
    case "order": return !!a.seq && a.seq.length > 0;
    case "point": return !!(a.pt || Object.values(a.res ?? {}).some((x) => x.v?.trim()));
  }
}

function gradeResults(
  results: CalcKey["results"],
  ans: BranchAnswer,
  pt: [number, number] | null | undefined,
): BranchGrade["items"] {
  const items: BranchGrade["items"] = [];
  const val = (id: string): number | null => {
    const x = ans.res?.[id];
    if (!x?.v) return null;
    const p = parseNumber(x.v);
    if (p === null) return null;
    const u = x.u;
    return u && FAMILY[u] ? p * FAMILY[u][1] : p;
  };
  const raw = (id: string): number | null => {
    const x = ans.res?.[id];
    return x?.v ? parseNumber(x.v) : null;
  };
  for (const kr of results) {
    const spec = ans.res?.[kr.id];
    if (typeof kr.expected === "string") {
      const ok = spec?.v === kr.expected;
      items.push({ label: `res:${kr.id}`, earned: ok ? kr.marks : 0, max: kr.marks });
      continue;
    }
    const exp = kr.expected;
    const parsed = raw(kr.id);
    const unitMarks = kr.unit ? r2(kr.marks * 0.25) : 0;
    const valMarks = r2(kr.marks - unitMarks);
    let earnedV = 0;
    let earnedU = 0;
    let note: string | undefined;
    if (parsed !== null) {
      let v = parsed;
      let unitOk = true;
      if (kr.unit) {
        const su = spec?.u;
        const fe = FAMILY[kr.unit];
        const fs = su ? FAMILY[su] : undefined;
        if (!su) unitOk = false;
        else if (fs && fe && fs[0] === fe[0]) v = (parsed * fs[1]) / fe[1];
        else unitOk = false;
      }
      let match = kr.abs ? closeTo(Math.abs(v), Math.abs(exp)) : closeTo(v, exp);
      let half = false;
      if (match && kr.abs && Math.sign(v) !== Math.sign(exp)) { half = true; note = "المقدار صحيح لكن الإشارة خاطئة"; }
      if (!match && kr.alt) match = kr.alt.some((a) => closeTo(v, a));
      if (!match && kr.ft) {
        let other: number | null = null;
        if (kr.ft.from === "pt") other = pt ? Math.hypot(pt[0], pt[1]) : null;
        else if (kr.ft.from === "FA+FC") {
          const a = val("FA"), c = val("FC");
          other = a !== null && c !== null ? a + c : null;
        } else other = val(kr.ft.from);
        if (other !== null && closeTo(v, kr.ft.fn(other))) { match = true; note = "صحيح بدلالة نتيجتك السابقة"; }
      }
      if (match) {
        earnedV = half ? valMarks * 0.5 : valMarks;
        if (kr.unit && unitOk) earnedU = unitMarks;
        else if (kr.unit) note = (note ? note + " · " : "") + "الوحدة ناقصة أو غير مناسبة";
      }
    }
    items.push({ label: `res:${kr.id}`, earned: r2(earnedV + earnedU), max: kr.marks, note });
  }
  return items;
}

export function gradeBranch(b: Branch, key: Key, ans?: BranchAnswer): BranchGrade {
  const a: BranchAnswer = ans ?? {};
  const answered = isAnswered(b, ans);
  const items: BranchGrade["items"] = [];
  switch (key.kind) {
    case "calc": {
      const lines = (a.lines ?? []).filter((l) => l.trim());
      if (key.law_check) {
        const ok = lines.some((l) => lawMatches(l, key.law_check!.refs));
        items.push({ label: "القانون", earned: ok ? key.law_check.marks : 0, max: key.law_check.marks });
      }
      if (key.subst_check) {
        for (const t of key.subst_check.targets) {
          const ok = lines.some((l) => substMatches(l, t.values, key.subst_check!.abs));
          items.push({ label: "التعويض", earned: ok ? t.marks : 0, max: t.marks });
        }
      }
      items.push(...gradeResults(key.results, a, undefined));
      break;
    }
    case "point": {
      const ok = !!a.pt && a.pt[0] === key.point[0] && a.pt[1] === key.point[1];
      items.push({ label: "تحديد الرأس M", earned: ok ? key.pointMarks : 0, max: key.pointMarks });
      items.push(...gradeResults(key.results, a, a.pt));
      break;
    }
    case "mcq": {
      const ok = a.choice === key.correct;
      items.push({ label: "الاختيار", earned: ok ? b.marks : 0, max: b.marks });
      break;
    }
    case "cloze": {
      for (const id of Object.keys(key.correct)) {
        const ok = a.b?.[id] === key.correct[id];
        items.push({ label: `blank:${id}`, earned: ok ? key.marks[id] : 0, max: key.marks[id] });
      }
      break;
    }
    case "tf": {
      for (const [sid, st] of Object.entries(key.statements)) {
        const s = a.s?.[sid];
        const chosen = s?.t;
        const truthOk = chosen === (st.truth ? "T" : "F");
        items.push({ label: `tf:${sid}`, earned: truthOk ? st.truthMarks : 0, max: st.truthMarks });
        if (st.fix) {
          for (const bid of Object.keys(st.fix)) {
            const ok = truthOk && chosen === "F" && s?.b?.[bid] === st.fix[bid];
            items.push({ label: `fix:${sid}:${bid}`, earned: ok ? st.fixMarks![bid] : 0, max: st.fixMarks![bid] });
          }
        }
      }
      break;
    }
    case "order": {
      const seq = a.seq ?? [];
      const c = key.correct;
      let pairs = 0;
      for (let i = 0; i < c.length - 1; i++) {
        const idx = seq.indexOf(c[i]);
        if (idx >= 0 && seq[idx + 1] === c[i + 1]) pairs++;
      }
      const earned = answered ? r2((b.marks * pairs) / (c.length - 1)) : 0;
      items.push({ label: "ترتيب الخطوات", earned, max: b.marks, note: `${pairs} من ${c.length - 1} أزواج متتالية صحيحة` });
      break;
    }
  }
  const earned = r2(items.reduce((x, i) => x + i.earned, 0));
  const max = b.marks;
  let status: BranchGrade["status"];
  if (!answered) status = "blank";
  else if (earned >= max - 1e-9) status = "full";
  else if (earned > 0) status = "partial";
  else status = "wrong";
  return { earned: answered ? Math.min(earned, max) : 0, max, status, items };
}

export interface ExamGrade {
  branches: Record<string, BranchGrade>;
  perQuestion: Record<string, { earned: number; max: number }>;
  total: number;
  max: number;
  counts: { full: number; partial: number; wrong: number; blank: number };
}

export function gradeExam(answers: AnswerMap): ExamGrade {
  const branches: ExamGrade["branches"] = {};
  const perQuestion: ExamGrade["perQuestion"] = {};
  const counts = { full: 0, partial: 0, wrong: 0, blank: 0 };
  let total = 0;
  let max = 0;
  for (const q of QUESTIONS) {
    let qe = 0;
    let qm = 0;
    for (const b of q.branches) {
      const g = gradeBranch(b, KEYS[b.id], answers[b.id]);
      branches[b.id] = g;
      counts[g.status]++;
      qe += g.earned;
      qm += g.max;
    }
    perQuestion[q.id] = { earned: r2(qe), max: qm };
    total += qe;
    max += qm;
  }
  return { branches, perQuestion, total: r2(total), max, counts };
}

/** مجموع علامات بنود المفتاح لكل فرع (للتحقق الداخلي) */
export function keyMarksSum(key: Key, b: Branch): number {
  switch (key.kind) {
    case "calc": return (key.law_check?.marks ?? 0) + (key.subst_check?.targets.reduce((x, t) => x + t.marks, 0) ?? 0) + key.results.reduce((x, y) => x + y.marks, 0);
    case "point": return key.pointMarks + key.results.reduce((x, y) => x + y.marks, 0);
    case "mcq": return b.marks;
    case "cloze": return Object.values(key.marks).reduce((x, y) => x + y, 0);
    case "tf": return Object.values(key.statements).reduce((x, s) => x + s.truthMarks + Object.values(s.fixMarks ?? {}).reduce((p, q) => p + q, 0), 0);
    case "order": return b.marks;
  }
}
