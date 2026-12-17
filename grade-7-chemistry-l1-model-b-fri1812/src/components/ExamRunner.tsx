import { useState } from "react";
import { allBranches, exam, type Choice } from "../data/exam";
import type { Answers } from "../lib/exam-engine";
import { QuestionFigure } from "./Figures";
import { Icon } from "./Icons";
import { RichText } from "./RichText";

export function ExamRunner({ answers, storageHealthy, onAnswer, onSubmit }: { answers: Answers; storageHealthy: boolean; onAnswer: (id: string, choice: Choice) => void; onSubmit: () => void }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const question = exam[questionIndex];
  const answeredCount = allBranches.filter((branch) => answers[branch.id]).length;
  const goTo = (index: number) => {
    setQuestionIndex(index);
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <main className="exam-main">
      <div className="progress-dock no-print">
        <div className="site-container py-4">
          <div className="flex items-center justify-between gap-4 text-xs font-bold text-slate-600 sm:text-sm">
            <span>أجبت عن <b dir="ltr" className="text-indigo-700">{answeredCount} / 36</b> فرعاً</span>
            <span className={`flex items-center gap-2 ${storageHealthy ? "" : "text-amber-700"}`}><Icon name="save" className={`h-4 w-4 ${storageHealthy ? "text-indigo-500" : "text-amber-600"}`} />{storageHealthy ? "الحفظ التلقائي مفعّل" : "تعذّر الحفظ في هذا المتصفح"}</span>
          </div>
          <div className="neutral-progress" role="progressbar" aria-label="نسبة الفروع المجابة" aria-valuemin={0} aria-valuemax={36} aria-valuenow={answeredCount}>
            <span style={{ width: `${(answeredCount / 36) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="site-container grid gap-6 py-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-9">
        <aside className="question-nav no-print" aria-label="التنقل بين الأسئلة">
          <div className="question-nav-inner">
            <p className="mb-3 hidden text-xs font-extrabold text-slate-500 lg:block">الأسئلة</p>
            <div className="question-number-grid">
              {exam.map((item, index) => {
                const complete = item.branches.every((branch) => answers[branch.id]);
                return <button type="button" key={item.id} onClick={() => goTo(index)} className={`question-number ${index === questionIndex ? "current" : ""} ${complete ? "complete" : ""}`} aria-label={`السؤال ${index + 1}، ${complete ? "جميع فروعه مجابة" : "فروعه غير مكتملة"}`} aria-current={index === questionIndex ? "step" : undefined}>{index + 1}</button>;
              })}
            </div>
            <p className="mt-4 hidden text-[11px] font-semibold leading-relaxed text-slate-400 lg:block">اللون الداكن يدل على السؤال الحالي فقط، ولا يدل على صحة الإجابات.</p>
          </div>
        </aside>

        <section className="exam-sheet" aria-labelledby="current-question">
          <div className="mb-6 flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <h1 id="current-question" className="text-xl font-black text-slate-900 sm:text-2xl">السؤال {questionIndex + 1}</h1>
            <div className="flex items-center gap-2" aria-label="حالة فروع السؤال">
              {question.branches.map((branch, index) => <span key={branch.id} className={`branch-status ${answers[branch.id] ? "answered" : ""}`} title={`الفرع ${index + 1}: ${answers[branch.id] ? "مجاب" : "غير مجاب"}`}>{index + 1}</span>)}
            </div>
          </div>

          <div key={question.id} className="question-transition">
            {question.branches.map((branch, branchIndex) => (
              <fieldset key={branch.id} className="branch-block">
                <legend className="branch-legend">
                  <span className="branch-index">{branchIndex + 1}</span>
                  <RichText className="branch-prompt">{branch.prompt}</RichText>
                </legend>
                {branch.figure && <QuestionFigure spec={branch.figure} />}
                <div className="options-grid">
                  {branch.options.map((option) => {
                    const selected = answers[branch.id] === option.label;
                    return (
                      <label key={option.label} className={`answer-option ${selected ? "selected" : ""}`}>
                        <input type="radio" name={branch.id} value={option.label} checked={selected} onChange={() => onAnswer(branch.id, option.label)} className="sr-only" />
                        <span className="option-letter" dir="ltr">{option.label}</span>
                        <RichText className="option-text">{option.text}</RichText>
                        <span className="option-radio" aria-hidden="true"><span /></span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="exam-actions no-print">
            <div className="flex gap-2">
              <button type="button" className="secondary-button" disabled={questionIndex === 0} onClick={() => goTo(questionIndex - 1)}><Icon name="arrow" className="h-4 w-4" />السابق</button>
              <button type="button" className="secondary-button" disabled={questionIndex === exam.length - 1} onClick={() => goTo(questionIndex + 1)}>التالي<Icon name="arrow" className="h-4 w-4 rotate-180" /></button>
            </div>
            <button type="button" className="submit-button" onClick={onSubmit}><Icon name="check" />تسليم الاختبار</button>
          </div>
        </section>
      </div>
    </main>
  );
}
