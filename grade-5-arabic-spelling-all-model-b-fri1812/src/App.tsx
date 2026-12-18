import { FormEvent, useEffect, useMemo, useState } from "react";
import type { Branch, Question } from "./data/questions";
import { questions } from "./data/questions";

const EXAM_ID = "grade-5-arabic-spelling-all-model-b-fri1812";
const SESSION_KEY = `${EXAM_ID}:session`;
const ATTEMPTS_KEY = `${EXAM_ID}:attempts`;
const MUTE_KEY = `${EXAM_ID}:muted`;
const TEACHER_PASSWORD = "somer173";

type View = "landing" | "quiz" | "results" | "teacher-login" | "teacher";
type AnswerValue = string | string[];
type AnswerMap = Record<string, AnswerValue>;
type MarkStatus = "correct" | "partial" | "wrong" | "unanswered";

interface AttemptRecord {
  id: string;
  name: string;
  answers: AnswerMap;
}

interface StoredSession {
  studentName: string;
  answers: AnswerMap;
  questionIndex: number;
  status: "in-progress" | "submitted";
  result: AttemptRecord | null;
}

interface BranchMark {
  branch: Branch;
  answer: AnswerValue | undefined;
  status: MarkStatus;
  score: number;
  answerText: string;
  correctText: string;
}

interface EvaluatedQuestion {
  question: Question;
  branches: BranchMark[];
}

interface EvaluatedAttempt extends AttemptRecord {
  score: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  partialCount: number;
  wrongCount: number;
  unansweredCount: number;
  questions: EvaluatedQuestion[];
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in private browsing; the current session still works.
  }
}

function readSession(): StoredSession | null {
  const raw = readStorage(SESSION_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (
      typeof parsed.studentName !== "string" ||
      !parsed.answers ||
      typeof parsed.answers !== "object" ||
      (parsed.status !== "in-progress" && parsed.status !== "submitted")
    ) {
      return null;
    }
    return {
      studentName: parsed.studentName,
      answers: parsed.answers as AnswerMap,
      questionIndex: Number.isInteger(parsed.questionIndex) ? Number(parsed.questionIndex) : 0,
      status: parsed.status,
      result: parsed.result ?? null,
    };
  } catch {
    return null;
  }
}

function isAttemptRecord(value: unknown): value is AttemptRecord {
  if (!value || typeof value !== "object") return false;
  const attempt = value as Partial<AttemptRecord>;
  return Boolean(
    typeof attempt.id === "string" &&
      typeof attempt.name === "string" &&
      attempt.answers &&
      typeof attempt.answers === "object",
  );
}

function readAttempts(): AttemptRecord[] {
  const raw = readStorage(ATTEMPTS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isAttemptRecord) : [];
  } catch {
    return [];
  }
}

function arabicNumber(value: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits, minimumFractionDigits: 0 })
    .format(value)
    .replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)])
    .replace(/\./g, "٫")
    .replace(/,/g, "٬");
}

function branchLetter(index: number): string {
  return ["أ", "ب", "ج"][index] ?? arabicNumber(index + 1);
}

function normalizedText(value: string): string {
  return value
    .normalize("NFC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[،,؛;.!؟?«»"'()]/g, "")
    .replace(/\s+/g, "")
    .trim();
}

function isEmptyAnswer(answer: AnswerValue | undefined): boolean {
  if (answer === undefined) return true;
  if (typeof answer === "string") return answer.trim().length === 0;
  return answer.length === 0 || answer.every((part) => part.trim().length === 0);
}

function displayAnswer(branch: Branch, answer: AnswerValue | undefined): string {
  if (isEmptyAnswer(answer)) return "لم تُجب";
  if (!Array.isArray(answer)) return answer ?? "لم تُجب";

  if (branch.kind === "order") {
    const ranks = answer.map((rank, index) => ({
      rank: rank ? Number(rank) : null,
      item: branch.items?.[index] ?? "",
    }));
    return ranks
      .filter((entry) => entry.rank !== null)
      .sort((left, right) => (left.rank ?? 0) - (right.rank ?? 0))
      .map((entry) => `${arabicNumber(entry.rank ?? 0)}. ${entry.item}`)
      .join("، ");
  }

  return answer.join("، ");
}

function displayCorrectAnswer(branch: Branch): string {
  if (branch.kind === "order") {
    const ranks = branch.correct as number[];
    return (branch.items ?? [])
      .map((item, index) => ({ rank: ranks[index], item }))
      .sort((left, right) => left.rank - right.rank)
      .map((entry) => `${arabicNumber(entry.rank)}. ${entry.item}`)
      .join("، ");
  }
  if (Array.isArray(branch.correct)) return branch.correct.join("، ");
  return branch.correct;
}

function evaluateBranch(branch: Branch, answer: AnswerValue | undefined): { status: MarkStatus; score: number } {
  if (isEmptyAnswer(answer)) return { status: "unanswered", score: 0 };

  if (branch.kind === "multi") {
    const selected = Array.isArray(answer) ? [...new Set(answer)] : [];
    const correct = branch.correct as string[];
    const hits = selected.filter((item) => correct.includes(item)).length;
    const misses = selected.filter((item) => !correct.includes(item)).length;
    const score = Math.max(0, Math.min(1, (hits - misses) / correct.length));
    if (score === 1) return { status: "correct", score };
    return { status: score > 0 ? "partial" : "wrong", score };
  }

  if (branch.kind === "order") {
    const selected = Array.isArray(answer) ? answer : [];
    const correct = branch.correct as number[];
    const rightPositions = correct.reduce(
      (total, rank, index) => total + (Number(selected[index]) === rank ? 1 : 0),
      0,
    );
    const score = rightPositions / correct.length;
    if (score === 1) return { status: "correct", score };
    return { status: score > 0 ? "partial" : "wrong", score };
  }

  if (typeof answer !== "string") return { status: "wrong", score: 0 };
  const accepted = branch.accepted ?? [String(branch.correct)];
  const isCorrect = accepted.some((item) => normalizedText(answer) === normalizedText(item));
  return { status: isCorrect ? "correct" : "wrong", score: isCorrect ? 1 : 0 };
}

export function evaluateAttempt(attempt: AttemptRecord): EvaluatedAttempt {
  const evaluatedQuestions = questions.map((question) => ({
    question,
    branches: question.branches.map((branch): BranchMark => {
      const answer = attempt.answers[branch.id];
      const mark = evaluateBranch(branch, answer);
      return {
        branch,
        answer,
        status: mark.status,
        score: mark.score,
        answerText: displayAnswer(branch, answer),
        correctText: displayCorrectAnswer(branch),
      };
    }),
  }));
  const marks = evaluatedQuestions.flatMap((item) => item.branches);
  const score = Number(marks.reduce((total, mark) => total + mark.score, 0).toFixed(3));
  const maxScore = marks.length;

  return {
    ...attempt,
    score,
    maxScore,
    percentage: Number(((score / maxScore) * 100).toFixed(1)),
    correctCount: marks.filter((mark) => mark.status === "correct").length,
    partialCount: marks.filter((mark) => mark.status === "partial").length,
    wrongCount: marks.filter((mark) => mark.status === "wrong").length,
    unansweredCount: marks.filter((mark) => mark.status === "unanswered").length,
    questions: evaluatedQuestions,
  };
}

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2, 12);
}

