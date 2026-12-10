import { ContactBar } from "@/components/contact-bar";
import { CheckIcon, ChevronRight } from "@/components/icons";
import { PassageView } from "@/components/question-card";
import { ORDERED_QUESTIONS, partMarks } from "@/lib/exam/data";
import { fmt, isFieldAnswered, studentText } from "@/lib/exam/grade";
import type { ExamState } from "@/lib/exam/storage";
import { SECTION_LABEL } from "@/lib/exam/types";

export function ReviewScreen({ session, onBack, onEdit, onSubmit }: { session: ExamState; onBack: () => void; onEdit: (index: number) => void; onSubmit: () => void }) {
  const all = ORDERED_QUESTIONS.flatMap((q) => q.parts.flatMap((p) => p.fields));
  const answered = all.filter((f) => isFieldAnswered(f, session.answers[f.id])).length;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print border-b border-line bg-paper/95">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <h1 className="m-0 text-xl font-bold text-green">مراجعة الإجابات قبل التسليم</h1>
            <p className="m-0 text-sm text-muted">أُجيب عن {answered} من {all.length} خانة. لا تظهر الإجابات الصحيحة في هذه الصفحة.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost" onClick={onBack}><ChevronRight /> العودة إلى الأسئلة</button>
            <button className="btn btn-gold" onClick={onSubmit}><CheckIcon /> تسليم الاختبار</button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 gap-4 px-4 py-6">
        {ORDERED_QUESTIONS.map((q, qi) => (
          <section key={q.id} className={`sec-${q.section} card overflow-hidden`}>
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3" style={{ background: "var(--sec-bg)" }}>
              <span className="flex items-center gap-3 font-bold" style={{ color: "var(--sec)" }}>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-card">{qi + 1}</span>
                السؤال {qi + 1} — {SECTION_LABEL[q.section]}
              </span>
              <button className="btn btn-ghost no-print !px-3 !py-1" onClick={() => onEdit(qi)}>تعديل</button>
            </header>
            <div className="grid gap-4 px-4 py-4">
              {q.intro && <p className="m-0 font-medium">{q.intro}</p>}
              {q.passage && <PassageView passage={q.passage} />}
              {q.parts.map((p) => (
                <div key={p.id} className="rounded-xl border border-line p-3">
                  <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                    <h2 className="m-0 flex items-start gap-2 text-base font-semibold leading-8">
                      <span className="grid h-7 min-w-7 place-items-center rounded-lg bg-paper2 px-1 text-sm font-bold" style={{ color: "var(--sec)" }}>{p.label}</span>
                      <span className="whitespace-pre-line">{p.prompt}</span>
                    </h2>
                    <span className="rounded-full bg-paper2 px-3 py-0.5 text-sm font-bold">{fmt(partMarks(p))} علامات</span>
                  </div>
                  <div className="grid gap-2">
                    {p.fields.map((f) => {
                      const value = session.answers[f.id];
                      const done = isFieldAnswered(f, value);
                      return (
                        <div key={f.id} className="rounded-lg bg-paper px-3 py-2 text-sm">
                          <div className="font-semibold">{f.label ?? "الإجابة"}</div>
                          <div className={done ? "whitespace-pre-wrap text-ink" : "whitespace-pre-wrap text-muted"}>
                            {done ? studentText(f, value) : "لم تُجب عن هذه الخانة"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>
      <ContactBar />
    </div>
  );
}
