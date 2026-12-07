import { useState } from "react";
import { ExamState } from "../lib/storage";
import ContactBar from "./ContactBar";
import { BookIcon, GraduationIcon, LockIcon, LogoMark, PencilIcon, TargetIcon, VolumeOffIcon, VolumeOnIcon } from "./icons";

interface Props {
  savedState: ExamState | null;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
  onResume: () => void;
  onTeacher: () => void;
}

export default function StartScreen({ savedState, muted, onToggleMute, onStart, onResume, onTeacher }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const start = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("يرجى إدخال اسم الطالب (حقل إلزامي).");
      return;
    }
    onStart(trimmed);
  };

  return (
    <div className="app-bg flex min-h-screen flex-col">
      {/* header */}
      <header className="no-print mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-3">
          <LogoMark className="h-11 w-11" />
          <div>
            <h1 className="font-ar text-base font-extrabold text-[#20283A] sm:text-lg">اختبار اللغة الإنجليزية التفاعلي</h1>
            <p className="en-display text-xs font-semibold text-[#778196]">Grade 5 · English Exam</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? "تفعيل الصوت" : "كتم الصوت"}
            className="btn-ghost flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6EAF1] bg-white text-[#355C9A]"
          >
            {muted ? <VolumeOffIcon className="h-5 w-5" /> : <VolumeOnIcon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onTeacher}
            className="btn-ghost flex items-center gap-2 rounded-xl border border-[#E6EAF1] bg-white px-3.5 py-2 text-sm font-bold text-[#20283A]"
          >
            <LockIcon className="h-4 w-4 text-[#70AAA3]" />
            منطقة المعلم
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 pb-4 pt-2 lg:grid-cols-[1.05fr_0.95fr]">
        {/* exam cover */}
        <section className="card anim-fade-up relative overflow-hidden" dir="ltr">
          <div className="relative bg-[#355C9A] px-6 py-6 text-white sm:px-8">
            <div className="pointer-events-none absolute -right-6 -top-10 select-none font-display text-[110px] font-extrabold leading-none text-white/10">
              Aa
            </div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-[#E5A85B]">Syrian Curriculum · Grade 5</p>
            <h2 className="font-display mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">English Exam</h2>
            <p className="mt-1.5 max-w-md text-sm text-white/80">
              School Curriculum + Foundation English — one complete exam, one final score.
            </p>
          </div>

          <div className="space-y-5 px-6 py-6 sm:px-8">
            {/* mark table */}
            <div className="overflow-hidden rounded-xl border border-[#E6EAF1]">
              <div className="flex items-center justify-between bg-[#F6E7D2]/60 px-4 py-2.5">
                <span className="flex items-center gap-2 text-sm font-extrabold text-[#9a6b24]">
                  <span className="font-display flex h-6 w-6 items-center justify-center rounded-md bg-[#E5A85B] text-xs text-white">A</span>
                  Part A — School Curriculum
                </span>
                <span className="font-display text-sm font-extrabold text-[#20283A]">50 marks</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#E6EAF1] bg-[#E2EFEC]/60 px-4 py-2.5">
                <span className="flex items-center gap-2 text-sm font-extrabold text-[#3d6b64]">
                  <span className="font-display flex h-6 w-6 items-center justify-center rounded-md bg-[#70AAA3] text-xs text-white">B</span>
                  Part B — Foundation English
                </span>
                <span className="font-display text-sm font-extrabold text-[#20283A]">50 marks</span>
              </div>
              <div className="flex items-center justify-between border-t-2 border-[#355C9A]/20 bg-white px-4 py-3">
                <span className="text-sm font-extrabold text-[#20283A]">Total — 10 main questions</span>
                <span className="font-display text-lg font-extrabold text-[#355C9A]">100 marks</span>
              </div>
            </div>

            {/* lessons */}
            <div>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#778196]">Covered lessons</p>
              <div className="flex flex-wrap gap-1.5">
                {["Unit 1 · At School", "Unit 2 · Family", "Unit 3 · Daily Routines", "Unit 4 · The Five Senses", "L6 · Present Simple", "L7 · Negatives & Questions", "L8 · Review"].map(
                  (l) => (
                    <span key={l} className="en rounded-full border border-[#E6EAF1] bg-[#F7F8FC] px-3 py-1 text-xs font-bold text-[#355C9A]">
                      {l}
                    </span>
                  )
                )}
              </div>
            </div>

            {/* exam facts */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: <PencilIcon className="h-4 w-4" />, t: "10 Questions", s: "mixed types" },
                { icon: <TargetIcon className="h-4 w-4" />, t: "No timer", s: "work calmly" },
                { icon: <BookIcon className="h-4 w-4" />, t: "Auto-save", s: "your progress" },
                { icon: <GraduationIcon className="h-4 w-4" />, t: "Instant result", s: "with full report" },
              ].map((f) => (
                <div key={f.t} className="rounded-xl border border-[#E6EAF1] bg-[#F7F8FC] px-3 py-2.5 text-center">
                  <span className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#355C9A] shadow-sm">{f.icon}</span>
                  <p className="text-xs font-extrabold text-[#20283A]">{f.t}</p>
                  <p className="text-[10px] font-semibold text-[#778196]">{f.s}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* registration */}
        <section className="flex flex-col gap-4">
          {savedState && !savedState.submitted && (
            <div className="card anim-fade-up d1 border-r-4 border-r-[#70AAA3] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold text-[#20283A]">لديك محاولة محفوظة</p>
                  <p className="mt-0.5 text-xs text-[#778196]">
                    الطالب: <span className="font-bold text-[#20283A]">{savedState.studentName}</span> — يُستأنف الاختبار من حيث توقفت مع إجاباتك المحفوظة.
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#70AAA3]/15 text-[#3d6b64]">
                  <BookIcon className="h-4.5 w-4.5" />
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={onResume} className="btn-primary rounded-xl px-5 py-2.5 text-sm font-extrabold">
                  متابعة المحاولة
                </button>
                <span className="self-center text-xs text-[#778196]">أو ابدأ محاولة جديدة من النموذج المجاور.</span>
              </div>
            </div>
          )}

          {savedState && savedState.submitted && (
            <div className="card anim-fade-up d1 border-r-4 border-r-[#E5A85B] p-5">
              <p className="text-sm font-extrabold text-[#20283A]">
                المحاولة السابقة للطالب <span className="text-[#355C9A]">{savedState.studentName}</span> تم تسليمها.
              </p>
              <p className="mt-0.5 text-xs text-[#778196]">النتيجة محفوظة — يمكنك عرضها أو بدء محاولة جديدة باسم جديد.</p>
              <button type="button" onClick={onResume} className="btn-primary mt-3 rounded-xl px-5 py-2.5 text-sm font-extrabold">
                عرض النتيجة
              </button>
            </div>
          )}

          <div className="card anim-fade-up d2 flex-1 p-6">
            <h3 className="font-ar text-lg font-extrabold text-[#20283A]">بدء الاختبار</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-[#778196]">
              أدخل اسم الطالب ثم اضغط «بدء الاختبار». تتوزع الأسئلة على قسمين: <b className="text-[#9a6b24]">Part A</b> للمنهاج السوري
              و<b className="text-[#3d6b64]"> Part B</b> للتأسيسي، والنتيجة النهائية من 100 علامة.
            </p>

            <label htmlFor="student-name" className="mt-5 block text-sm font-extrabold text-[#20283A]">
              اسم الطالب <span className="text-[#c0564f]">*</span>
            </label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && start()}
              placeholder="اكتب الاسم الثلاثي…"
              autoComplete="off"
              className={`input mt-2 w-full rounded-xl px-4 py-3 text-sm font-bold ${error ? "border-[#c0564f]" : ""}`}
            />
            {error && <p className="anim-pop mt-1.5 text-xs font-bold text-[#c0564f]">{error}</p>}

            <button type="button" onClick={start} className="btn-primary mt-5 w-full rounded-xl px-6 py-3.5 text-base font-extrabold">
              بدء الاختبار
            </button>

            <ul className="mt-5 space-y-2 border-t border-dashed border-[#E6EAF1] pt-4 text-xs text-[#778196]">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#355C9A]" />
                لا يوجد مؤقت — خذ وقتك الكامل في الحل.
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#70AAA3]" />
                تُحفظ إجاباتك تلقائياً وتعود كما هي بعد إغلاق الصفحة.
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E5A85B]" />
                تظهر الحلول والشرح والعلامات بعد التسليم فقط.
              </li>
            </ul>
          </div>
        </section>
      </main>

      <ContactBar />
    </div>
  );
}
