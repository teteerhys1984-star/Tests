import { QUESTIONS, type Item, type Question } from "../data/exam";
import { IconArrowLeft, IconArrowRight, IconCheck, IconSend } from "./icons";

interface Props {
  answers: Record<string, string>;
  answeredCount: number;
  totalBranches: number;
  onEdit: (questionIndex: number) => void;
  onSubmit: () => void;
}

function shown(item: Item, response: string | undefined): string {
  if (!response?.trim()) return "Not answered yet";
  return item.kind === "multi" ? response.split("|").filter(Boolean).join(", ") : response.trim();
}

function QuestionSummary({ q, questionIndex, answers, onEdit }: {
  q: Question;
  questionIndex: number;
  answers: Record<string, string>;
  onEdit: (questionIndex: number) => void;
}) {
  const answered = q.items.filter((item) => !!answers[item.id]?.trim()).length;
  return (
    <section className="card p-4 sm:p-5">
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-extrabold text-white">{questionIndex + 1}</span>
          <div className="min-w-0">
            <h2 className="en text-lg font-extrabold">{q.title}</h2>
            <p className="en text-sm text-muted">{answered} of {q.items.length} parts answered</p>
          </div>
        </div>
        <button className="btn btn-ghost px-4 py-2 text-sm" onClick={() => onEdit(questionIndex)}>
          <IconArrowRight size={16} /><span className="en">Edit</span>
        </button>
      </header>
      <p className="en mb-3 text-sm text-muted">{q.instruction}</p>
      {q.instructionAr && <p dir="rtl" lang="ar" className="ar mb-3 text-sm text-muted">{q.instructionAr}</p>}
      {q.passage && <div className="en mb-3 space-y-2 rounded-xl bg-bg2/70 p-3 text-sm">{q.passage.map((line, i) => <p key={i}>{line}</p>)}</div>}
      {q.dialogue && (
        <div className="en mb-3 space-y-1 rounded-xl bg-bg2/70 p-3 text-sm">
          {q.dialogue.map((line, i) => <p key={i}><b>{line.who}:</b> {line.text.replace(/\{\d\}/g, "____")}</p>)}
        </div>
      )}
      <ul className="space-y-2">
        {q.items.map((item) => {
          const response = answers[item.id] ?? "";
          return (
            <li key={item.id} className="flex flex-wrap items-start gap-2 rounded-xl border border-line bg-white p-3">
              <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-bg2 px-1.5 text-xs font-extrabold text-primary-dark">{item.label}</span>
              <div className="min-w-0 flex-1">
                {q.id === "q-vocab" ? (
                  <p dir="rtl" lang="ar" className="ar mb-1 font-bold">{item.prompt}</p>
                ) : item.prompt ? (
                  <p className="en mb-1 font-semibold">{item.prompt}</p>
                ) : null}
                <p className="en break-words text-sm text-muted"><span className="font-bold text-ink">Your answer: </span>{shown(item, response)}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${response.trim() ? "bg-teal/35 text-ink" : "bg-bg2 text-muted"}`}>
                {response.trim() ? <><IconCheck size={12} className="mr-1 inline" />Answered</> : "Not answered"}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function ReviewView({ answers, answeredCount, totalBranches, onEdit, onSubmit }: Props) {
  return (
    <div className="space-y-5">
      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="en">
            <h1 className="text-2xl font-extrabold sm:text-3xl">Review your answers</h1>
            <p className="mt-1 text-muted">{answeredCount} of {totalBranches} parts answered. You can edit any question before submission.</p>
            <p className="mt-1 text-sm text-muted">Model answers and explanations are not shown before you submit.</p>
          </div>
          <button className="btn btn-ghost" onClick={() => onEdit(0)}>
            <IconArrowLeft size={17} /><span className="en">Back to test</span>
          </button>
        </div>
      </section>
      {QUESTIONS.map((q, index) => <QuestionSummary key={q.id} q={q} questionIndex={index} answers={answers} onEdit={onEdit} />)}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button className="btn btn-ghost" onClick={() => onEdit(0)}>
          <IconArrowLeft size={17} /><span className="en">Edit answers</span>
        </button>
        <button className="btn btn-primary order-first w-full sm:order-none sm:w-auto" onClick={onSubmit}>
          <IconSend size={18} /><span className="en">Submit test</span>
        </button>
      </div>
    </div>
  );
}
