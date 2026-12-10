import { useMemo, useRef } from "react";
import { ContactBar } from "@/components/contact-bar";
import { CheckIcon, ChevronLeft, ChevronRight, SectionIcon, UserIcon, VolumeIcon, VolumeOffIcon } from "@/components/icons";
import { QuestionCard } from "@/components/question-card";
import { ORDERED_QUESTIONS } from "@/lib/exam/data";
import { isFieldAnswered } from "@/lib/exam/grade";
import type { ExamState } from "@/lib/exam/storage";
import type { Answer, Answers, Part, Question } from "@/lib/exam/types";

type Fill = "done" | "partial" | "empty";

function partFill(p: Part, a: Answers): Fill {
  const n = p.fields.filter((f) => isFieldAnswered(f, a[f.id])).length;
  if (n === 0) return "empty";
  return n === p.fields.length ? "done" : "partial";
}

function questionFill(q: Question, a: Answers): Fill {
  const fills = q.parts.map((p) => partFill(p, a));
  if (fills.every((f) => f === "done")) return "done";
  if (fills.every((f) => f === "empty")) return "empty";
  return "partial";
}

const FILL_LABEL: Record<Fill, string> = { done: "مكتمل", partial: "غير مكتمل", empty: "لم يُجب" };

function Dot({ fill }: { fill: Fill }) {
  const cls = fill === "done" ? "bg-green" : fill === "partial" ? "bg-gold" : "bg-line";
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${cls}`} aria-hidden="true" />;
}

export function ExamScreen({
  session,
  muted,
  onChange,
  onCurrent,
  onReview,
  onMute,
}: {
  session: ExamState;
  muted: boolean;
  onChange: (id: string, value: Answer) => void;
  onCurrent: (index: number) => void;
  onReview: () => void;
  onMute: () => void;
}) {
  const topRef = useRef<HTMLDivElement>(null);
  const { name, answers, current } = session;
  const q = ORDERED_QUESTIONS[current] ?? ORDERED_QUESTIONS[0];
  const last = current === ORDERED_QUESTIONS.length - 1;

  const totals = useMemo(() => {
    let done = 0;
    let all = 0;
    for (const qq of ORDERED_QUESTIONS) for (const p of qq.parts) for (const f of p.fields) {
      all++;
      if (isFieldAnswered(f, answers[f.id])) done++;
    }
    return { done, all };
  }, [answers]);

  const goTo = (i: number, partId?: string) => {
    onCurrent(i);
    requestAnimationFrame(() => {
      if (partId) document.getElementById(`part-${partId}`)?.scrollIntoView?.({ behavior: "smooth", block: "start" });
      else topRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    });
  };

  const Nav = (
    <nav aria-label="التنقل بين الأسئلة" className="card p-4">
      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="font-semibold">الأسئلة</span>
        <span className="text-muted">أُجيب عن {totals.done} من {totals.all} خانة</span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {ORDERED_QUESTIONS.map((qq, i) => {
          const fill = questionFill(qq, answers);
          const active = i === current;
          return (
            <button
              key={qq.id}
              onClick={() => goTo(i)}
              aria-current={active ? "step" : undefined}
              aria-label={`السؤال ${i + 1}: ${FILL_LABEL[fill]}`}
              className={`sec-${qq.section} relative grid h-11 place-items-center rounded-xl border text-base font-bold transition-colors ${
                active ? "border-green bg-green text-white" : "border-line bg-card hover:bg-paper2"
              }`}
            >
              {i + 1}
              <span className="absolute inset-x-0 bottom-1 flex justify-center"><Dot fill={fill} /></span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 border-t border-line pt-3">
        <div className="mb-2 text-sm font-semibold">فروع السؤال {current + 1}</div>
        <div className="flex flex-wrap gap-2">
          {q.parts.map((p) => (
            <button
              key={p.id}
              onClick={() => goTo(current, p.id)}
              aria-label={`الفرع ${p.label}: ${FILL_LABEL[partFill(p, answers)]}`}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-1.5 text-sm font-semibold hover:bg-paper2"
            >
              {p.label}<Dot fill={partFill(p, answers)} />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><Dot fill="done" /> مكتمل</span>
        <span className="inline-flex items-center gap-1.5"><Dot fill="partial" /> غير مكتمل</span>
        <span className="inline-flex items-center gap-1.5"><Dot fill="empty" /> لم يُجب</span>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-green text-white"><UserIcon width={18} height={18} /></span>
            <div className="min-w-0 leading-tight">
              <div className="truncate font-semibold">{name}</div>
              <div className="text-xs text-muted">تُحفظ إجاباتك تلقائياً على هذا الجهاز</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-ghost !px-3" onClick={onMute} aria-pressed={muted} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} title={muted ? "تشغيل الصوت" : "كتم الصوت"}>
              {muted ? <VolumeOffIcon /> : <VolumeIcon />}
              <span className="hidden sm:inline">{muted ? "الصوت مكتوم" : "كتم الصوت"}</span>
            </button>
            <button type="button" className="btn btn-gold whitespace-nowrap" onClick={onReview}>
              <CheckIcon /> مراجعة الإجابات
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-5 px-4 py-5 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-20 lg:self-start">{Nav}</aside>
        <div ref={topRef} className="scroll-mt-24">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted">
            <SectionIcon section={q.section} width={16} height={16} />
            <span>السؤال {current + 1} من {ORDERED_QUESTIONS.length}</span>
          </div>
          <QuestionCard q={q} number={current + 1} answers={answers} onChange={onChange} />
          <div className="mt-5 flex items-center justify-between gap-3">
            <button className="btn btn-ghost" disabled={current === 0} onClick={() => goTo(current - 1)}>
              <ChevronRight /> السؤال السابق
            </button>
            {last ? (
              <button type="button" className="btn btn-gold" onClick={onReview}><CheckIcon /> مراجعة الإجابات</button>
            ) : (
              <button className="btn btn-primary" onClick={() => goTo(current + 1)}>السؤال التالي <ChevronLeft /></button>
            )}
          </div>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}
