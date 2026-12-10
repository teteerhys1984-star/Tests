import { useMemo, useState } from "react";
import { ALL_ITEMS, QUESTIONS, TOTAL_MARKS, qMarks, scoreExam, type Item } from "../data/exam";
import { clearAttempts, getTeacherPassword, loadAttempts, setTeacherPassword, TEACHER_SESSION_KEY, type ExamState } from "../lib/store";
import { fmt } from "../lib/report";
import { lessonOverlap, lessonTotals } from "../data/lessons";
import ResultsView from "./ResultsView";
import { IconArrowLeft, IconLock, IconPrinter, IconShield } from "./icons";

const SESSION = TEACHER_SESSION_KEY;
type Tab = "key" | "marks" | "attempts" | "settings";

function ItemKey({ item, qid, hasDialogue }: { item: Item; qid: string; hasDialogue: boolean }) {
  const isVocab = qid === "q-vocab";
  return (
    <li className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.98rem] font-bold leading-snug">
          <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-bg2 px-1.5 text-xs font-extrabold text-primary-dark">{item.label}</span>
          {isVocab ? (
            <span dir="rtl" lang="ar" className="ar inline-block">{item.prompt}</span>
          ) : hasDialogue ? (
            <span>فراغ رقم {item.label}</span>
          ) : (
            <span className="en inline-block">{item.prompt}</span>
          )}
        </p>
        <span className="shrink-0 rounded-full bg-bg2 px-3 py-1 text-xs font-extrabold text-primary-dark">{item.marks} {item.marks === 1 ? "علامة" : "علامات"}</span>
      </div>

      {item.options && (
        <div className="en mt-3 flex flex-wrap gap-2" dir="ltr">
          {item.options.map((o) => {
            const good = item.kind === "multi" ? item.answer.split(", ").includes(o) : o === item.answer;
            return (
              <span key={o} className={`rounded-lg border px-3 py-1 text-sm ${good ? "border-teal bg-teal/30 font-extrabold" : "border-line bg-white text-muted"}`}>
                {good ? "✓ " : ""}{o}
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-3 grid gap-2 text-[0.95rem]">
        <p><span className="font-extrabold text-primary-dark">الإجابة النموذجية: </span><span className="en inline-block font-bold">{item.answer}</span></p>
        {item.accepted && item.accepted.length > 1 && (
          <p><span className="font-extrabold">إجابات مكافئة مقبولة: </span><span className="en inline-block text-muted">{item.accepted.join("  ·  ")}</span></p>
        )}
        {item.rubric && <p className="rounded-xl bg-yellow/25 px-3 py-2 text-sm"><span className="font-extrabold">العلامات الجزئية: </span>{item.rubric}</p>}
        <p><span className="font-extrabold">التفسير: </span><span className="en inline-block text-muted">{item.explanation}</span></p>
      </div>
    </li>
  );
}

function KeyTab() {
  return (
    <div className="space-y-6">
      {QUESTIONS.map((q, i) => (
        <section key={q.id} className="card p-5 sm:p-6">
          <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-extrabold text-white">{i + 1}</span>
              <div>
                <h3 className="en text-lg font-extrabold">{q.title}</h3>
                <p className="text-sm text-muted">{q.topic}</p>
              </div>
            </div>
            <div className="text-sm">
              <span className="rounded-full bg-bg2 px-3 py-1 font-extrabold text-primary-dark">{qMarks(q)} علامة · {q.items.length} فرع</span>
            </div>
          </header>
          <div className="mb-4 grid gap-1 text-sm text-muted">
            <p><b className="text-ink">نوع السؤال:</b> {q.skill}</p>
            <p><b className="text-ink">الدرس:</b> {q.lessonTag}</p>
            <p className="en"><b className="text-ink" dir="rtl">التعليمة:</b> {q.instruction}</p>
          </div>

          {q.passage && (
            <div className="en mb-4 space-y-2 rounded-2xl bg-bg2/70 p-4 text-[0.97rem]">{q.passage.map((p, k) => <p key={k}>{p}</p>)}</div>
          )}
          {q.dialogue && (
            <div className="en mb-4 space-y-1 rounded-2xl bg-bg2/70 p-4 text-[0.97rem]">
              {q.dialogue.map((d, k) => <p key={k}><b>{d.who}:</b> {d.text.replace(/\{(\d)\}/g, "[$1]")}</p>)}
            </div>
          )}

          <ul className="space-y-3">
            {q.items.map((it) => <ItemKey key={it.id} item={it} qid={q.id} hasDialogue={!!q.dialogue} />)}
          </ul>

          <div className="mt-4 rounded-2xl border border-line bg-bg p-4 text-sm">
            <p className="mb-2 font-extrabold text-primary-dark">المراجع في المنهاج (المستودع الأصلي)</p>
            <ul className="space-y-2">
              {q.refs.map((r, k) => (
                <li key={k} className="leading-relaxed">
                  <span className="font-bold">{r.lesson}</span>
                  <br />
                  <span className="text-muted">الملف: </span><code className="en inline-block break-all rounded bg-white px-1.5 text-xs">{r.file}</code>
                  <br />
                  <span className="text-muted">الموضع: </span><span className="en inline-block">{r.where}</span>
                  <br />
                  <span className="text-muted">الصفحة: </span>{r.page}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </div>
  );
}

function MarksTab() {
  const vocab = QUESTIONS.find((q) => q.id === "q-vocab")!;
  const others = TOTAL_MARKS - qMarks(vocab);
  const lessonDistribution = lessonTotals(scoreExam({}));
  return (
    <section className="card overflow-hidden p-0">
      <div className="p-5 sm:p-6">
        <h3 className="text-lg font-extrabold">توزيع العلامات</h3>
        <p className="mt-1 text-sm text-muted">
          العلامة الكلية {TOTAL_MARKS} = سؤال المفردات {qMarks(vocab)} (علامتان لكل مفردة) + باقي الأسئلة التسعة {others}.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-bg2 text-right">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">السؤال</th>
              <th className="px-4 py-3">الفروع</th>
              <th className="px-4 py-3">علامات كل فرع</th>
              <th className="px-4 py-3">المجموع</th>
            </tr>
          </thead>
          <tbody>
            {QUESTIONS.map((q, i) => (
              <tr key={q.id} className="border-t border-line align-top">
                <td className="px-4 py-3 font-extrabold text-primary-dark">{i + 1}</td>
                <td className="px-4 py-3"><span className="en inline-block font-bold">{q.title}</span><br /><span className="text-muted">{q.topic}</span></td>
                <td className="px-4 py-3 tabular-nums">{q.items.length}</td>
                <td className="px-4 py-3 tabular-nums">{q.items.map((it) => it.marks).join(" + ")}</td>
                <td className="px-4 py-3 font-extrabold tabular-nums">{qMarks(q)}</td>
              </tr>
            ))}
            <tr className="border-t-2 border-primary/40 bg-bg">
              <td className="px-4 py-3" colSpan={2}><b>المجموع</b></td>
              <td className="px-4 py-3 font-extrabold tabular-nums">{ALL_ITEMS.length}</td>
              <td className="px-4 py-3" />
              <td className="px-4 py-3 text-lg font-extrabold text-primary-dark tabular-nums">{TOTAL_MARKS}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="space-y-2 p-5 text-sm text-muted sm:p-6">
        <p className="font-extrabold text-ink">سياسة العلامات الجزئية</p>
        <ul className="list-disc space-y-1 pr-5">
          <li>المفردات: علامتان للترجمة الصحيحة (مع قبول الصياغات المكافئة وتجاهل الأحرف الكبيرة)، وعلامة لخطأ إملائي واحد في حرف واحد.</li>
          <li>الحرف h الصامت (أ): علامة لكل كلمة صحيحة، ويُخصم علامة لكل كلمة خاطئة، الحد الأدنى صفر.</li>
          <li>قواعد المدرسة: 4 علامات لكل موقف (نوع القاعدة، تطابق الفاعل، فكرة الموقف، جملة كاملة).</li>
          <li>الملكية 's: علامة جزئية إذا كتبت الكلمات بالترتيب الصحيح مع خطأ في موضع الفاصلة العليا.</li>
          <li>ترتيب الكلمات والتصحيح: علامة جزئية عند الإصلاح الجزئي (انظر مفتاح كل فرع).</li>
          <li>الاختيار من متعدد وقوائم الاختيار: علامة كاملة أو صفر.</li>
        </ul>
      </div>
      <div className="border-t border-line p-5 sm:p-6">
        <h4 className="mb-3 font-extrabold">توزيع العلامات بحسب الدروس (دون احتساب مزدوج)</h4>
        <div className="grid gap-2 sm:grid-cols-3">
          {lessonDistribution.map((lesson) => (
            <div key={lesson.title} className="rounded-xl border border-line bg-white px-3 py-2">
              <p className="en text-sm font-bold">{lesson.title}</p>
              <p className="text-lg font-extrabold tabular-nums">{lesson.max} علامة</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">السؤالان المشتركان 9 و10 يضيفان {lessonOverlap()} علامة مرة واحدة في صف القواعد المشتركة؛ المجموع العام يبقى {TOTAL_MARKS}.</p>
      </div>
    </section>
  );
}

function AttemptsTab({ current }: { current: ExamState }) {
  const [version, setVersion] = useState(0);
  const attempts = useMemo(() => loadAttempts(), [version]);
  const [open, setOpen] = useState<string | null>(null);

  const rows = [
    ...(current.started && !current.submitted
      ? [{ key: "current", label: `${current.name || "—"} (قيد الحل الآن)`, name: current.name, answers: current.answers }]
      : []),
    ...attempts.map((a) => ({ key: `a${a.id}`, label: a.name, name: a.name, answers: a.answers })),
  ];
  const sel = rows.find((r) => r.key === open);

  return (
    <div className="space-y-5">
      <section className="card p-5 sm:p-6">
        <h3 className="mb-3 text-lg font-extrabold">محاولات الطالبة ونتائجها</h3>
        {rows.length === 0 && <p className="text-muted">لا توجد محاولات بعد.</p>}
        <ul className="space-y-2">
          {rows.map((r, i) => {
            const res = scoreExam(r.answers);
            return (
              <li key={r.key}>
                <button
                  onClick={() => setOpen(open === r.key ? null : r.key)}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-right transition ${open === r.key ? "border-primary bg-bg2" : "border-line bg-white hover:bg-bg"}`}
                >
                  <span className="font-bold">{i + 1}. <bdi>{r.label}</bdi></span>
                  <span className="en shrink-0 font-extrabold text-primary-dark tabular-nums">{fmt(res.score)} / {res.total} ({res.percent}%)</span>
                </button>
              </li>
            );
          })}
        </ul>
        {attempts.length > 0 && (
          <button className="btn btn-ghost mt-4 text-sm" onClick={() => { if (window.confirm("حذف كل المحاولات المحفوظة؟")) { clearAttempts(); setOpen(null); setVersion((v) => v + 1); } }}>
            حذف المحاولات المحفوظة
          </button>
        )}
      </section>
      {sel && (
        <div dir="ltr" className="en">
          <ResultsView name={sel.name || "—"} result={scoreExam(sel.answers)} />
        </div>
      )}
    </div>
  );
}

function SettingsTab({ onNewAttempt }: { onNewAttempt: () => void }) {
  const [p, setP] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <div className="space-y-5">
      <section className="card p-5 sm:p-6">
        <h3 className="mb-2 text-lg font-extrabold">بدء محاولة جديدة</h3>
        <p className="mb-3 text-sm text-muted">يمسح الاسم والإجابات الحالية على هذا الجهاز لتبدأ طالبة أخرى (المحاولات المسلَّمة تبقى محفوظة في تبويب المحاولات).</p>
        <button className="btn btn-primary" onClick={() => { if (window.confirm("بدء محاولة جديدة ومسح الإجابات الحالية؟")) onNewAttempt(); }}>
          بدء محاولة جديدة
        </button>
      </section>
      <section className="card p-5 sm:p-6">
        <h3 className="mb-2 text-lg font-extrabold">تغيير كلمة مرور منطقة المعلم</h3>
        <div className="flex flex-wrap gap-2">
          <input dir="ltr" type="text" className="field en min-w-0 flex-1" value={p} onChange={(e) => setP(e.target.value)} placeholder="New password" autoComplete="off" />
          <button
            className="btn btn-primary"
            onClick={() => {
              if (p.trim().length < 4) { setMsg("كلمة المرور قصيرة (4 أحرف على الأقل)."); return; }
              setTeacherPassword(p.trim());
              setP("");
              setMsg("تم حفظ كلمة المرور الجديدة على هذا المتصفح.");
            }}
          >
            حفظ
          </button>
        </div>
        {msg && <p className="mt-2 text-sm text-primary-dark">{msg}</p>}
      </section>
      <SecurityNote />
    </div>
  );
}

function SecurityNote() {
  return (
    <p className="flex items-start gap-2 rounded-2xl border border-line bg-bg2/60 p-4 text-sm text-muted">
      <IconShield size={18} className="mt-0.5 shrink-0 text-primary" />
      <span>ملاحظة أمنية: كلمة المرور هنا حاجز واجهة فقط، وهي موجودة في شيفرة الصفحة/المتصفح، وليست حماية خادمية حقيقية ولا تشفيراً آمناً.</span>
    </p>
  );
}

export default function TeacherArea({ current, onExit, onNewAttempt }: { current: ExamState; onExit: () => void; onNewAttempt: () => void }) {
  const [unlocked, setUnlocked] = useState(() => {
    try { return sessionStorage.getItem(SESSION) === "1"; } catch { return false; }
  });
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState<Tab>("key");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw === getTeacherPassword()) {
      try { sessionStorage.setItem(SESSION, "1"); } catch { /* ignore */ }
      setUnlocked(true);
      setErr(false);
    } else setErr(true);
  };

  if (!unlocked) {
    return (
      <div dir="rtl" lang="ar" className="mx-auto max-w-md px-4 py-10">
        <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-bg2 text-primary"><IconLock size={26} /></div>
          <h1 className="text-2xl font-extrabold">منطقة المعلم</h1>
          <p className="text-sm text-muted">أدخل كلمة المرور للاطلاع على الأسئلة ومفتاح الإجابة ونتائج الطالبة.</p>
          <input
            dir="ltr"
            type="password"
            className="field en w-full"
            value={pw}
            onChange={(e) => { setPw(e.target.value); setErr(false); }}
            placeholder="Password"
            autoComplete="off"
            aria-label="Teacher password"
            autoFocus
          />
          {err && <p className="text-sm font-bold text-[#B0476F]">كلمة المرور غير صحيحة.</p>}
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary flex-1">دخول</button>
            <button type="button" className="btn btn-ghost" onClick={onExit}>رجوع للاختبار</button>
          </div>
          <SecurityNote />
        </form>
      </div>
    );
  }

  const tabs: [Tab, string][] = [["key", "الأسئلة ومفتاح الإجابة"], ["marks", "توزيع العلامات"], ["attempts", "محاولات الطالبة"], ["settings", "الإعدادات"]];

  return (
    <div dir="rtl" lang="ar" className="mx-auto max-w-4xl px-4 py-6">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">منطقة المعلم</h1>
          <p className="text-sm text-muted"><span className="en inline-block">Grade 5 English L1 L2-NORM2</span></p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost" onClick={() => window.print()}><IconPrinter size={18} /> طباعة</button>
          <button className="btn btn-ghost" onClick={onExit}><IconArrowLeft size={18} className="rotate-180" /> الاختبار</button>
        </div>
      </div>

      <div className="no-print mb-5 flex flex-wrap gap-2" role="tablist">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition ${tab === k ? "border-primary bg-primary text-white" : "border-line bg-white text-primary-dark hover:bg-bg2"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="hidden print:block mb-4">
        <h2 className="text-xl font-extrabold">Grade 5 English L1 L2-NORM2 — Teacher copy</h2>
      </div>

      {tab === "key" && <KeyTab />}
      {tab === "marks" && <MarksTab />}
      {tab === "attempts" && <AttemptsTab current={current} />}
      {tab === "settings" && <SettingsTab onNewAttempt={onNewAttempt} />}
    </div>
  );
}
