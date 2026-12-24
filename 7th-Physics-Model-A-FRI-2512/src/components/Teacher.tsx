import { useMemo, useState } from "react";
import { ALL_BRANCHES, QUESTIONS } from "../data/questions";
import { describeCorrect, describeStudent, fmt, rubric } from "../lib/grading";
import { loadAnswers } from "../lib/answers";
import { evaluate, LETTERS, buildReport, downloadTxt, safeName, statusAr } from "../lib/report";
import { Rich } from "../lib/math";
import { loadAttempts, saveAttempts, type Attempt } from "../lib/store";
import { Figure } from "./figures";
import { LinesView, ResultsView } from "./Results";

const PASS = "somer173";
const TYPE_AR = { mcq: "اختيار من متعدد", tf: "صح أو خطأ", blanks: "فراغات منسدلة (علّل / فسّر / اشرح)", select: "مطابقة / تصنيف / قراءة رسم", calc: "مسألة حسابية (لوحة الكتابة)", draw: "رسم علمي + حساب (لوحة الكتابة)" } as const;

function Login({ onOk }: { onOk: () => void }) {
  const [v, setV] = useState("");
  const [bad, setBad] = useState(false);
  return (
    <main className="mx-auto grid min-h-screen max-w-md place-items-center px-4">
      <form className="card w-full p-7" onSubmit={(e) => { e.preventDefault(); if (v === PASS) { sessionStorage.setItem("p7.teacher", "1"); onOk(); } else setBad(true); }}>
        <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-ink text-amber">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
        </div>
        <h1 className="text-2xl font-bold">منطقة المعلم</h1>
        <p className="mt-1 text-sm text-muted">أدخل كلمة المرور للاطلاع على الأسئلة ومفاتيح الإجابات والنتائج.</p>
        <label htmlFor="pw" className="mt-5 block text-sm font-bold">كلمة المرور</label>
        <input id="pw" type="password" autoFocus value={v} onChange={(e) => { setV(e.target.value); setBad(false); }} dir="ltr"
          className="mt-1.5 w-full rounded-xl border-2 border-line px-4 py-3 text-lg focus:border-brand focus:outline-none" autoComplete="current-password" />
        {bad && <p role="alert" className="mt-2 text-sm font-semibold text-bad">كلمة المرور غير صحيحة.</p>}
        <button type="submit" className="btn btn-primary mt-5 w-full">دخول</button>
        <a href="#/" className="mt-4 block text-center text-sm font-semibold text-muted hover:text-brand">العودة إلى واجهة الطالب</a>
      </form>
    </main>
  );
}

