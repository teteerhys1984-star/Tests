import { useMemo, useState } from "react";
import { QUESTIONS, SOURCE_NOTES, TOTAL_MARKS, TOTAL_PARTS } from "../data/questions";
import type { Part } from "../data/types";
import { loadAttempts } from "../lib/store";
import { Rich } from "../lib/rich";
import { Figure, FIGURE_CAPTIONS } from "./figures";
import { marksWord } from "./QuizScreen";

const TEACHER_PASSWORD = "somer173";
const SESSION_KEY = "teacher:grade-5-math-u1u2-fri:unlocked";

type Tab = "questions" | "coverage" | "attempts" | "print";

const TABS: { id: Tab; label: string }[] = [
  { id: "questions", label: "الأسئلة ومفتاح الإجابة" },
  { id: "coverage", label: "جدول التغطية" },
  { id: "attempts", label: "محاولات الطلاب" },
  { id: "print", label: "نسخة الطباعة" },
];

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
      <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Zm3 4a2 2 0 0 1 1 3.73V19a1 1 0 1 1-2 0v-1.27A2 2 0 0 1 12 14Z" />
    </svg>
  );
}

function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const tryUnlock = () => {
    if (pw === TEACHER_PASSWORD) {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* noop */
      }
      onUnlock();
    } else {
      setError("كلمة المرور غير صحيحة.");
    }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="anim-pop rounded-2xl border border-line bg-card p-8 shadow-sm">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-navy text-gold">
          <LockIcon />
        </div>
        <h1 className="mt-4 text-center font-display text-2xl font-extrabold text-navy">منطقة المعلم</h1>
        <p className="mt-2 text-center text-sm leading-relaxed text-ink2">
          هذه المنطقة منفصلة عن واجهة الطالب وتعرض الحلول الكاملة ومعايير التصحيح وجدول التغطية ومحاولات
          الطلاب.
        </p>
        <label htmlFor="teacher-pw" className="mt-6 block text-sm font-bold text-ink">
          كلمة المرور
        </label>
        <input
          id="teacher-pw"
          type="password"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
          placeholder="••••••••"
          className="num-input mt-2 w-full rounded-xl border border-line bg-cream px-4 py-3 text-base outline-none focus:border-gold"
        />
        {error && <p className="mt-2 text-sm font-bold text-wrong">{error}</p>}
        <button
          onClick={tryUnlock}
          className="mt-4 w-full rounded-xl bg-navy px-6 py-3 font-display text-base font-bold text-cream transition-colors hover:bg-navy2"
        >
          دخول
        </button>
        <p className="mt-4 rounded-lg bg-cream2 p-3 text-xs leading-relaxed text-ink2">
          تنبيه أمني: كلمة المرور المخزنة داخل الكود حاجز واجهة فقط، وليست حماية خادمية حقيقية ولا تشفيراً
          آمناً — الاستضافة الثابتة لا توفر مصادقة حقيقية.
        </p>
      </div>
    </div>
  );
}

/* ───────────── تبويب الأسئلة والحلول ───────────── */

