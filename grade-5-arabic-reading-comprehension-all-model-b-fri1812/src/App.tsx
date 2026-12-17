import { useEffect, useMemo, useState } from "react";
import {
  quizQuestions,
  sourceCatalog,
  sourceReadingBlocks,
  type AnswerSlot,
  type QuizBranch,
  type QuizQuestion,
} from "@/content/assessment";
import {
  buildReport,
  gradeQuiz,
  isBranchComplete,
  type BranchResult,
  type QuizResult,
  type SavedAnswers,
} from "@/lib/grading";

const DRAFT_KEY = "exam:grade-5-arabic-reading-comprehension-all-model-b-fri1812:draft";
const ATTEMPTS_KEY = "exam:grade-5-arabic-reading-comprehension-all-model-b-fri1812:attempts";
const TEACHER_PASSWORD = "somer173";

type View = "start" | "exam" | "results" | "teacher-login" | "teacher";
type Draft = { studentName: string; answers: SavedAnswers; submitted: boolean };
type SavedAttempt = { studentName: string; answers: SavedAnswers };

const letters = ["أ", "ب", "ج"];

function readDraft(): Draft | null {
  try {
    const value = localStorage.getItem(DRAFT_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as Partial<Draft>;
    if (typeof parsed.studentName !== "string" || !parsed.studentName.trim()) return null;
    return {
      studentName: parsed.studentName,
      answers: parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {},
      submitted: Boolean(parsed.submitted),
    };
  } catch {
    return null;
  }
}

function readAttempts(): SavedAttempt[] {
  try {
    const value = localStorage.getItem(ATTEMPTS_KEY);
    if (!value) return [];
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is SavedAttempt =>
        Boolean(entry) && typeof entry.studentName === "string" && entry.answers && typeof entry.answers === "object",
    );
  } catch {
    return [];
  }
}

function arabicNumber(value: number) {
  return new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(value);
}

function arabicScore(value: number) {
  return new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(value);
}

function branchLabel(index: number) {
  return letters[index] ?? arabicNumber(index + 1);
}

function isQuestionComplete(question: QuizQuestion, answers: SavedAnswers) {
  return question.branches.every((item) => isBranchComplete(question, item.id, answers));
}

function hasAnyAnswer(question: QuizQuestion, answers: SavedAnswers) {
  return question.branches.some((item) => item.slots.some((slot) => (answers[slot.id] ?? "").trim().length > 0));
}

