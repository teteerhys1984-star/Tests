import { useMemo, useState } from "react";
import { Bunny } from "../components/Deco";
import ResultsView from "../components/ResultsView";
import { ALL_SUBS, EXAM, MAX_SCORE, TITLE, type Sub } from "../data/exam";
import { downloadReport } from "../lib/report";
import { fmt, summarise } from "../lib/scoring";
import { getPassword, loadAttempts, saveAttempts, setPassword, UNLOCK_KEY, type Attempt } from "../lib/storage";
import { lessonMaxes } from "../lib/lessons";

type Tab = "overview" | "key" | "attempts" | "print";

const UNLOCK = UNLOCK_KEY;

const partialText = (s: Sub): string =>
  s.partial === "spelling"
    ? `Half a mark (${fmt(s.marks / 2)}) if the answer is one letter away from an accepted word (words of 5+ letters).`
    : s.partial === "order"
      ? `Half marks (${fmt(s.marks / 2)}) if all words are used and at least half of them are in the correct place.`
      : "No partial credit. Correct = full marks, otherwise 0.";

const kindText: Record<string, string> = {
  choice: "Choose one answer",
  tf: "True / False",
  text: "Type the answer",
  vocab: "Arabic → English translation (typed)",
  order: "Tap words into the right order",
};

function Gate({ onOpen }: { onOpen: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const submit = () => {
    if (pw === getPassword()) {
      sessionStorage.setItem(UNLOCK, "1");
      onOpen();
    } else setErr("That password is not correct. Please try again.");
  };
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4">
      <div className="card w-full p-6 text-center">
        <Bunny className="mx-auto h-28 w-24" />
        <h1 className="mt-2 text-3xl font-black text-ink">Teacher Area</h1>
        <p className="mt-1 text-base font-semibold text-ink-soft">Please enter the teacher password.</p>
        <label htmlFor="tpw" className="sr-only">
          Teacher password
        </label>
        <input
          id="tpw"
          type="password"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            setErr("");
          }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          autoComplete="off"
          placeholder="Password"
          className="mt-4 h-14 w-full rounded-2xl border-[3px] border-lilac px-4 text-xl font-bold focus:border-violet focus:outline-none"
        />
        {err && (
          <p role="alert" className="mt-2 rounded-xl bg-butter px-3 py-2 font-bold text-tangerine">
            {err}
          </p>
        )}
        <button type="button" onClick={submit} className="mt-4 min-h-14 w-full rounded-full bg-violet text-xl font-black text-white hover:bg-violet-deep">
          Open Teacher Area
        </button>
        <a href="#/" className="mt-4 inline-block font-bold text-violet-deep underline">
          ← Back to the exam
        </a>
      </div>
    </div>
  );
}