function useLocalSound(muted: boolean) {
  return (kind: "start" | "submit") => {
    if (muted || typeof window === "undefined") return;
    try {
      const AudioContextClass = window.AudioContext;
      if (!AudioContextClass) return;
      const context = new AudioContextClass();
      const notes = kind === "start" ? [523.25, 659.25, 783.99] : [587.33, 739.99, 880];
      const startAt = context.currentTime;

      notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const volume = context.createGain();
        const noteStart = startAt + index * 0.075;
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, noteStart);
        volume.gain.setValueAtTime(0.0001, noteStart);
        volume.gain.exponentialRampToValueAtTime(0.045, noteStart + 0.018);
        volume.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.17);
        oscillator.connect(volume);
        volume.connect(context.destination);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + 0.18);
        if (index === notes.length - 1) oscillator.onended = () => void context.close();
      });
    } catch {
      // Sound is optional when the browser does not allow Web Audio.
    }
  };
}

function formatScore(value: number): string {
  return arabicNumber(value, 2);
}

function TeacherMarkingCriteria({ branch }: { branch: Branch }) {
  if (branch.kind === "multi") {
    const correctCount = (branch.correct as string[]).length;
    return <>{`علامة واحدة؛ تحتسب ${arabicNumber(1 / correctCount, 2)} لكل اختيار صحيح، وتخصم القيمة نفسها عن كل اختيار خاطئ حتى حد الصفر.`}</>;
  }
  if (branch.kind === "order") {
    return <>علامة واحدة موزعة بالتساوي على الخطوات الثلاث؛ ثلث علامة لكل خطوة في موضعها الصحيح.</>;
  }
  if (branch.kind === "text") {
    return <>علامة واحدة للرسم الصحيح؛ تُقبل الإجابة مع الحركات أو من دونها كما في مفتاح الإجابة.</>;
  }
  return <>علامة واحدة للاختيار الصحيح؛ لا تمنح علامة للإجابة غير الصحيحة أو غير المجابة.</>;
}

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M7 11.5c6.4-2.2 12.1-1.7 17 1.5v25c-4.9-3.2-10.6-3.7-17-1.5z" fill="#f2d7b3" />
      <path d="M41 11.5c-6.4-2.2-12.1-1.7-17 1.5v25c4.9-3.2 10.6-3.7 17-1.5z" fill="#d5ebe2" />
      <path d="M24 13v25M12 18c3.2-.6 6.1-.3 8.5 1M12 24c3.2-.6 6.1-.3 8.5 1M36 18c-3.2-.6-6.1-.3-8.5 1M36 24c-3.2-.6-6.1-.3-8.5 1" fill="none" stroke="#5c625b" strokeLinecap="round" strokeWidth="1.8" />
      <path d="M6.5 11.5v26c6.9-2.2 12.7-1.5 17.5 2 4.8-3.5 10.6-4.2 17.5-2v-26c-6.4-2-12.3-1.2-17.5 2.2-5.2-3.4-11.1-4.2-17.5-2.2z" fill="none" stroke="#5c625b" strokeLinejoin="round" strokeWidth="1.8" />
    </svg>
  );
}

