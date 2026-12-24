"use client";
import type { PublicKey } from "@/lib/publicKeys";
import type { Source } from "@/lib/keys";
import { PROOF_FIELDS, SECTIONS, SEP, questions, questionMarks, type Answers, type Part, type Question } from "@/lib/exam";
import { Figure } from "./figures";
import { Preview, Text } from "./math";

export const letters = "أبجدهـ";
export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
export const markWord = (m: number) => (m === 1 ? "درجة" : m === 2 ? "درجتان" : "درجات");
export const isAnswered = (p: Part, v: string | undefined) => (v ?? "").split(SEP).some((x) => x.trim());
export const sectionNumber = (q: Question) => questions.filter((x) => x.section === q.section).indexOf(q) + 1;
export const qLabel = (q: Question) => `${SECTIONS[q.section]} · ${sectionNumber(q)}`;

export function AnswerView({ part, value }: { part: Part; value: string }) {
  if (!value.trim() || value === SEP + SEP) return <span>— لا توجد إجابة —</span>;
  if (part.kind === "choice" || part.kind === "tf" || part.kind === "select") {
    const opts = part.options ?? [];
    const o = opts[Number(value)];
    return o ? <Text s={o} /> : <span>—</span>;
  }
  if (part.kind === "proof") {
    return (
      <>
        {PROOF_FIELDS.map((f, i) => {
          const v = value.split(SEP)[i] ?? "";
          return (
            <div key={i}>
              <small>{f}:</small> {v.trim() ? <Preview s={v} /> : "—"}
            </div>
          );
        })}
      </>
    );
  }
  return <Preview s={value} />;
}

