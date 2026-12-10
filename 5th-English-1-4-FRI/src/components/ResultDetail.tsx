"use client";

import { EXAM_QUESTIONS } from "@/exam/content";
import { fmt } from "@/exam/grading";
import type { ExamResult, QuestionMeta, SubKey, SubResult } from "@/exam/types";
import { ArabicText } from "./ui";

interface Props {
  result: ExamResult;
  keys: Record<string, SubKey>;
  meta: Record<string, QuestionMeta>;
  /** flat = no collapsible sections (used for printing) */
  flat?: boolean;
  /** show category / lesson classification (Teacher Area only) */
  showSource?: boolean;
}

const STATUS_LABEL: Record<SubResult["status"], string> = {
  correct: "Correct",
  partial: "Partly correct",
  incorrect: "Incorrect",
  unanswered: "Unanswered",
};
const STATUS_CLASS: Record<SubResult["status"], string> = {
  correct: "pill-green",
  partial: "pill-warm",
  incorrect: "pill-pink",
  unanswered: "",
};

function Body({ i, result, keys, meta, showSource }: { i: number } & Props) {
  const q = EXAM_QUESTIONS[i];
  const r = result.questions[i];
  const m = meta[q.id];
  return (
    <>
      {showSource && (
        <p className="small" style={{ marginTop: 10 }}>
          <span className="pill pill-blue">{m.category}</span> <span className="muted">{m.lessons.join(" · ")}</span>
        </p>
      )}
      {q.passage && (
        <div className="passage" style={{ marginTop: 10 }}>
          {q.passageTitle && <div className="passage-title">{q.passageTitle}</div>}
          {q.passage.map((p, k) => (
            <p key={k}>{p}</p>
          ))}
        </div>
      )}
      {q.subs.map((s, j) => {
        const sr = r.subs[j];
        return (
          <div className="res-sub" key={s.id}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexWrap: "wrap" }}>
              <span className="sub-letter">{s.arabic ? j + 1 : String.fromCharCode(97 + j)}</span>
              <span style={{ flex: 1, minWidth: 200, fontWeight: 700 }}>
                {s.arabic ? <ArabicText text={s.prompt} /> : <span className="ltr">{s.prompt}</span>}
              </span>
              <span className={`pill ${STATUS_CLASS[sr.status]}`}>{STATUS_LABEL[sr.status]}</span>
              <span className="pill">
                {fmt(sr.earned)} / {sr.max}
              </span>
            </div>
            <div className="res-row">
              <span className="k">Student answer</span>
              <span className="ltr">{sr.given || "No answer"}</span>
            </div>
            <div className="res-row">
              <span className="k">Correct answer</span>
              <span className="ltr" style={{ fontWeight: 700 }}>
                {sr.expected}
              </span>
            </div>
            {sr.note && (
              <div className="res-row">
                <span className="k">Partial marks</span>
                <span>{sr.note}</span>
              </div>
            )}
            <div className="explain">
              <b>Explanation: </b>
              {keys[s.id].explanation}
            </div>
          </div>
        );
      })}
      <div className="rule-box">
        <b>{m.category === "Grammar" && !showSource ? "Grammar rules to remember" : "Rules and notes"}</b>
        <ul>
          {m.rules.map((x, k) => (
            <li key={k}>{x}</li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default function ResultDetail(props: Props) {
  const { result, flat } = props;
  return (
    <div>
      {EXAM_QUESTIONS.map((q, i) => {
        const r = result.questions[i];
        const head = (
          <>
            <span className="q-num" aria-hidden="true">
              {i + 1}
            </span>
            <span style={{ flex: 1 }}>
              <span style={{ display: "block" }}>{q.title}</span>
              <span className="muted small" style={{ fontWeight: 600 }}>
                {q.format}
              </span>
            </span>
            <span className={`pill ${r.earned >= r.max ? "pill-green" : r.earned > 0 ? "pill-warm" : "pill-pink"}`}>
              {fmt(r.earned)} / {r.max}
            </span>
          </>
        );
        if (flat) {
          return (
            <div className="print-q" key={q.id}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", fontWeight: 800 }}>{head}</div>
              <Body i={i} {...props} />
            </div>
          );
        }
        return (
          <details className="rq" key={q.id}>
            <summary>{head}</summary>
            <div className="rq-body">
              <Body i={i} {...props} />
            </div>
          </details>
        );
      })}
    </div>
  );
}
