import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ListChecks, Menu, Save, Send, Volume2, VolumeX, X } from "lucide-react";
import { ALL_BRANCHES, EXAM_TITLE, QUESTIONS } from "../exam";
import { formatMarks, isBranchAnswered, isBranchComplete } from "../exam/grading";
import type { AnswerMap, AnswerValue } from "../exam/types";
import { AnswerInput } from "./AnswerInput";
import { answerToPlain } from "../exam/report";
import { ContactBar } from "./ContactBar";
import { PhysicsFigure, RichText, Tex } from "./Physics";

interface ExamProps {
  studentName: string;
  answers: AnswerMap;
  currentQuestion: number;
  onAnswer: (branchId: string, value: AnswerValue) => void;
  onNavigate: (index: number) => void;
  onSubmit: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export function Exam({ studentName, answers, currentQuestion, onAnswer, onNavigate, onSubmit, muted, onToggleMute }: ExamProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const question = QUESTIONS[currentQuestion];
  const completeCount = ALL_BRANCHES.filter((branch) => isBranchComplete(branch, answers[branch.id])).length;
  const progress = (completeCount / ALL_BRANCHES.length) * 100;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }, [currentQuestion]);

  const navigate = (index: number) => {
    onNavigate(index);
    setMenuOpen(false);
  };

  const navigation = (
    <>
      <div className="navigator-heading"><ListChecks size={19} /><strong>أسئلة الاختبار</strong><span>{completeCount} / 30</span></div>
      <div className="question-nav-grid">
        {QUESTIONS.map((item, index) => {
          const complete = item.branches.filter((branch) => isBranchComplete(branch, answers[branch.id])).length;
          const answered = item.branches.filter((branch) => isBranchAnswered(branch, answers[branch.id])).length;
          return (
            <button
              type="button"
              key={item.id}
              className={`${index === currentQuestion ? "current" : ""} ${complete === 3 ? "complete" : answered > 0 ? "partial" : ""}`}
              onClick={() => navigate(index)}
              aria-label={`السؤال ${item.number}: ${complete} فروع مكتملة من 3`}
              aria-current={index === currentQuestion ? "page" : undefined}
            >
              <Tex tex={String(item.number)} />
              <span className="nav-dots" aria-hidden="true">
                {item.branches.map((branch) => (
                  <i key={branch.id} className={isBranchComplete(branch, answers[branch.id]) ? "done" : isBranchAnswered(branch, answers[branch.id]) ? "started" : ""} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <div className="navigator-legend"><span><i className="done" /> مكتمل</span><span><i className="started" /> قيد الإجابة</span><span><i /> غير مجاب</span></div>
      <div className="save-note"><Save size={16} /><span>تُحفظ إجاباتك تلقائياً على هذا الجهاز</span></div>
    </>
  );

  return (
    <div className="exam-shell" dir="rtl">
      <header className="exam-header">
        <div className="exam-header-title">
          <button type="button" className="icon-button mobile-menu-button" onClick={() => setMenuOpen(true)} aria-label="فتح قائمة الأسئلة"><Menu size={21} /></button>
          <div><strong>{EXAM_TITLE}</strong><span>الطالب: {studentName}</span></div>
        </div>
        <div className="exam-header-actions">
          <div className="answered-counter" aria-label={`${completeCount} فروع مكتملة من 30`}><span>الفروع المكتملة</span><strong dir="ltr">{completeCount} / 30</strong></div>
          <button type="button" className="icon-button" onClick={onToggleMute} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}>{muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button>
          <button type="button" className="submit-button" onClick={() => setReviewOpen(true)}><Send size={18} />مراجعة وتسليم</button>
        </div>
        <div className="exam-progress-track"><span style={{ width: `${progress}%` }} /></div>
      </header>

      <div className={`nav-backdrop ${menuOpen ? "open" : ""}`} onClick={() => setMenuOpen(false)} />
      <aside className={`mobile-nav-drawer ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        <button type="button" className="icon-button drawer-close" onClick={() => setMenuOpen(false)} aria-label="إغلاق قائمة الأسئلة"><X size={20} /></button>
        {navigation}
      </aside>

      <main className="exam-layout">
        <aside className="desktop-navigator">{navigation}</aside>
        <div className="question-column">
          <article className="question-card question-enter" key={question.id}>
            <div className="question-topline">
              <div><span>السؤال</span><strong><Tex tex={String(question.number)} /></strong><small>من 10</small></div>
              <span className="question-marks"><Tex tex="10" /> علامات</span>
            </div>
            <div className="question-context"><RichText parts={question.context} /></div>
            {question.figure && <PhysicsFigure kind={question.figure} />}
            <div className="branches-list">
              {question.branches.map((branch) => {
                const answered = isBranchAnswered(branch, answers[branch.id]);
                const complete = isBranchComplete(branch, answers[branch.id]);
                return (
                  <section className="branch-card" key={branch.id} id={branch.id}>
                    <div className="branch-meta">
                      <span className="branch-label">{branch.label}</span>
                      <span className="branch-marks"><Tex tex={formatMarks(branch.marks)} /> {branch.marks === 1 ? "علامة" : "علامات"}</span>
                      <span className={`answer-status ${complete ? "complete" : answered ? "started" : ""}`}>
                        {complete && <Check size={14} />}{complete ? "مجاب" : answered ? "قيد الإجابة" : "غير مجاب"}
                      </span>
                    </div>
                    <AnswerInput branch={branch} value={answers[branch.id] ?? {}} onChange={(value) => onAnswer(branch.id, value)} />
                  </section>
                );
              })}
            </div>
          </article>

          <div className="question-footer-actions">
            <button type="button" className="secondary-button" disabled={currentQuestion === 0} onClick={() => navigate(currentQuestion - 1)}><ArrowRight size={19} />السؤال السابق</button>
            <span><Tex tex={String(currentQuestion + 1)} /> / <Tex tex="10" /></span>
            {currentQuestion < QUESTIONS.length - 1 ? (
              <button type="button" className="next-button" onClick={() => navigate(currentQuestion + 1)}>السؤال التالي<ArrowLeft size={19} /></button>
            ) : (
              <button type="button" className="submit-button large" onClick={() => setReviewOpen(true)}><Send size={19} />مراجعة وتسليم<ChevronLeft size={18} /></button>
            )}
          </div>
        </div>
      </main>
      {reviewOpen && <div className="review-overlay" role="dialog" aria-modal="true" aria-labelledby="review-title"><section className="review-panel"><button className="icon-button" type="button" onClick={() => setReviewOpen(false)} aria-label="إغلاق المراجعة">×</button><h2 id="review-title">مراجعة الإجابات قبل التسليم</h2><p>تحقق من كل فرع؛ يمكنك الرجوع لأي سؤال قبل اعتماد التسليم النهائي.</p><div className="review-list">{QUESTIONS.flatMap((item,index)=>item.branches.map(branch=><article key={branch.id}><strong>السؤال {item.number} · {branch.label} · {branch.marks} علامات</strong><span>{answerToPlain(branch,answers[branch.id])}</span><button type="button" className="secondary-button" onClick={()=>{navigate(index);setReviewOpen(false)}}>العودة لهذا السؤال</button></article>))}</div><div className="review-actions"><button type="button" className="secondary-button" onClick={()=>setReviewOpen(false)}>متابعة الإجابة</button><button type="button" className="submit-button" onClick={()=>{setReviewOpen(false);onSubmit()}}>التسليم النهائي</button></div></section></div>}
      <ContactBar />
    </div>
  );
}
