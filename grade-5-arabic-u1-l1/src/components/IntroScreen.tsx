import { useState, type FormEvent } from "react";
import heroImg from "../assets/golden-fish-hero.jpg";
import { EXAM_TITLE } from "../config";
import { QUESTIONS, QUIZ_META } from "../data/quiz";
import type { StoredAttempt } from "../lib/storage";
import { FishScene } from "./FishArt";
import { IconBook, IconCheck, IconFish, IconInfo, IconPen, IconRefresh } from "./icons";

const SKILLS = [
  { label: "الفهم القرائي", color: "bg-secondary-soft text-primary" },
  { label: "المفردات", color: "bg-accent-soft text-accent-deep" },
  { label: "القواعد", color: "bg-helper-soft text-helper-deep" },
  { label: "الإملاء", color: "bg-secondary-soft text-primary" },
  { label: "التعبير الكتابي", color: "bg-accent-soft text-accent-deep" },
];

interface Props {
  saved: StoredAttempt | null;
  onStart: (name: string) => void;
  onResume: () => void;
  onDiscardSaved: () => void;
}

export function IntroScreen({ saved, onStart, onResume, onDiscardSaved }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) {
      setError("رجاءً اكتب اسمك الكامل قبل بدء الاختبار");
      return;
    }
    onStart(n);
  };

  const subCount = QUESTIONS.reduce((s, q) => s + q.subParts.length, 0);

  return (
    <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-8 sm:px-6">
      {/* شريط تعريف الاختبار */}
      <div className="anim-rise mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
        <span className="rounded-full bg-card px-3 py-1.5 shadow-card ring-1 ring-line">{QUIZ_META.subject}</span>
        <span aria-hidden>◂</span>
        <span className="rounded-full bg-card px-3 py-1.5 shadow-card ring-1 ring-line">{QUIZ_META.grade}</span>
        <span aria-hidden>◂</span>
        <span className="rounded-full bg-card px-3 py-1.5 shadow-card ring-1 ring-line">{QUIZ_META.semester}</span>
        <span aria-hidden>◂</span>
        <span className="rounded-full bg-card px-3 py-1.5 text-primary shadow-card ring-1 ring-secondary/40">
          {QUIZ_META.unit}
        </span>
        <span aria-hidden>◂</span>
        <span className="rounded-full bg-accent-soft px-3 py-1.5 font-bold text-accent-deep ring-1 ring-accent/40">
          {QUIZ_META.lesson}
        </span>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr]">
        {/* بطاقة البدء */}
        <section className="anim-rise anim-rise-1 rounded-2xl bg-card p-6 shadow-card ring-1 ring-line sm:p-8">
          <div className="mb-5 flex items-start gap-4">
            <span className="anim-float grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-4xl shadow-pop">
              <IconFish />
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-secondary">اختبار تفاعلي · {QUIZ_META.lessonType}</p>
              <h1 className="font-display text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
                {EXAM_TITLE}
              </h1>
              <p className="mt-1 text-xs font-semibold text-muted">
                اختبار {QUIZ_META.lesson.replace("الدرس الأول: ", "«")}» — {QUIZ_META.unit}
              </p>
            </div>
          </div>

          <p className="mb-6 text-sm leading-7 text-muted">
            كيف تتحول الأمنية الجميلة إلى مشروع جماعي ينجح بالتعاون؟ ثمانية أسئلة متنوعة تأخذك في رحلة مع قصة
            الصياد والبحر: تفهم وتستنسخ وتطبّق قواعد النحو والإملاء، ثم تكتب بأسلوبك.
          </p>

          {/* حقائق الاختبار */}
          <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { t: "الأسئلة", v: "8 رئيسية", s: `${subCount} فرعاً` },
              { t: "العلامة الكلية", v: "100", s: "علامة" },
              { t: "المحاور", v: "5 محاور", s: "متوازنة" },
              { t: "الوقت", v: "مفتوح", s: "بلا مؤقّت" },
            ].map((f) => (
              <div key={f.t} className="rounded-xl bg-canvas px-3 py-3 text-center ring-1 ring-line">
                <dt className="text-[11px] font-medium text-muted">{f.t}</dt>
                <dd className="font-display text-lg font-extrabold text-primary">{f.v}</dd>
                <dd className="text-[10px] text-muted">{f.s}</dd>
              </div>
            ))}
          </dl>

          <div className="mb-6 flex flex-wrap gap-2">
            {SKILLS.map((s) => (
              <span key={s.label} className={`rounded-full px-3 py-1 text-xs font-semibold ${s.color}`}>
                {s.label}
              </span>
            ))}
          </div>

          {/* محاولة محفوظة */}
          {saved && !saved.submitted && (
            <div className="mb-5 rounded-xl border border-accent/40 bg-accent-soft p-4">
              <p className="mb-3 flex items-center gap-2 text-sm font-bold text-accent-deep">
                <IconInfo className="text-base" />
                لديك محاولة محفوظة باسم «{saved.studentName}» — يمكنك إكمالها من حيث توقفت.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={onResume}
                  className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition hover:bg-primary-deep"
                >
                  <IconCheck className="text-base" /> متابعة المحاولة
                </button>
                <button
                  onClick={onDiscardSaved}
                  className="flex items-center gap-2 rounded-lg border border-line bg-card px-4 py-2 text-sm font-semibold text-muted transition hover:border-danger/40 hover:text-danger"
                >
                  <IconRefresh className="text-base" /> البدء من جديد
                </button>
              </div>
            </div>
          )}

          <form onSubmit={submit} noValidate>
            <label htmlFor="student-name" className="mb-1.5 block text-sm font-bold text-ink">
              اسم الطالب <span className="text-danger">*</span>
            </label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="اكتب اسمك الكامل هنا…"
              autoComplete="name"
              className={`w-full rounded-xl border bg-canvas px-4 py-3 text-base text-ink placeholder:text-muted/60 transition focus:bg-card focus:outline-none focus:ring-2 ${
                error ? "border-danger/60 ring-2 ring-danger/20" : "border-line focus:ring-accent/50"
              }`}
            />
            {error && <p className="mt-1.5 text-xs font-semibold text-danger">{error}</p>}
            <button
              type="submit"
              className="mt-4 w-full rounded-xl bg-accent px-6 py-3.5 font-display text-lg font-bold text-white shadow-pop transition hover:-translate-y-0.5 hover:bg-accent-deep active:translate-y-0"
            >
              ابدأ الاختبار
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted">
              <IconCheck className="text-helper" /> تُحفظ إجاباتك تلقائياً على هذا الجهاز، ولا يوجد أي مؤقت زمني
            </p>
          </form>
        </section>

        {/* اللوحة التعريفية */}
        <aside className="anim-rise anim-rise-2 space-y-5">
          <div className="overflow-hidden rounded-2xl shadow-card ring-1 ring-line">
            <img
              src={heroImg}
              alt="لوحة القصة: الصيادون يصنعون المركب معاً والسمكة الذهبية تلمع في البحر"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div className="rounded-2xl bg-card p-5 shadow-card ring-1 ring-line">
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-primary">
              <IconBook className="text-xl text-secondary" />
              ما الذي يغطيه الاختبار؟
            </h2>
            <ul className="space-y-2.5 text-sm text-ink/85">
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 shrink-0 text-helper" />
                <span>
                  <strong>الفهم القرائي:</strong> الفكرة العامة، مغزى القصة، الشخصيات والأحداث، الاستنتاج والقيم.
                </span>
              </li>
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 shrink-0 text-helper" />
                <span>
                  <strong>المفردات:</strong> مغزاها، متين، وفير، تكاسل، أمنية، الزورق، الشاطئ، خاطب، تحققت.
                </span>
              </li>
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 shrink-0 text-helper" />
                <span>
                  <strong>القواعد:</strong> الجملة الاسمية والفعلية بحسب الكلمة الأولى، والمبتدأ والخبر والفعل والفاعل
                  والمفعول به.
                </span>
              </li>
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 shrink-0 text-helper" />
                <span>
                  <strong>الإملاء:</strong> الهمزة الأولية: همزة القطع وهمزة الوصل ومواضعهما والتمييز بينهما.
                </span>
              </li>
              <li className="flex gap-2.5">
                <IconCheck className="mt-0.5 shrink-0 text-helper" />
                <span>
                  <strong>التعبير الكتابي:</strong> استبدال المفردات بأخرى أجمل وأدق وكتابة تعبير قصير.
                </span>
              </li>
            </ul>
          </div>

          <FishScene className="anim-rise anim-rise-3 w-full rounded-2xl shadow-card ring-1 ring-line" />
        </aside>
      </div>

      <div className="anim-rise anim-rise-4 mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-xl border border-secondary/30 bg-secondary-soft/60 p-4 text-xs leading-6 text-primary-deep">
        <IconPen className="mt-0.5 shrink-0 text-lg text-secondary" />
        <p>
          أصدقائي الطلاب: هذا الاختبار من إعداد فريق المادة بالاعتماد على درس «السمكة الذهبية» من منهاج الصف الخامس
          الأساسي (الفصل الأول). الفقرات التدريبية الواردة فيه من إنشاء الاختبار وليست نقلاً حرفياً من الكتاب.
          بالتوفيق!
        </p>
      </div>
    </main>
  );
}
