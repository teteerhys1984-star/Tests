import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  OPTION_LETTERS,
  ORDINALS,
  QUESTIONS,
  QUIZ_META,
  QUIZ_VALIDATION_ERRORS,
  TOTAL_POINTS,
  TYPE_LABELS,
  type SubPart,
} from "../data/quiz";
import { TEACHER_PASSWORD } from "../config";
import type { AttemptRecord } from "../lib/storage";
import { isTeacherAuthed, setTeacherAuthed } from "../lib/storage";
import { resendPending } from "../lib/submit";
import { SubDetailRow } from "./ResultsScreen";
import {
  IconAlert,
  IconBook,
  IconCheck,
  IconChevronBack,
  IconInfo,
  IconList,
  IconLock,
  IconLogout,
  IconPrint,
  IconTrash,
  IconUsers,
} from "./icons";

const PASSWORD = TEACHER_PASSWORD;

interface Props {
  attempts: AttemptRecord[];
  onDeleteAttempt: (index: number) => void;
  onClearAttempts: () => void;
  onPrint: (withAnswers: boolean) => void;
  onBack: () => void;
}

type Tab = "questions" | "marks" | "attempts";

export function TeacherScreen({ attempts, onDeleteAttempt, onClearAttempts, onPrint, onBack }: Props) {
  const [authed, setAuthed] = useState(isTeacherAuthed());

  if (!authed) {
    return (
      <TeacherLogin
        onSuccess={() => {
          setTeacherAuthed(true);
          setAuthed(true);
        }}
        onBack={onBack}
      />
    );
  }

  return (
    <TeacherDashboard
      attempts={attempts}
      onDeleteAttempt={onDeleteAttempt}
      onClearAttempts={onClearAttempts}
      onPrint={onPrint}
      onBack={() => {
        setTeacherAuthed(false);
        setAuthed(false);
        onBack();
      }}
    />
  );
}

/* ───────────────────────── تسجيل الدخول ───────────────────────── */

function TeacherLogin({ onSuccess, onBack }: { onSuccess: () => void; onBack: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pw === PASSWORD) {
      onSuccess();
    } else {
      setError(true);
      setTimeout(() => setError(false), 600);
    }
  };

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-16">
      <form
        onSubmit={submit}
        className={`anim-rise rounded-2xl bg-card p-7 shadow-card ring-1 ring-line sm:p-9 ${error ? "anim-shake" : ""}`}
      >
        <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-primary text-3xl text-white shadow-pop">
          <IconLock />
        </span>
        <h1 className="mb-1 text-center font-display text-2xl font-extrabold text-primary">منطقة المعلم</h1>
        <p className="mb-6 text-center text-sm text-muted">هذه المنطقة خاصة بالمعلم فقط: الحلول، ومعايير التصحيح، ومحاولات الطلاب.</p>

        <label htmlFor="teacher-pw" className="mb-1.5 block text-sm font-bold text-ink">
          كلمة المرور
        </label>
        <input
          id="teacher-pw"
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="••••••••"
          autoFocus
          className={`w-full rounded-xl border bg-canvas px-4 py-3 text-center text-lg tracking-widest text-ink transition focus:bg-card focus:outline-none focus:ring-2 ${
            error ? "border-danger/60 ring-2 ring-danger/20" : "border-line focus:ring-accent/50"
          }`}
        />
        {error && <p className="mt-2 text-center text-xs font-bold text-danger">كلمة المرور غير صحيحة، حاول مجدداً</p>}

        <button
          type="submit"
          className="mt-5 w-full rounded-xl bg-primary py-3 font-display text-base font-bold text-white shadow-card transition hover:bg-primary-deep"
        >
          دخول
        </button>
        <button type="button" onClick={onBack} className="mt-3 w-full py-2 text-sm font-semibold text-muted transition hover:text-primary">
          ← العودة إلى واجهة الطالب
        </button>

        <p className="mt-5 flex items-start gap-2 rounded-lg bg-canvas p-3 text-[11px] leading-5 text-muted ring-1 ring-line">
          <IconInfo className="mt-0.5 shrink-0 text-sm text-secondary" />
          <span>
            كلمة المرور هنا حاجز واجهة فقط لأن التطبيق ثابت (HTML/JS) ولا توجد حماية خادمية أو تشفير فعلي. كلمة المرور
            الافتراضية: <code className="rounded bg-card px-1 font-bold text-primary">somer173</code>
          </span>
        </p>
      </form>
    </main>
  );
}