function Icon({ name, size = 18 }: { name: "book" | "sound" | "mute" | "teacher" | "arrow" | "download" | "print"; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (name === "book") {
    return (
      <svg {...common}>
        <path d="M12 7.2c-2.1-2-5.1-2.7-8-2.2v13.2c3.1-.5 6 .2 8 2.1 2-1.9 4.9-2.6 8-2.1V5c-2.9-.5-5.9.2-8 2.2Z" />
        <path d="M12 7.2v13.1M7 8.3c1.1 0 2.2.2 3.1.6M17 8.3c-1.1 0-2.2.2-3.1.6" />
      </svg>
    );
  }
  if (name === "sound") {
    return (
      <svg {...common}>
        <path d="M4 10v4h3l5 4V6l-5 4H4Z" />
        <path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a8.5 8.5 0 0 1 0 11" />
      </svg>
    );
  }
  if (name === "mute") {
    return (
      <svg {...common}>
        <path d="M4 10v4h3l5 4V6l-5 4H4Z" />
        <path d="m16 9 5 6m0-6-5 6" />
      </svg>
    );
  }
  if (name === "teacher") {
    return (
      <svg {...common}>
        <path d="M3 8.5 12 4l9 4.5-9 4.5-9-4.5Z" />
        <path d="M6.5 10.3v5.2c3.6 2.8 7.4 2.8 11 0v-5.2M21 9v6" />
      </svg>
    );
  }
  if (name === "arrow") {
    return (
      <svg {...common}>
        <path d="M19 12H5m0 0 6 6m-6-6 6-6" />
      </svg>
    );
  }
  if (name === "download") {
    return (
      <svg {...common}>
        <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
        <path d="M5 17v3h14v-3" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M14 3v5h5M9 13h7M9 17h7" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="whatsapp-icon" viewBox="0 0 32 32" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.02 3.2A12.58 12.58 0 0 0 5.2 22.2L3.5 28.4l6.35-1.66a12.57 12.57 0 1 0 6.17-23.54Zm0 22.9c-1.9 0-3.75-.5-5.37-1.46l-.38-.22-3.77.99 1.01-3.67-.25-.4a10.34 10.34 0 1 1 8.76 4.76Zm5.68-7.75c-.31-.16-1.84-.91-2.12-1.02-.29-.1-.5-.16-.7.16-.21.31-.81 1.02-.99 1.23-.18.21-.36.23-.67.08-.31-.16-1.31-.49-2.5-1.55-.92-.82-1.54-1.83-1.72-2.14-.18-.31-.02-.48.14-.63.14-.14.31-.36.47-.54.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.54-.08-.16-.7-1.69-.96-2.31-.26-.61-.51-.53-.7-.54l-.6-.01c-.21 0-.54.08-.82.39-.28.31-1.08 1.05-1.08 2.57s1.1 2.98 1.25 3.18c.16.21 2.17 3.32 5.26 4.65.74.32 1.31.51 1.76.65.74.24 1.42.21 1.95.13.59-.09 1.84-.75 2.1-1.48.26-.73.26-1.36.18-1.49-.08-.13-.28-.21-.59-.36Z"
      />
    </svg>
  );
}

function Header({
  view,
  muted,
  onToggleMute,
  onTeacher,
}: {
  view: View;
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
}) {
  const teacherView = view === "teacher" || view === "teacher-login";
  return (
    <header className="site-header">
      <a className="brand-mark" href="#top" aria-label="بداية الصفحة">
        <span className="brand-icon"><Icon name="book" size={22} /></span>
        <span className="brand-copy">
          <strong>اللغة العربية</strong>
          <span>الصف الخامس الأساسي</span>
        </span>
      </a>
      <nav className="header-actions" aria-label="أدوات الصفحة">
        <button className="quiet-button" type="button" onClick={onToggleMute} aria-pressed={muted}>
          <Icon name={muted ? "mute" : "sound"} />
          <span>{muted ? "الصوت مكتوم" : "كتم الصوت"}</span>
        </button>
        {!teacherView && (
          <button className="quiet-button teacher-link" type="button" onClick={onTeacher}>
            <Icon name="teacher" />
            <span>منطقة المعلمة</span>
          </button>
        )}
      </nav>
    </header>
  );
}

function BookIllustration() {
  return (
    <svg className="book-illustration" viewBox="0 0 480 390" role="img" aria-label="كتاب مفتوح تحيط به أوراق نباتية وريشة كتابة">
      <defs>
        <linearGradient id="bookPaper" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fffefa" />
          <stop offset="1" stopColor="#f4eaf8" />
        </linearGradient>
        <linearGradient id="bookCover" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#9884c4" />
          <stop offset="1" stopColor="#6f5b9e" />
        </linearGradient>
      </defs>
      <ellipse cx="241" cy="327" rx="171" ry="24" fill="#e4dce9" opacity=".65" />
      <path d="M77 270c42-29 103-28 162-4v55c-58-24-119-26-162 4V270Z" fill="url(#bookCover)" />
      <path d="M241 266c61-25 119-25 163 4v55c-43-30-104-28-163-4v-55Z" fill="#78659f" />
      <path d="M87 260c43-29 98-22 154 1v50c-56-23-111-30-154-1v-50Z" fill="url(#bookPaper)" stroke="#d5c8dd" strokeWidth="2" />
      <path d="M241 261c56-23 111-30 154-1v50c-43-29-98-22-154 1v-50Z" fill="url(#bookPaper)" stroke="#d5c8dd" strokeWidth="2" />
      <path d="M241 261v50" stroke="#c6b6d1" strokeWidth="2" />
      <path d="M111 274c30-13 67-12 105 2M111 286c31-12 68-11 105 3M111 298c31-11 68-10 105 4" fill="none" stroke="#d5c8dd" strokeWidth="2" strokeLinecap="round" />
      <path d="M266 276c38-14 73-15 104-4M266 288c38-13 73-14 104-3M266 300c38-12 73-13 104-2" fill="none" stroke="#d5c8dd" strokeWidth="2" strokeLinecap="round" />
      <path d="M346 65c23 31 25 69 7 106-14 29-40 49-74 57 8-36 7-64 24-99 13-27 25-47 43-64Z" fill="#dfb7cb" />
      <path d="M346 67c-16 49-32 94-63 158" fill="none" stroke="#9d6c91" strokeWidth="3" strokeLinecap="round" />
      <path d="M347 66c10 32 7 61-6 82M337 91c-18 9-31 23-41 43M326 119c-17 8-30 20-41 35" fill="none" stroke="#b77f9b" strokeWidth="2" strokeLinecap="round" />
      <path d="M348 224c4 27-1 47-15 65" fill="none" stroke="#8372a2" strokeWidth="3" strokeLinecap="round" />
      <path d="M91 145c22-16 48-15 68 2-19 21-43 25-68 12M97 159c13 13 28 21 45 22" fill="none" stroke="#79a795" strokeWidth="3" strokeLinecap="round" />
      <path d="M126 184c17-18 39-21 61-9-13 23-34 32-61 27M132 196c15 8 33 10 48 5" fill="none" stroke="#79a795" strokeWidth="3" strokeLinecap="round" />
      <path d="M382 153c-17-13-36-12-52 2 14 17 32 20 52 10M377 165c-10 10-22 16-35 17" fill="none" stroke="#8fb6a2" strokeWidth="3" strokeLinecap="round" />
      <path d="M67 88h14m-7-7v14M402 239h14m-7-7v14M376 55h8m-4-4v8" stroke="#d5a5bb" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="86" cy="218" r="4" fill="#d9adbf" />
      <circle cx="397" cy="99" r="4" fill="#8fb6a2" />
      <path d="M80 333c43-19 103-17 161 5m0 0c61-22 121-24 164-5" fill="none" stroke="#b4a4c4" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

function ContactFooter() {
  return (
    <footer className="contact-footer">
      <div className="contact-inner">
        <span className="contact-label">للتواصل</span>
        <strong>المهندس سومر شاهين</strong>
        <a className="phone-link" href="tel:0930215022" dir="ltr">0930215022</a>
        <a className="whatsapp-link" href="https://wa.me/963930215022" target="_blank" rel="noreferrer" aria-label="التواصل عبر WhatsApp">
          <WhatsAppIcon />
          <span>WhatsApp</span>
        </a>
      </div>
    </footer>
  );
}

function StartPage({
  name,
  onNameChange,
  onStart,
  error,
}: {
  name: string;
  onNameChange: (value: string) => void;
  onStart: () => void;
  error: string;
}) {
  return (
    <main className="start-page page-enter" id="top">
      <section className="start-composition">
        <div className="start-copy">
          <div className="start-eyebrow"><span className="eyebrow-stroke" />قراءة، فهم، واكتشاف</div>
          <h1 aria-label="اختبار اللغة العربية – الصف الخامس – الوحدات الأولى والثانية والثالثة – الفهم القرائي">اختبار اللغة العربية<br /><span>الصف الخامس</span></h1>
          <p className="start-subtitle">الوحدات الأولى والثانية والثالثة – الفهم القرائي</p>
          <p className="start-description">رحلة هادئة بين الحكاية والقصيدة. اقرئي كل عبارة على مهل واختاري ما يناسبها.</p>

          <form className="start-form" onSubmit={(event) => { event.preventDefault(); onStart(); }}>
            <label htmlFor="student-name">اسم الطالبة</label>
            <input
              id="student-name"
              name="studentName"
              type="text"
              required
              autoComplete="name"
              maxLength={70}
              value={name}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="اكتبي اسمك هنا"
            />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary-button start-button" type="submit">
              ابدئي الاختبار
              <span className="button-arrow"><Icon name="arrow" size={17} /></span>
            </button>
          </form>
        </div>
        <div className="start-art-wrap">
          <div className="art-glow" />
          <BookIllustration />
          <span className="art-caption">كلماتٌ تفتح أبواب الحكايات</span>
        </div>
      </section>
      <div className="start-baseline" aria-hidden="true"><span /><span /><span /></div>
    </main>
  );
}

function renderStudentSlot(
  slot: AnswerSlot,
  value: string,
  onChange: (slotId: string, value: string) => void,
  ariaLabel: string,
) {
  if (slot.kind === "text") {
    return (
      <input
        className="poem-input"
        type="text"
        value={value}
        onChange={(event) => onChange(slot.id, event.target.value)}
        aria-label={ariaLabel}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={32}
        dir="rtl"
      />
    );
  }
  return (
    <select
      className="inline-select"
      value={value}
      onChange={(event) => onChange(slot.id, event.target.value)}
      aria-label={ariaLabel}
    >
      <option value="">اختاري...</option>
      {slot.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  );
}

function StudentBranch({
  question,
  branch,
  branchIndex,
  answers,
  onAnswer,
}: {
  question: QuizQuestion;
  branch: QuizBranch;
  branchIndex: number;
  answers: SavedAnswers;
  onAnswer: (slotId: string, value: string) => void;
}) {
  const complete = branch.slots.every((slot) => (answers[slot.id] ?? "").trim().length > 0);
  const slotMap = new Map(branch.slots.map((slot) => [slot.id, slot]));
  let slotIndex = 0;

  return (
    <article className={`branch-row ${complete ? "branch-row-complete" : ""}`}>
      <span className="branch-marker" aria-hidden="true">{branchLabel(branchIndex)}</span>
      <div className="branch-content-wrap">
        <p className="branch-prompt" dir="rtl">
          {branch.parts.map((part, partIndex) => {
            if ("text" in part) return <span key={`text-${partIndex}`}>{part.text}</span>;
            const slot = slotMap.get(part.slotId);
            if (!slot) return null;
            slotIndex += 1;
            return (
              <span className="answer-blank" key={part.slotId}>
                {renderStudentSlot(
                  slot,
                  answers[slot.id] ?? "",
                  onAnswer,
                  `السؤال ${arabicNumber(question.id)}، الفرع ${branchLabel(branchIndex)}، الفراغ ${arabicNumber(slotIndex)}`,
                )}
              </span>
            );
          })}
        </p>
        <div className={`branch-progress ${complete ? "is-complete" : ""}`} aria-live="polite">
          <span className="branch-progress-dot" />
          <span>{complete ? "تمت الإجابة" : "لم تكتمل الإجابة"}</span>
        </div>
      </div>
    </article>
  );
}

function QuestionMap({
  activeIndex,
  answers,
  onSelect,
}: {
  activeIndex: number;
  answers: SavedAnswers;
  onSelect: (index: number) => void;
}) {
  return (
    <nav className="question-map" aria-label="التنقل بين الأسئلة">
      {quizQuestions.map((question, index) => {
        const complete = isQuestionComplete(question, answers);
        const started = hasAnyAnswer(question, answers);
        return (
          <button
            className={`map-number ${index === activeIndex ? "is-active" : ""} ${complete ? "is-complete" : started ? "is-started" : ""}`}
            type="button"
            key={question.id}
            onClick={() => onSelect(index)}
            aria-current={index === activeIndex ? "step" : undefined}
            aria-label={`السؤال ${arabicNumber(question.id)}، ${complete ? "تمت الإجابة عن فروعه" : started ? "بدأت الإجابة عن فروعه" : "لم تتم الإجابة عن فروعه"}`}
          >
            {arabicNumber(question.id)}
          </button>
        );
      })}
    </nav>
  );
}

function ExamPage({
  activeIndex,
  setActiveIndex,
  answers,
  onAnswer,
  onSubmit,
}: {
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  answers: SavedAnswers;
  onAnswer: (slotId: string, value: string) => void;
  onSubmit: () => void;
}) {
  const question = quizQuestions[activeIndex];
  const completeBranches = quizQuestions.reduce(
    (total, item) => total + item.branches.filter((branch) => isBranchComplete(item, branch.id, answers)).length,
    0,
  );
  const totalBranches = quizQuestions.reduce((total, item) => total + item.branches.length, 0);
  const progress = (completeBranches / totalBranches) * 100;
  const questionMarks = question.branches.reduce((total, item) => total + item.maxPoints, 0);

  return (
    <main className="exam-page page-enter" id="top">
      <section className="exam-progress-area" aria-label="تقدم الاختبار">
        <div className="progress-copy">
          <span>السؤال <strong>{arabicNumber(question.id)}</strong> من {arabicNumber(quizQuestions.length)}</span>
          <span>{arabicNumber(completeBranches)} من {arabicNumber(totalBranches)} فرعاً مكتملًا</span>
        </div>
        <div className="progress-track" role="progressbar" aria-label="الفروع المكتملة" aria-valuemin={0} aria-valuemax={totalBranches} aria-valuenow={completeBranches}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <QuestionMap activeIndex={activeIndex} answers={answers} onSelect={setActiveIndex} />
      </section>

      <section className="question-sheet" aria-labelledby="active-question">
        <div className="question-heading">
          <h1 id="active-question">السؤال {arabicNumber(question.id)}</h1>
          <span className="question-score">{arabicScore(questionMarks)} علامات</span>
        </div>
        <div className="branches-list">
          {question.branches.map((item, index) => (
            <StudentBranch
              key={item.id}
              question={question}
              branch={item}
              branchIndex={index}
              answers={answers}
              onAnswer={onAnswer}
            />
          ))}
        </div>
      </section>

      <div className="exam-actions">
        <button
          className="outline-button previous-button"
          type="button"
          onClick={() => setActiveIndex(Math.max(0, activeIndex - 1))}
          disabled={activeIndex === 0}
        >
          <Icon name="arrow" size={16} />
          السؤال السابق
        </button>
        {activeIndex < quizQuestions.length - 1 && (
          <button className="outline-button next-button" type="button" onClick={() => setActiveIndex(activeIndex + 1)}>
            السؤال التالي
            <Icon name="arrow" size={16} />
          </button>
        )}
        <button className="primary-button submit-button" type="button" onClick={onSubmit}>تسليم الاختبار</button>
      </div>
    </main>
  );
}

function staticPrompt(branch: QuizBranch) {
  return branch.parts.map((part, index) => "text" in part
    ? <span key={`prompt-${index}`}>{part.text}</span>
    : <span className="static-blank" key={part.slotId}>ــــــــــ</span>);
}

const statusLabels: Record<BranchResult["status"], string> = {
  correct: "صحيحة بالكامل",
  partial: "صحيحة جزئياً",
  incorrect: "غير صحيحة",
  unanswered: "غير مجابة",
};

function ReviewQuestion({
  question,
  result,
}: {
  question: QuizQuestion;
  result: QuizResult;
}) {
  const questionResult = result.questions.find((item) => item.questionId === question.id);
  if (!questionResult) return null;

  return (
    <details className="review-question">
      <summary>
        <span>السؤال {arabicNumber(question.id)}</span>
        <span className="review-summary-mark">{arabicScore(questionResult.earnedPoints)} / {arabicScore(questionResult.maxPoints)}</span>
      </summary>
      <div className="review-question-body">
        {question.branches.map((branch, branchIndex) => {
          const branchResult = questionResult.branches[branchIndex];
          if (!branchResult) return null;
          return (
            <article className={`review-branch review-${branchResult.status}`} key={branch.id}>
              <div className="review-prompt">
                <span className="branch-marker">{branchLabel(branchIndex)}</span>
                <p>{staticPrompt(branch)}</p>
              </div>
              <div className="review-status-line">
                <span>{statusLabels[branchResult.status]}</span>
                <strong>{arabicScore(branchResult.earnedPoints)} / {arabicScore(branchResult.maxPoints)}</strong>
              </div>
              <div className="answer-review-list">
                {branch.slots.map((slot, slotIndex) => {
                  const slotResult = branchResult.slots[slotIndex];
                  if (!slotResult) return null;
                  return (
                    <div className="answer-review-row" key={slot.id}>
                      <div>
                        <span className="review-label">إجابتك</span>
                        <strong className={slotResult.correct ? "answer-correct" : slotResult.answered ? "answer-missed" : "answer-empty"}>
                          {slotResult.answered ? slotResult.answer : "لم تجيبي"}
                        </strong>
                      </div>
                      <div>
                        <span className="review-label">الإجابة النموذجية</span>
                        <strong>{slot.modelAnswer}</strong>
                      </div>
                      <div>
                        <span className="review-label">البدائل المقبولة</span>
                        <span>{slot.acceptedAnswers.join("، ")}</span>
                      </div>
                      <div className="slot-mark">
                        {slot.kind === "text" && (
                          <span className={slotResult.correct ? "poem-word-ok" : "poem-word-missing"}>
                            {slotResult.correct ? "كلمة محفوظة صحيحة" : "الكلمة المطلوبة غير مكتملة"}
                          </span>
                        )}
                        <strong>{arabicScore(slotResult.earnedPoints)} / {arabicScore(slot.points)}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
              {branch.acceptedPhrases.length > 0 && (
                <p className="accepted-phrase"><span>صياغات مقبولة:</span> {branch.acceptedPhrases.join("، ")}</p>
              )}
              <p className="partial-rule"><span>العلامة الجزئية:</span> {branch.rubric}</p>
            </article>
          );
        })}
      </div>
    </details>
  );
}

function ResultsPage({
  studentName,
  result,
  onDownload,
  onNewAttempt,
}: {
  studentName: string;
  result: QuizResult;
  onDownload: () => void;
  onNewAttempt: () => void;
}) {
  const percentage = Number(result.percent.toFixed(1));
  const circumference = 2 * Math.PI * 48;
  const progressLength = (Math.min(100, percentage) / 100) * circumference;

  return (
    <main className="results-page page-enter" id="top">
      <section className="results-hero">
        <div className="score-ring" aria-label={`العلامة ${arabicScore(result.score)} من ${arabicScore(result.maxScore)}`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="score-ring-track" cx="60" cy="60" r="48" />
            <circle
              className="score-ring-value"
              cx="60"
              cy="60"
              r="48"
              strokeDasharray={`${progressLength} ${circumference}`}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="score-ring-copy"><strong>{arabicScore(result.score)}</strong><span>من ١٠٠</span></div>
        </div>
        <div className="results-intro">
          <span className="results-eyebrow">اكتمل الاختبار</span>
          <h1>أحسنتِ يا {studentName}</h1>
          <p>اختبار اللغة العربية – الصف الخامس – الوحدات الأولى والثانية والثالثة – الفهم القرائي</p>
          <div className="percentage-line"><strong>{arabicScore(percentage)}٪</strong><span>النسبة المئوية</span></div>
        </div>
      </section>

      <section className="result-counts" aria-label="ملخص الإجابات">
        <p><strong>{arabicNumber(result.counts.correct)}</strong><span>صحيحة بالكامل</span></p>
        <p><strong>{arabicNumber(result.counts.partial)}</strong><span>صحيحة جزئياً</span></p>
        <p><strong>{arabicNumber(result.counts.incorrect)}</strong><span>غير صحيحة</span></p>
        <p><strong>{arabicNumber(result.counts.unanswered)}</strong><span>غير مجابة</span></p>
      </section>

      <div className="results-toolbar">
        <div>
          <h2>مراجعة الإجابات</h2>
          <p>تجدين هنا علامتك في كل فرع والإجابات النموذجية والبدائل المقبولة.</p>
        </div>
        <button className="outline-button download-button" type="button" onClick={onDownload}>
          <Icon name="download" />
          تنزيل تقرير TXT
        </button>
      </div>

      <section className="review-list" aria-label="تفصيل العلامات والإجابات">
        {quizQuestions.map((question) => <ReviewQuestion key={question.id} question={question} result={result} />)}
      </section>

      <div className="new-attempt-row">
        <button className="text-button" type="button" onClick={onNewAttempt}>بدء محاولة جديدة</button>
      </div>
    </main>
  );
}

function sourceBlocksFor(lesson: (typeof sourceCatalog)[number]) {
  const headings = sourceReadingBlocks[lesson.slug] ?? [];
  return headings.map((heading) => {
    if (heading === "الفقرة التمهيدية") {
      const block = lesson.blocks.find((item) => item.kind === "paragraph" && !item.title);
      return block?.body ? { heading, body: block.body } : null;
    }
    const block = lesson.blocks.find((item) => item.title === heading);
    return block?.body ? { heading, body: block.body } : null;
  }).filter((item): item is { heading: string; body: string } => Boolean(item));
}

function TeacherQuestion({ question }: { question: QuizQuestion }) {
  return (
    <details className="teacher-question">
      <summary>
        <span>السؤال {arabicNumber(question.id)}</span>
        <span>{question.source.unitTitle} · {arabicScore(question.branches.reduce((sum, item) => sum + item.maxPoints, 0))} علامات</span>
      </summary>
      <div className="teacher-question-content">
        <div className="source-reference">
          <strong>{question.source.lessonTitle}</strong>
          <span>{question.source.grade} · {question.source.semester} · {question.source.unitTitle}</span>
          <span>معرّف الدرس: <code>{question.source.lessonSlug}</code></span>
          <span>عناوين مواضع المصدر: {question.source.headings.join("، ") || "الأبيات المحددة"}</span>
          {question.source.verseOrders.length > 0 && <span>ترتيب الأبيات في المصدر: {question.source.verseOrders.map(arabicNumber).join("، ")}</span>}
          <span>الصفحة: {question.source.pageReference}</span>
          <span>الملف: {question.source.file}</span>
          <a href={question.source.repositoryUrl} target="_blank" rel="noreferrer">مستودع المنهاج الأصلي</a>
        </div>

        {question.branches.map((branch, branchIndex) => (
          <article className="teacher-branch" key={branch.id}>
            <div className="teacher-branch-top">
              <span className="branch-marker">{branchLabel(branchIndex)}</span>
              <p>{staticPrompt(branch)}</p>
              <strong>{arabicScore(branch.maxPoints)} علامات</strong>
            </div>
            <div className="teacher-key-grid">
              {branch.slots.map((slot, slotIndex) => (
                <div className="teacher-key-item" key={slot.id}>
                  <span className="review-label">{slot.kind === "text" ? `الكلمة المحذوفة ${arabicNumber(slotIndex + 1)}` : `الفراغ ${arabicNumber(slotIndex + 1)}`}</span>
                  <strong>{slot.modelAnswer}</strong>
                  <span>المقبول: {slot.acceptedAnswers.join("، ")}</span>
                  <span>العلامة: {arabicScore(slot.points)}</span>
                  {slot.options && <span>الخيارات: {slot.options.map((option) => option.label).join(" / ")}</span>}
                </div>
              ))}
            </div>
            {branch.acceptedPhrases.length > 0 && <p className="teacher-alternatives"><strong>صياغات بديلة مقبولة:</strong> {branch.acceptedPhrases.join("، ")}</p>}
            <p className="partial-rule"><strong>معيار التصحيح الجزئي:</strong> {branch.rubric}</p>
          </article>
        ))}

        {question.source.excerpts.length > 0 && (
          <div className="question-source-excerpts">
            <h3>مقتطفات المصدر المعتمدة</h3>
            {question.source.excerpts.map((excerpt, index) => (
              <blockquote key={`${excerpt.heading}-${index}`}>
                <strong>{excerpt.heading}</strong>
                <p>{excerpt.text}</p>
              </blockquote>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}

function SourceLibrary() {
  return (
    <section className="teacher-library">
      <div className="teacher-section-heading">
        <div><span className="teacher-kicker">المحتوى المعتمد</span><h2>النصوص والقصائد</h2></div>
        <p>مقتطفات ومفردات وأبيات من الدروس الثمانية المحددة في ملف المنهاج.</p>
      </div>
      {sourceCatalog.map((lesson) => (
        <details className="teacher-source" key={lesson.slug}>
          <summary>
            <span>{lesson.title}</span>
            <span>{lesson.unitTitle}</span>
          </summary>
          <div className="teacher-source-content">
            <p className="source-path">{lesson.gradeSlug === "grade-5" ? "الصف الخامس" : lesson.gradeSlug} · الفصل الأول · {lesson.slug} · src/content/curriculum.json</p>
            {sourceBlocksFor(lesson).map((block, index) => (
              <div className="source-text-block" key={`${block.heading}-${index}`}>
                <strong>{block.heading}</strong>
                <p>{block.body}</p>
              </div>
            ))}
            {lesson.verses.length > 0 && (
              <div className="source-verses">
                <h3>الأبيات كما وردت في المصدر</h3>
                {lesson.verses.map((verse) => (
                  <blockquote key={verse.order}>
                    <strong>البيت {arabicNumber(verse.order)}</strong>
                    <p className="source-verse-text">{verse.verseText}</p>
                    <p>{verse.explanation}</p>
                    <span>{verse.glossary}</span>
                  </blockquote>
                ))}
              </div>
            )}
            <details className="source-vocabulary">
              <summary>مفردات الدرس الواردة في المستودع</summary>
              <ul>
                {lesson.vocab.map((item) => <li key={item.word}><strong>{item.word}</strong> {item.meaning}</li>)}
              </ul>
            </details>
          </div>
        </details>
      ))}
    </section>
  );
}

function AttemptReview({ attempt }: { attempt: SavedAttempt }) {
  const result = useMemo(() => gradeQuiz(quizQuestions, attempt.answers), [attempt.answers]);
  return (
    <details className="teacher-attempt">
      <summary>
        <span>{attempt.studentName}</span>
        <strong>{arabicScore(result.score)} / {arabicScore(result.maxScore)}</strong>
      </summary>
      <div className="attempt-details">
        <div className="attempt-summary-line">
          <span>النسبة: {arabicScore(result.percent)}٪</span>
          <span>صحيحة بالكامل: {arabicNumber(result.counts.correct)}</span>
          <span>صحيحة جزئياً: {arabicNumber(result.counts.partial)}</span>
          <span>غير صحيحة: {arabicNumber(result.counts.incorrect)}</span>
          <span>غير مجابة: {arabicNumber(result.counts.unanswered)}</span>
        </div>
        <section className="review-list teacher-attempt-review">
          {quizQuestions.map((question) => <ReviewQuestion key={question.id} question={question} result={result} />)}
        </section>
      </div>
    </details>
  );
}

function TeacherPage({
  attempts,
  onPrint,
  onReturn,
}: {
  attempts: SavedAttempt[];
  onPrint: () => void;
  onReturn: () => void;
}) {
  useEffect(() => {
    let savedState: { element: HTMLDetailsElement; open: boolean }[] = [];
    const details = () => Array.from(document.querySelectorAll<HTMLDetailsElement>(".teacher-page details"));
    const beforePrint = () => {
      savedState = details().map((element) => ({ element, open: element.open }));
      savedState.forEach(({ element }) => { element.open = true; });
    };
    const afterPrint = () => {
      savedState.forEach(({ element, open }) => { element.open = open; });
      savedState = [];
    };

    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    return () => {
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, []);

  return (
    <main className="teacher-page page-enter print-area" id="top">
      <div className="teacher-page-heading">
        <div>
          <span className="teacher-kicker">الصف الخامس · الفصل الأول</span>
          <h1>منطقة المعلمة</h1>
          <p>اختبار الفهم القرائي للوحدات الثلاث الأولى. مجموع العلامات ١٠٠.</p>
        </div>
        <div className="teacher-actions no-print">
          <button className="outline-button" type="button" onClick={onPrint}><Icon name="print" /> طباعة</button>
          <button className="text-button" type="button" onClick={onReturn}>العودة إلى الطالبة</button>
        </div>
      </div>

      <section className="teacher-question-index">
        <div className="teacher-section-heading">
          <div><span className="teacher-kicker">مفتاح داخلي</span><h2>الأسئلة والفروع</h2></div>
          <p>١٥ سؤالاً رئيسياً، ثلاثة فروع لكل سؤال، مع الإجابات والبدائل ومعايير العلامات الجزئية.</p>
        </div>
        {quizQuestions.map((question) => <TeacherQuestion key={question.id} question={question} />)}
      </section>

      <SourceLibrary />

      <section className="teacher-attempts">
        <div className="teacher-section-heading">
          <div><span className="teacher-kicker">محفوظ محلياً على هذا الجهاز</span><h2>محاولات الطالبات</h2></div>
          <p>تظهر هنا المحاولات المسلّمة على هذا المتصفح فقط.</p>
        </div>
        {attempts.length === 0 ? (
          <p className="empty-attempts">لا توجد محاولات محفوظة حتى الآن.</p>
        ) : (
          <div className="attempt-list">{attempts.map((attempt, index) => <AttemptReview key={`${attempt.studentName}-${index}`} attempt={attempt} />)}</div>
        )}
      </section>
    </main>
  );
}

function TeacherLogin({
  password,
  error,
  onChange,
  onSubmit,
  onBack,
}: {
  password: string;
  error: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
}) {
  return (
    <main className="teacher-login-page page-enter" id="top">
      <div className="login-mark"><Icon name="teacher" size={28} /></div>
      <span className="teacher-kicker">مدخل مستقل</span>
      <h1>منطقة المعلمة</h1>
      <p>أدخلي كلمة المرور لعرض مفتاح الإجابة ومصادر الأسئلة والنتائج المحفوظة.</p>
      <form className="teacher-login-form" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
        <label htmlFor="teacher-password">كلمة المرور</label>
        <input
          id="teacher-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(event) => onChange(event.target.value)}
        />
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button" type="submit">دخول</button>
      </form>
      <button className="text-button login-back" type="button" onClick={onBack}>العودة إلى واجهة الطالبة</button>
    </main>
  );
}

export default function App() {
  const [draft, setDraft] = useState<Draft>(() => readDraft() ?? { studentName: "", answers: {}, submitted: false });
  const [view, setView] = useState<View>(() => {
    const saved = readDraft();
    if (saved?.submitted) return "results";
    return saved?.studentName ? "exam" : "start";
  });
  const [name, setName] = useState(() => readDraft()?.studentName ?? "");
  const [nameError, setNameError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const [teacherPassword, setTeacherPassword] = useState("");
  const [teacherError, setTeacherError] = useState("");
  const [teacherReturnTo, setTeacherReturnTo] = useState<View>("start");
  const [attempts, setAttempts] = useState<SavedAttempt[]>(readAttempts);

  useEffect(() => {
    try {
      if (draft.studentName.trim()) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      else localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Keep the quiz usable if storage is unavailable.
    }
  }, [draft]);

  const result = useMemo(() => gradeQuiz(quizQuestions, draft.answers), [draft.answers]);

  const playCue = (kind: "start" | "submit") => {
    if (muted || typeof window === "undefined") return;
    try {
      const audio = new AudioContext();
      const notes = kind === "start" ? [587.33, 783.99] : [659.25, 880, 1046.5];
      notes.forEach((frequency, index) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const begins = audio.currentTime + index * 0.12;
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, begins);
        gain.gain.exponentialRampToValueAtTime(0.045, begins + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, begins + 0.16);
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.start(begins);
        oscillator.stop(begins + 0.17);
        if (index === notes.length - 1) oscillator.onended = () => { void audio.close(); };
      });
    } catch {
      // Audio is optional; the exam remains fully usable without it.
    }
  };

  const handleStart = () => {
    const cleanedName = name.trim();
    if (!cleanedName) {
      setNameError("اكتبي اسم الطالبة للبدء.");
      return;
    }
    setNameError("");
    setDraft({ studentName: cleanedName, answers: {}, submitted: false });
    setName(cleanedName);
    setActiveIndex(0);
    setView("exam");
    playCue("start");
  };

  const handleAnswer = (slotId: string, value: string) => {
    setDraft((current) => ({ ...current, answers: { ...current.answers, [slotId]: value } }));
  };

  const handleSubmit = () => {
    const completedDraft = { ...draft, submitted: true };
    const nextAttempts = [...readAttempts(), { studentName: draft.studentName, answers: { ...draft.answers } }];
    try {
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(nextAttempts));
    } catch {
      // Results still display if this browser blocks local storage.
    }
    setAttempts(nextAttempts);
    setDraft(completedDraft);
    setView("results");
    playCue("submit");
  };

  const handleDownload = () => {
    const report = buildReport(draft.studentName, result, quizQuestions);
    const file = new Blob(["\uFEFF", report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    const safeName = draft.studentName.replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-|-$/g, "");
    anchor.href = url;
    anchor.download = `تقرير-اختبار-اللغة-العربية-${safeName || "الطالبة"}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const startNewAttempt = () => {
    setDraft({ studentName: "", answers: {}, submitted: false });
    setName("");
    setNameError("");
    setActiveIndex(0);
    setView("start");
  };

  const openTeacher = () => {
    setTeacherReturnTo(view);
    setTeacherError("");
    setView("teacher-login");
  };

  const enterTeacher = () => {
    if (teacherPassword === TEACHER_PASSWORD) {
      setTeacherPassword("");
      setTeacherError("");
      setAttempts(readAttempts());
      setView("teacher");
    } else {
      setTeacherError("كلمة المرور غير صحيحة.");
    }
  };

  const returnFromTeacher = () => {
    setView(teacherReturnTo === "teacher" || teacherReturnTo === "teacher-login" ? "start" : teacherReturnTo);
  };

  const printTeacherMaterials = () => {
    const details = Array.from(document.querySelectorAll<HTMLDetailsElement>(".teacher-page details"));
    const savedState = details.map((element) => ({ element, open: element.open }));
    details.forEach((element) => { element.open = true; });
    window.addEventListener("afterprint", () => {
      savedState.forEach(({ element, open }) => { element.open = open; });
    }, { once: true });
    window.print();
  };

  return (
    <div className="app-shell" dir="rtl" id="top">
      <Header view={view} muted={muted} onToggleMute={() => setMuted((current) => !current)} onTeacher={openTeacher} />

      {view === "start" && (
        <StartPage
          name={name}
          onNameChange={(value) => { setName(value); setNameError(""); }}
          onStart={handleStart}
          error={nameError}
        />
      )}

      {view === "exam" && (
        <ExamPage
          activeIndex={activeIndex}
          setActiveIndex={setActiveIndex}
          answers={draft.answers}
          onAnswer={handleAnswer}
          onSubmit={handleSubmit}
        />
      )}

      {view === "results" && (
        <ResultsPage studentName={draft.studentName} result={result} onDownload={handleDownload} onNewAttempt={startNewAttempt} />
      )}

      {view === "teacher-login" && (
        <TeacherLogin
          password={teacherPassword}
          error={teacherError}
          onChange={(value) => { setTeacherPassword(value); setTeacherError(""); }}
          onSubmit={enterTeacher}
          onBack={returnFromTeacher}
        />
      )}

      {view === "teacher" && (
        <TeacherPage
          attempts={attempts}
          onPrint={printTeacherMaterials}
          onReturn={returnFromTeacher}
        />
      )}

      {view !== "teacher" && view !== "teacher-login" && <ContactFooter />}
    </div>
  );
}