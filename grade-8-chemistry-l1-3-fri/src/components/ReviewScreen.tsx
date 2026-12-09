import type { AnswerMap } from "@/lib/scoring";
import type { Question } from "@/data/questions";
import { isAnswered, gradeBranch } from "@/lib/scoring";
import { Rich } from "@/lib/rich";
import { Figure } from "./Figures";
import { ContactBar } from "./ContactBar";

interface Props {
  name: string;
  questions: Question[];
  answers: AnswerMap;
  onEditQuestion: (index: number) => void;
  onConfirm: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Source-styled pre-submit review; it shows only the student's own responses. */
export function ReviewScreen({ name, questions, answers, onEditQuestion, onConfirm }: Props) {
  const branches = questions.flatMap((question) => question.branches);
  const answered = branches.filter((branch) => isAnswered(branch, answers[branch.id])).length;
  const unanswered = branches.length - answered;
  const max = branches.reduce((sum, branch) => sum + branch.mark, 0);

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="no-print border-b border-line bg-card">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div>
            <span
              className="font-mono text-[14px] font-600 tracking-tight text-ink sm:text-[15px]"
              dir="ltr"
              style={{ direction: "ltr", unicodeBidi: "isolate" }}
            >
              Grade 8 Chemistry L1-3-FRI
            </span>
            <p className="micro mt-0.5 text-muted">Review before submission</p>
          </div>
          <span className="rounded-full border border-line bg-paper2 px-3 py-1.5 text-[13px] text-body">{name}</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1080px] px-4 py-6 sm:px-6 lg:py-9">
        <section className="card p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="micro text-ink">Review answers</p>
              <h1 className="mt-1 text-[20px] font-600 text-body">راجع إجاباتك قبل تأكيد التسليم</h1>
              <p className="mt-2 max-w-2xl text-[14px] leading-7 text-muted">
                يمكنك الرجوع إلى أي سؤال وتعديل إجابتك. لا تعرض هذه الصفحة مفاتيح الإجابة أو الشروحات.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEditQuestion(0)}
              className="rounded-[10px] border border-line bg-card px-4 py-2 text-[14px] font-600 text-body transition-colors hover:border-azure"
            >
              العودة للاختبار
            </button>
          </div>

          <dl className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
            {[
              { label: "أسئلة", value: questions.length },
              { label: "فروع مجاب عنها", value: `${answered}/${branches.length}` },
              { label: "العلامة الكلية", value: max },
            ].map((item) => (
              <div key={item.label} className="bg-card px-3 py-3 text-center">
                <dd className="tnum font-mono text-xl font-600 text-ink">{item.value}</dd>
                <dt className="mt-1 text-[12px] text-muted">{item.label}</dt>
              </div>
            ))}
          </dl>

          {unanswered > 0 && (
            <p className="mt-4 rounded-lg border border-amber/50 bg-amber/10 px-3 py-2.5 text-[13.5px] leading-6 text-[#7A5A1E]" role="status">
              بقي {unanswered} فرعاً بلا إجابة. يمكنك المتابعة للتعديل أو تأكيد التسليم الآن.
            </p>
          )}
        </section>

        <div className="mt-5 space-y-5">
          {questions.map((question, qi) => {
            const questionMax = question.branches.reduce((sum, branch) => sum + branch.mark, 0);
            return (
              <article key={question.id} className="card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper2 px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-md bg-ink font-mono text-[13px] font-600 text-white">
                      {pad(qi + 1)}
                    </span>
                    <div>
                      <span className="micro text-ink">Question {pad(qi + 1)}</span>
                      <p className="text-[12px] text-muted">{questionMax} marks</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEditQuestion(qi)}
                    className="rounded-[10px] border border-line bg-card px-4 py-2 text-[13.5px] font-600 text-body transition-colors hover:border-azure"
                  >
                    تعديل السؤال
                  </button>
                </div>

                {question.stimulus && (
                  <div className="border-b border-line px-4 py-3.5 text-[15.5px] font-600 leading-8 sm:px-5">
                    <Rich text={question.stimulus} />
                  </div>
                )}
                {question.figure && <div className="px-4 pt-4 sm:px-5"><Figure id={question.figure} /></div>}

                <div className="divide-y divide-line">
                  {question.branches.map((branch, bi) => {
                    const done = isAnswered(branch, answers[branch.id]);
                    const studentAnswer = gradeBranch(branch, answers[branch.id]).student;
                    return (
                      <section key={branch.id} className="px-4 py-4 sm:px-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[12.5px] font-600 tnum text-ink">
                            فرع {qi + 1}.{bi + 1}
                          </span>
                          <span className="flex items-center gap-2">
                            <span className={`rounded-full border px-2.5 py-0.5 text-[12px] font-600 ${done ? "border-teal/50 bg-teal/10 text-[#2F7A76]" : "border-line bg-paper2 text-muted"}`}>
                              {done ? "تمت الإجابة" : "بلا إجابة"}
                            </span>
                            <span className="tnum font-mono text-[13px] font-600 text-ink">{branch.mark} marks</span>
                          </span>
                        </div>
                        <p className="mt-2 text-[15.5px] leading-8 text-body"><Rich text={branch.prompt} /></p>
                        {branch.figure && <div className="mt-3 max-w-[280px]"><Figure id={branch.figure} /></div>}
                        <div className="mt-3 rounded-xl border border-line bg-paper2 p-3">
                          <div className="micro mb-1.5 text-muted">إجابة الطالب</div>
                          <p className="min-h-7 text-[14.5px] leading-7 text-body">
                            {studentAnswer ? <Rich text={studentAnswer} /> : <span className="text-muted">لم تُدخل إجابة بعد.</span>}
                          </p>
                        </div>
                      </section>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        <div className="no-print mt-5 rounded-xl border border-line bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onEditQuestion(0)}
              className="rounded-[10px] border border-line bg-paper2 px-4 py-2.5 text-[14px] font-600 text-body transition-colors hover:border-azure"
            >
              العودة للتعديل
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="rounded-[10px] bg-amber px-6 py-2.5 text-[15px] font-700 text-inkdeep transition-[filter] hover:brightness-95"
            >
              تأكيد التسليم والتصحيح
            </button>
          </div>
        </div>
      </main>

      <ContactBar />
    </div>
  );
}
