import { useMemo, useState } from "react";
import { QUESTIONS, TEACHER_PASSWORD, TEST_META } from "../data/testC";
import { displayModel } from "../lib/grading";
import { deleteAttempt, loadAttempts } from "../lib/storage";
import type { StoredAttempt, SubStatus } from "../lib/types";
import {
  IconArrowLeft, IconCheck, IconClipboard, IconKey, IconLock, IconPrinter, IconTrash, IconX,
} from "./Icons";

/* ─────────────────────────────────────────────────────────────────── */

const STATUS_AR: Record<SubStatus, string> = {
  full: "صحيحة", partial: "جزئية", wrong: "خاطئة", empty: "غير مجابة",
};

const TOPIC_AR = { school: "المدرسة", family: "العائلة", mixed: "مختلط" } as const;

const SOURCE_PAGES: { label: string; pages: string }[] = [
  { label: "الوحدة 1 · At School — ملف grade5Lesson1.ts", pages: "Pupil's Book pp. 3–5 · Workbook pp. 5–7" },
  { label: "الوحدة 2 · Family — ملف grade5Lesson2.ts", pages: "Pupil's Book pp. 6–8 · Workbook pp. 8–10" },
];

type Tab = "marks" | "key" | "attempts";

/* ── Password gate ───────────────────────────────────────────────── */

function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  const tryUnlock = () => {
    if (pw === TEACHER_PASSWORD) {
      try { sessionStorage.setItem("g5c-teacher", "1"); } catch { /* noop */ }
      onUnlock();
    } else {
      setErr("كلمة المرور غير صحيحة — حاولي مرة أخرى.");
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className="card anim-rise w-full max-w-sm p-7">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-lilac-soft text-primary">
          <IconLock size={26} />
        </div>
        <h1 className="text-center font-display text-xl font-extrabold text-ink">منطقة المعلم</h1>
        <p className="mt-1.5 text-center text-sm font-bold leading-relaxed text-inksoft">
          هذه المنطقة مخصصة للمعلم فقط: مفتاح الإجابات، توزيع العلامات، ومحاولات الطالبات.
        </p>
        <label htmlFor="teacher-pw" className="mt-5 mb-2 block text-sm font-extrabold text-ink">
          كلمة المرور
        </label>
        <input
          id="teacher-pw"
          type="password"
          dir="ltr"
          value={pw}
          onChange={(e) => { setPw(e.target.value); setErr(""); }}
          onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
          className="input-en w-full"
          placeholder="••••••••"
          autoFocus
        />
        {err && <p className="anim-pop mt-2 text-sm font-bold text-bad">{err}</p>}
        <button
          onClick={tryUnlock}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-[15px] font-extrabold text-white transition-all hover:bg-primary-deep"
        >
          <IconKey size={18} />
          دخول
        </button>
        <p className="mt-4 rounded-lg bg-sun-soft px-3 py-2.5 text-[11.5px] font-bold leading-relaxed text-sun-deep">
          ملاحظة أمنية: كلمة المرور هنا حاجز واجهة فقط وليست حماية خادمية حقيقية، فلا تُعدّ تشفيراً أو أماناً فعلياً.
        </p>
      </div>
    </div>
  );
}

/* ── Tab 1: mark distribution ────────────────────────────────────── */

