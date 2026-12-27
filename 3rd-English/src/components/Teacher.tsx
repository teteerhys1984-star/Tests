import { useState } from "react";
import { ArrowLeft, KeyRound, ListChecks, LockKeyhole, Printer, Settings, Trash2, Users } from "lucide-react";
import { ALL_SUBS, QUESTIONS, TOTAL_MARKS, subMarks } from "../data/exam";
import { evalSub, fmtMarks, markExam } from "../lib/marking";
import { deleteAttempt, getPassword, loadAttempts, setPassword, type Attempt } from "../lib/store";
import { BookMark } from "./art";
import { PaperSub, PassageBlock } from "./Paper";
import { Results } from "./Results";

const AUTH = "g3-english-teacher-session";
const isAuthed = () => {
  try { return sessionStorage.getItem(AUTH) === "yes"; } catch { return false; }
};

function Login({ onOk }: { onOk: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw === getPassword()) {
      try { sessionStorage.setItem(AUTH, "yes"); } catch { /* ignore */ }
      onOk();
    } else setErr("That password is not correct. Please try again.");
  };
  return (
    <div className="mx-auto mt-10 w-full max-w-md rounded-[2rem] bg-white p-6 shadow-[0_8px_30px_-12px_rgba(85,70,163,.25)] ring-1 ring-lav-100 sm:p-8">
      <div className="mb-4 flex items-center gap-3"><BookMark /><div><p className="text-sm font-bold uppercase tracking-widest text-lav-600">Teacher Area</p><h1 className="font-serif text-2xl font-bold">English Exam · Grade 3</h1></div></div>
      <form onSubmit={submit} noValidate>
        <label htmlFor="pw" className="mb-1 flex items-center gap-2 font-semibold"><LockKeyhole size={18} className="text-lav-500" /> Teacher password</label>
        <input id="pw" type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} autoComplete="off" className="w-full rounded-xl border-2 border-lav-200 px-3 py-2.5 text-lg outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-100" />
        {err && <p role="alert" className="mt-2 rounded-lg bg-blush-100 px-3 py-2 text-sm font-semibold text-blush-600">{err}</p>}
        <button type="submit" className="mt-4 w-full rounded-full bg-lav-500 px-5 py-3 font-bold text-white transition hover:bg-lav-600 active:scale-95">Open Teacher Area</button>
      </form>
      <a href="#/" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-lav-600 hover:underline"><ArrowLeft size={16} /> Back to the exam</a>
    </div>
  );
}