/* ───────────────────────── لوحة المعلم ───────────────────────── */

function TeacherDashboard({
  attempts,
  onDeleteAttempt,
  onClearAttempts,
  onPrint,
  onBack,
}: Props) {
  const [tab, setTab] = useState<Tab>("questions");
  const [confirmClear, setConfirmClear] = useState(false);

  const totalOfAttempts = useMemo(
    () => attempts.reduce((s, a) => s + (a.result?.total ?? 0), 0),
    [attempts]
  );

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "questions", label: "الأسئلة والحلول", icon: <IconBook className="text-base" /> },
    { id: "marks", label: "توزيع العلامات", icon: <IconList className="text-base" /> },
    { id: "attempts", label: `محاولات الطلاب (${attempts.length})`, icon: <IconUsers className="text-base" /> },
  ];

  return (
    <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 pt-6 sm:px-6">
      <header className="anim-rise mb-5 flex flex-wrap items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-primary text-2xl text-white shadow-card">
          <IconLock />
        </span>
        <div className="me-auto">
          <h1 className="font-display text-2xl font-extrabold text-primary">منطقة المعلم</h1>
          <p className="text-xs text-muted">
            {QUIZ_META.unit} — {QUIZ_META.lesson} · المصدر: {QUIZ_META.sourceFile}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onPrint(false)}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-3.5 py-2 text-xs font-bold text-ink transition hover:border-secondary/50 hover:text-primary"
          >
            <IconPrint className="text-base" /> طباعة الأسئلة
          </button>
          <button
            onClick={() => onPrint(true)}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-3.5 py-2 text-xs font-bold text-ink transition hover:border-secondary/50 hover:text-primary"
          >
            <IconPrint className="text-base" /> طباعة مع الحلول
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-3.5 py-2 text-xs font-bold text-muted transition hover:border-danger/40 hover:text-danger"
          >
            <IconLogout className="text-base" /> خروج
          </button>
        </div>
      </header>

      <nav className="anim-rise anim-rise-1 mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === t.id
                ? "bg-primary text-white shadow-pop"
                : "bg-card text-muted ring-1 ring-line hover:text-primary hover:ring-secondary/40"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "questions" && <QuestionsBank />}
      {tab === "marks" && <MarksTable />}
      {tab === "attempts" && (
        <AttemptsList
          attempts={attempts}
          onDeleteAttempt={onDeleteAttempt}
          confirmClear={confirmClear}
          setConfirmClear={setConfirmClear}
          onClearAttempts={onClearAttempts}
          totalOfAttempts={totalOfAttempts}
        />
      )}
    </main>
  );
}

/* ───────────────────────── بنك الأسئلة والحلول ───────────────────────── */

