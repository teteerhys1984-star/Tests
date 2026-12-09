import type {
  AnswerMap,
  ExamSummary,
  GradeResult,
  Part,
  PartAnswer,
  Question,
  QuestionGrade,
} from "./types";
import { QUESTIONS } from "../data/questions";
import { fracPlain, fracTex, markupToPlain } from "./markup";

/* ---------- أدوات كسور ---------- */

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    [a, b] = [b, a % b];
  }
  return a || 1;
}

/** يقرأ كسراً من مدخلين نصيين ويعيده بصيغة مختزلة موحّدة الإشارة */
export function parseFraction(
  num: string,
  den: string
): { n: number; d: number } | null {
  const ns = num.trim();
  const ds = den.trim();
  if (ns === "" || ds === "") return null;
  if (!/^-?\d+$/.test(ns) || !/^-?\d+$/.test(ds)) return null;
  const n0 = parseInt(ns, 10);
  const d0 = parseInt(ds, 10);
  if (d0 === 0) return null;
  let n = n0;
  let d = d0;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

function parseNumber(v: string): number | null {
  const s = v.trim().replace(",", ".");
  if (s === "" || !/^-?\d+(\.\d+)?$/.test(s)) return null;
  return parseFloat(s);
}

/* ---------- تقييم فقرة واحدة ---------- */

export function gradePart(part: Part, ans: PartAnswer | undefined): GradeResult {
  const max = part.points;

  const finish = (
    earned: number,
    blank: boolean,
    studentTex: string | null,
    studentPlain: string,
    correctTex: string,
    correctPlain: string
  ): GradeResult => {
    const status = blank
      ? "blank"
      : earned >= max - 1e-9
        ? "correct"
        : earned > 0
          ? "partial"
          : "wrong";
    return {
      partId: part.id,
      earned: Math.round(earned * 100) / 100,
      max,
      status,
      studentTex,
      studentPlain,
      correctTex,
      correctPlain,
    };
  };

  switch (part.type) {
    case "mcq": {
      const choice = ans && ans.kind === "mcq" ? ans.choice : null;
      const correctTex = part.options[part.correct];
      const correctPlain =
        String.fromCharCode(65 + part.correct) + ") " + markupToPlain(correctTex);
      if (choice === null || choice === undefined)
        return finish(0, true, null, "(لم تُجب)", correctTex, correctPlain);
      const ok = choice === part.correct;
      const letter = String.fromCharCode(65 + choice);
      return finish(
        ok ? max : 0,
        false,
        part.options[choice],
        letter + ") " + markupToPlain(part.options[choice]),
        correctTex,
        correctPlain
      );
    }

    case "fraction": {
      const num = ans && ans.kind === "fraction" ? ans.num : "";
      const den = ans && ans.kind === "fraction" ? ans.den : "";
      const { n: an, d: ad } = part.answer;
      const correctTex = fracTex(an, ad);
      const correctPlain = fracPlain(an, ad);
      if (num.trim() === "" && den.trim() === "")
        return finish(0, true, null, "(لم تُجب)", correctTex, correctPlain);
      const got = parseFraction(num, den);
      const studentTex = `\\frac{${num.trim() || "?"}}{${den.trim() || "?"}}`;
      const studentPlain = `${num.trim() || "?"}/${den.trim() || "?"}`;
      const ok = got !== null && got.n === an && got.d === ad;
      return finish(ok ? max : 0, false, studentTex, studentPlain, correctTex, correctPlain);
    }

    case "number": {
      const value = ans && ans.kind === "number" ? ans.value : "";
      const correctTex = `${part.answer}`;
      if (value.trim() === "")
        return finish(0, true, null, "(لم تُجب)", correctTex, correctTex);
      const got = parseNumber(value);
      const ok = got !== null && Math.abs(got - part.answer) < 1e-9;
      return finish(ok ? max : 0, false, value.trim(), value.trim(), correctTex, correctTex);
    }

    case "ordering": {
      const n = part.steps.length;
      const order =
        ans && ans.kind === "ordering" ? ans.order : part.shuffled.slice();
      const touched = ans && ans.kind === "ordering" ? ans.touched : false;
      const stepPlain = (i: number) => markupToPlain(part.steps[i]);
      const correctPlain = part.steps.map((_, i) => `${i + 1}) ${stepPlain(i)}`).join(" | ");
      if (!touched)
        return finish(0, true, null, "(لم تُرتّب الخطوات)", "{{ORDERED}}", correctPlain);
      let matches = 0;
      for (let i = 0; i < n; i++) if (order[i] === i) matches++;
      const earned = (max * matches) / n; // علامة جزئية حسب المواضع الصحيحة
      const studentPlain = order.map((s, i) => `${i + 1}) ${stepPlain(s)}`).join(" | ");
      return finish(earned, false, "{{ORDERED}}", studentPlain, "{{ORDERED}}", correctPlain);
    }

    case "fill": {
      const blanks =
        ans && ans.kind === "fill"
          ? ans.blanks
          : part.blanks.map(() => ({ num: "", den: "" }));
      const allEmpty = blanks.every((b) => b.num.trim() === "" && b.den.trim() === "");
      const correctTex = part.segments
        .map((seg, i) => {
          const b = part.blanks[i];
          return b ? seg + "{{" + fracTex(b.n, b.d) + "}}" : seg;
        })
        .join(" ");
      const correctPlain = markupToPlain(correctTex);
      const studentTex = part.segments
        .map((seg, i) => {
          const b = blanks[i];
          const filled = b && (b.num.trim() !== "" || b.den.trim() !== "");
          return b
            ? seg +
                (filled
                  ? "{{\\frac{" + (b.num.trim() || "?") + "}{" + (b.den.trim() || "?") + "}}}"
                  : "{{\\square}}")
            : seg;
        })
        .join(" ");
      if (allEmpty)
        return finish(0, true, null, "(لم تُكمل الفراغات)", correctTex, correctPlain);
      let earned = 0;
      const studentBits: string[] = [];
      for (let i = 0; i < part.blanks.length; i++) {
        const got = parseFraction(blanks[i].num, blanks[i].den);
        const exp = part.blanks[i];
        const ok = got !== null && got.n === exp.n && got.d === exp.d;
        if (ok) earned += 1;
        studentBits.push(
          `الفراغ ${i + 1}: ${blanks[i].num.trim() || "?"}/${blanks[i].den.trim() || "?"}`
        );
      }
      return finish(
        earned,
        false,
        studentTex,
        studentBits.join(" ، "),
        correctTex,
        correctPlain
      );
    }
  }
}

/* ---------- هل الفقرة مجابة؟ (دون كشف الصحة) ---------- */

export function isPartAnswered(part: Part, ans: PartAnswer | undefined): boolean {
  if (!ans) return false;
  switch (part.type) {
    case "mcq":
      return ans.kind === "mcq" && ans.choice !== null;
    case "fraction":
      return (
        ans.kind === "fraction" && !(ans.num.trim() === "" && ans.den.trim() === "")
      );
    case "number":
      return ans.kind === "number" && ans.value.trim() !== "";
    case "ordering":
      return ans.kind === "ordering" && ans.touched;
    case "fill":
      return (
        ans.kind === "fill" &&
        ans.blanks.some((b) => b.num.trim() !== "" || b.den.trim() !== "")
      );
  }
}

export function isQuestionAnswered(q: Question, answers: AnswerMap): boolean {
  return q.parts.every((p) => isPartAnswered(p, answers[p.id]));
}

/* ---------- تقييم كامل الاختبار ---------- */

export function gradeAll(answers: AnswerMap): ExamSummary {
  const questions: QuestionGrade[] = QUESTIONS.map((q: Question) => {
    const parts = q.parts.map((p) => gradePart(p, answers[p.id]));
    return {
      qid: q.id,
      earned: Math.round(parts.reduce((s, r) => s + r.earned, 0) * 100) / 100,
      max: q.parts.reduce((s, p) => s + p.points, 0),
      parts,
    };
  });
  const total = Math.round(questions.reduce((s, q) => s + q.earned, 0) * 100) / 100;
  const max = questions.reduce((s, q) => s + q.max, 0);
  let correct = 0;
  let wrong = 0;
  let blank = 0;
  for (const q of questions)
    for (const r of q.parts) {
      if (r.status === "blank") blank++;
      else if (r.status === "correct") correct++;
      else wrong++;
    }
  return {
    total,
    max,
    percent: max > 0 ? Math.round((total / max) * 1000) / 10 : 0,
    correct,
    wrong,
    blank,
    questions,
  };
}

export function fmtScore(v: number): string {
  return Number.isInteger(v) ? `${v}` : v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}
