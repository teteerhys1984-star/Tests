import { useMemo, useState } from "react";
import {
  LESSON_TOPICS,
  QUESTIONS,
  SEQUENCE,
  TOTAL_MARKS,
  type Question,
} from "../data/exam";
import {
  expectedTotal,
  gradeExam,
  loadAttempts,
  type Attempt,
} from "../lib/core";
import {
  ContactStrip,
  IconCheck,
  IconLock,
  IconPrinter,
  IconX,
} from "./common";

const PASSWORD = "somer173";

type Tab = "overview" | "bank" | "coverage" | "attempts";

interface Props {
  onExit: () => void;
}

export default function Teacher({ onExit }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("overview");

  if (!unlocked) {
    return (
      <div className="grid-surface flex min-h-screen items-center justify-center bg-navy-950 px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === PASSWORD) {
              setUnlocked(true);
              setErr("");
            } else {
              setErr("Incorrect password.");
            }
          }}
          className="w-full max-w-sm rounded-xl border border-line bg-navy-800 p-7 shadow-[0_30px_70px_-40px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center gap-3 border-b border-line pb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-md border border-amber/50 bg-amber/10 text-amber">
              <IconLock className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-display text-sm font-semibold tracking-[0.16em] text-fg uppercase">
                Teacher Area
              </h1>
              <p className="font-mono text-[11px] text-dim">restricted · answer key inside</p>
            </div>
          </div>

          <label htmlFor="pw" className="mt-5 block text-[12px] font-medium tracking-wide text-dim uppercase">
            Password
          </label>
          <input
            id="pw"
            type="password"
            value={pw}
            autoFocus
            onChange={(e) => {
              setPw(e.target.value);
              if (err) setErr("");
            }}
            className={`mt-2 w-full rounded-md border bg-navy-900 px-4 py-3 font-mono text-[15px] text-fg focus:outline-none ${
              err ? "border-amber" : "border-line focus:border-amber"
            }`}
          />
          <p className="mt-2 min-h-[18px] text-[12.5px] text-amber">{err}</p>

          <button
            type="submit"
            className="mt-2 w-full rounded-md bg-amber px-5 py-3 font-display text-[15px] font-semibold text-navy-950 transition-colors hover:bg-[#f7c866]"
          >
            Unlock
          </button>
          <button
            type="button"
            onClick={onExit}
            className="mt-3 w-full rounded-md border border-line px-5 py-2.5 font-display text-[14px] text-dim transition-colors hover:text-fg"
          >
            Back to examination
          </button>

          <p className="mt-5 border-t border-line pt-4 text-[11.5px] leading-relaxed text-dim/85">
            Note: this is a client-side application. The password is a simple interface barrier only — it
            is not server-side authentication and does not provide encrypted protection.
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-950">
      <header className="sticky top-0 z-20 border-b border-line bg-navy-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1300px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-amber/50 bg-amber/10 text-amber">
            <IconLock className="h-4 w-4" />
          </span>
          <div>
            <div className="font-display text-[13.5px] font-semibold tracking-wide text-fg">Teacher Area</div>
            <div className="font-mono text-[10.5px] tracking-wider text-dim">
              GRADE 8 · ENGLISH · ANSWER KEY &amp; COVERAGE
            </div>
          </div>

          <nav className="ml-auto flex flex-wrap gap-1.5">
            {(
              [
                ["overview", "Overview"],
                ["bank", "Question bank"],
                ["coverage", "Coverage map"],
                ["attempts", "Attempts"],
              ] as [Tab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`rounded-md border px-3 py-1.5 font-display text-[12.5px] font-medium transition-colors ${
                  tab === k
                    ? "border-amber bg-amber/12 text-amber"
                    : "border-line bg-navy-800 text-dim hover:text-fg"
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden items-center gap-1.5 rounded-md border border-line bg-navy-800 px-3 py-1.5 font-display text-[12.5px] text-dim transition-colors hover:text-fg sm:inline-flex print:hidden"
            >
              <IconPrinter className="h-3.5 w-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-md border border-line bg-navy-800 px-3 py-1.5 font-display text-[12.5px] text-dim transition-colors hover:text-fg print:hidden"
            >
              Exit
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1300px] px-4 py-7 sm:px-6">
        {tab === "overview" && <Overview />}
        {tab === "bank" && <QuestionBank />}
        {tab === "coverage" && <CoverageMap />}
        {tab === "attempts" && <Attempts />}
      </main>

      <div className="no-print">
        <ContactStrip />
      </div>
    </div>
  );
}

/* ============================ OVERVIEW ============================ */

function Overview() {
  const declared = TOTAL_MARKS;
  const computed = expectedTotal();
  const srcCounts = QUESTIONS.reduce(
    (a, q) => ({ ...a, [q.source]: (a[q.source] ?? 0) + 1 }),
    {} as Record<string, number>
  );

  let alternating = true;
  for (let i = 1; i < SEQUENCE.length; i++) {
    const prev = QUESTIONS.find((q) => q.id === SEQUENCE[i - 1])!.source;
    const cur = QUESTIONS.find((q) => q.id === SEQUENCE[i])!.source;
    if (prev === cur) alternating = false;
  }

  const checks = [
    { ok: SEQUENCE.length === 15, label: "Exactly 15 main questions in the student sequence" },
    { ok: srcCounts.curriculum === 7, label: "Exactly 7 questions from the Grade 8 Curriculum repository" },
    { ok: srcCounts.english_course === 8, label: "Exactly 8 questions from the English Course repository" },
    { ok: alternating, label: "No two consecutive questions share the same source (fully interleaved)" },
    { ok: computed === declared, label: `Question marks add up to exactly ${declared}` },
    {
      ok: SEQUENCE.indexOf("c-vocab") !== SEQUENCE.indexOf("c-reading") - 1 && SEQUENCE.indexOf("c-vocab") !== SEQUENCE.indexOf("c-reading") + 1,
      label: "Vocabulary and reading questions are not adjacent",
    },
    {
      ok: QUESTIONS.every((q) => !/writing|composition|paragraph|essay|email/i.test(q.instruction)),
      label: "No writing or composition questions",
    },
    {
      ok: new Set(SEQUENCE).size === 15,
      label: "15 unique question IDs in the sequence",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Metric label="Total marks" value={`${computed}`} sub={`declared ${declared}`} tone="text-sky" />
        <Metric label="Source A · curriculum" value={`${srcCounts.curriculum ?? 0}`} sub="of 15" tone="text-grass" />
        <Metric label="Source B · english_course" value={`${srcCounts.english_course ?? 0}`} sub="of 15" tone="text-amber" />
        <Metric label="Sub-parts" value={`${QUESTIONS.reduce((a, q) => a + q.subparts.length, 0)}`} sub="auto-marked" tone="text-fg" />
      </section>

      <section className="rounded-xl border border-line bg-navy-800 p-5 sm:p-6">
        <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-fg uppercase">Validation checks</h2>
        <ul className="mt-4 grid gap-2 md:grid-cols-2">
          {checks.map((c) => (
            <li
              key={c.label}
              className={`flex items-start gap-2.5 rounded-md border px-3 py-2.5 text-[13.5px] ${
                c.ok ? "border-grass/35 bg-grass/[0.07] text-fg" : "border-amber/45 bg-amber/[0.07] text-fg"
              }`}
            >
              <span className={c.ok ? "text-grass" : "text-amber"}>
                {c.ok ? <IconCheck className="h-4 w-4" /> : <IconX className="h-4 w-4" />}
              </span>
              {c.label}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line bg-navy-800 p-5 sm:p-6">
        <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-fg uppercase">
          Shuffled sequence shown to students
        </h2>
        <p className="mt-1.5 text-[13px] text-dim">
          Fixed order — identical on every refresh and on every resumed attempt. Internal source labels are
          used for validation only and are never rendered to the student.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[11px] tracking-wider text-dim uppercase">
                <th className="py-2 pr-3 font-medium">#</th>
                <th className="py-2 pr-3 font-medium">Question ID</th>
                <th className="py-2 pr-3 font-medium">Internal source</th>
                <th className="py-2 pr-3 font-medium">Lessons</th>
                <th className="py-2 font-medium">Marks</th>
              </tr>
            </thead>
            <tbody className="font-mono text-[12.5px]">
              {SEQUENCE.map((id, i) => {
                const q = QUESTIONS.find((x) => x.id === id)!;
                return (
                  <tr key={id} className="border-b border-line/60">
                    <td className="py-2 pr-3 text-dim">{String(i + 1).padStart(2, "0")}</td>
                    <td className="py-2 pr-3 text-fg">{q.id}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[11px] ${
                          q.source === "curriculum"
                            ? "border-grass/45 text-grass"
                            : "border-amber/45 text-amber"
                        }`}
                      >
                        {q.source}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-dim">{q.coverage.lessons.join(" + ")}</td>
                    <td className="py-2 text-fg">{q.marks}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-navy-800 p-5 sm:p-6">
        <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-fg uppercase">
          Source distribution report
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <SourceCard
            title="Source A — Grade 8 English Curriculum"
            url="https://github.com/jakm92331-debug/English-Curriculum-SY"
            count={srcCounts.curriculum ?? 0}
            expected={7}
            items={QUESTIONS.filter((q) => q.source === "curriculum").map((q) => q.id)}
          />
          <SourceCard
            title="Source B — English Course"
            url="https://github.com/johntaylorjt8870-cell/English-Course"
            count={srcCounts.english_course ?? 0}
            expected={8}
            items={QUESTIONS.filter((q) => q.source === "english_course").map((q) => q.id)}
          />
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: string }) {
  return (
    <div className="rounded-xl border border-line bg-navy-800 p-4">
      <div className="text-[11px] tracking-wider text-dim uppercase">{label}</div>
      <div className={`tnum mt-1 font-display text-3xl font-bold ${tone}`}>{value}</div>
      <div className="mt-0.5 font-mono text-[11px] text-dim">{sub}</div>
    </div>
  );
}