function QuestionsBank() {
  return (
    <div className="space-y-5 pb-8">
      {QUESTIONS.map((q, qi) => (
        <section key={q.id} className="anim-rise overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-line">
          <div className="flex flex-wrap items-center gap-2 border-b border-line bg-canvas/60 p-4 sm:p-5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary font-display text-sm font-extrabold text-white">
              {qi + 1}
            </span>
            <h2 className="me-auto font-display text-lg font-extrabold text-ink">
              السؤال {ORDINALS[qi]}: {q.title}
            </h2>
            <span className="rounded-full bg-secondary-soft px-3 py-1 text-xs font-bold text-primary">{q.axis}</span>
            <span className="rounded-full bg-accent-soft px-3 py-1 font-display text-xs font-extrabold text-accent-deep">
              {q.subParts.reduce((s, p) => s + p.points, 0)} علامة
            </span>
          </div>
          {q.intro && <p className="border-b border-line bg-canvas/40 px-5 py-3 text-sm italic text-muted">{q.intro}</p>}
          <div className="space-y-4 p-4 sm:p-5">
            {q.subParts.map((s) => (
              <TeacherSubPart key={s.id} s={s} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function TeacherSubPart({ s }: { s: SubPart }) {
  return (
    <div className="rounded-xl border border-line bg-canvas/50 p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-primary/10 px-2.5 py-1 font-display text-xs font-bold text-primary">
          الفرع ({s.letter})
        </span>
        <span className="rounded-lg bg-card px-2.5 py-1 text-[11px] font-semibold text-muted ring-1 ring-line">
          {TYPE_LABELS[s.type]}
        </span>
        <span className="ms-auto rounded-lg bg-accent-soft px-2.5 py-1 font-display text-xs font-extrabold text-accent-deep">
          {s.points} علامات
        </span>
      </div>

      <p className="mb-3 text-sm font-bold leading-7 text-ink">{s.prompt}</p>

      {s.type === "mcq" && (
        <ul className="mb-3 space-y-1.5">
          {s.options?.map((o, i) => (
            <li
              key={i}
              className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-sm leading-6 ${
                i === s.correctIndex
                  ? "border-helper/50 bg-helper-soft/70 font-semibold text-ink"
                  : "border-line bg-card text-ink/75"
              }`}
            >
              <span
                className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-extrabold ${
                  i === s.correctIndex ? "bg-helper-deep text-white" : "bg-canvas text-muted ring-1 ring-line"
                }`}
              >
                {OPTION_LETTERS[i]}
              </span>
              <span className="flex-1">{o}</span>
              {i === s.correctIndex && <IconCheck className="mt-1 shrink-0 text-base text-helper-deep" />}
            </li>
          ))}
        </ul>
      )}

      {s.type === "match" && (
        <div className="mb-3 space-y-1.5">
          {s.left?.map((l, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-card p-2.5 text-sm">
              <span className="rounded-md bg-primary px-2.5 py-1 font-bold text-white">{l}</span>
              <span className="text-muted">⟵</span>
              <span className="font-semibold text-ink">{s.right?.[(s.pairs ?? [])[i]]}</span>
              <span className="ms-auto text-[11px] font-bold text-helper-deep">
                {s.points / (s.left?.length ?? 1)} علامات
              </span>
            </div>
          ))}
        </div>
      )}

      {s.type === "order" && (
        <ol className="mb-3 space-y-1.5">
          {s.correctOrder?.map((idx, pos) => (
            <li key={pos} className="flex items-start gap-2.5 rounded-lg border border-line bg-card p-2.5 text-sm leading-6">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-helper-deep text-[10px] font-extrabold text-white">
                {pos + 1}
              </span>
              <span className="text-ink">{s.items?.[idx]}</span>
              <span className="ms-auto shrink-0 text-[11px] font-bold text-helper-deep">
                {s.points / (s.items?.length ?? 1)} علامات
              </span>
            </li>
          ))}
        </ol>
      )}

      {s.type === "classify" && (
        <div className="mb-3 space-y-1.5">
          {s.items?.map((it, i) => (
            <div key={i} className="rounded-lg border border-line bg-card p-2.5 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-ink">{it}</span>
                <span className="text-muted">⟵</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white ${
                    (s.correctCategory?.[i] ?? 0) === 0 ? "bg-primary" : "bg-helper-deep"
                  }`}
                >
                  {s.categories?.[s.correctCategory?.[i] ?? 0]}
                </span>
                <span className="ms-auto text-[11px] font-bold text-helper-deep">
                  {s.points / (s.items?.length ?? 1)} علامات
                </span>
              </div>
              {s.itemNotes?.[i] && <p className="mt-1.5 text-xs leading-6 text-muted">التعليل: {s.itemNotes[i]}</p>}
            </div>
          ))}
        </div>
      )}

      {s.type === "text" && (
        <div className="mb-3 space-y-2.5">
          <div className="rounded-lg border border-helper/40 bg-helper-soft/60 p-3">
            <p className="mb-1 text-[11px] font-bold text-helper-deep">الإجابة النموذجية المقترحة</p>
            <p className="text-sm leading-7 text-ink">{s.modelAnswer}</p>
          </div>
          <div className="rounded-lg border border-line bg-card p-3">
            <p className="mb-1.5 text-[11px] font-bold text-muted">معايير التصحيح المرنة (علامات جزئية)</p>
            <ul className="space-y-1">
              {s.criteria?.map((c) => (
                <li key={c.id} className="flex flex-wrap items-start gap-1.5 text-sm leading-6 text-ink/85">
                  <IconCheck className="mt-1 shrink-0 text-sm text-helper-deep" />
                  <span className="flex-1">
                    {c.label} <strong className="text-xs text-accent-deep">({c.points} علامات)</strong>
                    {c.keywords && (
                      <span className="mt-0.5 block text-[11px] text-muted">
                        كلمات مفتاحية مقبولة: {c.keywords.join("، ")}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            {s.gradingNote && <p className="mt-2 border-t border-line pt-2 text-xs leading-6 text-muted">{s.gradingNote}</p>}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-secondary/25 bg-secondary-soft/60 p-3">
        <p className="mb-1 text-[11px] font-bold text-primary">التفسير والحل التفصيلي</p>
        <p className="text-sm leading-7 text-ink/90">{s.explanation}</p>
      </div>

      <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted">
        <IconInfo className="text-sm text-secondary" />
        <span>
          المرجع: {s.source.unit} · {s.source.lesson} · القسم: {s.source.section} · ملف المصدر:{" "}
          <code className="rounded bg-canvas px-1 font-bold text-primary" dir="ltr">
            {s.source.file}
          </code>
        </span>
      </p>
    </div>
  );
}

/* ───────────────────────── جدول توزيع العلامات ───────────────────────── */

function MarksTable() {
  return (
    <div className="anim-rise pb-8">
      <div className="overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-line">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line bg-canvas/70 text-start">
              <th className="p-3.5 text-start font-display text-xs font-extrabold text-primary">السؤال</th>
              <th className="p-3.5 text-start font-display text-xs font-extrabold text-primary">الفروع</th>
              <th className="p-3.5 text-start font-display text-xs font-extrabold text-primary">النوع</th>
              <th className="p-3.5 text-center font-display text-xs font-extrabold text-primary">العلامة</th>
            </tr>
          </thead>
          <tbody>
            {QUESTIONS.map((q, qi) =>
              q.subParts.map((s, si) => (
                <tr key={s.id} className="border-b border-line/70 transition hover:bg-canvas/50">
                  {si === 0 && (
                    <td className="p-3.5 align-top font-bold text-ink" rowSpan={q.subParts.length}>
                      <span className="block">س{qi + 1} · {q.title}</span>
                      <span className="text-[11px] font-normal text-muted">{q.axis}</span>
                    </td>
                  )}
                  <td className="p-3.5 text-ink/85">({s.letter}) {s.prompt.slice(0, 52)}…</td>
                  <td className="p-3.5">
                    <span className="rounded-full bg-secondary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary">
                      {TYPE_LABELS[s.type]}
                    </span>
                  </td>
                  <td className="p-3.5 text-center font-display font-extrabold text-accent-deep">{s.points}</td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-canvas/70">
              <td className="p-3.5 font-display font-extrabold text-ink" colSpan={3}>
                المجموع الكلي
              </td>
              <td className="p-3.5 text-center font-display text-lg font-extrabold text-primary">{TOTAL_POINTS}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div
        className={`mt-4 flex items-start gap-3 rounded-xl border p-4 text-sm leading-6 ${
          QUIZ_VALIDATION_ERRORS.length === 0
            ? "border-helper/40 bg-helper-soft/70 text-helper-deep"
            : "border-danger/40 bg-danger-soft text-danger"
        }`}
      >
        {QUIZ_VALIDATION_ERRORS.length === 0 ? (
          <>
            <IconCheck className="mt-0.5 shrink-0 text-lg" />
            <p>
              <strong>التحقق البرمجي ناجح:</strong> مجموع علامات الفروع والأسئلة يساوي{" "}
              <strong className="font-display">{TOTAL_POINTS}</strong> تماماً، وجميع العلامات الجزئية قابلة للقسمة على
              عدد العناصر، ومجموع معايير التصحيح الكتابي يطابق علامة كل فرع.
            </p>
          </>
        ) : (
          <>
            <IconAlert className="mt-0.5 shrink-0 text-lg" />
            <div>
              <p className="font-bold">أخطاء في توزيع العلامات:</p>
              <ul className="list-inside list-disc">
                {QUIZ_VALIDATION_ERRORS.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── محاولات الطلاب ───────────────────────── */

function AttemptsList({
  attempts,
  onDeleteAttempt,
  confirmClear,
  setConfirmClear,
  onClearAttempts,
  totalOfAttempts,
}: {
  attempts: AttemptRecord[];
  onDeleteAttempt: (index: number) => void;
  confirmClear: boolean;
  setConfirmClear: (v: boolean) => void;
  onClearAttempts: () => void;
  totalOfAttempts: number;
}) {
  const [expanded, setExpanded] = useState<number>(-1);

  if (attempts.length === 0) {
    return (
      <div className="anim-rise rounded-2xl bg-card p-12 text-center shadow-card ring-1 ring-line">
        <span className="mx-auto mb-4 grid size-16 place-items-center rounded-full bg-secondary-soft text-3xl text-secondary">
          <IconUsers />
        </span>
        <h2 className="mb-1 font-display text-xl font-extrabold text-ink">لا توجد محاولات محفوظة بعد</h2>
        <p className="text-sm text-muted">عندما يسلّم الطلاب اختباراتكم على هذا الجهاز، ستظهر نتائجهم ومحاولاتهم هنا.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="anim-rise flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card p-4 shadow-card ring-1 ring-line">
        <p className="text-sm text-muted">
          عدد المحاولات: <strong className="font-display text-primary">{attempts.length}</strong> · متوسط العلامات:{" "}
          <strong className="font-display text-primary">
            {attempts.length ? Math.round(totalOfAttempts / attempts.length) : 0}
          </strong>
        </p>
        {confirmClear ? (
          <span className="flex items-center gap-2">
            <span className="text-xs font-bold text-danger">حذف جميع المحاولات نهائياً؟</span>
            <button
              onClick={() => {
                onClearAttempts();
                setConfirmClear(false);
              }}
              className="rounded-lg bg-danger px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-110"
            >
              نعم، احذف
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              className="rounded-lg border border-line px-3 py-1.5 text-xs font-bold text-muted transition hover:text-ink"
            >
              إلغاء
            </button>
          </span>
        ) : (
          <button
            onClick={() => setConfirmClear(true)}
            className="flex items-center gap-1.5 rounded-lg border border-danger/30 px-3.5 py-2 text-xs font-bold text-danger transition hover:bg-danger-soft"
          >
            <IconTrash className="text-sm" /> مسح كل المحاولات
          </button>
        )}
      </div>

      {attempts.map((a, i) => {
        const r = a.result;
        const isOpen = expanded === i;
        return (
          <div key={i} className="anim-rise overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-line">
            <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary-soft font-display text-lg font-extrabold text-primary">
                {a.studentName.trim().charAt(0) || "؟"}
              </span>
              <div className="me-auto min-w-0">
                <p className="truncate font-display text-base font-extrabold text-ink">{a.studentName}</p>
                <p className="text-[11px] text-muted">
                  صحيحة {r?.counts.full ?? 0} · جزئية {r?.counts.partial ?? 0} · خاطئة {r?.counts.wrong ?? 0} · بدون إجابة{" "}
                  {r?.counts.empty ?? 0}
                </p>
              </div>
              <span className="rounded-full bg-accent-soft px-3 py-1.5 font-display text-sm font-extrabold text-accent-deep">
                {r?.total ?? 0} / 100 · {r?.percent ?? 0}%
              </span>
              <ResendButton attemptId={a.attemptId} />
              <button
                onClick={() => setExpanded(isOpen ? -1 : i)}
                className="rounded-lg border border-line px-3.5 py-2 text-xs font-bold text-primary transition hover:border-secondary/50 hover:bg-secondary-soft"
              >
                {isOpen ? "إخفاء التفاصيل" : "مراجعة الإجابات"}
              </button>
              <button
                onClick={() => onDeleteAttempt(i)}
                className="grid size-9 place-items-center rounded-lg border border-line text-muted transition hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
                aria-label="حذف المحاولة"
              >
                <IconTrash className="text-base" />
              </button>
            </div>
            {isOpen && r && (
              <div className="space-y-3 border-t border-line bg-canvas/40 p-4 sm:p-5">
                {QUESTIONS.map((q, qi) => (
                  <div key={q.id} className="space-y-3">
                    <h3 className="font-display text-sm font-extrabold text-primary">
                      السؤال {ORDINALS[qi]}: {q.title}
                    </h3>
                    {q.subParts.map((s) => (
                      <SubDetailRow key={s.id} s={s} r={r.subs[s.id]} />
                    ))}
                  </div>
                ))}
                <p className="flex items-center gap-1.5 text-[11px] text-muted">
                  <IconChevronBack className="rotate-180 text-sm" />
                  تُحفظ المحاولات على هذا الجهاز فقط (localStorage) من دون أي بيانات زمنية أو بيانات شعبة.
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ───────────────────────── إعادة إرسال المحاولة نفسها ───────────────────────── */

/**
 * زر إرسال/إعادة إرسال محاولة معيّنة بالمعرّف نفسه (attemptId) — لا يُنشئ معرّفًا
 * جديدًا، فيتجاهل الخادم أي تكرار. يعرض النتيجة الفعلية فقط: «أكّد الخادم الاستلام»
 * أو «تعذّر التأكيد».
 */
function ResendButton({ attemptId }: { attemptId: string }) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "fail">("idle");
  const busy = useRef(false);

  const run = async () => {
    if (busy.current) return;
    busy.current = true;
    setState("sending");
    const ok = await resendPending(attemptId);
    busy.current = false;
    setState(ok ? "ok" : "fail");
  };

  return (
    <button
      onClick={run}
      disabled={state === "sending"}
      title="إعادة إرسال الحمولة المحفوظة بالمعرّف نفسه"
      className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition disabled:opacity-60 ${
        state === "ok"
          ? "border-helper/50 bg-helper-soft text-helper-deep"
          : state === "fail"
            ? "border-danger/40 bg-danger-soft text-danger"
            : "border-line bg-card text-muted hover:border-secondary/50 hover:text-primary"
      }`}
    >
      {state === "idle" && "إرسال / إعادة إرسال"}
      {state === "sending" && "جارٍ الإرسال…"}
      {state === "ok" && "أكّد الخادم الاستلام"}
      {state === "fail" && "لم يصل تأكيد — أعد المحاولة"}
    </button>
  );
}