function PartKey({ part }: { part: Part }) {
  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-navy font-display text-xs font-bold text-cream">
          {part.label}
        </span>
        <span className="text-sm font-bold text-navy">{part.skill}</span>
        <span className="ms-auto rounded-md bg-cream2 px-2 py-0.5 text-[11px] font-bold text-ink2">
          {marksWord(part.marks)}
        </span>
      </div>
      <p className="mt-2 text-[15px] font-medium leading-relaxed">
        <Rich text={part.prompt} />
      </p>

      {part.kind === "mcq" ? (
        <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {(part.options ?? []).map((o) => (
            <li
              key={o.key}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                o.correct ? "border-sage bg-sage/10" : "border-line bg-cream2/40"
              }`}
            >
              <span dir="ltr" className="num-input grid h-6 w-6 shrink-0 place-items-center rounded bg-navy text-xs font-bold text-cream">
                {o.key}
              </span>
              <span className="flex-1">
                <Rich text={o.text} />
              </span>
              {o.correct && <span className="text-xs font-bold text-sage">✓ صحيحة</span>}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          {(part.fields ?? []).map((f) => (
            <span key={f.key} className="rounded-lg border border-sage bg-sage/10 px-3 py-1.5 text-sm">
              <b className="text-ink2">{f.label ?? "الإجابة"}:</b>{" "}
              <span className="num-input font-bold text-navy">{f.accept.join(" أو ")}</span>
            </span>
          ))}
        </div>
      )}

      {(part.partials?.length ?? 0) > 0 && (
        <ul className="mt-2 space-y-1">
          {(part.partials ?? []).map((p, i) => (
            <li key={i} className="rounded-lg border border-gold/50 bg-goldlight/50 px-3 py-1.5 text-xs leading-relaxed text-navy">
              <b>علامة جزئية ({p.award}):</b> عند الإجابة{" "}
              <span className="num-input font-bold">{Object.values(p.values).join(" / ")}</span> — {p.note}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-2.5 text-sm">
        <b className="text-navy">الإجابة النموذجية: </b>
        <Rich text={part.answerText} />
      </p>
      <ol className="mt-1.5 list-decimal space-y-0.5 pr-5 text-sm leading-relaxed text-ink">
        {part.solution.map((s, i) => (
          <li key={i}>
            <Rich text={s} />
          </li>
        ))}
      </ol>
      <p className="mt-1.5 rounded-lg bg-sage/10 p-2 text-sm">
        <b className="text-sage">القاعدة: </b>
        <Rich text={part.rule} />
      </p>
      <p className="mt-1 text-sm text-ink2">
        <b className="text-navy">التحقق: </b>
        <Rich text={part.verify} />
      </p>
      <p className="mt-2 border-t border-line pt-2 text-[11px] font-bold text-ink2">
        التغطية: الوحدة {part.coverage.unit} — الدرس {part.coverage.lesson} ({part.coverage.lessonTitle}) —
        ص {part.coverage.pages} — {part.coverage.sourceFile}
      </p>
    </div>
  );
}

function QuestionsTab() {
  return (
    <div className="space-y-6">
      {QUESTIONS.map((q) => (
        <section key={q.id} className="rounded-2xl border border-line bg-cream2/50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3 border-b border-line pb-3">
            <span className="num-input grid h-8 w-8 place-items-center rounded-lg bg-navy font-display text-sm font-bold text-cream">
              {q.id}
            </span>
            <h3 className="font-display text-lg font-extrabold text-navy">السؤال {q.ordinal}</h3>
            <span className="text-sm text-ink2">— {q.topic}</span>
            <span className="ms-auto rounded-full bg-goldlight px-3 py-1 text-xs font-bold text-navy">
              {q.parts.reduce((s, p) => s + p.marks, 0)} علامات
            </span>
          </div>
          {q.intro && (
            <p className="mt-3 rounded-xl border border-gold/40 bg-goldlight/30 p-3 text-sm leading-relaxed">
              <Rich text={q.intro} />
            </p>
          )}
          {q.figure && (
            <p className="mt-2 text-xs font-bold text-ink2">
              الشكل المرفق: {FIGURE_CAPTIONS[q.figure]}
            </p>
          )}
          <div className="mt-3 space-y-3">
            {q.parts.map((p) => (
              <PartKey key={p.id} part={p} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ───────────── تبويب التغطية ───────────── */

function CoverageTab() {
  const lessonsCovered = useMemo(() => {
    const map = new Map<string, { unit: number; lesson: number; title: string; pages: string; parts: number; marks: number }>();
    for (const q of QUESTIONS)
      for (const p of q.parts) {
        const key = `${p.coverage.unit}-${p.coverage.lesson}`;
        const cur = map.get(key) ?? {
          unit: p.coverage.unit,
          lesson: p.coverage.lesson,
          title: p.coverage.lessonTitle,
          pages: p.coverage.pages,
          parts: 0,
          marks: 0,
        };
        cur.parts += 1;
        cur.marks += p.marks;
        map.set(key, cur);
      }
    return [...map.values()].sort((a, b) => a.unit - b.unit || a.lesson - b.lesson);
  }, []);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-card p-4 sm:p-5">
        <h3 className="font-display text-lg font-extrabold text-navy">
          جدول تغطية الفروع (سؤال / فرع ← وحدة / درس / صفحة / مصدر)
        </h3>
        <p className="mt-1 text-xs text-ink2">هذا الجدول داخلي ولا يُعرض للطالب إطلاقاً.</p>
        <div className="thin-scroll mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="bg-navy text-cream">
                <th className="px-3 py-2 text-right font-bold">السؤال</th>
                <th className="px-3 py-2 text-right font-bold">الفرع</th>
                <th className="px-3 py-2 text-right font-bold">المهارة</th>
                <th className="px-3 py-2 text-right font-bold">الوحدة</th>
                <th className="px-3 py-2 text-right font-bold">الدرس</th>
                <th className="px-3 py-2 text-right font-bold">الصفحات</th>
                <th className="px-3 py-2 text-right font-bold">العلامة</th>
              </tr>
            </thead>
            <tbody>
              {QUESTIONS.flatMap((q) =>
                q.parts.map((p) => (
                  <tr key={p.id} className="border-b border-line odd:bg-cream2/40">
                    <td className="num-input px-3 py-1.5">{q.id}</td>
                    <td className="px-3 py-1.5 font-bold">{p.label}</td>
                    <td className="px-3 py-1.5 text-ink2">{p.skill}</td>
                    <td className="num-input px-3 py-1.5">{p.coverage.unit}</td>
                    <td className="px-3 py-1.5">
                      الدرس {p.coverage.lesson} — {p.coverage.lessonTitle}
                    </td>
                    <td className="num-input px-3 py-1.5">{p.coverage.pages}</td>
                    <td className="num-input px-3 py-1.5 font-bold text-gold">{p.marks}</td>
                  </tr>
                )),
              )}
              <tr className="bg-goldlight font-bold text-navy">
                <td colSpan={6} className="px-3 py-2">المجموع الكلي — {TOTAL_PARTS} فرعاً في 15 سؤالاً</td>
                <td className="num-input px-3 py-2">{TOTAL_MARKS}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-card p-4 sm:p-5">
        <h3 className="font-display text-lg font-extrabold text-navy">تغطية الدروس الستة عشر</h3>
        <div className="thin-scroll mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="bg-cream2 text-navy">
                <th className="px-3 py-2 text-right font-bold">الوحدة</th>
                <th className="px-3 py-2 text-right font-bold">الدرس</th>
                <th className="px-3 py-2 text-right font-bold">العنوان</th>
                <th className="px-3 py-2 text-right font-bold">الصفحات</th>
                <th className="px-3 py-2 text-right font-bold">الفروع</th>
                <th className="px-3 py-2 text-right font-bold">العلامات</th>
              </tr>
            </thead>
            <tbody>
              {lessonsCovered.map((l) => (
                <tr key={`${l.unit}-${l.lesson}`} className="border-b border-line">
                  <td className="num-input px-3 py-1.5">{l.unit}</td>
                  <td className="num-input px-3 py-1.5">{l.lesson}</td>
                  <td className="px-3 py-1.5">{l.title}</td>
                  <td className="num-input px-3 py-1.5">{l.pages}</td>
                  <td className="num-input px-3 py-1.5">{l.parts}</td>
                  <td className="num-input px-3 py-1.5 font-bold text-gold">{l.marks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs font-bold text-sage">
          ✓ الدروس الستة عشر (الوحدة الأولى 1–8 والوحدة الثانية 1–8) مغطاة بفرع واحد على الأقل بمهارة فعلية.
          لا يوجد أي درس من الوحدة الثانية بعد الدرس الثامن (المستطيل والمربع مستبعدان).
        </p>
      </section>

      <section className="rounded-2xl border border-gold/50 bg-goldlight/40 p-4 sm:p-5">
        <h3 className="font-display text-base font-extrabold text-navy">ملاحظات فحص المستودع (فروقات موثّقة)</h3>
        <ul className="mt-2 list-disc space-y-2 pr-5 text-sm leading-relaxed text-ink">
          {SOURCE_NOTES.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ───────────── تبويب المحاولات ───────────── */

function AttemptsTab() {
  const attempts = loadAttempts();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="rounded-2xl border border-line bg-card p-4 sm:p-5">
      <h3 className="font-display text-lg font-extrabold text-navy">محاولات الطلاب المحفوظة محلياً</h3>
      <p className="mt-1 text-xs text-ink2">
        تُحفظ محاولة عند كل تسليم على هذا الجهاز (localStorage). لا تُعرض أوقات المحاولات المحفوظة هنا؛ تُستخدم أوقات البداية والتسليم في التقرير.
      </p>
      {attempts.length === 0 ? (
        <p className="mt-4 rounded-xl bg-cream2 p-6 text-center text-sm font-bold text-ink2">
          لا توجد محاولات محفوظة بعد — ستظهر هنا بعد تسليم الطلاب للاختبار.
        </p>
      ) : (
        <div className="thin-scroll mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="bg-navy text-cream">
                <th className="px-3 py-2 text-right font-bold">#</th>
                <th className="px-3 py-2 text-right font-bold">اسم الطالب</th>
                <th className="px-3 py-2 text-right font-bold">العلامة</th>
                <th className="px-3 py-2 text-right font-bold">النسبة</th>
                <th className="px-3 py-2 text-right font-bold">صحيحة</th>
                <th className="px-3 py-2 text-right font-bold">جزئية</th>
                <th className="px-3 py-2 text-right font-bold">خاطئة</th>
                <th className="px-3 py-2 text-right font-bold">فارغة</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a, i) => (
                <tr key={i} className="border-b border-line odd:bg-cream2/40">
                  <td className="num-input px-3 py-1.5">{i + 1}</td>
                  <td className="px-3 py-1.5 font-bold text-navy">
                    <button onClick={() => setOpen(open === i ? null : i)} className="hover:underline">
                      {a.name} {open === i ? "▴" : "▾"}
                    </button>
                    {open === i && (
                      <span className="mt-2 block rounded-lg bg-card p-2 text-xs font-normal text-ink2">
                        {a.perQuestion
                          .map((r) => `س${r.q}: ${r.earned}/${r.marks}`)
                          .join(" · ")}
                      </span>
                    )}
                  </td>
                  <td className="num-input px-3 py-1.5 font-bold text-gold">{a.score}/100</td>
                  <td className="num-input px-3 py-1.5">{a.score}%</td>
                  <td className="num-input px-3 py-1.5 text-sage">{a.correct}</td>
                  <td className="num-input px-3 py-1.5 text-navy">{a.partial}</td>
                  <td className="num-input px-3 py-1.5 text-wrong">{a.wrong}</td>
                  <td className="num-input px-3 py-1.5 text-ink2">{a.blank}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ───────────── تبويب الطباعة: ورقة الاختبار + مفتاح الإجابة ───────────── */

function PrintTab() {
  return (
    <div className="space-y-8">
      <div className="no-print flex justify-end">
        <button
          onClick={() => window.print()}
          className="rounded-xl bg-navy px-6 py-3 font-display text-sm font-bold text-cream transition-colors hover:bg-navy2"
        >
          طباعة ورقة الاختبار ومفتاح الإجابة
        </button>
      </div>

      <section className="print-sheet rounded-2xl border border-line bg-white p-6 sm:p-8">
        <header className="border-b-2 border-navy pb-4 text-center">
          <p className="font-display text-xl font-extrabold text-navy">اختبار الرياضيات — الصف الخامس الأساسي</p>
          <p className="mt-1 text-sm text-ink2">15 سؤالاً بفروع متعددة — العلامة النهائية: 100</p>
          <p className="mt-3 text-sm">اسم الطالب: ............................................</p>
        </header>

        <ol className="mt-6 space-y-6">
          {QUESTIONS.map((q) => (
            <li key={q.id} className="print-avoid-break">
              <h3 className="font-display text-base font-extrabold text-navy">
                السؤال {q.ordinal}{" "}
                <span className="text-xs font-bold text-ink2">({q.parts.reduce((s, p) => s + p.marks, 0)} علامات)</span>
              </h3>
              {q.intro && (
                <p className="mt-2 text-sm leading-relaxed">
                  <Rich text={q.intro} />
                </p>
              )}
              {q.figure && <Figure id={q.figure} withCaption={false} />}
              <ol className="mt-2 space-y-3">
                {q.parts.map((p) => (
                  <li key={p.id} className="print-avoid-break">
                    <p className="text-sm font-medium leading-relaxed">
                      <b>({p.label})</b> <Rich text={p.prompt} />{" "}
                      <span className="text-xs text-ink2">[{marksWord(p.marks)}]</span>
                    </p>
                    {p.figure && <Figure id={p.figure} withCaption={false} />}
                    {p.kind === "mcq" ? (
                      <ul className="mt-1 grid grid-cols-2 gap-1 text-sm">
                        {(p.options ?? []).map((o) => (
                          <li key={o.key}>
                            <span dir="ltr" className="num-input font-bold">{o.key})</span>{" "}
                            <Rich text={o.text} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-sm text-ink2">
                        الإجابة: <span className="num-input">............</span>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
      </section>

      <section className="print-sheet rounded-2xl border border-line bg-white p-6 sm:p-8">
        <header className="border-b-2 border-sage pb-3">
          <h2 className="font-display text-xl font-extrabold text-navy">مفتاح الإجابة الكامل (للمعلم)</h2>
        </header>
        <div className="mt-4 space-y-4">
          {QUESTIONS.map((q) => (
            <div key={q.id} className="print-avoid-break rounded-xl border border-line p-3">
              <h3 className="font-display text-sm font-extrabold text-navy">
                السؤال {q.ordinal} — {q.topic}
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm leading-relaxed">
                {q.parts.map((p) => (
                  <li key={p.id}>
                    <b>({p.label})</b> <Rich text={p.answerText} />{" "}
                    <span className="text-xs text-ink2">
                      [{p.marks}/{p.marks}] — {richSolution(p)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function richSolution(p: Part): string {
  return p.solution[0]
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\^\{?\\circ\}?/g, "°")
    .replace(/\\circ/g, "°")
    .replace(/\\ldots/g, "…")
    .replace(/\\[;,]/g, "")
    .replace(/\{,\}/g, ",")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/[{}]/g, "");
}

/* ───────────── المنطقة الرئيسية ───────────── */

export function TeacherArea({ onExit }: { onExit: () => void }) {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [tab, setTab] = useState<Tab>("questions");

  if (!unlocked) {
    return (
      <div className="min-h-screen">
        <div className="mx-auto flex max-w-5xl justify-start px-4 pt-6">
          <button onClick={onExit} className="rounded-lg border border-line bg-card px-4 py-2 text-sm font-bold text-ink2 hover:border-navy2 hover:text-navy">
            → العودة إلى واجهة الطالب
          </button>
        </div>
        <Gate onUnlock={() => setUnlocked(true)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-20 border-b-4 border-gold bg-navy text-cream">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3">
          <h1 className="font-display text-lg font-extrabold">منطقة المعلم</h1>
          <span className="rounded-full bg-goldlight px-3 py-0.5 text-xs font-bold text-navy">
            مفتاح الإجابة مرئي هنا فقط — لا يظهر للطالب قبل التسليم
          </span>
          <button onClick={onExit} className="ms-auto rounded-lg border border-cream/30 px-4 py-1.5 text-sm font-bold transition-colors hover:border-gold hover:text-gold">
            واجهة الطالب ←
          </button>
        </div>
      </header>

      <nav className="no-print mx-auto flex max-w-5xl gap-1.5 overflow-x-auto px-4 py-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-xl px-4 py-2 font-display text-sm font-bold transition-colors ${
              tab === t.id ? "bg-navy text-cream" : "border border-line bg-card text-ink2 hover:border-navy2 hover:text-navy"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="mx-auto max-w-5xl px-4 pb-12">
        <p className="no-print mb-4 rounded-xl border border-gold/50 bg-goldlight/40 p-3 text-xs leading-relaxed text-navy">
          تنبيه أمني: هذه البوابة حاجز واجهة محلي فقط (كلمة المرور في الكود المصدري) ولا توفر حماية خادمية
          حقيقية. البيانات ومحاولات الطلاب محفوظة في localStorage على جهاز المتصفح.
        </p>
        {tab === "questions" && <QuestionsTab />}
        {tab === "coverage" && <CoverageTab />}
        {tab === "attempts" && <AttemptsTab />}
        {tab === "print" && <PrintTab />}
      </main>
    </div>
  );
}
