import { useMemo, useState } from "react";
import { TEACHER_PASSWORD } from "../config";
import { QUESTIONS, Question, REFERENCES, validateQuiz } from "../data/quiz";
import { downloadReport } from "../lib/report";
import { gradePart } from "../lib/scoring";
import {
  StoredAttempt,
  clearAttempts,
  loadAttempts,
  loadTeacherSession,
  removeAttempt,
  saveTeacherSession,
} from "../lib/storage";
import { ReviewDetail } from "./ResultsScreen";
import { BookIcon, CheckIcon, ClipboardIcon, DownloadIcon, EyeIcon, LockIcon, LogoutIcon, PrintIcon, ShieldIcon, TrashIcon, XIcon } from "./icons";

export default function TeacherArea({ onExit }: { onExit: () => void }) {
  const [authed, setAuthed] = useState(() => loadTeacherSession());

  const login = () => {
    saveTeacherSession(true);
    setAuthed(true);
  };
  const logout = () => {
    saveTeacherSession(false);
    setAuthed(false);
  };

  if (!authed) return <Gate onSuccess={login} onExit={onExit} />;
  return <Dashboard onExit={onExit} onLogout={logout} />;
}

/* ================= gate ================= */
function Gate({ onSuccess, onExit }: { onSuccess: () => void; onExit: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);

  const submit = () => {
    if (pw === TEACHER_PASSWORD) onSuccess();
    else {
      setError(true);
      setPw("");
    }
  };

  return (
    <div className="app-bg flex min-h-screen flex-col items-center justify-center px-4">
      <div className="card anim-pop w-full max-w-sm p-7 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#355C9A]/10 text-[#355C9A]">
          <LockIcon className="h-7 w-7" />
        </span>
        <h1 className="font-ar mt-4 text-xl font-extrabold text-[#20283A]">منطقة المعلم</h1>
        <p className="mt-1 text-[13px] text-[#778196]">هذه المنطقة مخصصة للمعلم فقط وتحتوي على مفاتيح الإجابة والشرح.</p>
        <input
          type="password"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            setError(false);
          }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="كلمة المرور"
          autoFocus
          className={`input mt-5 w-full rounded-xl px-4 py-3 text-center text-sm font-bold tracking-widest ${error ? "anim-pop border-[#c0564f]" : ""}`}
        />
        {error && <p className="anim-pop mt-2 text-xs font-extrabold text-[#c0564f]">كلمة المرور غير صحيحة.</p>}
        <button type="button" onClick={submit} className="btn-primary mt-4 w-full rounded-xl px-6 py-3 text-sm font-extrabold">
          دخول
        </button>
        <button type="button" onClick={onExit} className="btn-ghost mt-2 w-full rounded-xl px-6 py-2.5 text-sm font-bold text-[#778196]">
          العودة إلى واجهة الطالب
        </button>
        <p className="mt-4 border-t border-dashed border-[#E6EAF1] pt-3 text-[10.5px] leading-relaxed text-[#778196]">
          ملاحظة أمنية: كلمة المرور هنا ثابتة داخل المشروع وتمثل حاجز واجهة فقط، ولا تُعد حماية خادميّة أو تشفيراً حقيقياً.
        </p>
      </div>
    </div>
  );
}

/* ================= dashboard ================= */
type Tab = "bank" | "attempts" | "refs";

