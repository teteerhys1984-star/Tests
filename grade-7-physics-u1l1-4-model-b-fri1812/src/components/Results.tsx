import { Award, CheckCircle2, ChevronDown, Download, FileText, HelpCircle, LockKeyhole, Printer, RotateCcw, XCircle } from "lucide-react";
import { EXAM_TITLE, QUESTIONS } from "../exam";
import { formatMarks, getBranchGrade } from "../exam/grading";
import { downloadAttemptReport } from "../exam/report";
import type { Attempt } from "../exam/types";
import { StudentAnswerView } from "./AnswerInput";
import { ContactBar } from "./ContactBar";
import { RichText, Tex } from "./Physics";

export function Results({ attempt, onRetake, onTeacher, onResend }: { attempt: Attempt; onRetake: () => void; onTeacher: () => void; onResend: () => void }) {
  const { grade } = attempt;
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - grade.score / 100);

  return (
    <div className="results-shell" dir="rtl">
      <header className="results-header">
        <div><FileText size={22} /><strong>{EXAM_TITLE}</strong></div>
        <div className="results-actions no-print">
          <button type="button" className="icon-button" onClick={onTeacher} aria-label="منطقة المعلم" title="منطقة المعلم"><LockKeyhole size={19} /></button>
          <button type="button" className="secondary-button" onClick={() => window.print()}><Printer size={18} />طباعة النتائج</button>
          <button type="button" className="secondary-button" onClick={onResend}>إعادة إرسال محاولة Sheets نفسها</button>
          <button type="button" className="secondary-button" onClick={() => downloadAttemptReport(attempt)}><Download size={18} />تنزيل تقرير TXT</button>
          <button type="button" className="primary-small" onClick={onRetake}><RotateCcw size={18} />محاولة جديدة</button>
        </div>
      </header>

      <main className="results-main">
        <section className="score-hero result-enter">
          <div className="score-copy">
            <span className="result-kicker"><Award size={19} /> تم تسليم الاختبار</span>
            <h1>نتيجة {attempt.studentName}</h1>
            <p>يمكنك الآن مراجعة إجاباتك، وخطوات الحل، وتفصيل العلامات التي حصلت عليها في كل فرع.</p>
            <div className="score-number"><Tex tex={formatMarks(grade.score)} /><span>من <Tex tex={formatMarks(grade.max)} /> علامة · {grade.score / grade.max * 100 >= 95 ? "Excellent" : grade.score / grade.max * 100 >= 85 ? "Very Good" : grade.score / grade.max * 100 >= 75 ? "Good" : grade.score / grade.max * 100 >= 65 ? "Acceptable" : grade.score / grade.max * 100 >= 50 ? "Weak" : "Needs Support"}</span></div>
          </div>
          <div className="score-ring" aria-label={`النسبة المئوية ${grade.score} بالمئة`}>
            <svg viewBox="0 0 180 180">
              <circle cx="90" cy="90" r={radius} fill="none" stroke="#e1ecef" strokeWidth="14" />
              <circle className="score-ring-value" cx="90" cy="90" r={radius} fill="none" stroke="#0891b2" strokeWidth="14" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} transform="rotate(-90 90 90)" />
            </svg>
            <div><Tex tex={`${formatMarks(grade.score)}\\%`} /><span>النسبة المئوية</span></div>
          </div>
        </section>

        <section className="result-stats result-enter delay-1" aria-label="ملخص الفروع">
          <article className="correct"><CheckCircle2 /><div><strong><Tex tex={String(grade.correct)} /></strong><span>إجابات صحيحة بعلامة كاملة</span></div></article>
          <article className="wrong"><XCircle /><div><strong><Tex tex={String(grade.wrong)} /></strong><span>إجابات خاطئة أو جزئية</span></div></article>
          <article className="unanswered"><HelpCircle /><div><strong><Tex tex={String(grade.unanswered)} /></strong><span>فروع غير مجابة</span></div></article>
        </section>
        <p className="counting-note">يُحتسب الفرع «صحيحاً» في الملخص عند حصوله على علامته الكاملة. أما الفرع المجاب بعلامة جزئية فيظهر ضمن الخاطئة أو الجزئية، وعلامته الفعلية محفوظة بالتفصيل.</p>

        <section className="review-section">
          <div className="review-heading"><div><span>التصحيح التفصيلي</span><h2>راجع كل سؤال وفرع</h2></div><span><Tex tex="30" /> فرعاً</span></div>
          <div className="result-questions">
            {QUESTIONS.map((question) => {
              const questionGrade = grade.questions.find((item) => item.questionId === question.id)!;
              return (
                <details className="result-question" key={question.id}>
                  <summary>
                    <span className="result-question-number"><Tex tex={String(question.number)} /></span>
                    <span className="result-question-title">السؤال {question.number}</span>
                    <span className="result-question-score"><Tex tex={`${formatMarks(questionGrade.earned)} / ${formatMarks(questionGrade.max)}`} /></span>
                    <ChevronDown size={20} className="details-chevron" />
                  </summary>
                  <div className="result-question-body">
                    <div className="review-context"><RichText parts={question.context} /></div>
                    {question.branches.map((branch) => {
                      const branchGrade = getBranchGrade(grade, branch.id)!;
                      const status = !branchGrade.answered ? "غير مجاب" : branchGrade.fullyCorrect ? "علامة كاملة" : branchGrade.earned > 0 ? "علامة جزئية" : "تحتاج إلى مراجعة";
                      return (
                        <article className="review-branch" key={branch.id}>
                          <div className="review-branch-heading">
                            <span className="branch-label">{branch.label}</span>
                            <span className={`review-status ${branchGrade.fullyCorrect ? "full" : branchGrade.earned > 0 ? "partial" : ""}`}>{status}</span>
                            <strong><Tex tex={`${formatMarks(branchGrade.earned)} / ${formatMarks(branch.marks)}`} /></strong>
                          </div>
                          <div className="review-prompt"><RichText parts={branch.prompt} /></div>
                          <div className="answer-comparison">
                            <div className="student-answer-box"><span>إجابتك</span><div><StudentAnswerView branch={branch} value={attempt.answers[branch.id]} /></div></div>
                            <div className="correct-answer-box"><span>الإجابة الصحيحة</span><div><RichText parts={branch.key.final} /></div></div>
                          </div>
                          <div className="solution-block">
                            <h4>خطوات الحل والتفسير</h4>
                            <ol>{branch.key.steps.map((step, index) => <li key={index}><RichText parts={step} /></li>)}</ol>
                            <div className="law-list">{branch.key.laws.map((law) => <Tex key={law} tex={law} block />)}</div>
                          </div>
                          <div className="partial-credit">
                            <h4>العلامات الجزئية</h4>
                            <div>{branchGrade.breakdown.map((line, index) => <span key={index}><em>{line.item}</em><b><Tex tex={`${formatMarks(line.earned)} / ${formatMarks(line.max)}`} /></b></span>)}</div>
                          </div>
                          <details className="grading-notes">
                            <summary>ملاحظات التصحيح والإجابات البديلة</summary>
                            <div><strong>أخطاء شائعة</strong><ul>{branch.key.commonErrors.map((error) => <li key={error}>{error}</li>)}</ul></div>
                            <div><strong>صيغ مقبولة</strong><ul>{branch.key.alternatives.map((alternative) => <li key={alternative}>{alternative}</li>)}</ul></div>
                          </details>
                        </article>
                      );
                    })}
                  </div>
                </details>
              );
            })}
          </div>
        </section>
        <div className="bottom-download no-print"><button type="button" className="download-wide" onClick={() => downloadAttemptReport(attempt)}><Download size={21} />تنزيل التقرير الكامل بصيغة TXT<span>UTF-8 · يتضمن الحلول والعلامات الجزئية</span></button></div>
      </main>
      <ContactBar />
    </div>
  );
}