function SchoolIllustration() {
  return (
    <svg className="school-illustration" viewBox="0 0 520 340" fill="none" aria-hidden="true">
      <path d="M28 287c45-9 95-8 145 0 72 11 141 9 204-3 45-8 84-7 115 1" stroke="#d6c8b4" strokeLinecap="round" strokeWidth="2" />
      <path d="M135 218c37-26 77-35 120-25 32-31 75-38 128-20l-4 95c-47-14-87-6-124 22-36-28-76-36-120-22z" fill="#fffaf1" stroke="#696c64" strokeLinejoin="round" strokeWidth="3" />
      <path d="M259 194v96M151 229c29-14 59-15 89-4M151 251c29-14 59-15 89-4M285 210c27-14 55-16 84-8M285 232c27-14 55-16 84-8" stroke="#c5a47a" strokeLinecap="round" strokeWidth="3" />
      <path d="m352 76 28-9 67 165-28 10z" fill="#e9b8a9" stroke="#696c64" strokeLinejoin="round" strokeWidth="3" />
      <path d="m447 232 14-5-4 24-10-19z" fill="#c79b6c" stroke="#696c64" strokeLinejoin="round" strokeWidth="2.5" />
      <path d="m352 76 28-9-7-17c-2-5-7-8-12-6l-5 2c-5 2-8 7-6 12z" fill="#f5d89a" stroke="#696c64" strokeWidth="3" />
      <path d="M99 124c20-25 52-31 76-15 19 13 23 38 8 56-13 16-39 20-59 8-24-14-37-32-25-49z" fill="#d5ebe2" stroke="#696c64" strokeWidth="3" />
      <path d="M132 148c8-16 20-28 36-37M136 148c-12-7-24-11-38-12M151 136c-1-13 1-25 7-37" stroke="#6b8b77" strokeLinecap="round" strokeWidth="3" />
      <path d="M428 112c10-11 27-12 38-2 9 9 9 24 0 33-10 9-26 8-35-1-10-10-12-21-3-30z" fill="#f3ddaa" stroke="#696c64" strokeWidth="3" />
      <path d="M453 114c-2 12-1 23 4 33M455 129c-7-5-13-8-21-8M456 135c7-5 13-7 20-7" stroke="#987b55" strokeLinecap="round" strokeWidth="2.5" />
      <path d="M79 72h24M91 60v24M427 45h18M436 36v18" stroke="#bf9b72" strokeLinecap="round" strokeWidth="3" />
      <circle cx="68" cy="206" r="4" fill="#d58c7d" />
      <circle cx="413" cy="282" r="4" fill="#d58c7d" />
    </svg>
  );
}

