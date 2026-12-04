import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { TEACHER_PASSWORD } from "./config";
import {
  EXAM,
  LESSON_LABEL,
  MAX_MARKS,
  PART_COUNT,
  SRC,
  TOTAL_Q,
  type ExamPart,
  type ExamQuestion,
  type Stimulus,
} from "./data/exam";
import { ICON } from "./components/Icons";
import { RichText } from "./components/RichText";
import {
  correctInfo,
  gradeAll,
  gradeLabel,
  gradeLabelEn,
  lessonTotals,
  LET,
  markingLine,
  partPrompt,
  pct,
  qState,
  type Answers,
  type AnswerValue,
  type GradedQuestion,
} from "./lib/grading";
import { buildReport, downloadReport, fmtDate, fmtTime } from "./lib/report";
import {
  getIncompleteParts,
  getQuestionReviewSummary,
  getReviewCounts,
} from "./lib/review";
import { playSound } from "./lib/sound";
import {
  loadJSON,
  LS_ATTEMPT,
  LS_MUTE,
  LS_RESULTS,
  sess,
  SS_TEACHER,
  store,
  type AttemptState,
  type StoredResult,
} from "./lib/storage";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";

type TeacherTab = "overview" | "key" | "attempts";

/* ----- Shared UI pieces preserved from `5th-Eng-L1-2/standalone/app.js` ----- */

function ContactStrip() {
  return (
    <footer className="contact">
      <div className="row">
        <div className="who">
          <i />
          <span>Eng. Somer Shaheen</span>
        </div>
        <div className="links">
          <a href="tel:0930215022" aria-label="Call Eng. Somer Shaheen">
            {ICON.phone}
            <span>Phone: 0930215022</span>
          </a>
          <a
            className="wa"
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Eng. Somer Shaheen on WhatsApp"
            title="WhatsApp"
          >
            {ICON.wa}
          </a>
        </div>
      </div>
    </footer>
  );
}

function MuteButton({
  muted,
  onToggle,
}: {
  muted: boolean;
  onToggle: () => void;
}) {
  const label = muted ? "Unmute sounds" : "Mute sounds";
  return (
    <button
      className="icon-btn"
      type="button"
      aria-pressed={muted}
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      {muted ? ICON.volOff : ICON.volOn}
    </button>
  );
}