function Summary() {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-lav-100">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-lav-50 text-xs uppercase tracking-wide text-ink-soft">
          <tr><th className="p-2">Subpart</th><th className="p-2">Lesson(s)</th><th className="p-2">Workbook exercise pattern</th><th className="p-2 text-right">Marks</th></tr>
        </thead>
        <tbody>
          {ALL_SUBS.map((s) => (
            <tr key={s.id} className="border-t border-lav-100 align-top">
              <td className="p-2 font-bold">Q{s.q} · {s.part}</td>
              <td className="p-2">{Array.from(new Set(s.sources.map((x) => x.lesson))).map((l) => `Lesson ${l}`).join(", ")}</td>
              <td className="p-2">{s.pattern}</td>
              <td className="p-2 text-right font-bold">{subMarks(s)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr className="border-t-2 border-lav-200 bg-lav-50 font-bold"><td className="p-2" colSpan={3}>Total (14 subparts)</td><td className="p-2 text-right">{TOTAL_MARKS}</td></tr></tfoot>
      </table>
    </div>
  );
}

function KeyView() {
  return (
    <div className="space-y-6">
      <Summary />
      {QUESTIONS.map((q) => (
        <section key={q.n} className="rounded-[2rem] bg-white p-4 ring-1 ring-lav-100 break-inside-avoid-page sm:p-6">
          <h2 className="font-serif text-2xl font-bold">Question {q.n}</h2>
          <PassageBlock q={q} />
          <div className="mt-3 space-y-6">
            {q.subs.map((s) => {
              const rows = evalSub(s, undefined);
              return (
                <div key={s.id} className="rounded-2xl bg-lav-50/70 p-3 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">Part {s.part} <span className="text-sm font-semibold text-lav-600">· {subMarks(s)} marks</span></h3>
                  </div>
                  <p className="mb-2 text-sm italic text-ink-soft">{s.instruction}</p>
                  <div className="rounded-xl bg-white p-3 ring-1 ring-lav-100"><PaperSub sub={s} showKey /></div>
                  <dl className="mt-3 space-y-1 text-sm">
                    <div><dt className="inline font-bold">Source: </dt><dd className="inline">{s.sources.map((x) => `Grade 3 Lesson ${x.lesson} · ${x.where}`).join("  |  ")}</dd></div>
                    <div><dt className="inline font-bold">Exercise pattern: </dt><dd className="inline">{s.pattern}</dd></div>
                  </dl>
                  <div className="mt-3 overflow-x-auto rounded-xl bg-white ring-1 ring-lav-100">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="bg-lav-50 text-xs uppercase tracking-wide text-ink-soft"><tr><th className="p-2">#</th><th className="p-2">Correct answer</th><th className="p-2">Marks</th><th className="p-2">Explanation</th></tr></thead>
                      <tbody>
                        {rows.map((r, i) => (
                          <tr key={i} className="border-t border-lav-100 align-top"><td className="p-2 font-bold">{i + 1}</td><td className="p-2 font-semibold text-aqua-700">{r.correct}</td><td className="p-2">{r.max}</td><td className="p-2">{r.explain}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-xl bg-white p-3 ring-1 ring-lav-100">
                      <p className="mb-1 font-bold">Marking criteria</p>
                      <ul className="list-disc space-y-1 pl-5">{s.criteria.map((c, i) => <li key={i}>{c}</li>)}</ul>
                    </div>
                    <div className="rounded-xl bg-white p-3 ring-1 ring-lav-100">
                      <p className="mb-1 font-bold">Partial-credit rule</p>
                      <p>{s.partialRule}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function PaperView() {
  return (
    <div className="space-y-6 rounded-[2rem] bg-white p-5 ring-1 ring-lav-100 print:p-0 print:ring-0">
      <div className="border-b-2 border-ink/20 pb-3">
        <h1 className="font-serif text-3xl font-bold">English Exam · Grade 3</h1>
        <p className="mt-2">Student name: <span className="inline-block w-72 border-b-2 border-ink/50">&nbsp;</span></p>
        <p className="text-sm text-ink-soft">Total: {TOTAL_MARKS} marks · 7 questions · 14 parts</p>
      </div>
      {QUESTIONS.map((q) => (
        <section key={q.n} className="break-inside-avoid-page">
          <h2 className="font-serif text-xl font-bold">Question {q.n}</h2>
          <PassageBlock q={q} />
          {q.subs.map((s) => (
            <div key={s.id} className="mt-3 break-inside-avoid">
              <p className="mb-1 font-bold">Part {s.part} <span className="font-normal text-ink-soft">({subMarks(s)} marks)</span> <span className="font-normal">– {s.instruction}</span></p>
              <PaperSub sub={s} showKey={false} />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

function Attempts() {
  const [list, setList] = useState<Attempt[]>(loadAttempts());
  const [open, setOpen] = useState<Attempt | null>(null);
  if (open) {
    return <Results name={open.name} answers={open.answers} teacher actions={<button type="button" onClick={() => setOpen(null)} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-bold text-lav-700 ring-2 ring-lav-200 hover:bg-lav-50"><ArrowLeft size={18} /> Back to attempts</button>} />;
  }
  return (
    <div className="rounded-[2rem] bg-white p-4 ring-1 ring-lav-100 sm:p-6">
      <h2 className="font-serif text-2xl font-bold">Student attempts</h2>
      <p className="mb-3 text-sm text-ink-soft">Attempts submitted on this device.</p>
      {list.length === 0 ? (
        <p className="rounded-2xl bg-lav-50 p-4 text-ink-soft">No attempts have been submitted yet.</p>
      ) : (
        <ul className="space-y-2">
          {list.map((a) => {
            const r = markExam(a.answers);
            return (
              <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-lav-50 p-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-lav-500 font-bold text-white">{a.id}</span>
                <div className="min-w-0 flex-1"><p className="truncate font-bold">{a.name}</p><p className="text-sm text-ink-soft">{fmtMarks(r.score)} / {r.total} · {r.percent}% · {r.correct} correct · {r.incorrect} incorrect · {r.unanswered} unanswered</p></div>
                <button type="button" onClick={() => setOpen(a)} className="rounded-full bg-lav-500 px-4 py-2 text-sm font-bold text-white hover:bg-lav-600">Review answers</button>
                <button type="button" aria-label={`Delete attempt ${a.id}`} onClick={() => { deleteAttempt(a.id); setList(loadAttempts()); }} className="rounded-full p-2 text-blush-600 hover:bg-blush-100"><Trash2 size={18} /></button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function SettingsTab() {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="rounded-[2rem] bg-white p-5 ring-1 ring-lav-100 sm:p-6">
      <h2 className="font-serif text-2xl font-bold">Teacher password</h2>
      <p className="mb-3 text-sm text-ink-soft">Change the password used to open this Teacher Area on this device.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (pw.trim().length < 4) { setMsg("The password must have at least 4 characters."); return; } setPassword(pw.trim()); setPw(""); setMsg("The password has been changed."); }} className="flex max-w-md flex-col gap-2 sm:flex-row">
        <input value={pw} onChange={(e) => { setPw(e.target.value); setMsg(""); }} type="password" placeholder="New password" aria-label="New password" className="flex-1 rounded-xl border-2 border-lav-200 px-3 py-2.5 outline-none focus:border-aqua-500" />
        <button type="submit" className="rounded-full bg-lav-500 px-5 py-2.5 font-bold text-white hover:bg-lav-600">Save</button>
      </form>
      {msg && <p role="status" className="mt-2 text-sm font-semibold text-aqua-700">{msg}</p>}
    </div>
  );
}

type Tab = "key" | "attempts" | "exam" | "settings";
export function Teacher() {
  const [ok, setOk] = useState(isAuthed());
  const [tab, setTab] = useState<Tab>("key");
  if (!ok) return <Login onOk={() => setOk(true)} />;
  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "key", label: "Answer key", icon: <KeyRound size={16} /> },
    { id: "attempts", label: "Student attempts", icon: <Users size={16} /> },
    { id: "exam", label: "Printable exam", icon: <ListChecks size={16} /> },
    { id: "settings", label: "Password", icon: <Settings size={16} /> },
  ];
  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3"><BookMark /><div><p className="text-sm font-bold uppercase tracking-widest text-lav-600">Teacher Area</p><h1 className="font-serif text-2xl font-bold">English Exam · Grade 3</h1></div></div>
        <div className="flex gap-2">
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-lav-500 px-4 py-2 text-sm font-bold text-white hover:bg-lav-600"><Printer size={16} /> Print this page</button>
          <a href="#/" onClick={() => { try { sessionStorage.removeItem(AUTH); } catch { /* ignore */ } }} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-lav-700 ring-2 ring-lav-200 hover:bg-lav-50">Leave Teacher Area</a>
        </div>
      </div>
      <nav className="no-print mb-4 flex flex-wrap gap-2" aria-label="Teacher sections">
        {tabs.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-pressed={tab === t.id} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${tab === t.id ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-lav-200 hover:bg-lav-50"}`}>{t.icon}{t.label}</button>
        ))}
      </nav>
      {tab === "key" && <><div className="no-print mb-3 rounded-2xl bg-sun-100 p-3 text-sm font-semibold ring-1 ring-sun-300">Confidential: this page contains the complete answer key and explanations.</div><KeyView /></>}
      {tab === "attempts" && <Attempts />}
      {tab === "exam" && <PaperView />}
      {tab === "settings" && <SettingsTab />}
    </div>
  );
}