function Dashboard({ onExit, onLogout }: { onExit: () => void; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("bank");
  const [attempts, setAttempts] = useState<StoredAttempt[]>(() => loadAttempts());
  const [openAttempt, setOpenAttempt] = useState<number | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const validation = useMemo(() => validateQuiz(), []);

  return (
    <div className="app-bg min-h-screen">
      <header className="no-print sticky top-0 z-30 border-b border-[#E6EAF1] bg-white/92 shadow-sm backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#20283A] text-[#E5A85B]">
              <ShieldIcon className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-ar text-base font-extrabold text-[#20283A]">منطقة المعلم — Grade 5 English Exam</h1>
              <p className="text-[11px] font-bold text-[#778196]">مفاتيح الإجابة · الشرح · نتائج الطلاب · المراجع</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => window.print()} className="btn-ghost flex items-center gap-2 rounded-xl border border-[#E6EAF1] bg-white px-3.5 py-2 text-sm font-extrabold text-[#20283A]">
              <PrintIcon className="h-4 w-4" />
              طباعة
            </button>
            <button type="button" onClick={onLogout} className="btn-ghost flex items-center gap-2 rounded-xl border border-[#E6EAF1] bg-white px-3.5 py-2 text-sm font-extrabold text-[#20283A]">
              <LogoutIcon className="h-4 w-4" />
              خروج
            </button>
            <button type="button" onClick={onExit} className="btn-primary rounded-xl px-3.5 py-2 text-sm font-extrabold">
              واجهة الطالب
            </button>
          </div>
        </div>
        {/* tabs */}
        <div className="mx-auto w-full max-w-6xl px-4">
          <div className="flex gap-1 pb-0">
            {(
              [
                { id: "bank", label: "بنك الأسئلة ومفتاح الإجابة", icon: <BookIcon className="h-4 w-4" /> },
                { id: "attempts", label: `نتائج الطلاب (${attempts.length})`, icon: <ClipboardIcon className="h-4 w-4" /> },
                { id: "refs", label: "المراجع والتوزيع", icon: <CheckIcon className="h-4 w-4" /> },
              ] as { id: Tab; label: string; icon: React.ReactNode }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 rounded-t-xl border border-b-0 px-4 py-2.5 text-[13px] font-extrabold transition-colors ${
                  tab === t.id ? "border-[#E6EAF1] bg-[#F7F8FC] text-[#355C9A]" : "border-transparent text-[#778196] hover:text-[#20283A]"
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6">
        {tab === "bank" && <BankTab validation={validation} />}

        {tab === "attempts" && (
          <AttemptsTab
            attempts={attempts}
            openAttempt={openAttempt}
            setOpenAttempt={setOpenAttempt}
            onDelete={(i) => setAttempts(removeAttempt(i))}
            confirmClear={confirmClear}
            setConfirmClear={setConfirmClear}
            onClearAll={() => {
              setAttempts(clearAttempts());
              setConfirmClear(false);
              setOpenAttempt(null);
            }}
          />
        )}

        {tab === "refs" && <RefsTab validation={validation} />}
      </main>
    </div>
  );
}

/* ================= bank tab ================= */
function BankTab({ validation }: { validation: ReturnType<typeof validateQuiz> }) {
  return (
    <div className="space-y-5">
      <div
        className={`card flex flex-wrap items-center justify-between gap-3 border-r-4 px-5 py-4 ${
          validation.ok ? "border-r-[#70AAA3]" : "border-r-[#c0564f]"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className={`flex h-10 w-10 items-center justify-center rounded-full ${validation.ok ? "bg-[#E2EFEC] text-[#3d6b64]" : "bg-[#c0564f]/10 text-[#c0564f]"}`}>
            {validation.ok ? <CheckIcon className="h-5 w-5" /> : <XIcon className="h-5 w-5" />}
          </span>
          <div>
            <p className="text-sm font-extrabold text-[#20283A]">
              التحقق البرمجي من بنية الاختبار: {validation.ok ? "ناجح" : "يوجد خلل"}
            </p>
            <p className="text-xs font-bold text-[#778196]">
              5 أسئلة منهاج + 5 أسئلة تأسيسية = 10 أسئلة رئيسية · 50 + 50 = 100 علامة
            </p>
          </div>
        </div>
        <div className="flex gap-2" dir="ltr">
          <span className="font-display rounded-lg bg-[#F6E7D2] px-3 py-1.5 text-xs font-extrabold text-[#9a6b24]">Part A: {validation.partA.marks}/50</span>
          <span className="font-display rounded-lg bg-[#E2EFEC] px-3 py-1.5 text-xs font-extrabold text-[#3d6b64]">Part B: {validation.partB.marks}/50</span>
          <span className="font-display rounded-lg bg-[#20283A] px-3 py-1.5 text-xs font-extrabold text-white">Total: {validation.totalMarks}/100</span>
        </div>
      </div>

      {(["A", "B"] as const).map((sec) => (
        <div key={sec} className="space-y-4">
          <div className={`flex items-center gap-3 rounded-xl px-5 py-3 ${sec === "A" ? "bg-[#F6E7D2]/70" : "bg-[#E2EFEC]/70"}`}>
            <span className={`font-display flex h-8 w-8 items-center justify-center rounded-lg text-sm font-extrabold text-white ${sec === "A" ? "bg-[#E5A85B]" : "bg-[#70AAA3]"}`}>
              {sec}
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#20283A]">
                {sec === "A" ? "Part A — School Curriculum (المنهاج السوري · 50 علامة)" : "Part B — Foundation English (التأسيسي · 50 علامة)"}
              </p>
              <p className="en text-[11px] font-bold text-[#778196]">
                {sec === "A" ? "Lessons 1–4 · Syrian Grade 5" : "Lessons 6–8 · Present Simple foundation"}
              </p>
            </div>
          </div>
          {QUESTIONS.filter((q) => q.section === sec).map((q) => (
            <TeacherQuestion key={q.id} q={q} />
          ))}
        </div>
      ))}
    </div>
  );
}

function TeacherQuestion({ q }: { q: Question }) {
  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EAF1] bg-[#F7F8FC] px-5 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-display flex h-8 w-8 items-center justify-center rounded-lg bg-[#20283A] text-xs font-extrabold text-white">{q.id}</span>
          <div>
            <p className="en-display text-sm font-extrabold text-[#20283A]">{q.title}</p>
            <p className="text-[11px] font-bold text-[#778196]">
              <span dir="ltr" className="en">{q.lesson}</span> · المهارة: <span dir="ltr" className="en">{q.skill}</span>
            </p>
          </div>
        </div>
        <span className="font-display rounded-lg bg-[#355C9A]/[0.08] px-3 py-1 text-xs font-extrabold text-[#355C9A]" dir="ltr">
          {q.parts.reduce((s, p) => s + p.points, 0)} marks
        </span>
      </div>

      {q.passage && (
        <div className="border-b border-dashed border-[#E6EAF1] px-5 py-3" dir="ltr">
          <p className="en text-[13px] font-semibold italic leading-relaxed text-[#778196]">{q.passage}</p>
        </div>
      )}

      <div className="divide-y divide-dashed divide-[#E6EAF1]">
        {q.parts.map((p) => {
          const model = gradePart(q.id, p, undefined).modelText;
          return (
            <div key={p.id} className="space-y-3 px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="en flex items-center gap-2 text-[13px] font-extrabold text-[#20283A]">
                  <span className="font-display flex h-6 w-6 items-center justify-center rounded-md bg-[#355C9A] text-[11px] text-white">{p.id}</span>
                  {p.instruction}
                </p>
                <span className="rounded-full bg-[#F6E7D2] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#9a6b24]" dir="ltr">
                  {p.points} {p.points === 1 ? "mark" : "marks"}
                </span>
              </div>

              <div className="grid gap-2.5 lg:grid-cols-2" dir="ltr">
                <InfoBox tone="green" title="Model answer — الإجابة النموذجية">
                  <span className="en">{model}</span>
                </InfoBox>
                <InfoBox tone="blue" title="Rule — القاعدة المعتمدة">
                  {p.rule}
                </InfoBox>
                <InfoBox tone="red" title="Common mistakes — الأخطاء الشائعة">
                  {p.commonMistake}
                </InfoBox>
                <InfoBox tone="amber" title="Marking — التصحيح والعلامات الجزئية">
                  {p.marking}
                </InfoBox>
              </div>
              <p className="rounded-lg bg-[#F7F8FC] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#20283A]/80" dir="ltr">
                <b className="text-[#355C9A]">Student-facing explanation: </b>
                <span className="en">{p.explanation}</span>
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function InfoBox({ tone, title, children }: { tone: "green" | "blue" | "red" | "amber"; title: string; children: React.ReactNode }) {
  const styles = {
    green: "border-[#70AAA3]/40 bg-[#E2EFEC]/40 text-[#2c514b]",
    blue: "border-[#6D83B8]/30 bg-[#355C9A]/[0.05] text-[#20283A]/85",
    red: "border-[#c0564f]/25 bg-[#c0564f]/[0.05] text-[#20283A]/85",
    amber: "border-[#E5A85B]/35 bg-[#F6E7D2]/40 text-[#20283A]/85",
  } as const;
  const label = {
    green: "text-[#3d6b64]",
    blue: "text-[#355C9A]",
    red: "text-[#c0564f]",
    amber: "text-[#9a6b24]",
  } as const;
  return (
    <div className={`rounded-lg border px-3.5 py-2.5 text-[12.5px] leading-relaxed ${styles[tone]}`}>
      <p className={`mb-1 text-[10.5px] font-extrabold ${label[tone]}`}>{title}</p>
      {children}
    </div>
  );
}

/* ================= attempts tab ================= */
function AttemptsTab({
  attempts,
  openAttempt,
  setOpenAttempt,
  onDelete,
  confirmClear,
  setConfirmClear,
  onClearAll,
}: {
  attempts: StoredAttempt[];
  openAttempt: number | null;
  setOpenAttempt: (i: number | null) => void;
  onDelete: (i: number) => void;
  confirmClear: boolean;
  setConfirmClear: (v: boolean) => void;
  onClearAll: () => void;
}) {
  if (attempts.length === 0)
    return (
      <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F7F8FC] text-[#778196]">
          <ClipboardIcon className="h-7 w-7" />
        </span>
        <p className="text-sm font-extrabold text-[#20283A]">لا توجد محاولات مسلّمة بعد</p>
        <p className="max-w-sm text-xs leading-relaxed text-[#778196]">
          عند ضغط الطالب زر «تسليم الاختبار» تُحفظ محاولته هنا تلقائياً مع نتيجتها الكاملة لمراجعتها. (لا تُخزَّن أي بيانات زمنية وفقاً لمتطلبات الاختبار.)
        </p>
      </div>
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-extrabold text-[#20283A]">
          <span className="en font-display text-[#355C9A]">{attempts.length}</span> محاولة محفوظة على هذا الجهاز
        </p>
        <button
          type="button"
          onClick={() => (confirmClear ? onClearAll() : setConfirmClear(true))}
          onBlur={() => setConfirmClear(false)}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition-colors ${
            confirmClear ? "bg-[#c0564f] text-white" : "border border-[#E6EAF1] bg-white text-[#c0564f]"
          }`}
        >
          <TrashIcon className="h-4 w-4" />
          {confirmClear ? "اضغط مجدداً لتأكيد مسح الكل" : "مسح كل المحاولات"}
        </button>
      </div>

      {attempts.map((a, i) => (
        <section key={i} className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display flex h-10 w-10 items-center justify-center rounded-full bg-[#355C9A]/10 text-sm font-extrabold text-[#355C9A]">
                {a.studentName.trim().charAt(0) || "؟"}
              </span>
              <div>
                <p className="text-sm font-extrabold text-[#20283A]">{a.studentName}</p>
                <p className="text-[11px] font-bold text-[#778196]" dir="ltr">
                  Total {a.result.total}/100 · A {a.result.partA}/50 · B {a.result.partB}/50 · {a.result.passRate}%
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                  a.result.passed ? "bg-[#E2EFEC] text-[#3d6b64]" : "bg-[#c0564f]/10 text-[#c0564f]"
                }`}
              >
                {a.result.passed ? "ناجح" : "غير ناجح"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOpenAttempt(openAttempt === i ? null : i)}
                className="btn-ghost flex items-center gap-1.5 rounded-lg border border-[#E6EAF1] bg-white px-3 py-1.5 text-xs font-extrabold text-[#355C9A]"
              >
                <EyeIcon className="h-3.5 w-3.5" />
                {openAttempt === i ? "إخفاء" : "مراجعة الإجابات"}
              </button>
              <button
                type="button"
                onClick={() => downloadReport(a.result)}
                className="btn-ghost flex items-center gap-1.5 rounded-lg border border-[#E6EAF1] bg-white px-3 py-1.5 text-xs font-extrabold text-[#20283A]"
              >
                <DownloadIcon className="h-3.5 w-3.5" />
                تقرير
              </button>
              <button
                type="button"
                onClick={() => onDelete(i)}
                title="حذف المحاولة"
                className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6EAF1] bg-white text-[#c0564f]"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          {openAttempt === i && (
            <div className="border-t border-[#E6EAF1] bg-[#F7F8FC]/60 p-4 sm:p-5">
              <ReviewDetail result={a.result} />
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

/* ================= refs tab ================= */
function RefsTab({ validation }: { validation: ReturnType<typeof validateQuiz> }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        {REFERENCES.map((r) => (
          <div key={r.repo} className="card space-y-3 p-5">
            <p className="text-sm font-extrabold text-[#20283A]">{r.label}</p>
            <a href={r.repo} target="_blank" rel="noopener noreferrer" className="en block truncate rounded-lg bg-[#F7F8FC] px-3 py-2 text-xs font-bold text-[#355C9A] ring-1 ring-[#E6EAF1] hover:underline" dir="ltr">
              {r.repo}
            </a>
            <div>
              <p className="mb-1.5 text-[11px] font-extrabold text-[#778196]">ملفات المحتوى المعتمدة:</p>
              <ul className="space-y-1">
                {r.files.map((f) => (
                  <li key={f} className="en rounded-md bg-[#F7F8FC] px-2.5 py-1.5 text-[11px] font-bold text-[#20283A]/80 ring-1 ring-[#E6EAF1]" dir="ltr">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-1.5 text-[11px] font-extrabold text-[#778196]">الدروس المشمولة حصراً:</p>
              <div className="flex flex-wrap gap-1.5">
                {r.lessons.map((l) => (
                  <span key={l} className="en rounded-full bg-[#355C9A]/[0.07] px-2.5 py-1 text-[10.5px] font-extrabold text-[#355C9A]" dir="ltr">
                    {l}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <p className="border-b border-[#E6EAF1] bg-[#F7F8FC] px-5 py-3 text-sm font-extrabold text-[#20283A]">جدول توزيع العلامات (10 أسئلة × 10 علامات)</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-right text-[12.5px]">
            <thead>
              <tr className="border-b border-[#E6EAF1] text-[11px] font-extrabold text-[#778196]">
                <th className="px-5 py-2.5">السؤال</th>
                <th className="px-3 py-2.5">القسم</th>
                <th className="px-3 py-2.5">الدرس</th>
                <th className="px-3 py-2.5">العنوان</th>
                <th className="px-3 py-2.5">الفروع</th>
                <th className="px-5 py-2.5">العلامات</th>
              </tr>
            </thead>
            <tbody>
              {QUESTIONS.map((q) => (
                <tr key={q.id} className="border-b border-dashed border-[#E6EAF1] last:border-0">
                  <td className="px-5 py-2.5 font-display font-extrabold text-[#355C9A]">{q.id}</td>
                  <td className="px-3 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${q.section === "A" ? "bg-[#F6E7D2] text-[#9a6b24]" : "bg-[#E2EFEC] text-[#3d6b64]"}`}>
                      {q.section === "A" ? "المنهاج" : "التأسيسي"}
                    </span>
                  </td>
                  <td className="en px-3 py-2.5 font-bold text-[#20283A]/85" dir="ltr">{q.lesson}</td>
                  <td className="en px-3 py-2.5 font-bold text-[#20283A]/85" dir="ltr">{q.title}</td>
                  <td className="en px-3 py-2.5 font-bold text-[#778196]" dir="ltr">{q.parts.map((p) => p.id).join(", ")}</td>
                  <td className="px-5 py-2.5 font-display font-extrabold text-[#20283A]">
                    {q.parts.reduce((s, p) => s + p.points, 0)}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#F7F8FC] font-extrabold text-[#20283A]">
                <td className="px-5 py-3" colSpan={4}>المجموع الكلي — التحقق البرمجي: {validation.ok ? "ناجح ✓" : "فاشل ✗"}</td>
                <td className="en px-3 py-3" dir="ltr">{QUESTIONS.reduce((s, q) => s + q.parts.length, 0)} فرعاً</td>
                <td className="px-5 py-3 font-display text-[#355C9A]">{validation.totalMarks} / 100</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="card flex items-start gap-3 border-r-4 border-r-[#E5A85B] p-5">
        <ShieldIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#9a6b24]" />
        <div className="text-[12.5px] leading-relaxed text-[#20283A]/85">
          <p className="font-extrabold text-[#20283A]">ملاحظات منهجية وأمنية</p>
          <ul className="mt-1.5 list-disc space-y-1 pr-4">
            <li>كلمة مرور منطقة المعلم (<span className="en font-bold" dir="ltr">somer173</span>) ثابتة في الكود المصدري — حاجز واجهة فقط وليس حماية خادميّة.</li>
            <li>الأسئلة مُنشأة حديثاً بناءً على مفاهيم الدروس المحددة دون نسخ حرفي لتمارين المستودعات.</li>
            <li>لا يوجد مؤقت ولا تُخزَّن أي بيانات زمنية؛ الحفظ يتم محلياً عبر localStorage على جهاز الطالب.</li>
            <li>لا يُطلب حقل الشعبة ولا يُخزَّن أو يُعرض في أي مكان داخل التطبيق أو تقاريره.</li>
            <li>خيارات الاختيار من متعدد مُرمّزة دائماً بالحروف الإنجليزية الكبيرة A, B, C, D مع إجابة صحيحة واحدة.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
