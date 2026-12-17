import type { ReactNode } from "react";
import type { Branch, Fig, Question } from "@/exam/types";
import { LETTERS } from "@/exam/types";
import { SRC } from "@/exam/data";
import { Figure } from "./Figures";
import { Ltr, Rich } from "./Rich";
import { AtomLogo, Phone, SoundOff, SoundOn, WhatsApp } from "./Icons";

export const TITLE = "اختبار الكيمياء – الصف السابع – الوحدة الرابعة – الدرس الأول: الذرّة";

/* ───────── شريط التواصل ───────── */
export function ContactBar() {
  return (
    <footer className="no-print mt-10 rounded-3xl bg-slate-900 px-4 py-4 text-white sm:px-6">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="text-center sm:text-start">
          <div className="text-[12px] text-slate-400">للتواصل</div>
          <div className="text-[16px] font-bold">المهندس سومر شاهين</div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[15px] font-semibold transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="اتصال هاتفي بالرقم 0930215022"
          >
            <Phone width={18} height={18} />
            <Ltr>0930215022</Ltr>
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-[15px] font-bold text-slate-900 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="مراسلة عبر واتساب"
          >
            <WhatsApp width={20} height={20} />
            <Ltr>WhatsApp</Ltr>
          </a>
        </div>
      </div>
    </footer>
  );
}

/* ───────── ترويسة ───────── */
export function TopBar({
  muted,
  onToggleMute,
  right,
  compact = true,
}: {
  muted: boolean;
  onToggleMute: () => void;
  right?: ReactNode;
  compact?: boolean;
}) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <AtomLogo width={22} height={22} />
        </span>
        <div className="min-w-0 flex-1">
          <div className={"truncate font-bold text-slate-900 " + (compact ? "text-[13px] sm:text-[14px]" : "text-[15px]")}>{TITLE}</div>
        </div>
        {right}
        <button
          type="button"
          onClick={onToggleMute}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
          aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
          title={muted ? "تشغيل الصوت" : "كتم الصوت"}
        >
          {muted ? <SoundOff /> : <SoundOn />}
        </button>
      </div>
    </header>
  );
}

/* ───────── نص السؤال الرئيسي ───────── */
export function QuestionHead({ q, children }: { q: Question; children?: ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-[20px] font-extrabold text-white">
          <Ltr>{q.id}</Ltr>
        </span>
        <div className="min-w-0 flex-1 pt-1 text-[17px] font-semibold leading-8 text-slate-900">
          {q.stem ? <Rich text={q.stem} /> : null}
        </div>
      </div>
      {q.fig && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
          <Figure fig={q.fig} />
        </div>
      )}
      {children}
    </div>
  );
}

