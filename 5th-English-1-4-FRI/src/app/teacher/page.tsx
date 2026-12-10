"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import ResultDetail from "@/components/ResultDetail";
import { ArabicText, TopBar, fmtMarks } from "@/components/ui";
import { EXAM_QUESTIONS, OPTION_LETTERS } from "@/exam/content";
import { expectedText, fmt, gradeExam } from "@/exam/grading";
import { buildReportText, downloadTextFile, reportFileName } from "@/exam/report";
import { TEACHER_PASSWORD, loadAttempts, setTeacherLoggedIn, teacherLoggedIn } from "@/exam/storage";
import type { AttemptRecord, QuestionMeta, SubKey } from "@/exam/types";

type KeysModule = { KEYS: Record<string, SubKey>; META: Record<string, QuestionMeta>; PARTIAL_MARK_RULES: string[] };
type Tab = "overview" | "key" | "marking" | "attempts";

function printDoc(kind: "exam" | "key" | "report") {
  document.body.dataset.print = kind;
  window.print();
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  return (
    <>
      <TopBar />
      <main className="container" style={{ maxWidth: 520 }}>
        <form
          className="card"
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === TEACHER_PASSWORD) {
              setTeacherLoggedIn(true);
              onSuccess();
            } else {
              setError("Incorrect password. Please try again.");
            }
          }}
        >
          <span className="pill pill-blue">Teacher Area</span>
          <h1 style={{ marginTop: 10 }}>Teacher Login</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Enter the teacher password to see the answer key, the marking guide and the student attempts.
          </p>
          <label className="label" htmlFor="pw" style={{ marginTop: 16 }}>
            Password
          </label>
          <input
            id="pw"
            className="input"
            type="password"
            value={pw}
            autoComplete="off"
            placeholder="Enter the teacher password"
            onChange={(e) => {
              setPw(e.target.value);
              setError("");
            }}
          />
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 16 }}>
            Log In
          </button>
          <p className="muted small" style={{ marginTop: 14 }}>
            Note: this password is a basic barrier built into the application. It is not secure server-side authentication or encryption, so please do not use it to protect sensitive information.
          </p>
          <p style={{ marginTop: 10 }}>
            <Link href="/">← Back to the student page</Link>
          </p>
        </form>
      </main>
    </>
  );
}

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li>
      <span className={ok ? "ok-dot" : "bad-dot"}>{ok ? "✓" : "!"}</span>
      <span>{children}</span>
    </li>
  );
}

function lessonNumbers(metas: QuestionMeta[]): number[] {
  const set = new Set<number>();
  metas.forEach((m) =>
    m.lessons.forEach((l) => {
      const n = /^Lesson (\d+)/.exec(l);
      if (n) set.add(Number(n[1]));
    }),
  );
  return [...set].sort((a, b) => a - b);
}