function Overview() {
  const [newPw, setNewPw] = useState("");
  const [msg, setMsg] = useState("");
  const vocab = ALL_SUBS.filter((s) => s.kind === "vocab").length;
  const curr = EXAM.filter((m) => m.origin === "curriculum");
  const gram = EXAM.filter((m) => m.origin === "grammar");
  const passages = EXAM.filter((m) => m.passage).length;
  const tfCount = ALL_SUBS.filter((s) => s.kind === "tf").length;
  const allConfigured = ALL_SUBS.every((s) => s.marks > 0);
  const sumByQuestion = EXAM.reduce((t, m) => t + m.subs.reduce((a, s) => a + s.marks, 0), 0);
  const rows: [string, string, boolean][] = [
    ["Main questions", String(EXAM.length), EXAM.length === 20],
    ["Sub-questions per main question", "3 each", EXAM.every((m) => m.subs.length === 3)],
    ["Total sub-questions (answerable items)", String(ALL_SUBS.length), ALL_SUBS.length === 60],
    ["Curriculum-based main questions", String(curr.length), curr.length === 10],
    ["Grammar-based main questions", String(gram.length), gram.length === 10],
    ["Arabic vocabulary translation items", `${vocab} (in ${EXAM.filter((m) => m.subs[0].kind === "vocab").length} main questions)`, vocab === 15],
    ["Reading passages", `${passages} (with ${tfCount} True / False statements)`, passages === 2 && tfCount === 6],
    ["All 60 marks configured", allConfigured ? "Yes" : "No", allConfigured],
    ["Maximum score (calculated automatically)", String(fmt(MAX_SCORE)), sumByQuestion === MAX_SCORE],
  ];
  return (
    <div className="space-y-5">
      <section className="card p-5">
        <h2 className="text-2xl font-black">Exam structure check</h2>
        <table className="mt-3 w-full text-left text-base">
          <tbody>
            {rows.map(([a, b, ok]) => (
              <tr key={a} className="border-b border-lilac">
                <th className="py-2 pr-3 font-bold">{a}</th>
                <td className="py-2 font-extrabold">{b}</td>
                <td className="py-2 text-right font-extrabold text-teal">{ok ? "OK" : "CHECK"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card p-5">
        <h2 className="text-2xl font-black">Scoring criteria</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-6 text-base font-semibold">
          <li>Every sub-question has a fixed mark. Most are worth 1 mark. The six word-ordering items are worth 2 marks each.</li>
          <li>Correct answer = the full mark. Wrong answer = 0. Unanswered = 0. Opening or viewing a question gives no marks.</li>
          <li>
            <b>Vocabulary and typed answers:</b> capital letters, spaces and punctuation are ignored. A leading “a / an / the” is ignored. Every accepted alternative is listed in the Answer Key.
          </li>
          <li>
            <b>Partial credit for vocabulary:</b> 0.5 mark if the answer is exactly one letter wrong (added, missing, changed or swapped letter) in a word of 5 or more letters.
          </li>
          <li>
            <b>Partial credit for word ordering:</b> 1 of 2 marks if every tile is used and at least half of the words are in the correct place. Full marks only for the exact sentence.
          </li>
          <li>Maximum score = {fmt(MAX_SCORE)} marks. Percentage = score ÷ {fmt(MAX_SCORE)} × 100 (rounded to one decimal place).</li>
          <li>The score the student sees uses exactly the same marks as the Answer Key.</li>
        </ul>
      </section>

      <section className="card overflow-x-auto p-5">
        <h2 className="text-2xl font-black">Marks by question</h2>
        <table className="mt-3 w-full min-w-[34rem] text-left text-sm sm:text-base">
          <thead>
            <tr className="border-b-2 border-violet">
              <th className="py-2 pr-2">Q</th>
              <th className="pr-2">Type</th>
              <th className="pr-2">a</th>
              <th className="pr-2">b</th>
              <th className="pr-2">c</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {EXAM.map((m) => (
              <tr key={m.n} className="border-b border-lilac">
                <td className="py-1.5 pr-2 font-black">{m.n}</td>
                <td className="pr-2 font-semibold">{m.origin === "curriculum" ? "Curriculum" : "Grammar"}</td>
                {m.subs.map((s) => (
                  <td key={s.id} className="pr-2 font-bold">
                    {fmt(s.marks)}
                  </td>
                ))}
                <td className="font-black">{fmt(m.subs.reduce((a, s) => a + s.marks, 0))}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={5} className="py-2 text-right font-black">
                Maximum score
              </td>
              <td className="font-black">{fmt(MAX_SCORE)}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="card p-5">
        <h2 className="text-2xl font-black">Marks by lesson</h2>
        <p className="mt-1 font-semibold text-ink-soft">
          Each of the 60 parts is counted once, under the source lesson of that part — no mark is added twice.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {lessonMaxes().map((l) => (
            <div key={l.title} className="rounded-2xl border-2 border-lilac bg-lilac/40 px-2 py-2 text-center">
              <div className="text-sm font-extrabold text-violet-deep">{l.title}</div>
              <div className="text-lg font-black text-ink">{fmt(l.max)} marks</div>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-2xl font-black">Teacher password</h2>
        <p className="font-semibold text-ink-soft">The default password is “somer173”. You can change it here (saved in this browser only).</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            value={newPw}
            onChange={(e) => {
              setNewPw(e.target.value);
              setMsg("");
            }}
            placeholder="New password"
            aria-label="New password"
            className="h-12 min-w-0 flex-1 rounded-xl border-[3px] border-lilac px-3 text-lg font-bold focus:border-violet focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              if (newPw.trim().length < 4) setMsg("The password must have at least 4 characters.");
              else {
                setPassword(newPw.trim());
                setNewPw("");
                setMsg("Password saved.");
              }
            }}
            className="min-h-12 rounded-full bg-violet px-6 font-extrabold text-white hover:bg-violet-deep"
          >
            Save password
          </button>
          <button
            type="button"
            onClick={() => {
              setPassword("somer173");
              setMsg("Password reset to the default.");
            }}
            className="min-h-12 rounded-full border-2 border-violet px-6 font-extrabold text-violet-deep hover:bg-lilac"
          >
            Reset to default
          </button>
        </div>
        {msg && <p className="mt-2 font-bold text-teal">{msg}</p>}
      </section>
    </div>
  );
}

function AnswerKey() {
  return (
    <div className="space-y-5">
      <p className="rounded-2xl bg-butter px-4 py-3 font-bold">
        Complete answer key: {EXAM.length} main questions, {ALL_SUBS.length} sub-questions, maximum score {fmt(MAX_SCORE)}.
      </p>
      {EXAM.map((m) => (
        <article key={m.n} className="card p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet text-xl font-black text-white">{m.n}</span>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-black">{m.instruction}</h3>
              <p className="text-sm font-bold text-ink-soft">
                {m.origin === "curriculum" ? "Grade 3 Curriculum question" : "Grammar question"} · {m.focus}
              </p>
            </div>
            <span className="rounded-full bg-butter px-3 py-1 font-black">{fmt(m.subs.reduce((a, s) => a + s.marks, 0))} marks</span>
          </div>
          <dl className="mt-2 grid gap-1 text-sm font-semibold sm:grid-cols-2">
            <div>
              <dt className="inline font-extrabold">Curriculum source lesson: </dt>
              <dd className="inline">{m.curriculumSource}</dd>
            </div>
            <div>
              <dt className="inline font-extrabold">Grammar source lesson: </dt>
              <dd className="inline">{m.grammarSource}</dd>
            </div>
          </dl>
          {m.passage && (
            <div className="mt-3 rounded-2xl border-2 border-peach bg-butter p-3">
              <h4 className="font-black">{m.passage.title}</h4>
              {m.passage.paragraphs.map((p, i) => (
                <p key={i} className="font-semibold">
                  {p}
                </p>
              ))}
            </div>
          )}
          <div className="mt-3 space-y-3">
            {m.subs.map((s) => (
              <div key={s.id} className="rounded-2xl border-2 border-lilac bg-white p-3">
                <p className="font-extrabold">
                  ({s.label}){" "}
                  {s.promptAr && (
                    <span className="arabic mr-2 inline-block rounded-lg bg-butter px-2 text-2xl" lang="ar" dir="rtl">
                      {s.promptAr}
                    </span>
                  )}
                  {s.prompt}
                  {s.clock && <span className="font-semibold text-ink-soft"> [clock shows {s.clock.h}:{String(s.clock.m).padStart(2, "0")}]</span>}
                </p>
                <ul className="mt-1 space-y-0.5 text-sm font-semibold sm:text-base">
                  <li>
                    <b>Type:</b> {kindText[s.kind]}
                    {s.options && <> · Options: {s.options.join(" | ")}</>}
                    {s.chips && <> · Tiles: {s.chips.join(" | ")}</>}
                  </li>
                  <li className="text-[#12643a]">
                    <b>Correct answer:</b> {s.answer}
                    {s.accepted && s.accepted.length > 1 && <> · <b>All accepted answers:</b> {s.accepted.join(", ")}</>}
                  </li>
                  <li>
                    <b>Marks:</b> {fmt(s.marks)} · <b>Partial credit:</b> {partialText(s)}
                  </li>
                  <li>
                    <b>Explanation:</b> {s.explanation}
                  </li>
                  <li>
                    <b>Source:</b> {s.source}
                  </li>
                </ul>
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function Attempts() {
  const [list, setList] = useState<Attempt[]>(() => loadAttempts());
  const [open, setOpen] = useState<number | null>(null);
  const rows = useMemo(() => list.map((a) => ({ a, s: summarise(a.answers) })), [list]);
  const sel = rows.find((r) => r.a.no === open);

  if (sel) {
    return (
      <div className="space-y-4">
        <div className="no-print flex flex-wrap gap-2">
          <button type="button" onClick={() => setOpen(null)} className="min-h-12 rounded-full border-2 border-violet px-5 font-extrabold text-violet-deep hover:bg-lilac">
            ← All attempts
          </button>
          <button type="button" onClick={() => window.print()} className="min-h-12 rounded-full bg-violet px-5 font-extrabold text-white hover:bg-violet-deep">
            Print results
          </button>
          <button type="button" onClick={() => downloadReport(sel.a.name, sel.s)} className="min-h-12 rounded-full bg-teal px-5 font-extrabold text-white hover:brightness-110">
            Download report (.txt)
          </button>
        </div>
        <ResultsView name={sel.a.name} summary={sel.s} />
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto p-5">
      <h2 className="text-2xl font-black">Student attempts</h2>
      <p className="font-semibold text-ink-soft">Attempts are saved in this browser on this device when a student presses Submit Exam.</p>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-lilac px-4 py-6 text-center text-lg font-bold">No submitted attempts yet.</p>
      ) : (
        <table className="mt-3 w-full min-w-[40rem] text-left">
          <thead>
            <tr className="border-b-2 border-violet text-sm">
              <th className="py-2">#</th>
              <th>Student</th>
              <th>Score</th>
              <th>%</th>
              <th>Correct</th>
              <th>Partial</th>
              <th>Wrong</th>
              <th>Blank</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ a, s }) => (
              <tr key={a.no} className="border-b border-lilac font-semibold">
                <td className="py-2">{a.no}</td>
                <td className="font-extrabold">{a.name}</td>
                <td>
                  {fmt(s.score)} / {fmt(s.max)}
                </td>
                <td>{s.percentage}%</td>
                <td>{s.correct}</td>
                <td>{s.partial}</td>
                <td>{s.incorrect}</td>
                <td>{s.unanswered}</td>
                <td className="space-x-2 whitespace-nowrap text-right">
                  <button type="button" onClick={() => setOpen(a.no)} className="rounded-full bg-violet px-4 py-1.5 text-sm font-extrabold text-white hover:bg-violet-deep">
                    View answers
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = list.filter((x) => x.no !== a.no);
                      saveAttempts(next);
                      setList(next);
                    }}
                    className="rounded-full border-2 border-rose px-4 py-1 text-sm font-extrabold text-rose-deep hover:bg-blush"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function PrintExam() {
  return (
    <div className="space-y-4">
      <div className="card p-5 text-center">
        <h2 className="text-3xl font-black">{TITLE}</h2>
        <p className="mt-2 text-lg font-bold">Student Name: ______________________________</p>
        <p className="font-semibold text-ink-soft">Total marks: {fmt(MAX_SCORE)}</p>
      </div>
      {EXAM.map((m) => (
        <article key={m.n} className="card p-4">
          <h3 className="text-lg font-black">
            Question {m.n}. {m.instruction}
          </h3>
          {m.passage && (
            <div className="mt-2 rounded-xl border border-peach bg-butter p-3">
              <h4 className="font-black">{m.passage.title}</h4>
              {m.passage.paragraphs.map((p, i) => (
                <p key={i} className="font-semibold">
                  {p}
                </p>
              ))}
            </div>
          )}
          <div className="mt-2 space-y-3">
            {m.subs.map((s) => (
              <div key={s.id} className="font-semibold">
                <p className="font-extrabold">
                  ({s.label}){" "}
                  {s.promptAr && (
                    <span className="arabic mr-2 inline-block text-2xl" lang="ar" dir="rtl">
                      {s.promptAr}
                    </span>
                  )}
                  {s.prompt} <span className="text-sm font-semibold text-ink-soft">[{fmt(s.marks)} mark{s.marks > 1 ? "s" : ""}]</span>
                </p>
                {s.clock && <p className="text-sm text-ink-soft">(Clock picture: hour hand and minute hand show the time.)</p>}
                {s.options && <p className="pl-6">{s.options.map((o) => `○ ${o}`).join("     ")}</p>}
                {(s.kind === "text" || s.kind === "vocab") && <p className="pl-6">Answer: ______________________</p>}
                {s.kind === "order" && (
                  <p className="pl-6">
                    Words: {s.chips?.join(" / ")}
                    <br />
                    Sentence: ____________________________________
                  </p>
                )}
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Teacher() {
  const [open, setOpen] = useState(() => sessionStorage.getItem(UNLOCK) === "1");
  const [tab, setTab] = useState<Tab>("overview");
  if (!open) return <Gate onOpen={() => setOpen(true)} />;

  const tabs: [Tab, string][] = [
    ["overview", "Overview & Scoring"],
    ["key", "Answer Key"],
    ["attempts", "Student Attempts"],
    ["print", "Printable Exam"],
  ];
  return (
    <div className="mx-auto min-h-screen max-w-5xl px-4 pb-10">
      <header className="no-print py-4">
        <div className="flex flex-wrap items-center gap-3">
          <Bunny className="h-14 w-12" />
          <h1 className="flex-1 text-2xl font-black sm:text-3xl">Teacher Area · {TITLE}</h1>
          <a href="#/" className="min-h-11 rounded-full border-2 border-violet px-4 py-2 font-extrabold text-violet-deep hover:bg-lilac">
            Student exam
          </a>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(UNLOCK);
              setOpen(false);
            }}
            className="min-h-11 rounded-full border-2 border-rose px-4 py-2 font-extrabold text-rose-deep hover:bg-blush"
          >
            Lock
          </button>
        </div>
        <nav className="mt-3 flex flex-wrap gap-2" aria-label="Teacher sections">
          {tabs.map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              aria-current={tab === k ? "page" : undefined}
              className={`min-h-11 rounded-full px-5 py-2 font-extrabold ${tab === k ? "bg-violet text-white" : "bg-lilac text-violet-deep hover:bg-violet/20"}`}
            >
              {label}
            </button>
          ))}
          {(tab === "key" || tab === "print") && (
            <button type="button" onClick={() => window.print()} className="min-h-11 rounded-full bg-teal px-5 py-2 font-extrabold text-white hover:brightness-110">
              Print this page
            </button>
          )}
        </nav>
      </header>
      {tab === "overview" && <Overview />}
      {tab === "key" && <AnswerKey />}
      {tab === "attempts" && <Attempts />}
      {tab === "print" && <PrintExam />}
    </div>
  );
}
