import Link from "next/link";
import { Fragment } from "react";
import { ContactStrip } from "@/components/contact-strip";
import { notFound, redirect } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { examQuestions, getAcceptedAlternatives, getCorrectAnswer, totalExamMarks } from "@/exam";
import { isTeacherAuthenticated } from "@/server/teacher-auth";

export const dynamic = "force-dynamic";

type PrintMode = "exam" | "key" | "guide";

const titles: Record<PrintMode, string> = {
  exam: "Printable Examination",
  key: "Printable Answer Key",
  guide: "Printable Marking Guide",
};

export default async function TeacherPrintPage({ params }: { params: Promise<{ document: string }> }) {
  if (!await isTeacherAuthenticated()) redirect("/teacher");
  const { document } = await params;
  if (document !== "exam" && document !== "key" && document !== "guide") notFound();
  const mode = document as PrintMode;

  return (
    <main className="print-document">
      <ContactStrip placement="top" />
      <header className="print-toolbar no-print"><Link href="/teacher" className="button button-secondary">Back to Teacher Area</Link><strong>{titles[mode]}</strong><PrintButton label="Print document" /></header>
      <div className="paper-sheet">
        <header className="paper-header">
          <p>VERSION B</p><h1>English Exam – Grade 8</h1><h2>{titles[mode]}</h2>
          {mode === "exam" && <div className="print-name-field"><span>Student Name:</span><i /></div>}
          <div className="paper-meta"><span>{examQuestions.length} main questions</span><span>Total: {totalExamMarks} marks</span><span>Answer all parts in English</span></div>
        </header>
        {mode === "exam" && <div className="print-instructions"><strong>Instructions</strong><ol><li>Read every passage and instruction carefully.</li><li>Answer every sub-question. Mark values are shown beside each part.</li><li>For multiple-choice items, select A, B, C, or D.</li><li>Write all answers in English. Only the vocabulary prompts themselves are in Arabic.</li></ol></div>}
        {mode === "guide" && <div className="print-instructions"><strong>Marking overview</strong><p>Total: {totalExamMarks} marks. Curriculum: {examQuestions.filter((question) => question.source.category === "Curriculum").length} questions / {examQuestions.filter((question) => question.source.category === "Curriculum").reduce((sum, question) => sum + question.marks, 0)} marks. Grammar: {examQuestions.filter((question) => question.source.category === "Grammar").length} questions / {examQuestions.filter((question) => question.source.category === "Grammar").reduce((sum, question) => sum + question.marks, 0)} marks. Apply the item-level criteria below. Accept listed linguistic alternatives and award partial credit only where the rubric identifies separate creditworthy ideas.</p></div>}

        {examQuestions.map((question, questionIndex) => (
          <section className="print-question" key={question.id}>
            <header><span>Question {questionIndex + 1}</span><h2>{question.title}</h2><strong>{question.marks} marks</strong></header>
            {mode !== "exam" && <p className="print-source">{question.source.category} · {question.source.repository} · {question.source.lesson}{question.source.referenceNote ? ` · ${question.source.referenceNote}` : ""}</p>}
            <p className="print-instruction">{question.instruction}</p>
            {question.context && <div className="print-context"><strong>{question.context.heading}</strong>{question.context.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}
            {question.parts.map((part, partIndex) => {
              const segment = question.segments?.find((item) => item.startPartId === part.id);
              return <Fragment key={part.id}>
                {segment && <section className="print-segment"><span>Integrated lesson section</span><h2>{segment.title}</h2><p>{segment.instruction}</p>{mode !== "exam" && <p className="print-source">{segment.source.category} · {segment.source.repository} · {segment.source.lesson}</p>}{segment.context && <div className="print-context"><strong>{segment.context.heading}</strong>{segment.context.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}</section>}
              <article className="print-part">
                <div className="print-part-title"><span>{questionIndex + 1}.{partIndex + 1}</span><p>{part.prompt}</p><strong>[{part.marks}]</strong></div>
                {part.arabicPrompt && <div className="arabic-prompt print-arabic" dir="rtl" lang="ar">{part.arabicPrompt}</div>}
                {part.options && <div className="print-options">{part.options.map((option, index) => <span key={option}><b>{String.fromCharCode(65 + index)}.</b> {option}</span>)}</div>}
                {part.tokens && mode === "exam" && <p className="print-tokens">{part.tokens.join("  /  ")}</p>}
                {mode === "exam" && part.kind !== "choice" && part.kind !== "reorder" && <div className={`print-answer-line${part.kind === "textarea" ? " long" : ""}`} />}
                {mode === "exam" && part.kind === "reorder" && <div className="print-answer-line" />}
                {mode !== "exam" && <div className="print-key"><span>Correct answer</span><p>{getCorrectAnswer(part)}</p></div>}
                {mode === "key" && getAcceptedAlternatives(part).length > 0 && <div className="print-key"><span>Accepted alternatives</span><p>{getAcceptedAlternatives(part).join(" · ")}</p></div>}
                {mode === "guide" && <><div className="print-key"><span>Explanation</span><p>{part.explanation}</p></div><div className="print-key"><span>Marking and partial-credit rule</span><p>{part.partialRule}</p></div>{getAcceptedAlternatives(part).length > 0 && <div className="print-key"><span>Accepted alternatives</span><p>{getAcceptedAlternatives(part).join(" · ")}</p></div>}</>}
              </article>
              </Fragment>;
            })}
          </section>
        ))}
        <footer className="paper-footer">Prepared by Engineer Somer Shaheen · Phone: 0930215022 · WhatsApp: https://wa.me/963930215022</footer>
      </div>
      <ContactStrip />
    </main>
  );
}