/* ───────── مراجعة فرع (بعد التسليم / منطقة المعلم) ───────── */
export function ReviewBranch({
  branch,
  chosen,
  mode,
  qfig,
}: {
  branch: Branch;
  chosen?: number | null;
  mode: "student" | "teacher";
  qfig?: Fig;
}) {
  const isStudent = mode === "student";
  const status = !isStudent ? null : chosen === null || chosen === undefined ? "none" : chosen === branch.correct ? "correct" : "wrong";
  const earned = status === "correct" ? branch.marks : 0;
  return (
    <section className="avoid-break rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-slate-900 px-2 py-0.5 text-[13px] font-bold text-white">
          <Ltr>
            {branch.q}.{branch.b}
          </Ltr>
        </span>
        {isStudent && (
          <span
            className={
              "rounded-lg px-2 py-0.5 text-[13px] font-bold " +
              (status === "correct"
                ? "bg-emerald-100 text-emerald-800"
                : status === "wrong"
                  ? "bg-rose-100 text-rose-800"
                  : "bg-slate-100 text-slate-700")
            }
          >
            {status === "correct" ? "إجابة صحيحة" : status === "wrong" ? "إجابة خاطئة" : "لم تُجب"}
          </span>
        )}
        <span className="rounded-lg bg-indigo-50 px-2 py-0.5 text-[13px] font-bold text-indigo-800">
          {isStudent ? (
            <>
              العلامة: <Ltr>{earned}</Ltr> من <Ltr>{branch.marks}</Ltr>
            </>
          ) : (
            <>
              العلامة: <Ltr>{branch.marks}</Ltr>
            </>
          )}
        </span>
      </div>

      <div className="text-[16px] font-semibold leading-8 text-slate-900">
        <Rich text={branch.prompt} />
      </div>
      {branch.fig && (
        <div className="my-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
          <Figure fig={branch.fig} />
        </div>
      )}

      <ul className="mt-3 space-y-2">
        {branch.options.map((o, i) => {
          const isCorrect = i === branch.correct;
          const isChosen = chosen === i;
          const cls = isCorrect
            ? "border-emerald-400 bg-emerald-50"
            : isChosen
              ? "border-rose-400 bg-rose-50"
              : "border-slate-200 bg-white";
          return (
            <li key={i} className={"rounded-xl border p-2.5 " + cls}>
              <div className="flex items-start gap-2.5">
                <span
                  className={
                    "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[14px] font-extrabold " +
                    (isCorrect ? "bg-emerald-600 text-white" : isChosen ? "bg-rose-600 text-white" : "bg-slate-100 text-slate-700")
                  }
                >
                  <Ltr>{LETTERS[i]}</Ltr>
                </span>
                <div className="min-w-0 flex-1 text-[15px] leading-7 text-slate-900">
                  <Rich text={o.text} />
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {isCorrect && <span className="rounded-md bg-emerald-600 px-1.5 py-0.5 text-[12px] font-bold text-white">الإجابة الصحيحة</span>}
                    {isChosen && isStudent && <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[12px] font-bold text-white">إجابتك</span>}
                  </div>
                  <p className={"mt-1 text-[13.5px] leading-6 " + (isCorrect ? "text-emerald-900" : "text-slate-600")}>
                    <b>{isCorrect ? "سبب صحة الخيار: " : "سبب خطأ الخيار: "}</b>
                    <Rich text={o.why} />
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-3 rounded-xl bg-indigo-50 p-3 text-[14.5px] leading-7 text-indigo-950">
        <b>التفسير العلمي: </b>
        <Rich text={branch.explain} />
      </div>

      {!isStudent && <SourceBlock branch={branch} qfig={qfig} />}
    </section>
  );
}

const NUMS_LABEL: Record<string, string> = {
  book: "الأرقام والمعطيات: مأخوذة من أمثلة الكتاب أو رسومه (الصياغة جديدة)",
  new: "الأرقام والمعطيات: جديدة صحيحة علمياً، وغير منسوبة إلى الكتاب",
  none: "مفهوم علمي بلا أرقام خاصة",
};

export function SourceBlock({ branch, qfig }: { branch: Branch; qfig?: Fig }) {
  const s = branch.src;
  const fig = branch.fig ?? qfig;
  const drawn = fig && (fig.kind === "atom" || fig.kind === "scale" || fig.kind === "apple");
  const shown = fig && !drawn;
  return (
    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-[13.5px] leading-7 text-slate-800">
      <div className="mb-1 font-bold text-amber-900">المصدر</div>
      <dl className="grid gap-x-3 gap-y-0.5 sm:grid-cols-[130px_1fr]">
        <dt className="font-bold">الوحدة</dt>
        <dd>{s.unit}</dd>
        <dt className="font-bold">الدرس</dt>
        <dd>{s.lesson}</dd>
        <dt className="font-bold">الصفحة</dt>
        <dd>
          ص <Rich text={s.pages} />
        </dd>
        <dt className="font-bold">القسم</dt>
        <dd>{s.section}</dd>
        <dt className="font-bold">ملف المصدر</dt>
        <dd>
          <Ltr className="break-all font-mono text-[12.5px]">{s.file}</Ltr>
        </dd>
        <dt className="font-bold">المهارة المقيسة</dt>
        <dd>{s.skill}</dd>
        <dt className="font-bold">نوع المحتوى</dt>
        <dd>
          <ul className="list-disc pe-4">
            <li>المعلومة العلمية: من الكتاب (الصفحات أعلاه) كما في ملف الدرس</li>
            <li>صياغة السؤال والخيارات: جديدة مصاغة للتقييم (غير منسوبة إلى الكتاب)</li>
            <li>{NUMS_LABEL[s.nums]}</li>
            {drawn && <li>الرسم: معاد بناؤه تعليمياً برمجياً (SVG حتمي)، وليس صورة الكتاب نفسها</li>}
            {shown && <li>الجدول/البطاقة/الحوار: عرض جديد للبيانات</li>}
          </ul>
        </dd>
      </dl>
    </div>
  );
}

export function SourceNote() {
  return (
    <p className="text-[12.5px] text-slate-500">
      المستودع: <Ltr className="break-all">{SRC.repo}</Ltr>
    </p>
  );
}