function MarksTab() {
  return (
    <div className="space-y-5">
      <div className="card p-5 sm:p-6">
        <h3 className="mb-1 font-display text-lg font-extrabold text-ink">توزيع العلامات — المجموع 100</h3>
        <p className="mb-4 text-[13px] font-bold text-inksoft">
          10 أسئلة رئيسية · {QUESTIONS.reduce((s, q) => s + q.subs.length, 0)} فرعاً · سؤال المفردات سؤال رئيسي واحد يضم 12 فرعاً (علامتان لكل مفردة).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="text-right text-[12.5px] font-extrabold text-inksoft">
                <th className="rounded-r-xl bg-canvas2 px-3 py-2.5">السؤال</th>
                <th className="bg-canvas2 px-3 py-2.5">الموضوع</th>
                <th className="bg-canvas2 px-3 py-2.5">الفروع</th>
                <th className="bg-canvas2 px-3 py-2.5">العلامة</th>
                <th className="rounded-l-xl bg-canvas2 px-3 py-2.5">تفصيل الفروع</th>
              </tr>
            </thead>
            <tbody>
              {QUESTIONS.map((q) => (
                <tr key={q.id} className="border-t border-line font-bold">
                  <td className="border-t border-line px-3 py-3 text-ink">
                    <span className="ml-2 inline-grid h-6 w-6 place-items-center rounded-md bg-lilac-soft font-en-display text-[12px] font-extrabold text-primary">{q.number}</span>
                    {q.titleAr}
                  </td>
                  <td className="border-t border-line px-3 py-3 text-inksoft">{TOPIC_AR[q.topic]}</td>
                  <td className="border-t border-line px-3 py-3" dir="ltr" style={{ textAlign: "right" }}>{q.subs.length}</td>
                  <td className="border-t border-line px-3 py-3 font-extrabold text-primary-deep" dir="ltr" style={{ textAlign: "right" }}>{q.points}</td>
                  <td className="border-t border-line px-3 py-3 text-[12.5px] text-inksoft">
                    {q.subs.map((s) => `${s.label} (${s.points})`).join(" · ")}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="rounded-r-xl border-t-2 border-primary bg-lilac-soft px-3 py-3 font-extrabold text-ink" colSpan={3}>
                  المجموع الكلي
                </td>
                <td className="border-t-2 border-primary bg-lilac-soft px-3 py-3 font-extrabold text-primary-deep" dir="ltr" style={{ textAlign: "right" }}>100</td>
                <td className="rounded-l-xl border-t-2 border-primary bg-lilac-soft px-3 py-3" />
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <h3 className="mb-3 font-display text-lg font-extrabold text-ink">سياسة التصحيح والعلامات الجزئية</h3>
        <ul className="space-y-2.5 text-[13.5px] font-bold leading-relaxed text-inksoft">
          {[
            "تُقبل كل الصياغات الإنجليزية الصحيحة التي تؤدي المعنى المطلوب — المفتاح ليس ضيقاً، ولا يُرفض جواب صحيح لاختلاف صياغته.",
            "لا تُخصم علامات بسبب اختلاف الحروف الكبيرة والصغيرة أو بسبب علامات الترقيم.",
            "أسئلة إعادة الكتابة (النفي، السؤال، الملكية): علامة جزئية عند وجود البنية الصحيحة جزئياً (مثال: كتبت hasn't got لكن الجملة ناقصة → 2 من 3).",
            "الإجابات القصيرة من كلمة أو كلمتين: علامة جزئية (1) عند وجود خطأ إملائي بسيط مع بقاء الكلمة مفهومة.",
            "سؤال الحرف الصامت h: علامة واحدة لكل كلمة تُحدَّد حالتها بشكل صحيح (6 كلمات = 6 علامات).",
            "الفراغات الاختيارية والصح/الخطأ: علامة كاملة أو صفر لكل فرع.",
            "لا يوجد أي مؤقت أو بيانات زمنية، ولا يوجد حقل شعبة في أي مكان من التخزين أو التقارير.",
          ].map((t, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal-soft text-teal-deep"><IconCheck size={12} /></span>
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── Tab 2: full answer key ──────────────────────────────────────── */

function KeyTab() {
  return (
    <div className="space-y-5">
      <div className="card p-5">
        <h3 className="font-display text-lg font-extrabold text-ink">مراجع المنهاج</h3>
        <p className="mt-1 text-[13px] font-bold text-inksoft">
          المحتوى من درسي الصف الخامس فقط — المستودع: jakm92331-debug/English-Curriculum-SY
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {SOURCE_PAGES.map((s) => (
            <div key={s.label} className="rounded-xl bg-canvas2 px-4 py-3">
              <div className="text-[13px] font-extrabold text-ink">{s.label}</div>
              <div className="font-en text-[12.5px] font-bold text-inksoft" dir="ltr" style={{ textAlign: "right" }}>{s.pages}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 rounded-lg bg-blush-soft px-3 py-2 text-[12px] font-bold text-[#a4567c]">
          لا تُعرض أسماء الدروس أو الوحدات للطالبة بجانب الأسئلة — تظهر المراجع هنا للمعلم فقط.
        </p>
      </div>

      {QUESTIONS.map((q) => (
        <div key={q.id} className="card p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center gap-3 border-b border-dashed border-line pb-4">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary font-en-display text-[15px] font-extrabold text-white">{q.number}</span>
            <div className="flex-1">
              <div className="font-display text-[16px] font-extrabold text-ink">{q.titleAr} — {q.titleEn}</div>
              <div className="text-[12px] font-bold text-inksoft">{q.points} علامات · {q.subs.length} فروع · الموضوع: {TOPIC_AR[q.topic]}</div>
            </div>
          </div>
          <p className="mb-4 rounded-lg bg-canvas2 px-3.5 py-2 text-[13px] font-bold text-ink">
            <span className="text-inksoft">التعليمات: </span>{q.instructionAr}
            <span className="font-en" dir="ltr"> — {q.instructionEn}</span>
          </p>

          <div className="space-y-3">
            {q.subs.map((s, i) => (
              <div key={s.id} className="rounded-xl border border-line p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-md bg-sun-soft font-en-display text-[12px] font-extrabold text-sun-deep" dir="ltr">
                    {String.fromCharCode(97 + i)}
                  </span>
                  <span className="flex-1 text-[13.5px] font-extrabold text-ink">{s.label}</span>
                  <span className="rounded-full bg-lilac-soft px-3 py-1 text-[11.5px] font-extrabold text-primary-deep">{s.points} علامات</span>
                </div>
                <p dir="ltr" className="mt-2 text-left font-en text-[14px] font-bold text-ink">{s.prompt}</p>
                <div className="mt-2.5 space-y-1.5 text-[13px] font-bold">
                  <p className="text-teal-deep">
                    الإجابة النموذجية: <span dir="ltr" className="font-en">{displayModel(s)}</span>
                  </p>
                  {s.kind === "text" && s.accepted.length > 1 && (
                    <p className="text-inksoft">
                      تُقبل أيضاً: <span dir="ltr" className="font-en">{s.accepted.slice(1).join(" · ")}</span>
                    </p>
                  )}
                  {s.kind === "text" && s.partial && (
                    <p className="text-sun-deep">
                      علامات جزئية: {s.partial.map((r) => `${r.points} ← ${r.note}`).join(" | ")}
                    </p>
                  )}
                  <p className="text-inksoft">الشرح: {s.explanation}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 rounded-lg bg-teal-soft px-3.5 py-2.5 text-[12.5px] font-bold leading-relaxed text-teal-deep">
            <span className="font-extrabold">مرجع المنهاج: </span>{q.reference}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ── Tab 3: attempts ─────────────────────────────────────────────── */

function AttemptsTab({ attempts, setAttempts }: { attempts: StoredAttempt[]; setAttempts: (a: StoredAttempt[]) => void }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  if (attempts.length === 0) {
    return (
      <div className="card p-8 text-center">
        <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-canvas2 text-inksoft"><IconClipboard size={26} /></div>
        <p className="font-display text-lg font-extrabold text-ink">لا توجد محاولات محفوظة بعد</p>
        <p className="mt-1 text-sm font-bold text-inksoft">عندما تسلّم طالبة اختبارها تُحفظ محاولتها هنا تلقائياً على هذا الجهاز.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {attempts.slice().reverse().map((a) => {
        const isOpen = openId === a.id;
        return (
          <div key={a.id} className="card overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 px-5 py-4">
              <button onClick={() => setOpenId(isOpen ? null : a.id)} className="flex min-w-0 flex-1 flex-wrap items-center gap-3 text-right">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lilac-soft font-en-display text-[14px] font-extrabold text-primary">
                  {a.total}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[15.5px] font-extrabold text-ink">{a.name}</span>
                  <span className="block text-[11.5px] font-bold text-inksoft">
                    المحاولة رقم {a.id} · صحيحة {a.counts.full} · جزئية {a.counts.partial} · خاطئة {a.counts.wrong} · غير مجابة {a.counts.empty}
                  </span>
                </span>
                <span className="rounded-full bg-teal-soft px-3 py-1 text-[12.5px] font-extrabold text-teal-deep" dir="ltr">{a.percent}%</span>
                <IconArrowLeft size={16} className={`text-inksoft transition-transform ${isOpen ? "-rotate-90" : "rotate-90"}`} />
              </button>
              {confirmId === a.id ? (
                <span className="flex items-center gap-1.5">
                  <button
                    onClick={() => { setAttempts(deleteAttempt(a.id)); setConfirmId(null); if (openId === a.id) setOpenId(null); }}
                    className="rounded-lg bg-bad px-3 py-1.5 text-[11.5px] font-extrabold text-white"
                  >
                    تأكيد الحذف
                  </button>
                  <button onClick={() => setConfirmId(null)} className="rounded-lg border border-line px-2.5 py-1.5 text-inksoft"><IconX size={13} /></button>
                </span>
              ) : (
                <button
                  onClick={() => setConfirmId(a.id)}
                  aria-label="حذف المحاولة"
                  className="grid h-9 w-9 place-items-center rounded-lg border border-line text-inksoft transition-colors hover:border-blush hover:text-bad"
                >
                  <IconTrash size={16} />
                </button>
              )}
            </div>

            {isOpen && (
              <div className="print-expand border-t border-line px-5 py-4">
                {a.questions.map((q) => (
                  <div key={q.number} className="mb-4 rounded-xl border border-line p-4">
                    <div className="mb-2.5 flex flex-wrap items-center gap-2">
                      <span className="grid h-6.5 w-6.5 place-items-center rounded-md bg-primary font-en-display text-[12.5px] font-extrabold text-white">{q.number}</span>
                      <span className="flex-1 text-[13.5px] font-extrabold text-ink">{q.titleAr}</span>
                      <span className="rounded-full bg-canvas2 px-3 py-1 text-[12px] font-extrabold text-ink" dir="ltr">{q.awarded}/{q.points}</span>
                    </div>
                    <div className="space-y-1.5">
                      {q.subs.map((s, i) => (
                        <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg bg-canvas2/60 px-3 py-2 text-[12.5px] font-bold">
                          <span className="min-w-24 flex-1 text-ink">{s.label}</span>
                          <span className="text-inksoft">إجابتها: <span dir="ltr" className="font-en">{s.given}</span></span>
                          <span className="text-teal-deep">الصحيح: <span dir="ltr" className="font-en">{s.model}</span></span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                            s.status === "full" ? "bg-teal-soft text-teal-deep" : s.status === "partial" ? "bg-sun-soft text-sun-deep" : s.status === "wrong" ? "bg-blush-soft text-[#a4567c]" : "bg-canvas2 text-inksoft"
                          }`}>
                            {STATUS_AR[s.status]} {s.awarded}/{s.points}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ═══ Main ════════════════════════════════════════════════════════ */

export default function TeacherArea({ onBack }: { onBack: () => void }) {
  const [authed, setAuthed] = useState(() => {
    try { return sessionStorage.getItem("g5c-teacher") === "1"; } catch { return false; }
  });
  const [tab, setTab] = useState<Tab>("marks");
  const [attempts, setAttempts] = useState<StoredAttempt[]>(() => loadAttempts());

  const tabList = useMemo(
    () => [
      { id: "marks" as Tab, label: "توزيع العلامات" },
      { id: "key" as Tab, label: "مفتاح الإجابات والحلول" },
      { id: "attempts" as Tab, label: `محاولات الطالبات (${attempts.length})` },
    ],
    [attempts.length],
  );

  if (!authed) return <Gate onUnlock={() => setAuthed(true)} />;

  return (
    <div className="min-h-dvh">
      <header className="no-print sticky top-0 z-20 border-b border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-white"><IconKey size={20} /></span>
          <div className="flex-1">
            <div className="font-display text-[16px] font-extrabold leading-tight text-ink">منطقة المعلم — النموذج C</div>
            <div className="text-[11.5px] font-bold text-inksoft">{TEST_META.gradeAr} · {TEST_META.titleAr}</div>
          </div>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 rounded-xl border-[1.5px] border-line bg-surface px-3.5 py-2 text-xs font-extrabold text-ink transition-all hover:border-lilac hover:text-primary"
          >
            <IconPrinter size={15} />
            طباعة
          </button>
          <button
            onClick={onBack}
            className="rounded-xl bg-primary px-4 py-2 text-xs font-extrabold text-white transition-all hover:bg-primary-deep"
          >
            واجهة الطالبة
          </button>
        </div>
      </header>

      <div className="print-show mx-auto max-w-5xl px-4 pt-6">
        <h1 className="font-display text-xl font-extrabold">
          {TEST_META.titleAr} — {TEST_META.gradeAr} — النموذج {TEST_META.model} · منطقة المعلم
        </h1>
      </div>

      <div className="no-print mx-auto mt-5 w-full max-w-5xl px-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {tabList.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-[13.5px] font-extrabold transition-all ${
                tab === t.id ? "bg-primary text-white shadow-[0_10px_20px_-12px_rgba(115,86,156,0.9)]" : "border border-line bg-surface text-inksoft hover:border-lilac hover:text-primary"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto w-full max-w-5xl px-4 py-6">
        {tab === "marks" && <MarksTab />}
        {tab === "key" && <KeyTab />}
        {tab === "attempts" && <AttemptsTab attempts={attempts} setAttempts={setAttempts} />}
      </main>
    </div>
  );
}