function KeyTab() {
  const keys = loadAnswers();
  const total = Object.values(keys).reduce((s, k) => s + k.marks, 0);
  const lessons = useMemo(() => {
    const m = new Map<string, { n: number; marks: number }>();
    ALL_BRANCHES.forEach(({ b }) => { const k = keys[b.id]; const e = m.get(k.source.lesson) ?? { n: 0, marks: 0 }; e.n++; e.marks += k.marks; m.set(k.source.lesson, e); });
    return [...m];
  }, [keys]);
  return (
    <div className="space-y-5">
      <section className="card p-5">
        <h2 className="text-lg font-bold">ملخص الاختبار</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <Stat t="الأسئلة" v="15" /><Stat t="الفروع" v={String(ALL_BRANCHES.length)} /><Stat t="مجموع العلامات" v={fmt(total)} /><Stat t="الدروس المشمولة" v="3" />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-paper text-muted"><tr><th className="p-2 text-start">الدرس</th><th className="p-2 text-start">عدد الفروع</th><th className="p-2 text-start">العلامات</th></tr></thead>
            <tbody>{lessons.map(([l, e]) => <tr key={l} className="border-t border-line"><td className="p-2 font-semibold">{l}</td><td className="p-2" dir="ltr" style={{ textAlign: "right" }}>{e.n}</td><td className="p-2" dir="ltr" style={{ textAlign: "right" }}>{fmt(e.marks)}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
      {QUESTIONS.map((q) => {
        const sub = q.branches.reduce((s, b) => s + keys[b.id].marks, 0);
        return (
          <section key={q.n} className="card overflow-hidden">
            <header className="flex items-center justify-between bg-ink px-5 py-3 text-white">
              <h3 className="text-lg font-bold">السؤال <bdi dir="ltr">{q.n}</bdi></h3>
              <span className="text-sm text-white/80">{keys[q.branches[0].id].source.lesson} · <bdi dir="ltr">{fmt(sub)}</bdi> علامة</span>
            </header>
            <div className="divide-y divide-line">
              {q.branches.map((b, i) => {
                const k = keys[b.id];
                return (
                  <article key={b.id} className="p-4 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="rounded-md bg-ink px-2 py-1 text-white">{LETTERS[i]}</span>
                      <span className="rounded-md bg-brand-50 px-2 py-1 text-brand">{TYPE_AR[b.type]}</span>
                      <span className="rounded-md bg-amber-50 px-2 py-1 text-[#8a5a00]">{k.level}</span>
                      <span className="rounded-md bg-paper px-2 py-1" dir="ltr">{fmt(k.marks)} marks</span>
                      <span className="rounded-md bg-paper px-2 py-1">{k.source.lesson} — ص <bdi dir="ltr">{k.source.pages}</bdi></span>
                    </div>
                    <p className="mt-3 font-semibold leading-8"><Rich text={b.prompt} /></p>
                    {b.fig && <div className="my-3 max-w-md rounded-xl border border-line p-2"><Figure spec={b.fig} /></div>}
                    {b.type === "mcq" && <ol className="my-2 list-decimal ps-6 text-sm leading-7">{b.options.map((o, j) => <li key={j}><Rich text={o} /></li>)}</ol>}
                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                      <div className="rounded-2xl border border-ok/30 bg-ok-50/60 p-4"><h4 className="mb-2 text-sm font-bold text-ok">مفتاح الإجابة</h4><LinesView lines={describeCorrect(b, k)} /></div>
                      <div className="rounded-2xl bg-brand-50 p-4 leading-8"><h4 className="mb-1 text-sm font-bold text-brand">الشرح العلمي الكامل</h4><Rich text={k.explain} /></div>
                    </div>
                    <div className="mt-3 rounded-2xl border border-line p-4 text-sm"><h4 className="mb-1 font-bold text-muted">معايير التصحيح والعلامات الجزئية</h4><ul className="list-disc ps-6 leading-7">{rubric(k).map((t, j) => <li key={j}>{t}</li>)}</ul></div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
const Stat = ({ t, v }: { t: string; v: string }) => (
  <div className="rounded-2xl bg-paper p-4 text-center"><div className="text-3xl font-bold text-brand" dir="ltr">{v}</div><div className="text-sm text-muted">{t}</div></div>
);

function ResultsTab() {
  const [list, setList] = useState<Attempt[]>(() => loadAttempts());
  const [sel, setSel] = useState<string | null>(null);
  const rows = useMemo(() => list.map((a) => ({ a, ev: evaluate(a.answers) })), [list]);
  const update = (n: Attempt[]) => { setList(n); saveAttempts(n); };
  const cur = list.find((a) => a.id === sel);

  if (cur) {
    return (
      <div className="space-y-4">
        <div className="no-print flex flex-wrap gap-2">
          <button className="btn btn-ghost" onClick={() => setSel(null)}>← العودة إلى القائمة</button>
          <button className="btn btn-primary" onClick={() => window.print()}>طباعة التقرير</button>
          <button className="btn btn-ghost" onClick={() => downloadTxt(`تقرير-${safeName(cur.name)}-محاولة${cur.no}.txt`, buildReport(cur.name, cur.no, cur.answers))}>تنزيل TXT</button>
        </div>
        <ResultsView name={cur.name} attemptNo={cur.no} answers={cur.answers} teacher />
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center gap-2">
        <button className="btn btn-ghost" onClick={() => downloadTxt("نتائج-الطلاب.json", JSON.stringify(list))}>تصدير النتائج (JSON)</button>
        <label className="btn btn-ghost cursor-pointer">استيراد نتائج<input type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
          const f = e.target.files?.[0]; if (!f) return;
          try { const txt = (await f.text()).replace(/^\uFEFF/, ""); const inc = JSON.parse(txt) as Attempt[]; const ids = new Set(list.map((x) => x.id)); update([...list, ...inc.filter((x) => x?.id && x?.answers && !ids.has(x.id))]); } catch { /* invalid file */ }
          e.target.value = "";
        }} /></label>
        <button className="btn btn-ghost" onClick={() => window.print()}>طباعة القائمة</button>
        {list.length > 0 && <button className="btn btn-ghost text-bad" onClick={() => { if (window.confirm("حذف جميع المحاولات المحفوظة؟")) update([]); }}>حذف الكل</button>}
      </div>
      <section className="card overflow-x-auto">
        {rows.length === 0 ? <p className="p-8 text-center text-muted">لا توجد محاولات مسلَّمة على هذا الجهاز بعد.</p> : (
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-paper text-muted"><tr><th className="p-3 text-start">#</th><th className="p-3 text-start">اسم الطالب</th><th className="p-3 text-start">المحاولة</th><th className="p-3 text-start">العلامة / 100</th><th className="p-3 text-start">صحيح</th><th className="p-3 text-start">جزئي</th><th className="p-3 text-start">خاطئ</th><th className="p-3 text-start">غير مجاب</th><th className="p-3 no-print" /></tr></thead>
            <tbody>
              {rows.map(({ a, ev }, i) => (
                <tr key={a.id} className="border-t border-line">
                  <td className="p-3" dir="ltr" style={{ textAlign: "right" }}>{i + 1}</td>
                  <td className="p-3 font-semibold">{a.name}</td>
                  <td className="p-3" dir="ltr" style={{ textAlign: "right" }}>{a.no}</td>
                  <td className="p-3 font-bold text-brand" dir="ltr" style={{ textAlign: "right" }}>{fmt(ev.total)}</td>
                  <td className="p-3" dir="ltr" style={{ textAlign: "right" }}>{ev.counts.full}</td><td className="p-3" dir="ltr" style={{ textAlign: "right" }}>{ev.counts.partial}</td><td className="p-3" dir="ltr" style={{ textAlign: "right" }}>{ev.counts.zero}</td><td className="p-3" dir="ltr" style={{ textAlign: "right" }}>{ev.counts.blank}</td>
                  <td className="no-print p-3 text-end"><button className="btn btn-primary px-3 py-1.5 text-xs" onClick={() => setSel(a.id)}>التفاصيل</button> <button className="btn btn-ghost px-3 py-1.5 text-xs text-bad" onClick={() => { if (window.confirm("حذف هذه المحاولة؟")) update(list.filter((x) => x.id !== a.id)); }}>حذف</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function BranchTab() {
  const keys = loadAnswers();
  const [id, setId] = useState(ALL_BRANCHES[0].b.id);
  const list = loadAttempts();
  const idx = ALL_BRANCHES.findIndex((x) => x.b.id === id);
  const { q, b } = ALL_BRANCHES[idx];
  const k = keys[id];
  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center gap-3">
        <label htmlFor="bsel" className="font-bold">اختر الفرع:</label>
        <select id="bsel" className="sel" value={id} onChange={(e) => setId(e.target.value)}>
          {ALL_BRANCHES.map(({ q: qq, b: bb }, i) => <option key={bb.id} value={bb.id}>السؤال {qq} – الفرع {LETTERS[i % 3]}</option>)}
        </select>
        <button className="btn btn-ghost" onClick={() => window.print()}>طباعة</button>
      </div>
      <section className="card p-5">
        <div className="text-sm font-bold text-muted">السؤال <bdi dir="ltr">{q}</bdi> – الفرع {LETTERS[idx % 3]} · {k.source.lesson} – ص <bdi dir="ltr">{k.source.pages}</bdi> · <bdi dir="ltr">{fmt(k.marks)}</bdi> علامة</div>
        <p className="mt-2 font-semibold leading-8"><Rich text={b.prompt} /></p>
        {b.fig && <div className="my-3 max-w-md rounded-xl border border-line p-2"><Figure spec={b.fig} /></div>}
        <div className="mt-3 rounded-2xl border border-ok/30 bg-ok-50/60 p-4"><h4 className="mb-2 text-sm font-bold text-ok">مفتاح الإجابة</h4><LinesView lines={describeCorrect(b, k)} /></div>
      </section>
      <section className="space-y-3">
        {list.length === 0 && <p className="card p-8 text-center text-muted">لا توجد محاولات بعد.</p>}
        {list.map((a) => {
          const ev = evaluate(a.answers).rows.find((r) => r.id === id)!;
          return (
            <article key={a.id} className="card p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold">{a.name} <span className="text-sm font-medium text-muted">· المحاولة <bdi dir="ltr">{a.no}</bdi></span></div>
                <span className="rounded-full bg-paper px-3 py-1 text-sm font-bold">{statusAr(ev.g.status)} · <bdi dir="ltr">{fmt(ev.g.score)} / {fmt(ev.g.max)}</bdi></span>
              </div>
              <LinesView lines={describeStudent(b, a.answers[id])} />
              {ev.g.parts && <ul className="mt-2 list-disc ps-6 text-xs text-muted">{ev.g.parts.map((p) => <li key={p.label}>{p.label}: <bdi dir="ltr">{fmt(p.got)} / {fmt(p.max)}</bdi> — {p.note}</li>)}</ul>}
            </article>
          );
        })}
      </section>
    </div>
  );
}

export default function Teacher() {
  const [ok, setOk] = useState(() => sessionStorage.getItem("p7.teacher") === "1");
  const [tab, setTab] = useState<"key" | "res" | "branch">("key");
  if (!ok) return <Login onOk={() => setOk(true)} />;
  const tabs = [["key", "الأسئلة ومفاتيح الإجابات"], ["res", "نتائج الطلاب وتقاريرهم"], ["branch", "مراجعة الإجابات فرعاً فرعاً"]] as const;
  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <h1 className="text-xl font-bold">منطقة المعلم <span className="text-sm font-medium text-muted">· فيزياء الصف السابع</span></h1>
          <div className="flex gap-2">
            <a href="#/" className="btn btn-ghost px-4 py-2 text-sm">واجهة الطالب</a>
            <button className="btn btn-ghost px-4 py-2 text-sm" onClick={() => { sessionStorage.removeItem("p7.teacher"); setOk(false); }}>خروج</button>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6" role="tablist">
          {tabs.map(([k, t]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`flex-none rounded-full px-4 py-2 text-sm font-bold transition ${tab === k ? "bg-ink text-white" : "bg-paper text-ink hover:bg-brand-50"}`}>{t}</button>
          ))}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {tab === "key" && <KeyTab />}
        {tab === "res" && <ResultsTab />}
        {tab === "branch" && <BranchTab />}
      </main>
    </div>
  );
}
