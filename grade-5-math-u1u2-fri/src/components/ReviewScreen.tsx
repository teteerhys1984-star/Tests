import { QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from "../data/questions";
import { isAnswered } from "../lib/grading";
import type { Answers } from "../lib/store";
import { Rich } from "../lib/rich";
import { Figure } from "./figures";
import { ContactBar } from "./ContactBar";

export function ReviewScreen({ studentName, answers, onBack, onConfirm }: { studentName: string; answers: Answers; onBack: () => void; onConfirm: () => void }) {
  const answered = QUESTIONS.flatMap((q) => q.parts).filter((p) => isAnswered(p, answers[p.id])).length;
  return <div className="flex min-h-screen flex-col">
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <section className="rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
        <span className="rounded-full bg-goldlight px-3 py-1 text-xs font-bold text-navy">مراجعة قبل التسليم</span>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-navy">راجِع إجاباتك يا {studentName}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink2">لم تُعرض الإجابات الصحيحة بعد. يمكنك العودة للاختبار وتعديل إجاباتك؛ التسليم النهائي سيعرض النتيجة والتصحيح.</p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-cream2 p-3 text-center"><b className="font-display text-xl text-navy">{answered}/{TOTAL_PARTS}</b><p className="text-xs text-ink2">فرع مجاب</p></div>
          <div className="rounded-xl bg-cream2 p-3 text-center"><b className="font-display text-xl text-navy">{TOTAL_PARTS - answered}</b><p className="text-xs text-ink2">فرع غير مجاب</p></div>
          <div className="rounded-xl bg-cream2 p-3 text-center"><b className="font-display text-xl text-gold">{TOTAL_MARKS}</b><p className="text-xs text-ink2">علامة الاختبار</p></div>
          <div className="rounded-xl bg-cream2 p-3 text-center"><b className="font-display text-xl text-sage">{QUESTIONS.length}</b><p className="text-xs text-ink2">سؤالاً رئيسياً</p></div>
        </div>
      </section>
      <section className="mt-5 space-y-3">
        {QUESTIONS.map((q) => <article key={q.id} className="rounded-2xl border border-line bg-card p-4 sm:p-5">
          <h2 className="font-display font-bold text-navy">السؤال {q.ordinal}</h2>
          {q.intro && <p className="mt-2 text-sm leading-relaxed text-ink2"><Rich text={q.intro}/></p>}
          {q.figure && <div className="mt-3"><Figure id={q.figure}/></div>}
          <div className="mt-3 space-y-2">{q.parts.map((p) => {
            const value = answers[p.id];
            const responded = isAnswered(p, value);
            const answer = p.kind === "mcq" ? p.options?.find((o) => o.key === value?.choice)?.text : (p.fields ?? []).map((f) => `${f.label ? `${f.label}: ` : ""}${value?.fields?.[f.key] ?? ""}`).filter((x) => x.trim()).join("، ");
            return <div key={p.id} className={`rounded-xl border p-3 ${responded ? "border-sage/40 bg-sage/10" : "border-gold/50 bg-goldlight/35"}`}>
              <div className="flex flex-wrap items-center gap-2"><b className="grid h-6 w-6 place-items-center rounded-full bg-navy text-xs text-cream">{p.label}</b><span className="text-xs font-bold text-ink2">{responded ? "تمت الإجابة" : "لم تتم الإجابة"}</span><span className="ms-auto text-xs font-bold text-ink2">{p.marks} علامات</span></div>
              <p className="mt-2 text-sm leading-relaxed text-ink"><Rich text={p.prompt}/></p>
              {p.figure && <div className="mt-2"><Figure id={p.figure}/></div>}
              <p className="mt-1 text-sm text-navy"><b>إجابتك: </b>{answer ? <Rich text={answer}/> : "—"}</p>
            </div>;
          })}</div>
        </article>)}
      </section>
      <div className="sticky bottom-0 mt-5 flex flex-wrap justify-center gap-3 border-t border-line bg-cream/95 p-3 backdrop-blur-sm">
        <button onClick={onBack} className="rounded-xl border border-line bg-card px-6 py-3 font-display font-bold text-navy hover:border-navy">العودة إلى الاختبار</button>
        <button onClick={onConfirm} className="rounded-xl bg-gold px-7 py-3 font-display font-extrabold text-navy shadow-sm hover:bg-navy hover:text-cream">تأكيد التسليم النهائي</button>
      </div>
    </main><ContactBar/>
  </div>;
}