function SourceCard({
  title,
  url,
  count,
  expected,
  items,
}: {
  title: string;
  url: string;
  count: number;
  expected: number;
  items: string[];
}) {
  const ok = count === expected;
  return (
    <div className="rounded-lg border border-line bg-navy-900 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-[14px] font-semibold text-fg">{title}</h3>
        <span
          className={`tnum rounded-full border px-2 py-0.5 font-mono text-[11px] ${
            ok ? "border-grass/50 text-grass" : "border-amber/50 text-amber"
          }`}
        >
          {count}/{expected}
        </span>
      </div>
      <a href={url} target="_blank" rel="noopener noreferrer" className="mt-1 block font-mono text-[11px] text-sky break-all">
        {url}
      </a>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {items.map((i) => (
          <li key={i} className="rounded border border-line px-2 py-0.5 font-mono text-[11.5px] text-dim">
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================ QUESTION BANK ============================ */

function QuestionBank() {
  const [filter, setFilter] = useState<"all" | "curriculum" | "english_course">("all");
  const list = SEQUENCE.map((id) => QUESTIONS.find((q) => q.id === id)!).filter(
    (q) => filter === "all" || q.source === filter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {(
          [
            ["all", "All 15"],
            ["curriculum", "Source A · curriculum"],
            ["english_course", "Source B · english_course"],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`rounded-md border px-3 py-1.5 font-display text-[12.5px] ${
              filter === k ? "border-sky bg-sky/12 text-sky" : "border-line bg-navy-800 text-dim"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {list.map((q) => {
        const pos = SEQUENCE.indexOf(q.id) + 1;
        return (
          <article key={q.id} className="overflow-hidden rounded-xl border border-line bg-navy-800">
            <header className="flex flex-wrap items-center gap-3 border-b border-line bg-navy-900/60 px-5 py-3.5">
              <span className="tnum font-display text-xl font-bold text-sky">{String(pos).padStart(2, "0")}</span>
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[12.5px] text-fg">{q.id}</div>
                <div className="text-[12.5px] text-dim">{q.instruction}</div>
              </div>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[11px] ${
                  q.source === "curriculum" ? "border-grass/45 text-grass" : "border-amber/45 text-amber"
                }`}
              >
                {q.source}
              </span>
              <span className="rounded-full border border-line px-2 py-0.5 text-[11px] text-dim">
                {q.difficulty}
              </span>
              <span className="tnum font-mono text-[12px] text-fg">{q.marks} marks</span>
            </header>

            <div className="grid gap-1 border-b border-line px-5 py-2.5 font-mono text-[11.5px] text-dim md:grid-cols-2">
              <div>
                <span className="text-dim/70">repository: </span>
                <a href={q.coverage.repoUrl} target="_blank" rel="noopener noreferrer" className="text-sky">
                  {q.coverage.repository}
                </a>
              </div>
              <div>
                <span className="text-dim/70">lessons: </span>
                <span className="text-fg">{q.coverage.lessons.join(" · ")}</span>
              </div>
              <div className="md:col-span-2">
                <span className="text-dim/70">topics: </span>
                <span className="text-fg">{q.coverage.topics.join(" · ")}</span>
              </div>
            </div>

            {q.passage && (
              <div className="border-b border-line bg-navy-900/50 px-5 py-4">
                <div className="font-display text-[11px] font-semibold tracking-[0.18em] text-sky uppercase">
                  Reading passage · authentic source text
                </div>
                <div className="mt-1.5 font-display text-[15px] font-semibold text-fg">{q.passage.title}</div>
                <div className="mt-2 space-y-2 text-[13.5px] leading-relaxed text-dim">
                  {q.passage.paragraphs.map((p, i) => (
                    <p key={i} className="ltr">
                      {p}
                    </p>
                  ))}
                </div>
                <div className="mt-2 font-mono text-[11px] text-dim/80">
                  Source reference: Grade 8 Student's Book, Lesson 3 · Unit 3 — Journeys Around the World
                </div>
              </div>
            )}

            <ol className="divide-y divide-line/70">
              {q.subparts.map((s, i) => (
                <li key={s.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[11.5px] text-dim">
                        {s.id} · {s.kind === "mc" ? "multiple choice" : "typed answer"} · {s.marks} mark
                        {s.marks > 1 ? "s" : ""}
                      </div>
                      {s.ar && (
                        <div className="ar mt-1.5 inline-block rounded border border-line bg-navy-900 px-2 py-1 text-[16px] text-amber">
                          {s.ar}
                        </div>
                      )}
                      <p className="ltr mt-1 text-[14.5px] text-fg">
                        {i + 1}. {s.prompt}
                      </p>
                    </div>
                    <span className="tnum shrink-0 rounded border border-grass/40 bg-grass/10 px-2 py-0.5 font-mono text-[12px] text-grass">
                      {s.kind === "mc" ? `${s.options![Number(s.answer)]}` : `${s.answer}`}
                    </span>
                  </div>

                  {s.kind === "mc" && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {s.options!.map((o, oi) => (
                        <span
                          key={oi}
                          className={`rounded border px-2 py-0.5 font-mono text-[11.5px] ${
                            oi === Number(s.answer)
                              ? "border-grass/50 bg-grass/10 text-grass"
                              : "border-line text-dim"
                          }`}
                        >
                          {String.fromCharCode(65 + oi)}. {o}
                        </span>
                      ))}
                    </div>
                  )}

                  {s.accepted && s.accepted.length > 1 && (
                    <div className="mt-1.5 font-mono text-[11.5px] text-dim">
                      accepted variants: {s.accepted.join(" · ")}
                    </div>
                  )}

                  <div className="mt-2 rounded-md border border-line bg-navy-900 px-3 py-2 text-[13.5px] text-dim">
                    <span className="font-mono text-[11px] tracking-wider text-dim/80 uppercase">rule / explanation: </span>
                    <span className="ltr">{s.explanation}</span>
                  </div>
                </li>
              ))}
            </ol>
          </article>
        );
      })}
    </div>
  );
}

/* ============================ COVERAGE ============================ */

const COURSE_LESSONS = [
  "6", "7", "9", "10", "11", "12", "13", "14", "15", "17", "18", "25", "31",
];

function CoverageMap() {
  const courseHits = useMemo(() => {
    const map: Record<string, string[]> = {};
    COURSE_LESSONS.forEach((l) => (map[l] = []));
    QUESTIONS.filter((q) => q.source === "english_course").forEach((q) => {
      q.coverage.lessons.forEach((label) => {
        const num = label.match(/Lesson (\d+)/)?.[1];
        if (num && map[num]) map[num].push(q.id);
      });
    });
    return map;
  }, []);

  const currHits = useMemo(() => {
    const map: Record<string, string[]> = { "1": [], "2": [], "3": [] };
    QUESTIONS.filter((q) => q.source === "curriculum").forEach((q) => {
      q.coverage.lessons.forEach((label) => {
        const num = label.match(/Lesson (\d+)/)?.[1];
        if (num && map[num]) map[num].push(q.id);
      });
    });
    return map;
  }, []);

  const allCovered = COURSE_LESSONS.every((l) => courseHits[l].length > 0);
  const currCovered = ["1", "2", "3"].every((l) => currHits[l].length > 0);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-line bg-navy-800 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-fg uppercase">
            English Course — required lessons
          </h2>
          <span
            className={`rounded-full border px-3 py-1 font-mono text-[11.5px] ${
              allCovered ? "border-grass/50 text-grass" : "border-amber/50 text-amber"
            }`}
          >
            {COURSE_LESSONS.filter((l) => courseHits[l].length > 0).length}/13 represented
          </span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[11px] tracking-wider text-dim uppercase">
                <th className="py-2 pr-3 font-medium">Lesson</th>
                <th className="py-2 pr-3 font-medium">Assessed by</th>
                <th className="py-2 font-medium">Skills / concepts</th>
              </tr>
            </thead>
            <tbody>
              {COURSE_LESSONS.map((l) => {
                const qs = courseHits[l];
                const topics = LESSON_TOPICS.english_course[l] ?? [];
                return (
                  <tr key={l} className="border-b border-line/60 align-top">
                    <td className="py-2.5 pr-3">
                      <span className="tnum font-mono text-fg">Lesson {l}</span>
                    </td>
                    <td className="py-2.5 pr-3">
                      {qs.length ? (
                        <span className="flex flex-wrap gap-1.5">
                          {qs.map((q) => (
                            <span key={q} className="rounded border border-amber/45 px-1.5 py-0.5 font-mono text-[11.5px] text-amber">
                              {q}
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span className="text-amber">not covered</span>
                      )}
                    </td>
                    <td className="py-2.5 text-dim">{[...new Set(topics)].join(" · ") || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-navy-800 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-fg uppercase">
            Grade 8 Curriculum — required lessons
          </h2>
          <span
            className={`rounded-full border px-3 py-1 font-mono text-[11.5px] ${
              currCovered ? "border-grass/50 text-grass" : "border-amber/50 text-amber"
            }`}
          >
            {["1", "2", "3"].filter((l) => currHits[l].length > 0).length}/3 represented
          </span>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line text-[11px] tracking-wider text-dim uppercase">
                <th className="py-2 pr-3 font-medium">Lesson</th>
                <th className="py-2 pr-3 font-medium">Assessed by</th>
                <th className="py-2 font-medium">Skills / concepts</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["1", "Unit 1: Future Plans"],
                ["2", "Unit 2: A Challenge"],
                ["3", "Unit 3: Journeys Around the World"],
              ].map(([l, title]) => {
                const qs = currHits[l];
                const topics = LESSON_TOPICS.curriculum[l] ?? [];
                return (
                  <tr key={l} className="border-b border-line/60 align-top">
                    <td className="py-2.5 pr-3">
                      <span className="font-mono text-fg">Lesson {l}</span>
                      <span className="block text-[12px] text-dim">{title}</span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="flex flex-wrap gap-1.5">
                        {qs.map((q) => (
                          <span key={q} className="rounded border border-grass/45 px-1.5 py-0.5 font-mono text-[11.5px] text-grass">
                            {q}
                          </span>
                        ))}
                      </span>
                    </td>
                    <td className="py-2.5 text-dim">{[...new Set(topics)].join(" · ")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-navy-800 p-5 sm:p-6">
        <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-fg uppercase">
          Marking criteria &amp; partial marks
        </h2>
        <ul className="mt-3 space-y-2 text-[13.5px] text-dim">
          <li>• Multiple choice: one unambiguous correct option; full marks when selected, otherwise zero.</li>
          <li>
            • Typed answers: leading/trailing spaces and capitalisation are ignored; punctuation marks at the
            end are ignored; apostrophe and quotation-mark variants are normalised.
          </li>
          <li>
            • Only the listed answer variants are accepted — a keyword appearing inside an otherwise
            ungrammatical answer earns nothing.
          </li>
          <li>
            • Vocabulary: seven independent items, 2 marks each, marked separately so partial credit is
            possible inside a single question.
          </li>
          <li>
            • Reading: six comprehension items (main idea, two detail retrievals, vocabulary in context,
            reference, factual number) — 2 marks each except the number item (1 mark).
          </li>
          <li>• Question total = the sum of its sub-part marks; the paper total = {expectedTotal()} marks.</li>
        </ul>
      </section>
    </div>
  );
}

/* ============================ ATTEMPTS ============================ */

function Attempts() {
  const [list, setList] = useState<Attempt[]>(() => loadAttempts());
  const [open, setOpen] = useState<string | null>(null);

  const graded = useMemo(
    () => list.map((a) => ({ attempt: a, report: gradeExam(a.answers) })),
    [list]
  );

  if (list.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-navy-800 p-10 text-center">
        <div className="font-display text-lg font-semibold text-fg">No submissions yet</div>
        <p className="mx-auto mt-2 max-w-md text-[13.5px] text-dim">
          Submitted examinations are stored in this browser. Complete the paper and press تسليم الاختبار to
          record an attempt here.
        </p>
        <button
          type="button"
          onClick={() => setList(loadAttempts())}
          className="mt-5 rounded-md border border-line bg-navy-900 px-4 py-2 font-display text-[13.5px] text-dim hover:text-fg"
        >
          Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-fg uppercase">
          Student attempts ({list.length})
        </h2>
        <button
          type="button"
          onClick={() => {
            setList(loadAttempts());
          }}
          className="rounded-md border border-line bg-navy-800 px-3 py-1.5 font-display text-[12.5px] text-dim hover:text-fg print:hidden"
        >
          Refresh
        </button>
      </div>

      {graded.map(({ attempt, report }) => {
        const isOpen = open === attempt.id;
        return (
          <article key={attempt.id} className="overflow-hidden rounded-xl border border-line bg-navy-800">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : attempt.id)}
              className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-navy-700/40"
              aria-expanded={isOpen}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-[15px] font-semibold text-fg">
                  {attempt.name}
                </span>
                <span className="font-mono text-[11.5px] text-dim">attempt id: {attempt.id}</span>
              </span>
              <span className="tnum font-display text-2xl font-bold text-sky">
                {report.total}
                <span className="text-dim">/{report.possible}</span>
              </span>
              <span className="tnum rounded-full border border-line px-2.5 py-1 font-mono text-[12px] text-dim">
                {report.percent}%
              </span>
            </button>

            {isOpen && (
              <div className="border-t border-line px-5 py-4">
                <div className="grid gap-2 text-[13px] sm:grid-cols-4">
                  <MiniStat value={`${report.subCorrect}`} label="correct" tone="text-grass" />
                  <MiniStat value={`${report.subIncorrect}`} label="incorrect" tone="text-amber" />
                  <MiniStat value={`${report.subUnanswered}`} label="unanswered" tone="text-dim" />
                  <MiniStat value={`${report.questionsCorrect}/15`} label="full questions" tone="text-sky" />
                </div>

                <ol className="mt-4 space-y-3">
                  {report.results.map((r, i) => (
                    <li key={r.question.id} className="rounded-lg border border-line bg-navy-900 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-[14px] font-medium text-fg">
                          Q{i + 1} · {r.question.passage ? `Reading — ${r.question.passage.title}` : r.question.instruction}
                        </span>
                        <span className="tnum font-mono text-[13px] text-fg">
                          {r.awarded}/{r.possible}
                        </span>
                      </div>
                      <ol className="mt-3 space-y-2">
                        {r.subs.map((s, j) => (
                          <li key={s.sub.id} className="rounded border border-line bg-navy-800/70 px-3 py-2">
                            <div className="text-[13.5px] text-fg">
                              {j + 1}. {s.sub.ar && <span className="ar mr-1.5 text-amber">{s.sub.ar}</span>}
                              <span className="ltr">{s.sub.prompt}</span>
                            </div>
                            <div className="mt-1 grid gap-1 font-mono text-[12px] sm:grid-cols-3">
                              <span className={s.answered ? (s.correct ? "text-grass" : "text-amber") : "text-dim"}>
                                given: {s.display}
                              </span>
                              <span className="text-sky">key: {s.correctDisplay}</span>
                              <span className="text-dim">
                                mark: {s.awarded}/{s.possible}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </li>
                  ))}
                </ol>

                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Delete this stored attempt?")) {
                      const next = loadAttempts().filter((a) => a.id !== attempt.id);
                      localStorage.setItem("g8-english-exam-attempts-v1", JSON.stringify(next));
                      setList(next);
                      setOpen(null);
                    }
                  }}
                  className="mt-4 rounded-md border border-line px-3 py-1.5 font-display text-[12.5px] text-dim hover:border-amber/50 hover:text-amber print:hidden"
                >
                  Delete attempt
                </button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

function MiniStat({ value, label, tone }: { value: string; label: string; tone: string }) {
  return (
    <div className="rounded border border-line bg-navy-900 px-3 py-2">
      <div className={`tnum font-display text-lg font-bold ${tone}`}>{value}</div>
      <div className="text-[11px] tracking-wide text-dim uppercase">{label}</div>
    </div>
  );
}

export type { Question };