function StudentHeader({
  onTeacher,
  muted,
  onToggleMute,
}: {
  onTeacher: () => void;
  muted: boolean;
  onToggleMute: () => void;
}) {
  return (
    <header className="site-header no-print">
      <div className="header-inner">
        <div className="brand-lockup">
          <BrandMark />
          <div>
            <strong>الإملاء</strong>
            <span>الصف الخامس الأساسي</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="quiet-button sound-button" type="button" onClick={onToggleMute} aria-pressed={!muted}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H3v6h3l5 4z" />
              {muted ? <path d="m16 9 5 6m0-6-5 6" /> : <path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12" />}
            </svg>
            <span>{muted ? "تشغيل الأصوات" : "كتم الأصوات"}</span>
          </button>
          <button className="teacher-link" type="button" onClick={onTeacher}>منطقة المعلم</button>
        </div>
      </div>
    </header>
  );
}

function TeacherHeader({ onBack }: { onBack: () => void }) {
  return (
    <header className="site-header no-print">
      <div className="header-inner">
        <div className="brand-lockup">
          <BrandMark />
          <div>
            <strong>منطقة المعلم</strong>
            <span>الإملاء · الصف الخامس الأساسي</span>
          </div>
        </div>
        <button className="teacher-link" type="button" onClick={onBack}>العودة إلى واجهة الطالبة</button>
      </div>
    </header>
  );
}

function ContactFooter() {
  return (
    <footer className="contact-footer no-print">
      <div className="contact-inner">
        <strong className="contact-name">المهندس سومر شاهين</strong>
        <a className="phone-link" href="tel:0930215022">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7.2 3.5h3l1.3 4-2 1.5a14.2 14.2 0 0 0 5.5 5.5l1.5-2 4 1.3v3c0 1.1-.9 2-2 2C10 18.8 5.2 14 5.2 7.5c0-1.1.9-2 2-2z" />
          </svg>
          <span>الهاتف: 0930215022</span>
        </a>
        <a className="whatsapp-link" href="https://wa.me/963930215022" target="_blank" rel="noreferrer" aria-label="التواصل عبر WhatsApp">
          <svg className="whatsapp-icon" viewBox="0 0 32 32" role="img" aria-label="WhatsApp">
            <circle cx="16" cy="15.5" r="12.3" fill="#25D366" />
            <path d="m7.6 25.1 1.4-4.2a10 10 0 1 1 3.2 3.1z" fill="#25D366" stroke="#fff" strokeLinejoin="round" strokeWidth="1.4" />
            <path d="M12.1 10.2c-.3-.7-.6-.7-1-.7h-.8c-.3 0-.8.1-1.2.6-.4.5-1.5 1.5-1.5 3.6s1.5 4.1 1.7 4.4c.2.3 2.9 4.6 7.1 6.2 3.5 1.4 4.2 1.1 5 .9.8-.1 2.5-1 2.8-2 .3-1 .3-1.8.2-2-.1-.2-.4-.3-.9-.6l-2.6-1.2c-.4-.2-.7-.2-1 .3-.3.5-1.1 1.3-1.4 1.6-.3.3-.5.4-1 .1-.5-.2-2-.7-3.7-2.2-1.4-1.2-2.3-2.7-2.6-3.2-.3-.5 0-.7.2-1 .2-.2.5-.6.7-.8.2-.3.3-.5.5-.8.1-.3.1-.6 0-.8z" fill="#fff" transform="translate(2 1) scale(.82)" />
          </svg>
          <span>WhatsApp</span>
        </a>
      </div>
    </footer>
  );
}

function LandingScreen({
  studentName,
  onNameChange,
  onStart,
}: {
  studentName: string;
  onNameChange: (name: string) => void;
  onStart: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <main className="landing-screen page-width">
      <section className="landing-composition">
        <div className="landing-copy">
          <div className="subject-heading">
            <span className="subject-kicker">مادة الإملاء</span>
            <h1>الصف الخامس الأساسي</h1>
          </div>
          <p className="landing-description">
            اختبار تفاعلي من موضوعات الوحدات الأولى والثانية والثالثة في الفصل الأول.
          </p>
          <form className="start-form" onSubmit={onStart}>
            <label htmlFor="student-name">اسم الطالبة <span aria-hidden="true">*</span></label>
            <input
              id="student-name"
              type="text"
              name="studentName"
              value={studentName}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="اكتبي اسمك هنا"
              autoComplete="name"
              maxLength={60}
              required
            />
            <button className="primary-button start-button" type="submit" disabled={!studentName.trim()}>
              ابدئي الاختبار
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
              </svg>
            </button>
          </form>
        </div>
        <div className="landing-art" aria-hidden="true">
          <SchoolIllustration />
        </div>
      </section>
    </main>
  );
}

function isAnswered(value: AnswerValue | undefined): boolean {
  return !isEmptyAnswer(value);
}

function BranchInput({
  branch,
  value,
  onChange,
}: {
  branch: Branch;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
}) {
  const optionList = branch.options ?? [];

  if (branch.kind === "choice") {
    const selected = typeof value === "string" ? value : "";
    return (
      <div className="choice-list">
        {optionList.map((option, index) => (
          <button
            className={`choice-option${selected === option ? " is-selected" : ""}`}
            key={option}
            type="button"
            aria-pressed={selected === option}
            onClick={() => onChange(option)}
          >
            <span className="choice-letter">{String.fromCharCode(65 + index)}</span>
            <span className="choice-text">{option}</span>
          </button>
        ))}
      </div>
    );
  }

  if (branch.kind === "select") {
    return (
      <div className="select-wrap">
        <select value={typeof value === "string" ? value : ""} onChange={(event) => onChange(event.target.value)}>
          <option value="" disabled>اختاري الإجابة</option>
          {optionList.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m7 10 5 5 5-5" />
        </svg>
      </div>
    );
  }

  if (branch.kind === "text") {
    return (
      <input
        className="short-answer"
        type="text"
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={branch.placeholder ?? "اكتبي الإجابة"}
        autoComplete="off"
        spellCheck={false}
        maxLength={40}
        dir="rtl"
      />
    );
  }

  if (branch.kind === "multi") {
    const selected = Array.isArray(value) ? value : [];
    return (
      <div className="multi-list">
        {optionList.map((option) => (
          <label className={`multi-option${selected.includes(option) ? " is-selected" : ""}`} key={option}>
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={(event) => {
                const next = event.target.checked
                  ? [...selected, option]
                  : selected.filter((item) => item !== option);
                onChange(next);
              }}
            />
            <span className="custom-checkbox" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none"><path d="m3 8 3.1 3L13 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span>{option}</span>
          </label>
        ))}
      </div>
    );
  }

  const selectedRanks = Array.isArray(value) ? value : [];
  return (
    <div className="order-list">
      {(branch.items ?? []).map((item, index) => (
        <label className="order-row" key={item}>
          <span className="order-statement">{item}</span>
          <span className="order-select-wrap">
            <select
              aria-label={`ترتيب الخطوة: ${item}`}
              value={selectedRanks[index] ?? ""}
              onChange={(event) => {
                const next = [...selectedRanks];
                next[index] = event.target.value;
                onChange(next);
              }}
            >
              <option value="" disabled>الترتيب</option>
              {[1, 2, 3].map((number) => <option key={number} value={String(number)}>{arabicNumber(number)}</option>)}
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m7 10 5 5 5-5" />
            </svg>
          </span>
        </label>
      ))}
    </div>
  );
}

function QuestionState({ question, answers }: { question: Question; answers: AnswerMap }) {
  const count = question.branches.filter((branch) => isAnswered(answers[branch.id])).length;
  const state = count === 3 ? "complete" : count === 0 ? "empty" : "partial";
  const label = state === "complete" ? "مجاب" : state === "partial" ? "غير مكتمل" : "غير مجاب";
  return <span className={`question-state state-${state}`} aria-label={label} title={label} />;
}

function QuizScreen({
  studentName,
  answers,
  questionIndex,
  muted,
  onToggleMute,
  onTeacher,
  onAnswer,
  onNavigate,
  onSubmit,
}: {
  studentName: string;
  answers: AnswerMap;
  questionIndex: number;
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
  onAnswer: (id: string, value: AnswerValue) => void;
  onNavigate: (index: number) => void;
  onSubmit: () => void;
}) {
  const question = questions[questionIndex];
  const answeredCount = questions.flatMap((item) => item.branches).filter((branch) => isAnswered(answers[branch.id])).length;
  const currentAnswered = question.branches.filter((branch) => isAnswered(answers[branch.id])).length;

  function jumpToBranch(id: string) {
    document.getElementById(`branch-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <>
      <StudentHeader onTeacher={onTeacher} muted={muted} onToggleMute={onToggleMute} />
      <main className="quiz-screen page-width" id="quiz-top">
        <div className="quiz-heading">
          <div>
            <p className="section-kicker">الإملاء · الصف الخامس الأساسي</p>
            <h1>أجيبي عن الأسئلة</h1>
          </div>
          <div className="student-summary">
            <span className="student-initial" aria-hidden="true">{studentName.trim().slice(0, 1) || "ط"}</span>
            <div>
              <span>الطالبة</span>
              <strong>{studentName}</strong>
            </div>
          </div>
        </div>

        <section className="navigation-panel" aria-label="التنقل بين الأسئلة">
          <div className="navigation-panel-heading">
            <span>الأسئلة</span>
            <span className="answered-count">أُجيب عن {arabicNumber(answeredCount)} من {arabicNumber(45)} فرعاً</span>
          </div>
          <div className="question-grid">
            {questions.map((item, index) => (
              <button
                className={`question-nav-button${index === questionIndex ? " is-current" : ""}`}
                key={item.id}
                type="button"
                aria-label={`السؤال ${arabicNumber(index + 1)}، ${item.branches.filter((branch) => isAnswered(answers[branch.id])).length === 3 ? "مجاب" : item.branches.some((branch) => isAnswered(answers[branch.id])) ? "غير مكتمل" : "غير مجاب"}`}
                aria-current={index === questionIndex ? "step" : undefined}
                onClick={() => onNavigate(index)}
              >
                <span>{arabicNumber(index + 1)}</span>
                <QuestionState question={item} answers={answers} />
              </button>
            ))}
          </div>
          <div className="state-legend" aria-label="دليل حالة الإجابات">
            <span><i className="legend-dot legend-done" /> مجاب</span>
            <span><i className="legend-dot legend-pending" /> غير مكتمل أو غير مجاب</span>
          </div>
        </section>

        <article className="question-sheet">
          <header className="question-sheet-heading">
            <div>
              <span className="question-index">السؤال {arabicNumber(questionIndex + 1)} من {arabicNumber(questions.length)}</span>
              <h2>{question.instruction}</h2>
            </div>
            <div className="question-count-mark" aria-label={`${currentAnswered} من 3 فروع مجابة`}>
              {question.branches.map((branch) => <span className={isAnswered(answers[branch.id]) ? "filled" : ""} key={branch.id} />)}
            </div>
          </header>

          {question.opening && (
            <figure className="question-opening">
              <figcaption>{question.opening.label}</figcaption>
              <blockquote>{question.opening.text}</blockquote>
            </figure>
          )}

          <nav className="branch-jump" aria-label="التنقل بين فروع السؤال">
            {question.branches.map((branch, index) => (
              <button
                className={`branch-jump-button${isAnswered(answers[branch.id]) ? " has-answer" : ""}`}
                key={branch.id}
                type="button"
                onClick={() => jumpToBranch(branch.id)}
              >
                <span>{branchLetter(index)}</span>
                <i aria-hidden="true" />
              </button>
            ))}
          </nav>

          <div className="branch-list">
            {question.branches.map((branch, index) => (
              <section className="branch-item" id={`branch-${branch.id}`} key={branch.id}>
                <div className="branch-heading">
                  <span className="branch-letter">{branchLetter(index)}</span>
                  <h3>{branch.prompt}</h3>
                </div>
                <BranchInput branch={branch} value={answers[branch.id]} onChange={(value) => onAnswer(branch.id, value)} />
              </section>
            ))}
          </div>

          <footer className="question-controls">
            <button className="secondary-button" type="button" onClick={() => onNavigate(questionIndex - 1)} disabled={questionIndex === 0}>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5m0 0 6-6m-6 6 6 6" /></svg>
              السابق
            </button>
            <button className="primary-button submit-button" type="button" onClick={onSubmit}>تسليم الاختبار</button>
            <button className="secondary-button" type="button" onClick={() => onNavigate(questionIndex + 1)} disabled={questionIndex === questions.length - 1}>
              التالي
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m0 0-6-6m6 6-6 6" /></svg>
            </button>
          </footer>
        </article>
      </main>
      <ContactFooter />
    </>
  );
}

function ResultCounts({ result }: { result: EvaluatedAttempt }) {
  return (
    <div className="result-counts" aria-label="ملخص الإجابات">
      <span><b>{arabicNumber(result.correctCount)}</b> صحيحة</span>
      <span><b>{arabicNumber(result.wrongCount)}</b> خاطئة</span>
      <span><b>{arabicNumber(result.partialCount)}</b> جزئية</span>
      <span><b>{arabicNumber(result.unansweredCount)}</b> غير مجابة</span>
    </div>
  );
}

function ResultBranch({ mark, index }: { mark: BranchMark; index: number }) {
  const statusLabel: Record<MarkStatus, string> = {
    correct: "صحيحة",
    partial: "جزئية",
    wrong: "خاطئة",
    unanswered: "غير مجابة",
  };
  return (
    <section className={`result-branch result-${mark.status}`}>
      <div className="result-branch-heading">
        <span className="result-branch-letter">{branchLetter(index)}</span>
        <span className={`result-status status-${mark.status}`}>{statusLabel[mark.status]}</span>
        <span className="result-points">{formatScore(mark.score)} / ١</span>
      </div>
      <p className="result-prompt">{mark.branch.prompt}</p>
      <dl className="answer-comparison">
        <div>
          <dt>إجابة الطالبة</dt>
          <dd>{mark.answerText}</dd>
        </div>
        <div>
          <dt>الإجابة الصحيحة</dt>
          <dd>{mark.correctText}</dd>
        </div>
      </dl>
      <p className="result-explanation"><strong>التعليل:</strong> {mark.branch.explanation}</p>
      <p className="result-rule"><strong>القاعدة المرتبطة:</strong> {mark.branch.rule}</p>
    </section>
  );
}

function ResultBreakdown({ result }: { result: EvaluatedAttempt }) {
  return (
    <div className="result-breakdown">
      {result.questions.map(({ question, branches }, questionIndex) => {
        const questionScore = branches.reduce((total, mark) => total + mark.score, 0);
        return (
          <article className="result-question" key={question.id}>
            <header className="result-question-heading">
              <div>
                <span>السؤال {arabicNumber(questionIndex + 1)}</span>
                <h2>{question.instruction}</h2>
              </div>
              <strong>{formatScore(questionScore)} / ٣</strong>
            </header>
            {question.opening && (
              <div className="result-opening">
                <span>{question.opening.label}</span>
                <p>{question.opening.text}</p>
              </div>
            )}
            {branches.map((mark, branchIndex) => <ResultBranch mark={mark} index={branchIndex} key={mark.branch.id} />)}
          </article>
        );
      })}
    </div>
  );
}

function buildTextReport(result: EvaluatedAttempt): string {
  const lines = [
    "اختبار الإملاء - الصف الخامس الأساسي",
    `اسم الطالبة: ${result.name}`,
    `العلامة النهائية: ${formatScore(result.score)} من ${arabicNumber(result.maxScore)}`,
    `النسبة المئوية: ${arabicNumber(result.percentage, 1)}٪`,
    `الإجابات الصحيحة: ${arabicNumber(result.correctCount)}`,
    `الإجابات الخاطئة: ${arabicNumber(result.wrongCount)}`,
    `الإجابات الجزئية: ${arabicNumber(result.partialCount)}`,
    `الإجابات غير المجابة: ${arabicNumber(result.unansweredCount)}`,
    "",
  ];

  result.questions.forEach(({ question, branches }, questionIndex) => {
    const questionScore = branches.reduce((total, mark) => total + mark.score, 0);
    lines.push(`السؤال ${arabicNumber(questionIndex + 1)}: ${question.instruction}`);
    if (question.opening) lines.push(`${question.opening.label}: ${question.opening.text}`);
    branches.forEach((mark, branchIndex) => {
      const status = mark.status === "correct" ? "صحيحة" : mark.status === "partial" ? "جزئية" : mark.status === "wrong" ? "خاطئة" : "غير مجابة";
      lines.push(`${branchLetter(branchIndex)}. ${mark.branch.prompt}`);
      lines.push(`إجابة الطالبة: ${mark.answerText}`);
      lines.push(`الإجابة الصحيحة: ${mark.correctText}`);
      lines.push(`النتيجة: ${status} - ${formatScore(mark.score)} من ١`);
      lines.push(`التعليل: ${mark.branch.explanation}`);
      lines.push(`القاعدة المرتبطة: ${mark.branch.rule}`);
      lines.push("");
    });
    lines.push(`مجموع السؤال: ${formatScore(questionScore)} من ٣`, "");
  });
  return lines.join("\n");
}

function downloadReport(result: EvaluatedAttempt) {
  const safeName = result.name.trim().replace(/[^\p{L}\p{N}-]+/gu, "-").replace(/^-|-$/g, "") || "طالبة";
  const blob = new Blob(["\uFEFF", buildTextReport(result)], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `اختبار-الإملاء-${safeName}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function ResultsScreen({
  result,
  onTeacher,
  muted,
  onToggleMute,
  onNewAttempt,
}: {
  result: EvaluatedAttempt;
  onTeacher: () => void;
  muted: boolean;
  onToggleMute: () => void;
  onNewAttempt: () => void;
}) {
  return (
    <>
      <StudentHeader onTeacher={onTeacher} muted={muted} onToggleMute={onToggleMute} />
      <main className="results-screen page-width">
        <div className="results-heading">
          <p className="section-kicker">الإملاء · الصف الخامس الأساسي</p>
          <h1>نتيجة الاختبار</h1>
          <p className="results-student">اسم الطالبة: <strong>{result.name}</strong></p>
        </div>

        <section className="score-summary" aria-label="النتيجة النهائية">
          <div className="score-main">
            <span>العلامة النهائية</span>
            <strong>{formatScore(result.score)} <small>/ {arabicNumber(result.maxScore)}</small></strong>
            <span className="score-percent">{arabicNumber(result.percentage, 1)}٪</span>
          </div>
          <ResultCounts result={result} />
        </section>

        <div className="result-actions no-print">
          <button className="secondary-button" type="button" onClick={() => window.print()}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z" /></svg>
            طباعة النتيجة
          </button>
          <button className="secondary-button download-button" type="button" onClick={() => downloadReport(result)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v4h14v-4" /></svg>
            تنزيل تقرير TXT
          </button>
          <button className="text-button" type="button" onClick={onNewAttempt}>بدء محاولة جديدة</button>
        </div>

        <div className="result-detail-heading">
          <h2>تفصيل الإجابات</h2>
          <p>تظهر الإجابة الصحيحة والتعليل بعد تسليم الاختبار.</p>
        </div>
        <ResultBreakdown result={result} />
      </main>
      <ContactFooter />
    </>
  );
}

function TeacherLogin({
  password,
  error,
  onPasswordChange,
  onSubmit,
}: {
  password: string;
  error: string;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <main className="teacher-login-screen page-width">
      <section className="teacher-login-panel">
        <div className="teacher-login-mark"><BrandMark /></div>
        <p className="section-kicker">منطقة المعلم</p>
        <h1>دخول المعلم</h1>
        <p>أدخلي كلمة المرور للوصول إلى مفتاح التصحيح والنتائج.</p>
        <form onSubmit={onSubmit}>
          <label htmlFor="teacher-password">كلمة المرور</label>
          <input
            id="teacher-password"
            type="password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            autoComplete="current-password"
            required
          />
          {error && <p className="login-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit">دخول</button>
        </form>
      </section>
    </main>
  );
}

function TeacherQuestion({ question, index }: { question: Question; index: number }) {
  return (
    <article className="teacher-question">
      <header className="teacher-question-heading">
        <span>السؤال {arabicNumber(index + 1)}</span>
        <h3>{question.instruction}</h3>
      </header>
      {question.opening && (
        <div className="teacher-opening">
          <strong>{question.opening.label}</strong>
          <p>{question.opening.text}</p>
        </div>
      )}
      <div className="teacher-branches">
        {question.branches.map((branch, branchIndex) => (
          <section className="teacher-branch" key={branch.id}>
            <h4><span>{branchLetter(branchIndex)}.</span> {branch.prompt}</h4>
            <TeacherExamOptions branch={branch} />
            <p><strong>الإجابة الصحيحة:</strong> {displayCorrectAnswer(branch)}</p>
            <p><strong>التعليل الإملائي:</strong> {branch.explanation}</p>
            <p><strong>القاعدة:</strong> {branch.rule}</p>
            <p><strong>معيار التصحيح:</strong> <TeacherMarkingCriteria branch={branch} /></p>
          </section>
        ))}
      </div>
      <div className="teacher-sources">
        <strong>المصدر:</strong>
        {question.source.map((item, sourceIndex) => (
          <p key={`${question.id}-${sourceIndex}`}>
            {item.unit} · درس «{item.lesson}» · {item.rule} · الملف: <code dir="ltr">{item.file}</code>
          </p>
        ))}
      </div>
    </article>
  );
}

function TeacherExamOptions({ branch }: { branch: Branch }) {
  if (branch.kind === "choice") {
    return (
      <div className="exam-print-options exam-print-choice">
        {(branch.options ?? []).map((option, index) => (
          <span key={option}><b>{String.fromCharCode(65 + index)}.</b> {option}</span>
        ))}
      </div>
    );
  }

  if (branch.kind === "select" || branch.kind === "multi") {
    return (
      <div className={`exam-print-options exam-print-${branch.kind}`}>
        {(branch.options ?? []).map((option) => <span key={option}>{option}</span>)}
      </div>
    );
  }

  if (branch.kind === "order") {
    return (
      <div className="exam-print-options exam-print-order">
        {(branch.items ?? []).map((item) => <span key={item}>_____ &nbsp; {item}</span>)}
      </div>
    );
  }

  return <div className="exam-print-answer-line" aria-hidden="true" />;
}

function TeacherDashboard({
  attempts,
  tab,
  onTabChange,
  onBack,
}: {
  attempts: AttemptRecord[];
  tab: "key" | "results";
  onTabChange: (tab: "key" | "results") => void;
  onBack: () => void;
}) {
  function printAllResults() {
    const attemptDetails = Array.from(document.querySelectorAll<HTMLDetailsElement>(".teacher-attempt"));
    const wasOpen = attemptDetails.map((detail) => detail.open);
    attemptDetails.forEach((detail) => { detail.open = true; });
    window.print();
    attemptDetails.forEach((detail, index) => { detail.open = wasOpen[index]; });
  }

  function printStudentTest() {
    document.body.classList.add("print-student-exam");
    window.print();
    document.body.classList.remove("print-student-exam");
  }

  return (
    <>
      <TeacherHeader onBack={onBack} />
      <main className="teacher-screen page-width">
        <div className="teacher-page-heading">
          <div>
            <p className="section-kicker">الإملاء · الصف الخامس الأساسي</p>
            <h1>منطقة المعلم</h1>
          </div>
          <div className="teacher-count"><strong>١٥</strong><span>سؤالاً · ٤٥ فرعاً</span></div>
        </div>

        <div className="teacher-tabs no-print" role="tablist" aria-label="محتوى منطقة المعلم">
          <button className={tab === "key" ? "active" : ""} type="button" role="tab" aria-selected={tab === "key"} onClick={() => onTabChange("key")}>مفتاح التصحيح</button>
          <button className={tab === "results" ? "active" : ""} type="button" role="tab" aria-selected={tab === "results"} onClick={() => onTabChange("results")}>
            محاولات الطالبات <span className="attempt-count">{arabicNumber(attempts.length)}</span>
          </button>
        </div>

        {tab === "key" ? (
          <section className="teacher-key" role="tabpanel">
            <div className="exam-print-title">
              <h1>اختبار الإملاء - الصف الخامس الأساسي</h1>
              <p>اسم الطالبة: __________________________________</p>
            </div>
            <div className="teacher-section-heading">
              <div>
                <h2>الأسئلة ومفاتيح الإجابة</h2>
                <p>تتضمن الفروع الخمسة والأربعين والتعليلات ومصادر كل سؤال.</p>
              </div>
              <div className="teacher-print-actions no-print">
                <button className="secondary-button" type="button" onClick={printStudentTest}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4h-2M7 14h10v7H7z" /></svg>
                  طباعة الاختبار
                </button>
                <button className="secondary-button" type="button" onClick={() => window.print()}>طباعة مفتاح التصحيح</button>
              </div>
            </div>
            {questions.map((question, index) => <TeacherQuestion question={question} index={index} key={question.id} />)}
          </section>
        ) : (
          <section className="teacher-results" role="tabpanel">
            <div className="teacher-section-heading">
              <div>
                <h2>محاولات الطالبات ونتائجهن</h2>
                <p>تظهر هنا تفاصيل كل محاولة بعد تسليم الاختبار.</p>
              </div>
              <button className="secondary-button no-print" type="button" onClick={printAllResults} disabled={attempts.length === 0}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4h-2M7 14h10v7H7z" /></svg>
                طباعة النتائج
              </button>
            </div>
            {attempts.length === 0 ? (
              <div className="empty-attempts">
                <BrandMark />
                <p>لا توجد محاولات مسلّمة بعد.</p>
              </div>
            ) : (
              <div className="teacher-attempt-list">
                {attempts.map((attempt, index) => {
                  const result = evaluateAttempt(attempt);
                  return (
                    <details className="teacher-attempt" key={attempt.id}>
                      <summary>
                        <span className="attempt-name">{attempt.name}</span>
                        <span>{formatScore(result.score)} / {arabicNumber(result.maxScore)} · {arabicNumber(result.percentage, 1)}٪</span>
                        <span className="attempt-summary-counts">{arabicNumber(result.correctCount)} صحيحة · {arabicNumber(result.wrongCount)} خاطئة · {arabicNumber(result.unansweredCount)} غير مجابة</span>
                        <span className="attempt-index">محاولة {arabicNumber(attempts.length - index)}</span>
                      </summary>
                      <div className="attempt-result-detail">
                        <div className="teacher-result-title">
                          <h3>نتيجة {attempt.name}</h3>
                          <ResultCounts result={result} />
                        </div>
                        <ResultBreakdown result={result} />
                      </div>
                    </details>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </>
  );
}

export default function App() {
  const [restoredSession] = useState<StoredSession | null>(() => readSession());
  const [view, setView] = useState<View>(() => {
    if (restoredSession?.status === "submitted" && restoredSession.result) return "results";
    return restoredSession?.status === "in-progress" ? "quiz" : "landing";
  });
  const [returnView, setReturnView] = useState<View>("landing");
  const [studentName, setStudentName] = useState(restoredSession?.studentName ?? "");
  const [answers, setAnswers] = useState<AnswerMap>(restoredSession?.answers ?? {});
  const [questionIndex, setQuestionIndex] = useState(Math.max(0, Math.min(restoredSession?.questionIndex ?? 0, questions.length - 1)));
  const [activeAttempt, setActiveAttempt] = useState<AttemptRecord | null>(restoredSession?.result ?? null);
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => readAttempts());
  const [muted, setMuted] = useState(() => readStorage(MUTE_KEY) === "true");
  const [teacherPassword, setTeacherPassword] = useState("");
  const [teacherError, setTeacherError] = useState("");
  const [teacherTab, setTeacherTab] = useState<"key" | "results">("key");
  const playSound = useLocalSound(muted);

  const evaluatedResult = useMemo(
    () => (activeAttempt ? evaluateAttempt(activeAttempt) : null),
    [activeAttempt],
  );

  useEffect(() => {
    writeStorage(ATTEMPTS_KEY, JSON.stringify(attempts));
  }, [attempts]);

  useEffect(() => {
    writeStorage(MUTE_KEY, String(muted));
  }, [muted]);

  useEffect(() => {
    if (view !== "quiz" && view !== "results") return;
    const session: StoredSession = {
      studentName,
      answers,
      questionIndex,
      status: view === "results" ? "submitted" : "in-progress",
      result: view === "results" ? activeAttempt : null,
    };
    writeStorage(SESSION_KEY, JSON.stringify(session));
  }, [activeAttempt, answers, questionIndex, studentName, view]);

  function startTest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = studentName.trim();
    if (!cleanName) return;
    const freshSession: StoredSession = {
      studentName: cleanName,
      answers: {},
      questionIndex: 0,
      status: "in-progress",
      result: null,
    };
    setStudentName(cleanName);
    setAnswers({});
    setQuestionIndex(0);
    setActiveAttempt(null);
    setView("quiz");
    writeStorage(SESSION_KEY, JSON.stringify(freshSession));
    playSound("start");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateAnswer(id: string, value: AnswerValue) {
    setAnswers((current) => ({ ...current, [id]: value }));
  }

  function navigateQuestion(index: number) {
    if (index < 0 || index >= questions.length) return;
    setQuestionIndex(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submitTest() {
    const attempt: AttemptRecord = { id: makeId(), name: studentName.trim(), answers };
    setActiveAttempt(attempt);
    setAttempts((current) => [attempt, ...current]);
    setView("results");
    playSound("submit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openTeacher() {
    setReturnView(view);
    setTeacherPassword("");
    setTeacherError("");
    setView("teacher-login");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submitTeacherLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (teacherPassword === TEACHER_PASSWORD) {
      setTeacherError("");
      setTeacherTab("key");
      setView("teacher");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setTeacherError("كلمة المرور غير صحيحة.");
  }

  function backFromTeacher() {
    setView(returnView === "teacher-login" || returnView === "teacher" ? "landing" : returnView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startNewAttempt() {
    writeStorage(SESSION_KEY, "");
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      // Keep the fresh attempt available in memory if storage is unavailable.
    }
    setStudentName("");
    setAnswers({});
    setQuestionIndex(0);
    setActiveAttempt(null);
    setView("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleMute() {
    setMuted((value) => !value);
  }

  return (
    <div className="app-shell" dir="rtl">
      {view === "landing" && (
        <>
          <StudentHeader onTeacher={openTeacher} muted={muted} onToggleMute={toggleMute} />
          <LandingScreen studentName={studentName} onNameChange={setStudentName} onStart={startTest} />
          <ContactFooter />
        </>
      )}

      {view === "quiz" && (
        <QuizScreen
          studentName={studentName}
          answers={answers}
          questionIndex={questionIndex}
          muted={muted}
          onToggleMute={toggleMute}
          onTeacher={openTeacher}
          onAnswer={updateAnswer}
          onNavigate={navigateQuestion}
          onSubmit={submitTest}
        />
      )}

      {view === "results" && evaluatedResult && (
        <ResultsScreen
          result={evaluatedResult}
          onTeacher={openTeacher}
          muted={muted}
          onToggleMute={toggleMute}
          onNewAttempt={startNewAttempt}
        />
      )}

      {view === "teacher-login" && (
        <>
          <TeacherHeader onBack={backFromTeacher} />
          <TeacherLogin
            password={teacherPassword}
            error={teacherError}
            onPasswordChange={setTeacherPassword}
            onSubmit={submitTeacherLogin}
          />
        </>
      )}

      {view === "teacher" && (
        <TeacherDashboard attempts={attempts} tab={teacherTab} onTabChange={setTeacherTab} onBack={backFromTeacher} />
      )}
    </div>
  );
}