export function ReviewQuestion({
  q,
  answers,
  scores,
  keys,
  hits,
  source,
  edit,
  bare,
}: {
  q: Question;
  answers: Answers;
  scores: Record<string, number>;
  keys: Record<string, PublicKey>;
  hits?: Record<string, boolean[]>;
  source?: Source;
  edit?: (id: string, v: number) => void;
  bare?: boolean;
}) {
  const got = sum(q.parts.map((p) => scores[p.id] ?? 0));
  return (
    <article className="paper">
      <div className="line">
        <b>{qLabel(q)}</b>
        <span>
          {bare ? "" : `${got} من `}
          {questionMarks(q)} {markWord(questionMarks(q))}
        </span>
      </div>
      <div className="intro">
        <div>
          <Text s={q.intro} />
        </div>
        {q.fig && <Figure id={q.fig} />}
      </div>
      {source && (
        <div className="src">
          <b>المصدر:</b> {source.origin === "source" ? "مسألة من الكتاب" : "مسألة من إعداد المنصة"} — المستودع: <bdi dir="ltr">{source.repo}</bdi> — {source.unit} — {source.lesson} — {source.ref}
          {source.note ? <div>{source.note}</div> : null}
        </div>
      )}
      {q.parts.map((p, i) => {
        const k = keys[p.id];
        const sc = scores[p.id] ?? 0;
        const blank = !isAnswered(p, answers[p.id]);
        const state = blank ? "none" : sc === p.marks ? "ok" : sc > 0 ? "part" : "bad";
        return (
          <div key={p.id} className="part">
            <div className="part-head">
              <div>
                <b className="lt">{letters[i]}</b>
                <span>
                  <Text s={p.prompt} />
                </span>
              </div>
              <small>
                {bare ? (
                  <span>
                    {p.marks} {markWord(p.marks)}
                  </span>
                ) : edit ? (
                  <>
                    <input
                      className="score-edit"
                      type="number"
                      min={0}
                      max={p.marks}
                      value={sc}
                      aria-label="علامة الفرع"
                      onChange={(e) => edit(p.id, Math.max(0, Math.min(p.marks, Math.round(Number(e.target.value) || 0))))}
                    />{" "}
                    من {p.marks}
                  </>
                ) : (
                  <span className={"state-tag " + state}>
                    {sc} من {p.marks} · {blank ? "دون إجابة" : state === "ok" ? "صحيح" : state === "part" ? "جزئي" : "غير صحيح"}
                  </span>
                )}
              </small>
            </div>
            {!bare && (
              <div className="given">
                <b>إجابة الطالب</b>
                <AnswerView part={p} value={answers[p.id] ?? ""} />
              </div>
            )}
            {k && (
              <div className="solution">
                <b>الإجابة الصحيحة: </b>
                <Text s={k.ans} />
                <div>
                  {k.sol.map((s, j) => (
                    <p key={j}>
                      {j + 1}. <Text s={s} />
                    </p>
                  ))}
                </div>
                <div className="mark-line">
                  <b>معايير التصحيح:</b>
                  {k.crit.map((c, j) => (
                    <span key={j}>
                      {hits ? (hits[p.id]?.[j] ? "☑" : "☐") : "•"} <Text s={c.text} /> ({c.m})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </article>
  );
}

/* ───────── تحويل LaTeX إلى نص عادي للتقرير ───────── */
export function texToPlain(s: string): string {
  let t = s.replaceAll("@", "");
  for (let n = 0; n < 6; n++)
    t = t
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)")
      .replace(/\\frac(\d)(\d)/g, "$1/$2")
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, "√($1)")
      .replace(/\\sqrt(\d)/g, "√$1")
      .replace(/\\widehat\s*\{([^{}]*)\}/g, "∠$1")
      .replace(/\\overrightarrow\s*\{([^{}]*)\}/g, "→$1")
      .replace(/\\(?:mathrm|mathcal|text)\s*\{([^{}]*)\}/g, "$1")
      .replace(/\^\{([^{}]*)\}/g, "^($1)");
  return t
    .replace(/\^\(\\circ\)/g, "°")
    .replace(/\^\\circ/g, "°")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\parallel/g, "∥")
    .replace(/\\perp/g, "⊥")
    .replace(/\\angle/g, "∠")
    .replace(/\\in\b/g, "∈")
    .replace(/\\mapsto/g, "↦")
    .replace(/\\le\b/g, "≤")
    .replace(/\\ge\b/g, "≥")
    .replace(/\\(?:left|right)/g, "")
    .replace(/\\[,;:! ]/g, " ")
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[{}]/g, "")
    .replace(/\^\((-?\d+)\)/g, "^$1");
}

export function reportText(
  r: { name: string; answers: Answers; scores: Record<string, number>; total: number; geo: number; alg: number },
  keys: Record<string, PublicKey>,
  totals: number[],
): string {
  const L: string[] = [];
  L.push("الرياضيات — الصف الثامن", `اسم الطالب: ${r.name}`, `العلامة النهائية: ${r.total} / 100`, `النسبة: ${r.total}%`);
  L.push(`${SECTIONS[0]}: ${r.geo} / ${totals[0]}`, `${SECTIONS[1]}: ${r.alg} / ${totals[1]}`, "");
  for (const q of questions) {
    L.push("══════════════════════════", `${qLabel(q)} — ${sum(q.parts.map((p) => r.scores[p.id] ?? 0))} / ${questionMarks(q)}`, texToPlain(q.intro));
    q.parts.forEach((p, i) => {
      const v = r.answers[p.id] ?? "";
      let ans = "— لا توجد إجابة —";
      if (v.trim()) {
        if (p.options) ans = texToPlain(p.options[Number(v)] ?? "—");
        else if (p.kind === "proof") ans = PROOF_FIELDS.map((f, j) => `   ${f}: ${v.split(SEP)[j] ?? ""}`).join("\n");
        else ans = v;
      }
      const k = keys[p.id];
      L.push(
        "",
        `فرع (${letters[i]}) — ${texToPlain(p.prompt)}`,
        `إجابة الطالب: ${ans}`,
        `الإجابة الصحيحة: ${k ? texToPlain(k.ans) : ""}`,
        `الحل: ${k ? k.sol.map((x, j) => `${j + 1}) ${texToPlain(x)}`).join(" ") : ""}`,
        `العلامة: ${r.scores[p.id] ?? 0} / ${p.marks}`,
      );
    });
    L.push("");
  }
  return L.join("\n");
}

export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(["\ufeff", text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `نتيجة-${name.replace(/[^\p{L}\d ]/gu, "").trim() || "طالب"}.txt`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