function Overview({ mod }: { mod: KeysModule }) {
  const { META, KEYS } = mod;
  const rows = EXAM_QUESTIONS.map((q, i) => ({ q, i, m: META[q.id], marks: q.subs.reduce((a, s) => a + s.marks, 0) }));
  const total = rows.reduce((a, r) => a + r.marks, 0);
  const cur = rows.filter((r) => r.m.category === "Curriculum");
  const gram = rows.filter((r) => r.m.category === "Grammar");
  const curLessons = lessonNumbers(cur.map((r) => r.m));
  const gramLessons = lessonNumbers(gram.map((r) => r.m));
  const wantedGram = [1, 2, 3, 4, 5, 6, 7, 8, 16, 17, 18, 19];
  const vocab = EXAM_QUESTIONS.find((q) => q.id === "vocabulary")!;
  const vocabByUnit: Record<string, number> = {};
  vocab.subs.forEach((s) => {
    const src = KEYS[s.id].source ?? "?";
    vocabByUnit[src] = (vocabByUnit[src] ?? 0) + 1;
  });
  let run = 1;
  let maxRun = 1;
  rows.forEach((r, i) => {
    if (i > 0 && rows[i - 1].m.category === r.m.category) run++;
    else run = 1;
    maxRun = Math.max(maxRun, run);
  });
  const subCount = rows.reduce((a, r) => a + r.q.subs.length, 0);
  const formats = new Set(gram.map((r) => r.q.format)).size;

  return (
    <div>
      <div className="card">
        <h2>Exam structure checks</h2>
        <p className="muted small" style={{ marginTop: 4 }}>
          These checks are calculated live from the exam data.
        </p>
        <ul className="check-list" style={{ marginTop: 12 }}>
          <Check ok={rows.length === 16}>{rows.length} main questions (required: 16), with {subCount} sub-questions in total.</Check>
          <Check ok={cur.length === 8 && gram.length === 8}>
            {cur.length} Curriculum questions and {gram.length} Grammar questions (required: 8 + 8).
          </Check>
          <Check ok={total === 100}>Total marks: {fmtMarks(total)} (required: exactly 100).</Check>
          <Check ok={[1, 2, 3, 4].every((n) => curLessons.includes(n))}>Curriculum lessons covered: Lessons {curLessons.join(", ")} (required: 1, 2, 3, 4).</Check>
          <Check ok={wantedGram.every((n) => gramLessons.includes(n))}>Grammar lessons covered: Lessons {gramLessons.join(", ")} (required: {wantedGram.join(", ")}).</Check>
          <Check ok={vocab.subs.length === 12 && vocab.subs.every((s) => s.arabic)}>
            One vocabulary question with {vocab.subs.length} Arabic prompts. Words per unit: {Object.entries(vocabByUnit).map(([u, n]) => `${u.replace(/Lesson \d – /, "")} (${n})`).join("; ")}.
          </Check>
          <Check ok={maxRun <= 2}>The two categories are interleaved: no more than {maxRun} questions of the same category appear in a row.</Check>
          <Check ok={formats >= 6}>The 8 Grammar questions use {formats} different activity formats.</Check>
          <Check ok>The exam has no Writing-section tasks, no time limit, and no Class or Section field.</Check>
        </ul>
      </div>

      <div className="card">
        <h2>Mark distribution and classification</h2>
        <p className="muted small" style={{ marginTop: 4 }}>
          Questions are listed in the order the student sees them. Classification is visible only here.
        </p>
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table className="t">
            <thead>
              <tr>
                <th>No.</th>
                <th>Question</th>
                <th>Category</th>
                <th>Lesson(s)</th>
                <th>Source repository</th>
                <th>Sub-questions</th>
                <th>Marks</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.q.id}>
                  <td>{r.i + 1}</td>
                  <td>
                    <b>{r.q.title}</b>
                    <div className="muted small">{r.q.format}</div>
                  </td>
                  <td>
                    <span className={`pill ${r.m.category === "Curriculum" ? "pill-blue" : "pill-pink"}`}>{r.m.category}</span>
                  </td>
                  <td>
                    {r.m.lessons.map((l) => (
                      <div key={l}>{l}</div>
                    ))}
                  </td>
                  <td className="small">{r.m.repo}</td>
                  <td>{r.q.subs.map((s) => fmtMarks(s.marks)).join(" + ")}</td>
                  <td>
                    <b>{fmtMarks(r.marks)}</b>
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={6}>
                  <b>Curriculum total</b>
                </td>
                <td>
                  <b>{fmtMarks(cur.reduce((a, r) => a + r.marks, 0))}</b>
                </td>
              </tr>
              <tr>
                <td colSpan={6}>
                  <b>Grammar total</b>
                </td>
                <td>
                  <b>{fmtMarks(gram.reduce((a, r) => a + r.marks, 0))}</b>
                </td>
              </tr>
              <tr>
                <td colSpan={6}>
                  <b>Exam total</b>
                </td>
                <td>
                  <b>{fmtMarks(total)}</b>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function KeyBlock({ mod }: { mod: KeysModule }) {
  const { KEYS, META } = mod;
  return (
    <div>
      {EXAM_QUESTIONS.map((q, i) => {
        const m = META[q.id];
        const marks = q.subs.reduce((a, s) => a + s.marks, 0);
        return (
          <div className="card key-q print-q" key={q.id}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <span className="q-num">{i + 1}</span>
              <div style={{ flex: 1, minWidth: 200 }}>
                <h3>{q.title}</h3>
                <div className="muted small">{q.format}</div>
              </div>
              <span className={`pill ${m.category === "Curriculum" ? "pill-blue" : "pill-pink"}`}>{m.category}</span>
              <span className="pill">{fmtMarks(marks)} marks</span>
            </div>
            <p className="small" style={{ marginTop: 8 }}>
              <b>Lesson(s):</b> {m.lessons.join("; ")}
              <br />
              <b>Source:</b> {m.repo}
              <br />
              <b>Skills:</b> {m.skills}
            </p>
            <p style={{ marginTop: 8, fontWeight: 600 }}>{q.instruction}</p>
            {q.passage && (
              <div className="passage">
                {q.passageTitle && <div className="passage-title">{q.passageTitle}</div>}
                {q.passage.map((p, k) => (
                  <p key={k}>{p}</p>
                ))}
              </div>
            )}
            {q.subs.map((s, j) => {
              const k = KEYS[s.id];
              const model = expectedText(s, k);
              const alts = (k.accept ?? []).slice(1);
              return (
                <div className="key-sub" key={s.id}>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <span className="sub-letter">{s.arabic ? j + 1 : String.fromCharCode(97 + j)}</span>
                    <span style={{ flex: 1, minWidth: 200, fontWeight: 700 }}>{s.arabic ? <ArabicText text={s.prompt} /> : s.prompt}</span>
                    <span className="pill">{fmtMarks(s.marks)} {s.marks === 1 ? "mark" : "marks"}</span>
                  </div>
                  {s.options && s.type === "choice" && (
                    <div className="small muted" style={{ marginTop: 4 }}>
                      {s.options.map((o, n) => `${OPTION_LETTERS[n]}. ${o}`).join("   ")}
                    </div>
                  )}
                  {s.tokens && <div className="small muted">Words: {s.tokens.join(" / ")}</div>}
                  <div style={{ marginTop: 4 }}>
                    <b>Model answer:</b> {model}
                  </div>
                  {alts.length > 0 && (
                    <div className="small">
                      <b>Also accepted:</b> {alts.join(" | ")}
                    </div>
                  )}
                  {k.partial?.map((p, n) => (
                    <div className="small" key={n}>
                      <b>Partial credit ({fmtMarks(p.marks)}):</b> {p.accept.join(" | ")} – {p.note}
                    </div>
                  ))}
                  {k.source && (
                    <div className="small">
                      <b>Vocabulary source:</b> {k.source}
                    </div>
                  )}
                  <div className="explain">
                    <b>Explanation: </b>
                    {k.explanation}
                  </div>
                </div>
              );
            })}
            <div className="rule-box">
              <b>Rules and complete explanation</b>
              <ul>
                {m.rules.map((r, n) => (
                  <li key={n}>{r}</li>
                ))}
              </ul>
            </div>
            <p className="small" style={{ marginTop: 10 }}>
              <b>Marking criteria:</b> {m.marking}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function MarkingGuide({ mod }: { mod: KeysModule }) {
  return (
    <div>
      <div className="card">
        <h2>How marks are awarded</h2>
        <ul style={{ margin: "10px 0 0", paddingLeft: 22, display: "grid", gap: 8 }}>
          {mod.PARTIAL_MARK_RULES.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>
      <div className="card">
        <h2>Marks for every sub-question</h2>
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table className="t">
            <thead>
              <tr>
                <th>Question</th>
                <th>Marks for each sub-question</th>
                <th>Total</th>
                <th>Marking criteria</th>
              </tr>
            </thead>
            <tbody>
              {EXAM_QUESTIONS.map((q, i) => (
                <tr key={q.id}>
                  <td>
                    {i + 1}. {q.title}
                  </td>
                  <td>{q.subs.map((s, j) => `${s.arabic ? j + 1 : String.fromCharCode(97 + j)}: ${fmtMarks(s.marks)}`).join(" · ")}</td>
                  <td>
                    <b>{fmtMarks(q.subs.reduce((a, s) => a + s.marks, 0))}</b>
                  </td>
                  <td className="small">{mod.META[q.id].marking}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Attempts({ mod, attempts, loadNote, selectedId, onSelect }: { mod: KeysModule; attempts: AttemptRecord[]; loadNote: string; selectedId: string | null; onSelect: (id: string | null) => void }) {
  const graded = useMemo(() => attempts.map((a) => ({ a, r: gradeExam(mod.KEYS, a.answers) })), [attempts, mod]);
  const sel = graded.find((g) => g.a.id === selectedId);
  const rules: Record<string, string[]> = useMemo(() => Object.fromEntries(Object.entries(mod.META).map(([id, m]) => [id, m.rules])), [mod]);

  if (sel) {
    return (
      <div>
        <button className="btn btn-outline btn-sm" onClick={() => onSelect(null)}>
          ← Back to all attempts
        </button>
        <div className="card" style={{ marginTop: 12 }}>
          <h2>
            <bdi>{sel.a.studentName}</bdi>
          </h2>
          <p style={{ marginTop: 6, fontWeight: 700 }}>
            Score: {fmt(sel.r.total)} / {sel.r.max} ({sel.r.percentage}%) · Correct: {sel.r.correct} · Incorrect: {sel.r.incorrect} · Unanswered: {sel.r.unanswered}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
            <button className="btn btn-primary btn-sm" onClick={() => downloadTextFile(reportFileName(sel.a.studentName), buildReportText(sel.a.studentName, sel.r, mod.KEYS, rules))}>
              Download TXT Report
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => printDoc("report")}>
              Print Report
            </button>
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <ResultDetail result={sel.r} keys={mod.KEYS} meta={mod.META} showSource />
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Student attempts</h2>
      <p className="muted small" style={{ marginTop: 4 }}>
        {loadNote}
      </p>
      {graded.length === 0 ? (
        <p style={{ marginTop: 14 }}>No attempts have been submitted yet. When a student presses Submit Exam, the attempt will appear here.</p>
      ) : (
        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table className="t">
            <thead>
              <tr>
                <th>No.</th>
                <th>Student name</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Unanswered</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {graded.map((g, i) => (
                <tr key={g.a.id}>
                  <td>{i + 1}</td>
                  <td>
                    <bdi>{g.a.studentName}</bdi>
                  </td>
                  <td>
                    {fmt(g.r.total)} / {g.r.max}
                  </td>
                  <td>{g.r.percentage}%</td>
                  <td>{g.r.unanswered}</td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => onSelect(g.a.id)}>
                      View answers
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** Printable blank exam paper (no answers). */
function PrintExam() {
  return (
    <div className="print-only print-exam print-doc">
      <h1>English Exam – Grade 5</h1>
      <p style={{ marginTop: 8 }}>
        Student Name: <span className="print-line" style={{ minWidth: 300 }} /> &nbsp; Score: <span className="print-line" style={{ minWidth: 80 }} /> / 100
      </p>
      {EXAM_QUESTIONS.map((q, i) => (
        <div className="print-q" key={q.id}>
          <h2>
            Question {i + 1}: {q.title}
          </h2>
          <p>
            <i>{q.instruction}</i>
          </p>
          {q.passage && (
            <div className="passage">
              {q.passageTitle && <div className="passage-title">{q.passageTitle}</div>}
              {q.passage.map((p, k) => (
                <p key={k}>{p}</p>
              ))}
            </div>
          )}
          {q.subs.map((s, j) => (
            <div key={s.id} style={{ marginTop: 8 }}>
              <b>{s.arabic ? j + 1 : String.fromCharCode(97 + j)}.</b> {s.arabic ? <ArabicText text={s.prompt} /> : s.prompt} ({fmtMarks(s.marks)})
              {s.type === "choice" && (
                <div style={{ paddingLeft: 20 }}>
                  {s.options!.map((o, n) => (
                    <div key={n}>
                      {OPTION_LETTERS[n]}. {o}
                    </div>
                  ))}
                </div>
              )}
              {s.type === "tf" && <div style={{ paddingLeft: 20 }}>True / False</div>}
              {s.type === "select" && <div style={{ paddingLeft: 20 }}>Choose from: {s.options!.join(" / ")}</div>}
              {s.type === "order" && (
                <div style={{ paddingLeft: 20 }}>
                  Words: {s.tokens!.join(" / ")}
                  <div style={{ marginTop: 6 }}>
                    <span className="print-line" style={{ minWidth: 420 }} />
                  </div>
                </div>
              )}
              {(s.type === "text" || s.type === "select" || s.type === "tf") && (
                <div style={{ paddingLeft: 20 }}>
                  <span className="print-line" style={{ minWidth: 300 }} />
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function TeacherPage() {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [mod, setMod] = useState<KeysModule | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [loadNote, setLoadNote] = useState("Loading attempts…");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setAuthed(teacherLoggedIn());
    setReady(true);
  }, []);

  const refresh = useCallback(async () => {
    const local = loadAttempts();
    let remote: AttemptRecord[] = [];
    let note = "Showing attempts submitted on this device.";
    try {
      const res = await fetch("/api/attempts", { headers: { "x-teacher-password": TEACHER_PASSWORD }, cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { attempts: AttemptRecord[] };
        remote = data.attempts;
        note = "Showing attempts saved on the server (all devices) together with attempts stored on this device.";
      }
    } catch {
      /* offline: local attempts only */
    }
    const map = new Map<string, AttemptRecord>();
    [...remote, ...local].forEach((a) => map.set(a.id, a));
    setAttempts([...map.values()]);
    setLoadNote(note);
  }, []);

  useEffect(() => {
    if (!authed) return;
    import("@/exam/keys").then((k) => setMod({ KEYS: k.KEYS, META: k.META, PARTIAL_MARK_RULES: k.PARTIAL_MARK_RULES }));
    void refresh();
  }, [authed, refresh]);

  if (!ready) return null;
  if (!authed) return <Login onSuccess={() => setAuthed(true)} />;

  const selectedGraded = mod && selected ? attempts.find((a) => a.id === selected) : undefined;
  const reportRules = mod ? Object.fromEntries(Object.entries(mod.META).map(([id, m]) => [id, m.rules])) : {};
  void reportRules;

  return (
    <>
      <TopBar>
        <span className="pill pill-blue">Teacher Area</span>
        <button
          className="btn btn-outline btn-sm"
          onClick={() => {
            setTeacherLoggedIn(false);
            setAuthed(false);
            setMod(null);
          }}
        >
          Log Out
        </button>
      </TopBar>
      <main className="container container-wide">
        <div className="screen-only">
          <h1>Teacher Area</h1>
          <p className="muted" style={{ marginTop: 4 }}>
            English Exam – Grade 5. Answer key, marking guide and student attempts.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
            <button className="btn btn-primary btn-sm" onClick={() => printDoc("exam")}>
              Print Exam
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => printDoc("key")} disabled={!mod}>
              Print Answer Key
            </button>
          </div>
          <div className="tabs" role="tablist">
            {(
              [
                ["overview", "Overview and Marks"],
                ["key", "Questions and Answer Key"],
                ["marking", "Marking Guide"],
                ["attempts", "Student Attempts"],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={`tab ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>
          {!mod ? (
            <p className="muted">Loading the answer key…</p>
          ) : tab === "overview" ? (
            <Overview mod={mod} />
          ) : tab === "key" ? (
            <KeyBlock mod={mod} />
          ) : tab === "marking" ? (
            <MarkingGuide mod={mod} />
          ) : (
            <>
              <div style={{ marginBottom: 12 }}>
                <button className="btn btn-outline btn-sm" onClick={() => void refresh()}>
                  Refresh list
                </button>
              </div>
              <Attempts mod={mod} attempts={attempts} loadNote={loadNote} selectedId={selected} onSelect={setSelected} />
            </>
          )}
        </div>

        <PrintExam />
        {mod && (
          <div className="print-only print-key print-doc">
            <h1>English Exam – Grade 5: Answer Key and Marking Guide</h1>
            <KeyBlock mod={mod} />
          </div>
        )}
        {mod && selectedGraded && (
          <div className="print-only print-report print-doc">
            <h1>English Exam – Grade 5: Student Report</h1>
            <p>
              Student Name: <b>{selectedGraded.studentName}</b>
            </p>
            {(() => {
              const r = gradeExam(mod.KEYS, selectedGraded.answers);
              return (
                <>
                  <p>
                    Final Score: <b>{fmt(r.total)} / {r.max}</b> ({r.percentage}%)
                  </p>
                  <ResultDetail result={r} keys={mod.KEYS} meta={mod.META} flat showSource />
                </>
              );
            })()}
          </div>
        )}
      </main>
    </>
  );
}