function StimBlock({ stim }: { stim?: Stimulus }) {
  if (!stim) return null;
  if (stim.kind === "list") {
    return (
      <div className="stim">
        <h3>{stim.heading}</h3>
        <ul className="fn">
          {stim.items.map((t, i) => (
            <li key={i}>
              <b>{LET(i)}</b>
              <span>
                <RichText text={t} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (stim.kind === "tables") {
    return (
      <>
        {stim.tables.map((t, ti) => (
          <div className="stim" key={ti}>
            <h3>{t.heading}</h3>
            <div className="tbl-wrap">
              <table>
                <thead>
                  <tr>
                    {t.head.map((h, hi) => (
                      <th key={hi}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.rows.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((c, ci) => (
                        <td key={ci}>
                          <RichText text={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </>
    );
  }
  if (stim.kind === "passage") {
    return (
      <div className="stim passage">
        <h3>Reading text</h3>
        <h4>
          <RichText text={stim.title} />
        </h4>
        {stim.paras.map((t, i) => (
          <p key={i}>
            <RichText text={t} />
          </p>
        ))}
      </div>
    );
  }
  return null;
}

function PartView({
  q,
  p,
  value,
  onChange,
}: {
  q: ExamQuestion;
  p: ExamPart;
  value: AnswerValue;
  onChange: (id: string, val: AnswerValue) => void;
}) {
  if (p.type === "mcq") {
    return (
      <div className="part">
        <div className="phead">
          <span className="plabel">{p.label}</span>
          <p className="ptext">
            <RichText text={p.text} />
          </p>
        </div>
        <div
          className="opts"
          role="radiogroup"
          aria-label={`Question ${q.id}${p.label}`}
        >
          {p.options.map((o, i) => {
            const checked = value === i;
            return (
              <label key={i} className={`opt${checked ? " sel" : ""}`}>
                <input
                  type="radio"
                  name={p.id}
                  value={i}
                  checked={checked}
                  onChange={() => onChange(p.id, i)}
                />
                <span className="letter">{LET(i)}</span>
                <span>
                  <RichText text={o} />
                </span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  if (p.type === "select") {
    const cap = p.text.charAt(0).toUpperCase() + p.text.slice(1);
    return (
      <div className="part">
        <div className="sel-row">
          <span className="plabel">{p.label}</span>
          <p className="ptext">{cap}</p>
          <select
            aria-label={`Situation for the ${p.text}`}
            value={typeof value === "number" ? String(value) : ""}
            onChange={(e) =>
              onChange(
                p.id,
                e.target.value === "" ? null : Number(e.target.value)
              )
            }
          >
            <option value="">{`Choose A–${LET(p.options.length - 1)}`}</option>
            {p.options.map((_o, i) => (
              <option key={i} value={i}>
                {LET(i)}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  if (p.type === "multi") {
    const sel = Array.isArray(value) ? value : [];
    const toggle = (i: number) => {
      const next = sel.includes(i)
        ? sel.filter((x) => x !== i)
        : [...sel, i].sort((a, b) => a - b);
      onChange(p.id, next);
    };
    return (
      <div className="part">
        <div className="phead">
          <span className="plabel">{p.label}</span>
          <p className="ptext">
            <RichText text={p.text} />
          </p>
        </div>
        <div
          className="opts"
          role="group"
          aria-label={`Question ${q.id}${p.label}`}
        >
          {p.options.map((o, i) => {
            const checked = sel.includes(i);
            return (
              <label key={i} className={`opt${checked ? " sel" : ""}`}>
                <input
                  type="checkbox"
                  value={i}
                  checked={checked}
                  onChange={() => toggle(i)}
                />
                <span className="letter">{LET(i)}</span>
                <span>
                  <RichText text={o} />
                </span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  if (p.type === "order") {
    const used = Array.isArray(value) ? value : [];
    return (
      <div className="part">
        <div className="phead">
          <span className="plabel">{p.label}</span>
          <p className="ptext">{p.text}</p>
        </div>
        <div className="order">
          <div className="slot" aria-label="Your sentence">
            {used.length ? (
              used.map((tokIdx, k) => (
                <button
                  key={`${k}-${tokIdx}`}
                  type="button"
                  className="tok placed"
                  title="Remove this word"
                  onClick={() => {
                    const next = used.slice();
                    next.splice(k, 1);
                    onChange(p.id, next);
                  }}
                >
                  {p.tokens[tokIdx]}
                </button>
              ))
            ) : (
              <span className="ph">Tap the words below in order</span>
            )}
          </div>
          <div className="bank">
            {p.perm.map((tokIdx) => {
              const isGone = used.includes(tokIdx);
              return (
                <button
                  key={tokIdx}
                  type="button"
                  className={`tok${isGone ? " gone" : ""}`}
                  tabIndex={isGone ? -1 : undefined}
                  aria-hidden={isGone ? "true" : undefined}
                  onClick={() => {
                    if (isGone) return;
                    onChange(p.id, [...used, tokIdx]);
                  }}
                >
                  {p.tokens[tokIdx]}
                </button>
              );
            })}
          </div>
          <div>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => onChange(p.id, [])}
            >
              Clear sentence
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (p.type === "text") {
    return (
      <div className="vrow">
        <div className="phead" style={{ margin: 0 }}>
          <span className="plabel">{p.label}</span>
          <span className="ar" lang="ar" dir="rtl">
            {p.arabic}
          </span>
        </div>
        <input
          className="txt"
          type="text"
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(p.id, e.target.value)}
          placeholder="Type the English word"
          aria-label={`English translation for part ${p.label}`}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          lang="en"
          dir="ltr"
        />
      </div>
    );
  }

  return null;
}

function ReviewModal({
  answers,
  onClose,
  onJump,
  onConfirm,
}: {
  answers: Answers;
  onClose: () => void;
  onJump: (qIndex: number) => void;
  onConfirm: () => void;
}) {
  const counts = useMemo(() => getReviewCounts(answers), [answers]);
  const summary = useMemo(() => getQuestionReviewSummary(answers), [answers]);
  const incomplete = useMemo(() => getIncompleteParts(answers), [answers]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reviewTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="rq-h">
          <h2 id="reviewTitle" style={{ margin: 0, fontSize: "1.2rem" }}>
            Review Before Submit
          </h2>
          <span
            className={`badge ${counts.incompleteParts === 0 ? "ok" : "part"}`}
          >
            {counts.answeredParts} / {counts.totalParts} parts answered
          </span>
        </div>
        <p className="note" style={{ margin: "6px 0 12px" }}>
          {counts.incompleteParts === 0
            ? "All question parts have been answered. You can submit your exam now or go back to review any question."
            : `You still have ${counts.incompleteParts} unanswered or incomplete part${counts.incompleteParts === 1 ? "" : "s"}. Unanswered parts receive 0 marks if you submit now.`}
        </p>

        {incomplete.length > 0 && (
          <div className="callout" style={{ margin: "0 0 12px" }}>
            <b>Unanswered / incomplete parts:</b>
            <div className="rev-chips">
              {incomplete.map((item) => (
                <button
                  key={item.partId}
                  type="button"
                  className="btn sm"
                  onClick={() => onJump(item.qIndex)}
                >
                  Part {item.partLabel}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="rev-grid">
          {summary.map((row) => (
            <div className="rev-row" key={row.qId}>
              <div>
                <b>
                  Question {row.qId} · {row.title}
                </b>
                <div className="note">
                  {row.doneParts} / {row.totalParts} parts answered
                  {row.incompleteLabels.length > 0
                    ? ` · Missing: ${row.incompleteLabels.join(", ")}`
                    : ""}
                </div>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => onJump(row.qIndex)}
              >
                {row.complete ? "Review" : "Answer"}
              </button>
            </div>
          ))}
        </div>

        <div className="actions" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn" onClick={onClose}>
            Keep Reviewing
          </button>
          <button type="button" className="btn primary" onClick={onConfirm}>
            {ICON.check}
            <span>Confirm &amp; Submit Exam</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function SendStatusBanner({
  status,
  onResend,
}: {
  status: SendStatus;
  onResend: () => void;
}) {
  if (status === "idle") return null;
  const text =
    status === "sending"
      ? "Sending your result to your teacher…"
      : status === "success"
        ? "Result sent to your teacher ✓"
        : "Could not send result automatically. Please download the TXT report or retry.";
  return (
    <div
      className={`send-banner ${status}`}
      role="status"
      aria-live="polite"
      data-send-status={status}
    >
      <span>{text}</span>
      {status === "failed" && (
        <button type="button" className="btn sm" onClick={onResend}>
          {ICON.refresh}
          <span>Resend Result</span>
        </button>
      )}
    </div>
  );
}

function ResultCard({ rq }: { rq: GradedQuestion }) {
  const full = rq.score === rq.max;
  const none = rq.parts.every((x) => x.st === "un");
  const cls = full ? "ok" : none ? "un" : rq.score > 0 ? "part" : "bad";
  const uniqueLessons = rq.q.parts
    .map((p) => p.lessons)
    .filter((v, i, a) => a.indexOf(v) === i)
    .map((l) => LESSON_LABEL[l])
    .join(" · ");

  return (
    <div className="card rq">
      <div className="rq-h">
        <h3>
          Question {rq.q.id} · {rq.q.title}
        </h3>
        <span className={`badge ${cls}`}>
          {rq.score} / {rq.max}
        </span>
      </div>
      <div className="note">{uniqueLessons}</div>
      <div>
        {rq.parts.map((x) => {
          const p = x.p;
          const label = {
            ok: "Correct",
            part: "Partly correct",
            bad: "Incorrect",
            un: "Unanswered",
          }[x.st];
          return (
            <div className="rp" key={p.id}>
              <div className="top">
                <p className="q">
                  <b>
                    {rq.q.id}
                    {p.label}.
                  </b>{" "}
                  {p.type === "text" ? (
                    <span
                      className="ar"
                      lang="ar"
                      dir="rtl"
                      style={{ fontSize: "1.2rem" }}
                    >
                      {p.arabic}
                    </span>
                  ) : (
                    <RichText text={partPrompt(rq.q, p)} />
                  )}
                  <span className="tag">{LESSON_LABEL[p.lessons]}</span>
                </p>
                <span className={`badge ${x.st}`}>
                  {label} · {x.m} / {p.marks}
                </span>
              </div>
              <dl className="kv">
                <div>
                  <dt>Your answer</dt>
                  <dd>
                    {x.stu ? (
                      x.stu.raw ? (
                        <span dir="ltr">{x.stu.t}</span>
                      ) : (
                        <RichText text={x.stu.t} />
                      )
                    ) : (
                      <i>No answer</i>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Correct answer</dt>
                  <dd>
                    <RichText text={correctInfo(p)} />
                  </dd>
                </div>
                <div>
                  <dt>Explanation</dt>
                  <dd className="ex">
                    <RichText text={p.expl} />
                  </dd>
                </div>
                <div>
                  <dt>Marking</dt>
                  <dd>{markingLine(p)}</dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TeacherKeyPart({ q, p }: { q: ExamQuestion; p: ExamPart }) {
  const isOk = (i: number) =>
    p.type === "multi"
      ? p.answer.includes(i)
      : p.type === "mcq" || p.type === "select"
        ? p.answer === i
        : false;
  const typeLabel = {
    mcq: "Multiple choice (A–D)",
    select: "Matching (choose A–D)",
    multi: "Select the correct sentences (A–D)",
    order: "Word ordering",
    text: "Typed English translation",
  }[p.type];

  return (
    <div className="tpart">
      <p style={{ margin: 0 }}>
        <b>
          {q.id}
          {p.label}.
        </b>{" "}
        {p.type === "text" ? (
          <span
            className="ar"
            lang="ar"
            dir="rtl"
            style={{ fontSize: "1.2rem" }}
          >
            {p.arabic}
          </span>
        ) : (
          <RichText text={partPrompt(q, p)} />
        )}{" "}
        <span className="badge">
          {p.marks}
          {p.marks > 1 ? " marks" : " mark"}
        </span>
        <span className="tag">{LESSON_LABEL[p.lessons]}</span>
      </p>

      {(p.type === "mcq" || p.type === "select" || p.type === "multi") && (
        <ul className="optlist">
          {p.options.map((o, i) => (
            <li key={i} className={isOk(i) ? "c" : ""}>
              <b>{LET(i)}</b>
              <span>
                <RichText text={o} />
                {isOk(i) && (
                  <>
                    {" — "}
                    <strong>correct</strong>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {p.type === "order" && (
        <div className="meta-grid">
          <div>
            <b>Words:</b> {p.tokens.join(" / ")}
          </div>
          <div>
            <b>Correct sentence:</b> {p.accept[0]}
          </div>
        </div>
      )}

      {p.type === "text" && (
        <div className="meta-grid">
          <div>
            <b>Correct answer:</b> {p.show}
          </div>
          <div>
            <b>Accepted alternatives:</b> {p.accept.join(", ")}
          </div>
        </div>
      )}

      <div className="meta-grid">
        <div>
          <b>Answer type:</b> {typeLabel}
        </div>
        <div>
          <b>Source:</b> {p.src}
        </div>
        <div>
          <b>Explanation:</b> <RichText text={p.expl} />
        </div>
        <div>
          <b>Marking:</b> {markingLine(p)}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [attempt, setAttempt] = useState<AttemptState | null>(() =>
    loadJSON<AttemptState | null>(LS_ATTEMPT, null)
  );
  const [muted, setMuted] = useState<boolean>(
    () => store.get(LS_MUTE) === "1"
  );
  const [restoredNote, setRestoredNote] = useState<boolean>(() => {
    const initial = loadJSON<AttemptState | null>(LS_ATTEMPT, null);
    return Boolean(initial && initial.started && !initial.submitted);
  });
  const [nameDraft, setNameDraft] = useState("");
  const [nameErr, setNameErr] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);

  const [inTeacher, setInTeacher] = useState<boolean>(
    () => typeof window !== "undefined" && window.location.hash === "#teacher"
  );
  const [teacherUnlocked, setTeacherUnlocked] = useState<boolean>(
    () => sess.get(SS_TEACHER) === "1"
  );
  const [tpw, setTpw] = useState("");
  const [gateError, setGateError] = useState("");
  const [tTab, setTTab] = useState<TeacherTab>("overview");
  const [openAttemptId, setOpenAttemptId] = useState<string | null>(null);

  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const outboxRef = useRef<SubmissionPayload | null>(null);
  const sendingRef = useRef<SubmissionPayload | null>(null);
  const attemptRef = useRef<AttemptState | null>(attempt);
  attemptRef.current = attempt;
  const lastTickRef = useRef<number>(Date.now());
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const tpwInputRef = useRef<HTMLInputElement | null>(null);

  /* ----- Silent retry of pending Google Sheets payloads on app load ----- */
  useEffect(() => {
    void retryPending();
  }, []);

  /* ----- Persist attempt to isolated localStorage ----- */
  useEffect(() => {
    if (attempt) {
      store.set(LS_ATTEMPT, JSON.stringify(attempt));
    }
  }, [attempt]);

  /* ----- Rebuild outbox if a submitted attempt was restored so manual Resend works ----- */
  useEffect(() => {
    if (attempt && attempt.submitted && !outboxRef.current) {
      outboxRef.current = buildPayload({
        attemptId: attempt.attemptId || "restored-attempt",
        studentName: attempt.name,
        startAt: attempt.startedAt,
        submitAt: attempt.submittedAt || new Date().toISOString(),
        elapsedMs: attempt.elapsed,
        answers: attempt.answers,
      });
    }
  }, [attempt]);

  /* ----- Hash routing for #teacher ----- */
  useEffect(() => {
    const onHash = () => {
      setInTeacher(window.location.hash === "#teacher");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  /* ----- Elapsed timer (matches source tick behavior) ----- */
  useEffect(() => {
    if (!attempt || !attempt.started || attempt.submitted) return;
    lastTickRef.current = Date.now();
    const tick = () => {
      const cur = attemptRef.current;
      if (!cur || !cur.started || cur.submitted) return;
      const now = Date.now();
      const delta = Math.max(0, now - lastTickRef.current);
      lastTickRef.current = now;
      if (delta === 0) return;
      const updated: AttemptState = { ...cur, elapsed: cur.elapsed + delta };
      attemptRef.current = updated;
      store.set(LS_ATTEMPT, JSON.stringify(updated));
      setAttempt(updated);
    };
    const id = window.setInterval(tick, 1000);
    const onVis = () => {
      if (document.hidden) tick();
      else lastTickRef.current = Date.now();
    };
    window.addEventListener("pagehide", tick);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("pagehide", tick);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [attempt?.started, attempt?.submitted]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      store.set(LS_MUTE, next ? "1" : "0");
      return next;
    });
  }, []);

  const sendResult = useCallback((payload: SubmissionPayload) => {
    if (sendingRef.current === payload) return;
    sendingRef.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sendingRef.current === payload) sendingRef.current = null;
      if (outboxRef.current === payload) {
        setSendStatus(ok ? "success" : "failed");
      }
    });
  }, []);

  const handleResend = useCallback(() => {
    if (outboxRef.current) {
      sendResult(outboxRef.current);
    }
  }, [sendResult]);

  const openTeacher = useCallback(() => {
    setInTeacher(true);
    if (window.location.hash !== "#teacher") {
      window.location.hash = "#teacher";
    }
    window.scrollTo(0, 0);
  }, []);

  const closeTeacher = useCallback(() => {
    if (window.location.hash === "#teacher") {
      window.location.hash = "";
    }
    setInTeacher(false);
    window.scrollTo(0, 0);
  }, []);

  const handleStart = useCallback(
    (e?: FormEvent) => {
      e?.preventDefault();
      const cleaned = nameDraft.replace(/\s+/g, " ").trim();
      if (!cleaned) {
        setNameErr("Please enter your name to start the exam.");
        nameInputRef.current?.focus();
        return;
      }
      const next: AttemptState = {
        attemptId: newAttemptId(),
        name: cleaned,
        started: true,
        submitted: false,
        elapsed: 0,
        current: 0,
        answers: {},
        startedAt: new Date().toISOString(),
      };
      lastTickRef.current = Date.now();
      setRestoredNote(false);
      setReviewOpen(false);
      outboxRef.current = null;
      setSendStatus("idle");
      store.set(LS_ATTEMPT, JSON.stringify(next));
      setAttempt(next);
      playSound("start", muted);
      window.scrollTo(0, 0);
    },
    [muted, nameDraft]
  );

  const gotoQuestion = useCallback((idx: number) => {
    setRestoredNote(false);
    setReviewOpen(false);
    setAttempt((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        current: Math.max(0, Math.min(TOTAL_Q - 1, idx)),
      };
    });
    window.scrollTo(0, 0);
  }, []);

  const setAnswer = useCallback((partId: string, val: AnswerValue) => {
    setAttempt((prev) => {
      if (!prev || !prev.started || prev.submitted) return prev;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [partId]: val,
        },
      };
    });
  }, []);

  const confirmSubmit = useCallback(() => {
    const cur = attemptRef.current;
    if (!cur || cur.submitted) return;
    const now = Date.now();
    const finalElapsed = cur.elapsed + Math.max(0, now - lastTickRef.current);
    lastTickRef.current = now;
    const submittedAt = new Date(now).toISOString();
    const frozenAnswers: Answers = { ...cur.answers };
    const g = gradeAll(frozenAnswers);

    const completed: AttemptState = {
      ...cur,
      elapsed: finalElapsed,
      answers: frozenAnswers,
      submitted: true,
      submittedAt,
    };
    store.set(LS_ATTEMPT, JSON.stringify(completed));

    const list = loadJSON<StoredResult[]>(LS_RESULTS, []);
    list.push({
      id: cur.attemptId || String(now),
      name: cur.name,
      startedAt: cur.startedAt,
      submittedAt,
      elapsed: finalElapsed,
      score: g.score,
      max: g.max,
      pct: pct(g.score, g.max),
      counts: g.counts,
      answers: frozenAnswers,
    });
    store.set(LS_RESULTS, JSON.stringify(list));

    setReviewOpen(false);
    setRestoredNote(false);
    setAttempt(completed);
    playSound("submit", muted);
    window.scrollTo(0, 0);

    try {
      const reportText = buildReport(
        completed.name,
        frozenAnswers,
        finalElapsed,
        submittedAt
      );
      const payload = buildPayload({
        attemptId: completed.attemptId,
        studentName: completed.name,
        startAt: completed.startedAt,
        submitAt: submittedAt,
        elapsedMs: finalElapsed,
        answers: frozenAnswers,
        reportText,
      });
      outboxRef.current = payload;
      sendResult(payload);
    } catch {
      outboxRef.current = null;
      setSendStatus("failed");
    }
  }, [muted, sendResult]);

  const handleRestart = useCallback(() => {
    store.del(LS_ATTEMPT);
    setAttempt(null);
    setNameDraft("");
    setNameErr("");
    setRestoredNote(false);
    setReviewOpen(false);
    outboxRef.current = null;
    setSendStatus("idle");
    window.scrollTo(0, 0);
  }, []);

  const handleUnlockTeacher = useCallback(
    (e?: FormEvent) => {
      e?.preventDefault();
      if (tpw === TEACHER_PASSWORD) {
        sess.set(SS_TEACHER, "1");
        setTeacherUnlocked(true);
        setGateError("");
        setTpw("");
      } else {
        setGateError("Incorrect password. Please try again.");
        tpwInputRef.current?.focus();
      }
    },
    [tpw]
  );

  const handleLockTeacher = useCallback(() => {
    sess.del(SS_TEACHER);
    setTeacherUnlocked(false);
    setGateError("");
    setTpw("");
  }, []);

  /* ========================= TEACHER VIEW ========================= */
  if (inTeacher) {
    if (!teacherUnlocked) {
      return (
        <div className="shell">
          <header className="topbar">
            <div className="row">
              <div className="brand">
                <div className="mark">{ICON.lock}</div>
                <div className="t">
                  <b>Teacher Area</b>
                  <span>Grade 5 English · Unit 1</span>
                </div>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                onClick={closeTeacher}
              >
                Back to exam
              </button>
            </div>
          </header>
          <main className="wrap grow">
            <form className="card gate" onSubmit={handleUnlockTeacher}>
              <h1 style={{ margin: "0 0 6px", fontSize: "1.3rem" }}>
                Teacher sign-in
              </h1>
              <p className="note" style={{ margin: "0 0 16px" }}>
                Enter the teacher password to open the answer key, marking
                criteria and student results.
              </p>
              <label className="f" htmlFor="tpw">
                Password
              </label>
              <input
                ref={tpwInputRef}
                id="tpw"
                className="txt"
                type="password"
                autoComplete="off"
                lang="en"
                dir="ltr"
                value={tpw}
                onChange={(e) => setTpw(e.target.value)}
              />
              <div className="err" role="alert">
                {gateError}
              </div>
              <div className="actions">
                <button className="btn primary" type="submit">
                  Unlock
                </button>
              </div>
              <p className="note" style={{ margin: "16px 0 0" }}>
                Note: this password is only a front-end interface barrier. This
                is a standalone HTML file with no server, so the exam data
                exists in the page source; it is not genuine security.
              </p>
            </form>
          </main>
        </div>
      );
    }

    const storedList = loadJSON<StoredResult[]>(LS_RESULTS, []);
    const inProgress = Boolean(
      attempt && attempt.started && !attempt.submitted
    );
    const hasAttemptRows = inProgress || storedList.length > 0;

    return (
      <div className="shell">
        <header className="topbar xwide">
          <div className="row">
            <div className="brand">
              <div className="mark">{ICON.lock}</div>
              <div className="t">
                <b>Teacher Area</b>
                <span>Grade 5 English · Unit 1 · Lessons 1 and 2</span>
              </div>
            </div>
            <button
              className="btn sm noprint"
              type="button"
              onClick={() => window.print()}
            >
              {ICON.print}
              <span>Print teacher report</span>
            </button>
            <button
              className="btn ghost sm noprint"
              type="button"
              onClick={handleLockTeacher}
            >
              Lock
            </button>
            <button
              className="btn ghost sm noprint"
              type="button"
              onClick={closeTeacher}
            >
              Back to exam
            </button>
          </div>
        </header>

        <main className="wrap xwide grow">
          <div className="callout noprint">
            The teacher password is a front-end interface barrier only. It does
            not provide server-side security.
          </div>
          <div className="tabs" role="tablist">
            {(
              [
                ["overview", "Overview"],
                ["key", "Questions and answer key"],
                ["attempts", "Student attempts"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                className={`tab${tTab === k ? " on" : ""}`}
                type="button"
                role="tab"
                aria-selected={tTab === k}
                onClick={() => setTTab(k)}
              >
                {label}
              </button>
            ))}
          </div>
          <h1 className="printonly" style={{ display: "none" }}>
            Grade 5 English Examination – Teacher report
          </h1>

          {/* Overview pane */}
          <div className={`tabpane${tTab === "overview" ? " on" : ""}`}>
            <div className="card">
              <h2 style={{ margin: "0 0 6px", fontSize: "1.1rem" }}>
                Exam overview
              </h2>
              <p className="note" style={{ margin: "0 0 12px" }}>
                {TOTAL_Q} main questions · {PART_COUNT} question parts ·{" "}
                {MAX_MARKS} marks in total. Lessons are mixed throughout the
                paper; there is one reading text (Question 10) and one
                Arabic-to-English vocabulary question (Question 5). There is no
                writing task.
              </p>
              <div className="tbl-wrap">
                <table className="ov">
                  <thead>
                    <tr>
                      <th>Q</th>
                      <th>Title</th>
                      <th>Lesson coverage</th>
                      <th>Parts</th>
                      <th>Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {EXAM.map((q) => {
                      const ls = q.parts
                        .map((p) => p.lessons)
                        .filter((v, i, a) => a.indexOf(v) === i)
                        .map((l) => LESSON_LABEL[l])
                        .join("; ");
                      return (
                        <tr key={q.id}>
                          <td>{q.id}</td>
                          <td>{q.title}</td>
                          <td>{ls}</td>
                          <td>{q.parts.length}</td>
                          <td>{q.parts.reduce((s, p) => s + p.marks, 0)}</td>
                        </tr>
                      );
                    })}
                    <tr>
                      <td />
                      <td>
                        <b>Total</b>
                      </td>
                      <td />
                      <td>
                        <b>{PART_COUNT}</b>
                      </td>
                      <td>
                        <b>{MAX_MARKS}</b>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="callout">
                <b>Source files inspected:</b> {Object.values(SRC).join(", ")}.
                Lesson test files were read only to avoid copying their
                questions. All questions and the reading text are original.
              </div>
              <div className="callout">
                <b>Vocabulary question (Question 5):</b> the four Arabic prompts
                and their English meanings were checked against the Lesson 1 and
                Lesson 2 Vocabulary pages: المكتبة = library, ساحة اللعب =
                playground (Lesson 1); جدة = grandmother, ابن/ابنة العم أو الخال
                = cousin (Lesson 2).
              </div>
              <div className="callout">
                <b>General marking rules:</b> every question is marked
                automatically using the criteria shown for each part.
                Multiple-choice options are labelled A–D. Unanswered parts score
                0. Marks are shown to students only on the results page after
                they press Submit Exam.
              </div>
            </div>
          </div>

          {/* Key pane */}
          <div className={`tabpane${tTab === "key" ? " on" : ""}`}>
            {EXAM.map((q) => (
              <div
                className="card"
                key={q.id}
                style={{ marginBottom: "14px" }}
              >
                <div className="rq-h">
                  <h3 style={{ margin: 0 }}>
                    Question {q.id} · {q.title}
                  </h3>
                  <span className="badge">
                    {q.parts.reduce((s, p) => s + p.marks, 0)} marks
                  </span>
                </div>
                <p className="note" style={{ margin: "0 0 8px" }}>
                  {q.instruction}
                </p>
                <StimBlock stim={q.stim} />
                <div className="meta-grid" style={{ marginBottom: "6px" }}>
                  <div>
                    <b>Marking criteria:</b> {q.crit}
                  </div>
                  <div>
                    <b>Partial-credit rule:</b> {q.partial}
                  </div>
                </div>
                <div>
                  {q.parts.map((p) => (
                    <TeacherKeyPart key={p.id} q={q} p={p} />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Attempts pane */}
          <div className={`tabpane${tTab === "attempts" ? " on" : ""}`}>
            <div className="card">
              <h2 style={{ margin: "0 0 6px", fontSize: "1.1rem" }}>
                Student attempts and results
              </h2>
              <p className="note" style={{ margin: "0 0 12px" }}>
                Attempts are stored in this browser under isolated storage (
                <code>grade-5-english-l1-l2</code>) and also sent to the teacher
                Google Sheet on submission.
              </p>
              {hasAttemptRows ? (
                <div className="tbl-wrap">
                  <table className="ov">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Student name</th>
                        <th>Submitted</th>
                        <th>Score</th>
                        <th>Percentage</th>
                        <th>Time</th>
                        <th className="noprint" />
                      </tr>
                    </thead>
                    <tbody>
                      {inProgress && attempt && (
                        <tr>
                          <td>—</td>
                          <td>{attempt.name}</td>
                          <td>In progress</td>
                          <td>
                            {
                              EXAM.filter(
                                (q) => qState(q, attempt.answers) === "done"
                              ).length
                            }{" "}
                            of {TOTAL_Q} questions answered
                          </td>
                          <td>—</td>
                          <td>{fmtTime(attempt.elapsed)}</td>
                          <td />
                        </tr>
                      )}
                      {storedList
                        .slice()
                        .reverse()
                        .map((r, idx) => {
                          const isOpen = openAttemptId === r.id;
                          const g = isOpen ? gradeAll(r.answers) : null;
                          return (
                            <FragmentRow
                              key={`${r.id}-${idx}`}
                              indexNum={storedList.length - idx}
                              r={r}
                              isOpen={isOpen}
                              graded={g}
                              onToggle={() =>
                                setOpenAttemptId(isOpen ? null : r.id)
                              }
                            />
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p>No attempts have been recorded in this browser yet.</p>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* ========================= RESULTS VIEW ========================= */
  if (attempt && attempt.submitted) {
    const g = gradeAll(attempt.answers);
    const per = pct(g.score, g.max);
    const C = 2 * Math.PI * 60;
    const col =
      per >= 80 ? "var(--ok)" : per >= 50 ? "var(--accent)" : "var(--warn)";
    const lessons = lessonTotals(g);

    return (
      <div className="shell">
        <header className="topbar wide">
          <div className="row">
            <div className="brand">
              <div className="mark">{ICON.cap}</div>
              <div className="t">
                <b>Grade 5 English Examination</b>
                <span>Results</span>
              </div>
            </div>
            <MuteButton muted={muted} onToggle={toggleMute} />
          </div>
        </header>

        <main className="wrap wide grow">
          <div className="card">
            <div className="score-hero">
              <div className="ring">
                <svg
                  viewBox="0 0 150 150"
                  width="150"
                  height="150"
                  aria-hidden="true"
                >
                  <circle
                    cx="75"
                    cy="75"
                    r="60"
                    fill="none"
                    stroke="var(--surface2)"
                    strokeWidth="12"
                  />
                  <circle
                    cx="75"
                    cy="75"
                    r="60"
                    fill="none"
                    stroke={col}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${((C * per) / 100).toFixed(1)} ${C.toFixed(1)}`}
                    transform="rotate(-90 75 75)"
                  />
                </svg>
                <div className="v">
                  <div>
                    <b>{per}%</b>
                    <span>Percentage</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="note" style={{ marginBottom: "10px" }}>
                  Examination results for
                </div>
                <h1
                  style={{
                    margin: "0 0 14px",
                    fontSize: "1.5rem",
                    overflowWrap: "anywhere",
                  }}
                >
                  {attempt.name}
                </h1>
                <div className="stats">
                  <div className="stat">
                    <span>Final score</span>
                    <b>
                      {g.score} / {g.max}
                    </b>
                  </div>
                  <div className="stat">
                    <span>Percentage</span>
                    <b>{per}%</b>
                  </div>
                  <div className="stat">
                    <span>Grade</span>
                    <b>
                      {gradeLabelEn(per)} · {gradeLabel(per)}
                    </b>
                  </div>
                  <div className="stat">
                    <span>Time taken</span>
                    <b>{fmtTime(attempt.elapsed)}</b>
                  </div>
                  <div className="stat">
                    <span>Correct</span>
                    <b style={{ color: "var(--ok)" }}>{g.counts.ok}</b>
                  </div>
                  <div className="stat">
                    <span>Incorrect / Unanswered</span>
                    <b>
                      <span style={{ color: "var(--bad)" }}>
                        {g.counts.bad}
                      </span>{" "}
                      / {g.counts.un}
                    </b>
                  </div>
                </div>
              </div>
            </div>

            <div className="lesson-grid" aria-label="Lesson distribution">
              {lessons.map((lt) => {
                const lPct = pct(lt.awarded, lt.max);
                return (
                  <div className="lesson-box" key={lt.id}>
                    <div className="head">
                      <span>{lt.title}</span>
                      <span className="badge">
                        {lt.awarded} / {lt.max} ({lPct}%)
                      </span>
                    </div>
                    <div className="bar">
                      <i style={{ width: `${lPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="note" style={{ margin: "12px 0 0" }}>
              Counts are for the {PART_COUNT} question parts ({g.counts.ok}{" "}
              correct, {g.counts.bad} incorrect, {g.counts.un} unanswered).
              Integrated L1+L2 parts count toward both lessons.
            </p>

            <SendStatusBanner status={sendStatus} onResend={handleResend} />

            <div className="actions">
              <button
                className="btn primary"
                type="button"
                onClick={() =>
                  downloadReport(
                    attempt.name,
                    attempt.answers,
                    attempt.elapsed,
                    attempt.submittedAt || new Date().toISOString()
                  )
                }
              >
                {ICON.down}
                <span>Download TXT report</span>
              </button>
              <button className="btn" type="button" onClick={handleRestart}>
                {ICON.refresh}
                <span>Start new attempt</span>
              </button>
              <button
                className="btn ghost"
                type="button"
                onClick={openTeacher}
              >
                {ICON.lock}
                <span>Teacher Area</span>
              </button>
            </div>
          </div>

          <h2 style={{ margin: "24px 0 0", fontSize: "1.15rem" }}>
            Marks, answers and explanations
          </h2>
          {g.questions.map((rq) => (
            <ResultCard key={rq.q.id} rq={rq} />
          ))}
        </main>
        <ContactStrip />
      </div>
    );
  }

  /* ========================= EXAM VIEW ========================= */
  if (attempt && attempt.started) {
    const q = EXAM[attempt.current] ?? EXAM[0];
    const doneCount = EXAM.filter(
      (item) => qState(item, attempt.answers) === "done"
    ).length;

    return (
      <div className="shell">
        <header className="topbar">
          <div className="row">
            <div className="brand">
              <div className="mark">{ICON.cap}</div>
              <div className="t">
                <b>Grade 5 English Examination</b>
                <span>Unit 1 · Lessons 1 and 2</span>
              </div>
            </div>
            <span className="pill" aria-label="Elapsed time">
              {ICON.clock}
              <span id="timer">{fmtTime(attempt.elapsed)}</span>
            </span>
            <MuteButton muted={muted} onToggle={toggleMute} />
          </div>
        </header>

        <div id="chrome">
          <div className="prog">
            <div className="meta">
              <span>
                Question {attempt.current + 1} of {TOTAL_Q}
              </span>
              <span>
                {doneCount} of {TOTAL_Q} answered
              </span>
            </div>
            <div
              className="bar"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={TOTAL_Q}
              aria-valuenow={doneCount}
            >
              <i style={{ width: `${(doneCount / TOTAL_Q) * 100}%` }} />
            </div>
          </div>
          <nav className="chips" aria-label="Question navigation">
            {EXAM.map((item, i) => {
              const st = qState(item, attempt.answers);
              const statusWord = {
                done: "answered",
                some: "partly answered",
                none: "not answered",
              }[st];
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`chip ${st}${i === attempt.current ? " cur" : ""}`}
                  aria-label={`Question ${item.id}, ${statusWord}`}
                  aria-current={i === attempt.current ? "step" : undefined}
                  onClick={() => gotoQuestion(i)}
                >
                  {item.id}
                </button>
              );
            })}
          </nav>
          <div className="legend">
            <span className="d">
              <i />
              Answered
            </span>
            <span className="s">
              <i />
              Partly answered
            </span>
            <span>
              <i />
              Not answered
            </span>
          </div>
        </div>

        {restoredNote && (
          <div className="restored" id="restoredNote" role="status">
            Your saved attempt has been restored. The timer continues from where
            you stopped.
          </div>
        )}

        <main className="wrap grow">
          <article className="card" id="qcard">
            <div className="qhead">
              <div className="qnum">{q.id}</div>
              <div>
                <h2>{q.title}</h2>
                <p>{q.instruction}</p>
              </div>
            </div>
            <StimBlock stim={q.stim} />
            <div className={q.vocab ? "vocab" : "parts"}>
              {q.parts.map((p) => (
                <PartView
                  key={p.id}
                  q={q}
                  p={p}
                  value={attempt.answers[p.id]}
                  onChange={setAnswer}
                />
              ))}
            </div>
          </article>
        </main>

        <div className="bottombar">
          <div className="row">
            <button
              className="btn"
              type="button"
              disabled={attempt.current === 0}
              onClick={() => gotoQuestion(attempt.current - 1)}
            >
              {ICON.left}
              <span>Previous</span>
            </button>
            <button
              className="btn"
              type="button"
              disabled={attempt.current === TOTAL_Q - 1}
              onClick={() => gotoQuestion(attempt.current + 1)}
            >
              <span>Next</span>
              {ICON.right}
            </button>
            <button
              className="btn primary"
              type="button"
              onClick={() => setReviewOpen(true)}
            >
              Submit Exam
            </button>
          </div>
        </div>

        {reviewOpen && (
          <ReviewModal
            answers={attempt.answers}
            onClose={() => setReviewOpen(false)}
            onJump={(qIndex) => gotoQuestion(qIndex)}
            onConfirm={confirmSubmit}
          />
        )}

        <ContactStrip />
      </div>
    );
  }

  /* ========================= START VIEW ========================= */
  return (
    <div className="shell">
      <header className="topbar">
        <div className="row">
          <div className="brand">
            <div className="mark">{ICON.cap}</div>
            <div className="t">
              <b>Grade 5 English Examination</b>
              <span>Unit 1 · Lessons 1 and 2</span>
            </div>
          </div>
          <MuteButton muted={muted} onToggle={toggleMute} />
        </div>
      </header>

      <main className="wrap grow">
        <div className="hero">
          <span className="eyebrow">Grade 5 · Unit 1</span>
          <h1>English Examination</h1>
          <p>
            This examination covers Lesson 1 (At School) and Lesson 2 (Family).
            Read each question carefully and choose, match, order or type your
            answers.
          </p>
        </div>

        <form className="card" onSubmit={handleStart}>
          <ul className="facts">
            <li>
              <span className="i">{ICON.list}</span>
              <div>
                <b>10 questions in mixed order</b>
                <span className="s">
                  Move between questions at any time with the numbered buttons.
                </span>
              </div>
            </li>
            <li>
              <span className="i">{ICON.save}</span>
              <div>
                <b>Answers are saved automatically</b>
                <span className="s">
                  If you refresh or reopen this page, your attempt will be
                  restored.
                </span>
              </div>
            </li>
            <li>
              <span className="i">{ICON.clockA}</span>
              <div>
                <b>The timer starts when you press Start Exam</b>
                <span className="s">Please enter your name first.</span>
              </div>
            </li>
            <li>
              <span className="i">{ICON.eyeoff}</span>
              <div>
                <b>No feedback during the exam</b>
                <span className="s">
                  Marks, answers and explanations appear on the results page
                  after you submit.
                </span>
              </div>
            </li>
          </ul>

          <label className="f" htmlFor="nameInput">
            Your name
          </label>
          <input
            ref={nameInputRef}
            id="nameInput"
            className="txt"
            type="text"
            maxLength={60}
            autoComplete="name"
            placeholder="Type your full name"
            lang="en"
            dir="ltr"
            value={nameDraft}
            onChange={(e) => {
              setNameDraft(e.target.value);
              if (nameErr) setNameErr("");
            }}
          />
          <div className="err" id="nameErr" role="alert">
            {nameErr}
          </div>
          <div className="actions">
            <button className="btn primary" type="submit">
              Start Exam
            </button>
          </div>
        </form>

        <div style={{ textAlign: "center", marginTop: "14px" }}>
          <button type="button" className="linkbtn" onClick={openTeacher}>
            Teacher Area
          </button>
        </div>
      </main>
      <ContactStrip />
    </div>
  );
}

function FragmentRow({
  indexNum,
  r,
  isOpen,
  graded,
  onToggle,
}: {
  indexNum: number;
  r: StoredResult;
  isOpen: boolean;
  graded: ReturnType<typeof gradeAll> | null;
  onToggle: () => void;
}) {
  return (
    <>
      <tr>
        <td>{indexNum}</td>
        <td>{r.name}</td>
        <td>{fmtDate(r.submittedAt)}</td>
        <td>
          {r.score} / {r.max}
        </td>
        <td>{r.pct}%</td>
        <td>{fmtTime(r.elapsed)}</td>
        <td className="noprint">
          <button type="button" className="btn ghost sm" onClick={onToggle}>
            {isOpen ? "Hide details" : "View details"}
          </button>
        </td>
      </tr>
      {isOpen && graded && (
        <tr>
          <td colSpan={7}>
            <div className="attempt-detail">
              {graded.questions.map((rq) => (
                <div key={rq.q.id} style={{ margin: "8px 0" }}>
                  <b>
                    Question {rq.q.id} — {rq.score} / {rq.max}
                  </b>
                  {rq.parts.map((x) => (
                    <div
                      key={x.p.id}
                      className="note"
                      style={{ marginLeft: "10px" }}
                    >
                      {rq.q.id}
                      {x.p.label}: {x.m} / {x.p.marks} · student answer:{" "}
                      {x.stu ? (
                        x.stu.raw ? (
                          x.stu.t
                        ) : (
                          <RichText text={x.stu.t} />
                        )
                      ) : (
                        <i>none</i>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
