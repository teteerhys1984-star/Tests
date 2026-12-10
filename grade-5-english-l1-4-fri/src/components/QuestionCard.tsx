"use client";

import { OPTION_LETTERS } from "@/exam/content";
import type { AnswerValue, Answers, PubQuestion, PubSub } from "@/exam/types";
import { ArabicText, marksLabel } from "./ui";

interface Props {
  q: PubQuestion;
  index: number;
  answers: Answers;
  onAnswer: (subId: string, value: AnswerValue | undefined) => void;
}

function Prompt({ sub }: { sub: PubSub }) {
  if (sub.arabic) {
    return (
      <span className="ar-box">
        <ArabicText text={sub.prompt} />
      </span>
    );
  }
  return <span className="ltr">{sub.prompt}</span>;
}

function SubInput({ sub, value, onAnswer }: { sub: PubSub; value: AnswerValue | undefined; onAnswer: Props["onAnswer"] }) {
  if (sub.type === "choice") {
    return (
      <div className="opts" role="radiogroup" aria-label={sub.prompt}>
        {sub.options!.map((o, i) => {
          const letter = OPTION_LETTERS[i];
          const sel = value === letter;
          return (
            <button key={letter} type="button" role="radio" aria-checked={sel} className={`opt ${sel ? "selected" : ""}`} onClick={() => onAnswer(sub.id, letter)}>
              <span className="opt-letter">{letter}</span>
              <span className="ltr">{o}</span>
            </button>
          );
        })}
      </div>
    );
  }
  if (sub.type === "tf") {
    return (
      <div className="opts two" role="radiogroup" aria-label={sub.prompt}>
        {["True", "False"].map((o) => {
          const sel = value === o;
          return (
            <button key={o} type="button" role="radio" aria-checked={sel} className={`opt ${sel ? "selected" : ""}`} onClick={() => onAnswer(sub.id, o)} style={{ justifyContent: "center", fontWeight: 800 }}>
              {o}
            </button>
          );
        })}
      </div>
    );
  }
  if (sub.type === "select") {
    return (
      <select className="input" value={typeof value === "string" ? value : ""} onChange={(e) => onAnswer(sub.id, e.target.value || undefined)} aria-label={`Choose an answer for: ${sub.prompt}`}>
        <option value="">Choose an answer…</option>
        {sub.options!.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  }
  if (sub.type === "order") {
    const placed = Array.isArray(value) ? value : [];
    const tokens = sub.tokens ?? [];
    return (
      <div>
        <div className="chip-area" aria-label="Your sentence">
          {placed.length === 0 && <span className="placeholder-text">Tap the words below in the correct order.</span>}
          {placed.map((ti, pos) => (
            <button key={`${ti}-${pos}`} type="button" className="chip placed" onClick={() => onAnswer(sub.id, placed.filter((_, p) => p !== pos))} aria-label={`Remove ${tokens[ti]}`}>
              {tokens[ti]}
            </button>
          ))}
        </div>
        <div className="chip-pool">
          {tokens.map((t, ti) => {
            const used = placed.includes(ti);
            return (
              <button key={ti} type="button" className={`chip ${used ? "used" : ""}`} disabled={used} onClick={() => onAnswer(sub.id, [...placed, ti])}>
                {t}
              </button>
            );
          })}
        </div>
        {placed.length > 0 && (
          <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 10 }} onClick={() => onAnswer(sub.id, undefined)}>
            Reset words
          </button>
        )}
      </div>
    );
  }
  return (
    <input
      className="input"
      type="text"
      value={typeof value === "string" ? value : ""}
      placeholder="Type your answer here"
      autoComplete="off"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      maxLength={120}
      aria-label={sub.arabic ? "Write the English word or expression" : `Your answer for: ${sub.prompt}`}
      onChange={(e) => onAnswer(sub.id, e.target.value)}
    />
  );
}

export default function QuestionCard({ q, index, answers, onAnswer }: Props) {
  return (
    <section className="card" aria-labelledby={`q-title-${q.id}`}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div className="q-num" aria-hidden="true">
          {index + 1}
        </div>
        <div>
          <div className="muted small" style={{ fontWeight: 700 }}>
            Question {index + 1}
          </div>
          <h2 id={`q-title-${q.id}`}>{q.title}</h2>
        </div>
      </div>
      <div style={{ marginTop: 10 }}>
        <span className="pill pill-blue">{q.format}</span>
      </div>
      <p style={{ marginTop: 12, fontWeight: 600 }}>{q.instruction}</p>
      {q.passage && (
        <div className="passage">
          {q.passageTitle && <div className="passage-title">{q.passageTitle}</div>}
          {q.passage.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
      <div style={{ marginTop: 6 }}>
        {q.subs.map((s, i) => (
          <div className="sub" key={s.id}>
            <div className="sub-head">
              <span className="sub-letter">{s.arabic ? i + 1 : String.fromCharCode(97 + i)}</span>
              <span className="sub-prompt">
                <Prompt sub={s} />
              </span>
              <span className="marks-tag">{marksLabel(s.marks)}</span>
            </div>
            <div className="sub-body">
              <SubInput sub={s} value={answers[s.id]} onAnswer={onAnswer} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
