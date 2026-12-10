import { useEffect, useMemo, useState } from "react";
import { ContactBar } from "@/components/contact-bar";
import { BookIcon, FeatherIcon, GrammarIcon, LockIcon, SpellIcon, VolumeIcon, VolumeOffIcon } from "@/components/icons";
import { EXAM_TITLE } from "@/config";
import { ORDERED_QUESTIONS, TOTAL_MARKS, questionMarks } from "@/lib/exam/data";
import { fmt } from "@/lib/exam/grade";
import { playChime } from "@/lib/exam/sound";
import { isMuted, loadState, setMuted, type ExamState } from "@/lib/exam/storage";
import { SECTION_LABEL, type SectionId } from "@/lib/exam/types";

export function StartScreen({ onBegin, onTeacher }: { onBegin: (fresh: boolean, name: string) => void; onTeacher: () => void }) {
  const [name, setName] = useState("");
  const [saved, setSaved] = useState<ExamState | null>(null);
  const [error, setError] = useState("");
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    const s = loadState();
    setSaved(s);
    if (s?.name) setName(s.name);
    setMutedState(isMuted());
  }, []);

  const sections = useMemo(() => {
    const ids: SectionId[] = ["comprehension", "grammar", "spelling"];
    return ids.map((id) => ({
      id,
      title: SECTION_LABEL[id],
      count: ORDERED_QUESTIONS.filter((q) => q.section === id).length,
      marks: ORDERED_QUESTIONS.filter((q) => q.section === id).reduce((s, q) => s + questionMarks(q), 0),
    }));
  }, []);

  const begin = (fresh: boolean) => {
    const n = name.trim();
    if (!n) {
      setError("يرجى كتابة اسم الطالب قبل بدء الاختبار.");
      return;
    }
    playChime("start");
    onBegin(fresh, n);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 px-4 py-10 lg:grid-cols-[1.1fr_1fr]">
        <section>
          <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-green text-white">
            <FeatherIcon width={28} height={28} />
          </span>
          <h1 className="m-0 text-3xl font-bold leading-tight text-green sm:text-4xl">اختبار اللغة العربية</h1>
          <p className="mt-2 text-lg text-muted">الصف الخامس الأساسي — الفصل الأول</p>
          <p className="mt-1 text-sm font-semibold text-[#8a6430]" dir="ltr">{EXAM_TITLE}</p>
          <p className="mt-5 max-w-xl leading-8">
            يتكوّن الاختبار من عشرة أسئلة موزّعة على ثلاثة أقسام، ولكل سؤال فروع مختلفة. اقرأ كل سؤال بتمهّل، واكتب
            إجاباتك بخط واضح وبلغة سليمة. تُحفظ إجاباتك تلقائياً، ولا تظهر العلامات ولا الإجابات الصحيحة إلا بعد تسليم الاختبار.
          </p>
          <ul className="m-0 mt-6 grid list-none gap-3 p-0 sm:grid-cols-3">
            {sections.map((s, i) => (
              <li key={s.id} className="card flex items-center gap-3 p-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-goldlight text-green">
                  {i === 0 ? <BookIcon /> : i === 1 ? <GrammarIcon /> : <SpellIcon />}
                </span>
                <span className="leading-tight">
                  <span className="block font-semibold">{s.title}</span>
                  <span className="text-xs text-muted">{s.count} أسئلة · {fmt(s.marks)} علامة</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">العلامة الكلية: {fmt(TOTAL_MARKS)}</p>
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="m-0 text-xl font-bold">ابدأ الاختبار</h2>
          <form className="mt-5 grid gap-4" onSubmit={(e) => { e.preventDefault(); begin(false); }}>
            <label className="grid gap-2">
              <span className="font-semibold">اسم الطالب <span className="text-gold">*</span></span>
              <input
                value={name}
                onChange={(e) => { setName(e.target.value); setError(""); }}
                className="field-input"
                placeholder="اكتب اسمك الكامل"
                autoComplete="off"
                aria-invalid={!!error}
                aria-describedby={error ? "name-error" : undefined}
                maxLength={80}
              />
            </label>
            {error && <p id="name-error" role="alert" className="m-0 text-sm text-[#a2452f]">{error}</p>}
            {saved && (
              <p className="m-0 rounded-xl bg-goldlight px-3 py-2 text-sm text-[#7a5a2b]">
                لديك اختبار محفوظ على هذا الجهاز، ويمكنك متابعته من حيث توقفت.
              </p>
            )}
            <button type="submit" className="btn btn-primary">{saved ? "متابعة الاختبار" : "بدء الاختبار"}</button>
            {saved && <button type="button" className="btn btn-ghost" onClick={() => begin(true)}>بدء اختبار جديد</button>}
          </form>
          <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm">
            <button
              type="button"
              className="inline-flex items-center gap-2 text-green hover:underline"
              onClick={() => { const m = !muted; setMuted(m); setMutedState(m); }}
              aria-pressed={muted}
            >
              {muted ? <VolumeOffIcon width={18} height={18} /> : <VolumeIcon width={18} height={18} />}
              {muted ? "تشغيل الصوت" : "كتم الصوت"}
            </button>
            <button type="button" className="inline-flex items-center gap-2 text-muted hover:text-green" onClick={onTeacher}>
              <LockIcon width={16} height={16} /> منطقة المعلم
            </button>
          </div>
        </section>
      </main>
      <ContactBar />
    </div>
  );
}
