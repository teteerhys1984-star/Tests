import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { EXAM_ID } from "./config";
import {
  evaluateBranch,
  evaluateQuiz,
  getAnswerLabel,
  getCorrectAnswerLabel,
  getRubric,
  questions,
} from "./quizData";
import type {
  AnswerValue,
  Answers,
  QuizBranch,
  QuizQuestion,
} from "./quizData";
import {
  buildPayload,
  gradeLabel,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";

const SESSION_KEY = `exam:${EXAM_ID}:session`;
const ATTEMPTS_KEY = `exam:${EXAM_ID}:attempts`;
const SOUND_KEY = `exam:${EXAM_ID}:muted`;
const SEND_STATUS_KEY = `last-status:${EXAM_ID}`;
const TEACHER_PASSWORD = "somer173";
const BRANCH_LETTERS = ["أ", "ب", "ج"];
const OPTION_LETTERS = ["أ", "ب", "ج", "د", "هـ", "و"];

type SessionStatus = "start" | "test" | "review" | "results";
type PrintMode = "exam" | "results" | null;

type Attempt = {
  id: string;
  name: string;
  answers: Answers;
  evaluation: ReturnType<typeof evaluateQuiz>;
};

type Session = {
  status: SessionStatus;
  name: string;
  answers: Answers;
  currentQuestion: number;
  currentBranch: number;
  result?: Attempt;
  startAt?: string;
  submitAt?: string;
  sheetAttemptId?: string;
};

const emptySession = (): Session => ({
  status: "start",
  name: "",
  answers: {},
  currentQuestion: 0,
  currentBranch: 0,
});

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveStored(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The session remains usable if browser storage is unavailable.
  }
}

function loadSession(): Session {
  const saved = readStored<Partial<Session>>(SESSION_KEY, {});
  const validStatus = ["start", "test", "review", "results"].includes(saved.status ?? "");
  if (!validStatus) return emptySession();

  return {
    ...emptySession(),
    ...saved,
    status: saved.status as SessionStatus,
    name: typeof saved.name === "string" ? saved.name : "",
    answers: saved.answers && typeof saved.answers === "object" ? saved.answers : {},
    currentQuestion: Math.min(
      Math.max(Number(saved.currentQuestion) || 0, 0),
      questions.length - 1
    ),
    currentBranch: Math.min(Math.max(Number(saved.currentBranch) || 0, 0), 2),
    startAt: typeof saved.startAt === "string" ? saved.startAt : undefined,
    submitAt: typeof saved.submitAt === "string" ? saved.submitAt : undefined,
    sheetAttemptId: typeof saved.sheetAttemptId === "string" ? saved.sheetAttemptId : undefined,
  };
}

function loadSendStatus(): SendStatus {
  try {
    const value = window.localStorage.getItem(SEND_STATUS_KEY);
    return value === "success" || value === "failed" ? value : "idle";
  } catch {
    return "idle";
  }
}

function saveSendStatus(status: SendStatus) {
  try {
    if (status === "idle") window.localStorage.removeItem(SEND_STATUS_KEY);
    else window.localStorage.setItem(SEND_STATUS_KEY, status);
  } catch {
    // Storage is optional.
  }
}

function createAttemptId() {
  if (typeof window.crypto?.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 12);
}

const numberFormat = new Intl.NumberFormat("ar", { maximumFractionDigits: 2 });
const formatNumber = (value: number) => numberFormat.format(value);

function playLocalSound(kind: "start" | "submit", muted: boolean) {
  if (muted) return;

  const AudioContextClass =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return;

  try {
    const context = new AudioContextClass();
    const volume = context.createGain();
    const notes = kind === "start" ? [523.25, 659.25, 783.99] : [659.25, 783.99, 1046.5];
    const startAt = context.currentTime + 0.02;

    volume.gain.setValueAtTime(0.0001, startAt);
    volume.gain.exponentialRampToValueAtTime(0.065, startAt + 0.035);
    volume.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.72);
    volume.connect(context.destination);

    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const noteGain = context.createGain();
      const noteAt = startAt + index * 0.16;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, noteAt);
      noteGain.gain.setValueAtTime(0.0001, noteAt);
      noteGain.gain.exponentialRampToValueAtTime(0.9, noteAt + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, noteAt + 0.22);
      oscillator.connect(noteGain);
      noteGain.connect(volume);
      oscillator.start(noteAt);
      oscillator.stop(noteAt + 0.24);
      if (index === notes.length - 1) {
        oscillator.addEventListener("ended", () => void context.close(), { once: true });
      }
    });
  } catch {
    // Audio is optional; the exam works without it.
  }
}

function isAnswered(branch: QuizBranch, answer: AnswerValue | undefined) {
  return evaluateBranch(branch, answer).answered;
}

function getAnsweredCount(answers: Answers) {
  return questions.reduce(
    (count, question) =>
      count + question.branches.filter((branch) => isAnswered(branch, answers[branch.id])).length,
    0
  );
}

function StudentHeader({
  muted,
  onToggleMuted,
  onTeacher,
}: {
  muted: boolean;
  onToggleMuted: () => void;
  onTeacher: () => void;
}) {
  return (
    <header className="topbar screen-only">
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true">
          <BookMarkIcon />
        </div>
        <div className="brand-copy">
          <span>الصف الخامس الأساسي</span>
          <strong>قواعد اللغة العربية</strong>
        </div>
      </div>
      <div className="topbar-actions">
        <button className="quiet-button sound-button" type="button" onClick={onToggleMuted}>
          <SpeakerIcon muted={muted} />
          <span>{muted ? "الصوت مكتوم" : "كتم الصوت"}</span>
        </button>
        <button className="teacher-entry" type="button" onClick={onTeacher}>
          منطقة المعلم
          <ArrowLeftIcon />
        </button>
      </div>
    </header>
  );
}

function StudentFooter() {
  return (
    <footer className="contact-footer screen-only" dir="rtl">
      <div className="contact-name">
        <span>للتواصل</span>
        <strong>المهندس سومر شاهين</strong>
      </div>
      <div className="contact-links">
        <a href="tel:0930215022" className="contact-link">
          <PhoneIcon />
          <span>0930215022</span>
        </a>
        <a
          href="https://wa.me/963930215022"
          className="contact-link whatsapp-link"
          target="_blank"
          rel="noreferrer"
          aria-label="التواصل مع المهندس سومر شاهين عبر واتساب"
        >
          <WhatsAppIcon />
          <span>WhatsApp</span>
        </a>
      </div>
    </footer>
  );
}

function StartScreen({
  session,
  muted,
  onNameChange,
  onStart,
  onToggleMuted,
  onTeacher,
}: {
  session: Session;
  muted: boolean;
  onNameChange: (name: string) => void;
  onStart: (event: FormEvent<HTMLFormElement>) => void;
  onToggleMuted: () => void;
  onTeacher: () => void;
}) {
  return (
    <div className="page-shell start-page">
      <StudentHeader muted={muted} onToggleMuted={onToggleMuted} onTeacher={onTeacher} />
      <main className="welcome-hero">
        <section className="welcome-copy">
          <p className="eyebrow">اختبار تفاعلي مدرسي</p>
          <h1>
            قواعد اللغة العربية
            <span>الصف الخامس الأساسي</span>
          </h1>
          <p className="welcome-description">
            أجيبي بهدوء، وخذي وقتك في قراءة كل فرع قبل اختيار الإجابة.
          </p>
          <form className="student-form" onSubmit={onStart}>
            <label htmlFor="student-name">اسم الطالبة</label>
            <input
              id="student-name"
              name="studentName"
              type="text"
              autoComplete="name"
              required
              maxLength={60}
              placeholder="اكتبي اسمك هنا"
              value={session.name}
              onChange={(event) => onNameChange(event.target.value)}
            />
            <button className="primary-button start-button" type="submit">
              ابدئي الاختبار
              <ArrowLeftIcon />
            </button>
          </form>
        </section>
        <div className="welcome-art" aria-hidden="true">
          <BookIllustration />
        </div>
      </main>
      <StudentFooter />
    </div>
  );
}

function QuestionContext({ question }: { question: QuizQuestion }) {
  if (!question.context) return null;
  return (
    <figure className="question-context">
      <figcaption>{question.context.label}</figcaption>
      <blockquote>{question.context.text}</blockquote>
      {question.context.note && <p className="context-note">{question.context.note}</p>}
    </figure>
  );
}

function SelectControl({
  id,
  label,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="answer-field" htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">اختاري إجابة</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function BranchInput({
  branch,
  answer,
  onChange,
}: {
  branch: QuizBranch;
  answer: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
}) {
  if (branch.type === "choice") {
    const selected = typeof answer === "string" ? answer : "";
    return (
      <fieldset className="choice-list">
        <legend className="visually-hidden">خيارات الإجابة</legend>
        {branch.options.map((option, index) => (
          <label className={`choice-option ${selected === option.value ? "is-selected" : ""}`} key={option.value}>
            <input
              type="radio"
              name={branch.id}
              value={option.value}
              checked={selected === option.value}
              onChange={() => onChange(option.value)}
            />
            <span className="choice-letter">{OPTION_LETTERS[index] ?? formatNumber(index + 1)}</span>
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
    );
  }

  if (branch.type === "wordPick") {
    const selected = typeof answer === "string" ? answer : "";
    return (
      <div className="word-pick-list" role="group" aria-label="اختاري كلمة من المقتطف">
        {branch.options.map((option) => (
          <button
            className={`word-pick ${selected === option.value ? "is-selected" : ""}`}
            key={option.value}
            type="button"
            aria-pressed={selected === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    );
  }

  if (branch.type === "select") {
    return (
      <div className="single-select-wrap">
        <SelectControl
          id={`${branch.id}-answer`}
          label="الإجابة"
          options={branch.options}
          value={typeof answer === "string" ? answer : ""}
          onChange={onChange}
        />
      </div>
    );
  }

  if (branch.type === "structured") {
    const values = answer && typeof answer === "object" && !Array.isArray(answer) ? answer : {};
    return (
      <div className="structured-fields">
        {branch.fields.map((field) => (
          <SelectControl
            key={field.id}
            id={`${branch.id}-${field.id}`}
            label={field.label}
            options={field.options}
            value={values[field.id] ?? ""}
            onChange={(value) => onChange({ ...values, [field.id]: value })}
          />
        ))}
      </div>
    );
  }

  if (branch.type === "matching") {
    const values = answer && typeof answer === "object" && !Array.isArray(answer) ? answer : {};
    return (
      <div className="matching-list">
        {branch.rows.map((row) => (
          <div className="matching-row" key={row.id}>
            <span className="matching-label">{row.label}</span>
            <SelectControl
              id={`${branch.id}-${row.id}`}
              label="اختاري الوصف المناسب"
              options={row.options}
              value={values[row.id] ?? ""}
              onChange={(value) => onChange({ ...values, [row.id]: value })}
            />
          </div>
        ))}
      </div>
    );
  }

  if (branch.type === "reorder") {
    const order = Array.isArray(answer) ? answer : branch.initialOrder;
    const moveItem = (index: number, direction: -1 | 1) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= order.length) return;
      const next = [...order];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      onChange(next);
    };

    return (
      <ol className="reorder-list" aria-label="ترتيب الأدوار">
        {order.map((id, index) => {
          const item = branch.items.find((candidate) => candidate.id === id);
          if (!item) return null;
          return (
            <li className="reorder-item" key={id}>
              <span className="reorder-number">{formatNumber(index + 1)}</span>
              <span className="reorder-label">{item.label}</span>
              <span className="reorder-actions">
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`تحريك ${item.label} إلى الأعلى`}
                  disabled={index === 0}
                  onClick={() => moveItem(index, -1)}
                >
                  <ChevronIcon direction="up" />
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`تحريك ${item.label} إلى الأسفل`}
                  disabled={index === order.length - 1}
                  onClick={() => moveItem(index, 1)}
                >
                  <ChevronIcon direction="down" />
                </button>
              </span>
            </li>
          );
        })}
      </ol>
    );
  }

  return null;
}

function TestScreen({
  session,
  muted,
  onPosition,
  onAnswer,
  onSubmit,
  onToggleMuted,
  onTeacher,
}: {
  session: Session;
  muted: boolean;
  onPosition: (question: number, branch: number) => void;
  onAnswer: (branchId: string, answer: AnswerValue) => void;
  onSubmit: () => void;
  onToggleMuted: () => void;
  onTeacher: () => void;
}) {
  const answered = getAnsweredCount(session.answers);
  const questionIndex = session.currentQuestion;
  const branchIndex = session.currentBranch;
  const question = questions[questionIndex];
  const branch = question.branches[branchIndex];
  const flatIndex = questionIndex * 3 + branchIndex;
  const currentAnswer = session.answers[branch.id];

  const navigateFlat = (index: number) => {
    const next = Math.min(Math.max(index, 0), questions.length * 3 - 1);
    onPosition(Math.floor(next / 3), next % 3);
  };

  return (
    <div className="page-shell test-page">
      <StudentHeader muted={muted} onToggleMuted={onToggleMuted} onTeacher={onTeacher} />
      <main className="test-main">
        <section className="progress-panel" aria-label="التقدم في الاختبار">
          <div className="progress-heading">
            <div>
              <span className="eyebrow">التقدم في الاختبار</span>
              <strong>
                أُجيب عن {formatNumber(answered)} من {formatNumber(45)} فرعاً
              </strong>
            </div>
            <span className="progress-fraction">
              {formatNumber(questionIndex + 1)} / {formatNumber(questions.length)}
            </span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="نسبة الفروع المجابة"
            aria-valuemin={0}
            aria-valuemax={45}
            aria-valuenow={answered}
          >
            <span style={{ width: `${(answered / 45) * 100}%` }} />
          </div>
          <nav className="question-tracker" aria-label="التنقل بين الأسئلة">
            {questions.map((item, index) => {
              const done = item.branches.filter((part) =>
                isAnswered(part, session.answers[part.id])
              ).length;
              return (
                <button
                  className={`question-jump ${questionIndex === index ? "is-current" : ""} ${done === 3 ? "is-complete" : done > 0 ? "has-answers" : ""}`}
                  type="button"
                  id={`question-jump-${index}`}
                  key={item.id}
                  aria-label={`السؤال ${index + 1}، أجيب عن ${done} من 3 فروع`}
                  aria-current={questionIndex === index ? "step" : undefined}
                  onClick={() => onPosition(index, 0)}
                >
                  <span className="question-jump-number">{formatNumber(index + 1)}</span>
                  <span className="question-jump-dots" aria-hidden="true">
                    {item.branches.map((part) => (
                      <i
                        className={isAnswered(part, session.answers[part.id]) ? "is-filled" : ""}
                        key={part.id}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </nav>
          <div className="tracker-legend" aria-hidden="true">
            <span><i className="legend-dot legend-dot-filled" /> تمت الإجابة</span>
            <span><i className="legend-dot" /> لم تتم الإجابة</span>
          </div>
        </section>

        <section className="question-panel" aria-labelledby="question-number">
          <div className="question-panel-heading">
            <div className="question-number-wrap">
              <span className="number-flower" aria-hidden="true"><StarIcon /></span>
              <h1 id="question-number">السؤال {formatNumber(questionIndex + 1)}</h1>
            </div>
            <span className="branch-count">3 فروع</span>
          </div>

          <div className="branch-tabs" role="group" aria-label="التنقل بين فروع السؤال">
            {question.branches.map((part, index) => {
              const done = isAnswered(part, session.answers[part.id]);
              return (
                <button
                  className={`branch-tab ${branchIndex === index ? "is-active" : ""} ${done ? "has-answer" : ""}`}
                  type="button"
                  aria-pressed={branchIndex === index}
                  aria-label={`الفرع ${BRANCH_LETTERS[index]}${done ? "، تمت الإجابة" : "، لم تتم الإجابة"}`}
                  key={part.id}
                  onClick={() => onPosition(questionIndex, index)}
                >
                  <span className="branch-tab-letter">{BRANCH_LETTERS[index]}</span>
                  <span>الفرع {BRANCH_LETTERS[index]}</span>
                  <i className={done ? "is-filled" : ""} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <div className="question-workspace" key={branch.id}>
            <QuestionContext question={question} />
            <div className="branch-instructions">
              <span className="branch-kicker">الفرع {BRANCH_LETTERS[branchIndex]}</span>
              <p>{branch.prompt}</p>
            </div>
            <BranchInput
              branch={branch}
              answer={currentAnswer}
              onChange={(answer) => onAnswer(branch.id, answer)}
            />
          </div>

          <div className="question-navigation">
            <button
              className="quiet-button navigation-button"
              type="button"
              disabled={flatIndex === 0}
              onClick={() => navigateFlat(flatIndex - 1)}
            >
              <ArrowRightIcon />
              السابق
            </button>
            <span className="current-branch-label">
              {formatNumber(flatIndex + 1)} من {formatNumber(45)}
            </span>
            <button
              className="quiet-button navigation-button"
              type="button"
              disabled={flatIndex === 44}
              onClick={() => navigateFlat(flatIndex + 1)}
            >
              التالي
              <ArrowLeftIcon />
            </button>
          </div>
        </section>

        <div className="submit-row">
          <p>يمكنك التنقل بين الأسئلة والفروع قبل التسليم.</p>
          <button className="primary-button submit-button" type="button" onClick={onSubmit}>
            تسليم الاختبار
            <CheckIcon />
          </button>
        </div>
      </main>
      <StudentFooter />
    </div>
  );
}

function TeacherLogin({
  onLogin,
  onBack,
}: {
  onLogin: (password: string) => boolean;
  onBack: () => void;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const success = onLogin(password);
    setError(!success);
    if (!success) setPassword("");
  };

  return (
    <div className="teacher-page">
      <header className="teacher-topbar screen-only">
        <div className="brand-lockup">
          <div className="brand-mark"><BookMarkIcon /></div>
          <div className="brand-copy">
            <span>دخول مستقل</span>
            <strong>منطقة المعلم</strong>
          </div>
        </div>
        <button className="quiet-button" type="button" onClick={onBack}>
          <ArrowRightIcon />
          العودة للاختبار
        </button>
      </header>
      <main className="teacher-login-main screen-only">
        <div className="teacher-login-art" aria-hidden="true"><BookIllustration /></div>
        <form className="teacher-login-form" onSubmit={submit}>
          <p className="eyebrow">دخول مستقل</p>
          <h1>منطقة المعلم</h1>
          <p>أدخلي كلمة المرور للمتابعة.</p>
          <label htmlFor="teacher-password">كلمة المرور</label>
          <input
            id="teacher-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {error && <p className="form-error" role="alert">كلمة المرور غير صحيحة.</p>}
          <button className="primary-button" type="submit">
            دخول المعلم
            <ArrowLeftIcon />
          </button>
        </form>
      </main>
    </div>
  );
}

function summarizeOptions(branch: QuizBranch): string[] {
  if (branch.type === "choice" || branch.type === "select" || branch.type === "wordPick") {
    return branch.options.map((option) => option.label);
  }
  if (branch.type === "structured") {
    return branch.fields.map(
      (field) => `${field.label}: ${field.options.map((option) => option.label).join(" / ")}`
    );
  }
  if (branch.type === "matching") {
    return branch.rows.map(
      (row) => `${row.label}: ${row.options.map((option) => option.label).join(" / ")}`
    );
  }
  if (branch.type === "reorder") return branch.items.map((item) => item.label);
  return [];
}

function TeacherQuestion({ question, index }: { question: QuizQuestion; index: number }) {
  return (
    <details className="teacher-question">
      <summary>
        <span className="teacher-question-index">{formatNumber(index + 1)}</span>
        <span>السؤال {formatNumber(index + 1)}</span>
        <span className="teacher-branch-total">3 فروع</span>
        <ChevronIcon direction="down" />
      </summary>
      <div className="teacher-question-body">
        {question.context && (
          <div className="teacher-context">
            <span>{question.context.label}</span>
            <p>{question.context.text}</p>
            {question.context.note && <small>{question.context.note}</small>}
          </div>
        )}
        {question.branches.map((branch, branchIndex) => (
          <section className="teacher-branch" key={branch.id}>
            <div className="teacher-branch-title">
              <span>الفرع {BRANCH_LETTERS[branchIndex]}</span>
              <span>الدرجة القصوى: {formatNumber(branch.maxPoints)} من 2</span>
            </div>
            <p className="teacher-prompt">{branch.prompt}</p>
            <div className="teacher-options">
              <strong>الخيارات أو الحقول</strong>
              <ul>
                {summarizeOptions(branch).map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div className="teacher-key-grid">
              <div>
                <strong>مفتاح الإجابة</strong>
                <p>{getCorrectAnswerLabel(branch)}</p>
              </div>
              <div>
                <strong>التصحيح والعلامات الجزئية</strong>
                <ul>{getRubric(branch).map((criterion) => <li key={criterion}>{criterion}</li>)}</ul>
              </div>
            </div>
            <div className="teacher-explanation">
              <strong>شرح الإجابة</strong>
              <p>{branch.explanation}</p>
            </div>
          </section>
        ))}
        <div className="source-list">
          <strong>المصدر في المنهاج</strong>
          {question.sources.map((item, sourceIndex) => (
            <div className="source-item" key={`${item.lesson}-${sourceIndex}`}>
              <p>
                {item.unit}، درس «{item.lesson}»، القاعدة: {item.rule}.
              </p>
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.reference}
                <ExternalLinkIcon />
              </a>
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}

function PrintBranch({ branch, index }: { branch: QuizBranch; index: number }) {
  return (
    <div className="print-branch">
      <p><strong>الفرع {BRANCH_LETTERS[index]}:</strong> {branch.prompt}</p>
      {(branch.type === "choice" || branch.type === "select" || branch.type === "wordPick") && (
        <p className="print-options">{branch.options.map((option) => `□ ${option.label}`).join("    ")}</p>
      )}
      {branch.type === "structured" && branch.fields.map((field) => (
        <p className="print-answer-line" key={field.id}>{field.label}: ............................................................</p>
      ))}
      {branch.type === "matching" && branch.rows.map((row) => (
        <p className="print-answer-line" key={row.id}>{row.label}: ............................................................</p>
      ))}
      {branch.type === "reorder" && (
        <p className="print-options">
          رتّبي: {branch.initialOrder.map((id) => branch.items.find((item) => item.id === id)?.label).join(" / ")}
          <br />الترتيب: ........................................................................
        </p>
      )}
    </div>
  );
}

function ExamPrintSheet() {
  return (
    <section className="print-sheet print-sheet-exam" dir="rtl">
      <h1>قواعد اللغة العربية — الصف الخامس الأساسي</h1>
      <p className="print-student-line">اسم الطالبة: ............................................................................................</p>
      {questions.map((question, index) => (
        <section className="print-question" key={question.id}>
          <h2>السؤال {formatNumber(index + 1)}</h2>
          {question.context && (
            <div className="print-context">
              <strong>{question.context.label}</strong>
              <p>{question.context.text}</p>
            </div>
          )}
          {question.branches.map((branch, branchIndex) => (
            <PrintBranch branch={branch} index={branchIndex} key={branch.id} />
          ))}
        </section>
      ))}
    </section>
  );
}

function ResultDetails({ attempt }: { attempt: Attempt }) {
  const evaluation = attempt.evaluation ?? evaluateQuiz(attempt.answers);

  return (
    <div className="result-content" dir="rtl">
      <header className="result-overview">
        <div className="result-name-block">
          <span className="eyebrow">اسم الطالبة</span>
          <h1>{attempt.name}</h1>
        </div>
        <div className="result-grade">
          <span>العلامة النهائية</span>
          <strong>{formatNumber(evaluation.score)} <i>/</i> {formatNumber(evaluation.maxPoints)}</strong>
          <b>{formatNumber(evaluation.percentage)}٪</b>
          <span>{gradeLabel(evaluation.percentage)}</span>
        </div>
      </header>

      <div className="result-counts" aria-label="ملخص الإجابات">
        <div className="result-count result-count-correct">
          <span>إجابات كاملة</span>
          <strong>{formatNumber(evaluation.correct)}</strong>
        </div>
        <div className="result-count result-count-partial">
          <span>إجابات جزئية</span>
          <strong>{formatNumber(evaluation.partial)}</strong>
        </div>
        <div className="result-count result-count-wrong">
          <span>إجابات خاطئة</span>
          <strong>{formatNumber(evaluation.wrong)}</strong>
        </div>
        <div className="result-count result-count-empty">
          <span>غير مجابة</span>
          <strong>{formatNumber(evaluation.unanswered)}</strong>
        </div>
      </div>

      <p className="partial-note">
        حُسبت العلامات الجزئية في الفروع المركبة، وتظهر الإجابة الكاملة والجزئية والخاطئة كلٌّ على حدة.
      </p>

      <div className="result-questions">
        {questions.map((question, index) => {
          const questionScore = question.branches.reduce(
            (sum, branch) => sum + evaluation.results[branch.id].score,
            0
          );
          const questionMax = question.branches.reduce((sum, branch) => sum + branch.maxPoints, 0);

          return (
            <section className="result-question" key={question.id}>
              <header className="result-question-heading">
                <h2>السؤال {formatNumber(index + 1)}</h2>
                <span>{formatNumber(questionScore)} / {formatNumber(questionMax)}</span>
              </header>
              {question.context && (
                <blockquote className="result-context">{question.context.text}</blockquote>
              )}
              <div className="result-branch-list">
                {question.branches.map((branch, branchIndex) => {
                  const result = evaluation.results[branch.id];
                  const statusLabel = {
                    correct: "إجابة كاملة",
                    partial: "إجابة جزئية",
                    wrong: "إجابة خاطئة",
                    unanswered: "لم تتم الإجابة",
                  }[result.status];

                  return (
                    <article className={`result-branch status-${result.status}`} key={branch.id}>
                      <div className="result-branch-heading">
                        <h3>الفرع {BRANCH_LETTERS[branchIndex]}</h3>
                        <span className="result-status">{statusLabel}</span>
                        <b>{formatNumber(result.score)} / {formatNumber(result.maxPoints)}</b>
                      </div>
                      <p className="result-prompt">{branch.prompt}</p>
                      <dl className="result-answer-grid">
                        <div>
                          <dt>إجابتك</dt>
                          <dd>{getAnswerLabel(branch, attempt.answers[branch.id])}</dd>
                        </div>
                        <div>
                          <dt>الإجابة الصحيحة</dt>
                          <dd>{getCorrectAnswerLabel(branch)}</dd>
                        </div>
                      </dl>
                      <div className="result-explanation">
                        <strong>شرح القاعدة</strong>
                        <p>{branch.explanation}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function buildTextReport(attempt: Attempt) {
  const evaluation = attempt.evaluation ?? evaluateQuiz(attempt.answers);
  const lines = [
    "اختبار قواعد اللغة العربية — الصف الخامس الأساسي",
    `اسم الطالبة: ${attempt.name}`,
    `العلامة النهائية: ${formatNumber(evaluation.score)} من ${formatNumber(evaluation.maxPoints)}`,
    `النسبة المئوية: ${formatNumber(evaluation.percentage)}٪`,
    `التقدير: ${gradeLabel(evaluation.percentage)}`,
    `إجابات كاملة: ${formatNumber(evaluation.correct)}`,
    `إجابات جزئية: ${formatNumber(evaluation.partial)}`,
    `إجابات خاطئة: ${formatNumber(evaluation.wrong)}`,
    `غير مجابة: ${formatNumber(evaluation.unanswered)}`,
    "",
  ];

  questions.forEach((question, index) => {
    const questionScore = question.branches.reduce(
      (sum, branch) => sum + evaluation.results[branch.id].score,
      0
    );
    const questionMax = question.branches.reduce((sum, branch) => sum + branch.maxPoints, 0);
    lines.push(`السؤال ${formatNumber(index + 1)}: ${formatNumber(questionScore)} من ${formatNumber(questionMax)}`);
    question.branches.forEach((branch, branchIndex) => {
      const result = evaluation.results[branch.id];
      lines.push(`  الفرع ${BRANCH_LETTERS[branchIndex]}: ${branch.prompt}`);
      lines.push(`  إجابتك: ${getAnswerLabel(branch, attempt.answers[branch.id])}`);
      lines.push(`  الإجابة الصحيحة: ${getCorrectAnswerLabel(branch)}`);
      lines.push(`  الدرجة: ${formatNumber(result.score)} من ${formatNumber(result.maxPoints)}`);
      lines.push(`  شرح القاعدة: ${branch.explanation}`);
      lines.push("");
    });
  });

  return lines.join("\n");
}

function downloadReport(attempt: Attempt) {
  const safeName = attempt.name
    .trim()
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);
  const blob = new Blob(["\uFEFF", buildTextReport(attempt)], {
    type: "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `تقرير-${safeName || "الطالبة"}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ReviewScreen({
  session,
  muted,
  onEdit,
  onBack,
  onConfirm,
  onToggleMuted,
  onTeacher,
}: {
  session: Session;
  muted: boolean;
  onEdit: (question: number) => void;
  onBack: () => void;
  onConfirm: () => void;
  onToggleMuted: () => void;
  onTeacher: () => void;
}) {
  const answered = getAnsweredCount(session.answers);
  const total = questions.length * 3;
  return (
    <div className="page-shell results-page">
      <StudentHeader muted={muted} onToggleMuted={onToggleMuted} onTeacher={onTeacher} />
      <main className="results-main">
        <div className="results-intro screen-only">
          <span className="eyebrow">مراجعة قبل التسليم</span>
          <h1>مراجعة الإجابات</h1>
          <p>
            راجعي إجاباتك كما اخترتِها أدناه قبل التسليم النهائي. يمكنك العودة إلى أي سؤال لتعديله.
            أُجيب عن {formatNumber(answered)} من {formatNumber(total)} فرعاً.
          </p>
          <div className="result-actions">
            <button className="primary-button" type="button" onClick={onConfirm}>
              تأكيد التسليم وإرسال النتيجة
              <CheckIcon />
            </button>
            <button className="quiet-button" type="button" onClick={onBack}>
              <ArrowRightIcon />
              عودة للاختبار
            </button>
          </div>
        </div>
        <div className="result-questions" dir="rtl">
          {questions.map((question, index) => (
            <section className="result-question" key={question.id}>
              <header className="result-question-heading">
                <h2>السؤال {formatNumber(index + 1)}</h2>
                <button
                  className="quiet-button"
                  type="button"
                  onClick={() => onEdit(index)}
                  aria-label={`تعديل السؤال ${index + 1}`}
                >
                  تعديل
                  <ArrowLeftIcon />
                </button>
              </header>
              {question.context && (
                <blockquote className="result-context">{question.context.text}</blockquote>
              )}
              <div className="result-branch-list">
                {question.branches.map((branch, branchIndex) => (
                  <article className="result-branch" key={branch.id}>
                    <div className="result-branch-heading">
                      <h3>الفرع {BRANCH_LETTERS[branchIndex]}</h3>
                      <span className="result-status">
                        {isAnswered(branch, session.answers[branch.id]) ? "تمت الإجابة" : "لم تتم الإجابة"}
                      </span>
                    </div>
                    <p className="result-prompt">{branch.prompt}</p>
                    <dl className="result-answer-grid">
                      <div>
                        <dt>إجابتك</dt>
                        <dd>{getAnswerLabel(branch, session.answers[branch.id])}</dd>
                      </div>
                    </dl>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <StudentFooter />
    </div>
  );
}

function SendBanner({ status, onResend }: { status: SendStatus; onResend: () => void }) {
  if (status === "idle") return null;
  const text =
    status === "sending"
      ? "جارٍ إرسال النتيجة إلى معلمك…"
      : status === "success"
        ? "تم إرسال النتيجة إلى معلمك ✓"
        : "تعذّر إرسال النتيجة تلقائياً. أعيدي المحاولة أو نزّلي ملف التقرير وأرسليه لمعلمك.";
  return (
    <div className="result-actions" role="status">
      <p className="partial-note">{text}</p>
      {status === "failed" && (
        <button className="quiet-button" type="button" onClick={onResend}>
          إعادة إرسال النتيجة
          <ArrowLeftIcon />
        </button>
      )}
    </div>
  );
}

function ResultsScreen({
  attempt,
  muted,
  sendStatus,
  onResend,
  onNewAttempt,
  onToggleMuted,
  onTeacher,
}: {
  attempt: Attempt;
  muted: boolean;
  sendStatus: SendStatus;
  onResend: () => void;
  onNewAttempt: () => void;
  onToggleMuted: () => void;
  onTeacher: () => void;
}) {
  return (
    <div className="page-shell results-page">
      <StudentHeader muted={muted} onToggleMuted={onToggleMuted} onTeacher={onTeacher} />
      <main className="results-main">
        <div className="results-intro screen-only">
          <span className="eyebrow">اكتمل التصحيح</span>
          <h1>نتيجتك</h1>
          <p>راجعي إجاباتك وشرح كل قاعدة، ويمكنك تنزيل التقرير للاحتفاظ به.</p>
          <SendBanner status={sendStatus} onResend={onResend} />
          <div className="result-actions">
            <button className="primary-button" type="button" onClick={() => downloadReport(attempt)}>
              تنزيل تقرير TXT
              <DownloadIcon />
            </button>
            <button className="quiet-button" type="button" onClick={onNewAttempt}>
              محاولة جديدة
              <ArrowLeftIcon />
            </button>
          </div>
        </div>
        <ResultDetails attempt={attempt} />
      </main>
      <StudentFooter />
    </div>
  );
}

function TeacherDashboard({
  attempts,
  onLogout,
  onBack,
  onPrint,
}: {
  attempts: Attempt[];
  onLogout: () => void;
  onBack: () => void;
  onPrint: (mode: Exclude<PrintMode, null>) => void;
}) {
  return (
    <div className="teacher-dashboard screen-only">
      <header className="teacher-topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><BookMarkIcon /></div>
          <div className="brand-copy">
            <span>قواعد اللغة العربية</span>
            <strong>منطقة المعلم</strong>
          </div>
        </div>
        <div className="teacher-actions">
          <button className="quiet-button" type="button" onClick={onBack}>
            <ArrowRightIcon />
            واجهة الطالبة
          </button>
          <button className="quiet-button" type="button" onClick={onLogout}>خروج</button>
        </div>
      </header>
      <main className="teacher-main">
        <section className="teacher-heading">
          <div>
            <p className="eyebrow">إدارة الاختبار</p>
            <h1>منطقة المعلم</h1>
            <p>الأسئلة ومفاتيح الإجابة ومحاولات الطالبات.</p>
          </div>
          <div className="teacher-print-actions">
            <button className="secondary-button" type="button" onClick={() => onPrint("exam")}>
              <PrintIcon />
              طباعة الاختبار
            </button>
            <button className="secondary-button" type="button" onClick={() => onPrint("results")}>
              <PrintIcon />
              طباعة النتائج
            </button>
          </div>
        </section>

        <div className="teacher-overview-line">
          <span>{formatNumber(questions.length)} سؤالاً رئيسياً</span>
          <span>{formatNumber(questions.length * 3)} فرعاً</span>
          <span>{formatNumber(attempts.length)} محاولة محفوظة</span>
        </div>

        <section className="teacher-section">
          <div className="section-heading">
            <span className="eyebrow">المحتوى ومفاتيح التصحيح</span>
            <h2>الاختبار</h2>
          </div>
          <div className="teacher-question-list">
            {questions.map((question, index) => (
              <TeacherQuestion question={question} index={index} key={question.id} />
            ))}
          </div>
        </section>

        <section className="teacher-section attempts-section">
          <div className="section-heading">
            <span className="eyebrow">النتائج المحفوظة</span>
            <h2>محاولات الطالبات</h2>
          </div>
          {attempts.length === 0 ? (
            <div className="empty-attempts">
              <BookMarkIcon />
              <p>لا توجد محاولات محفوظة بعد.</p>
            </div>
          ) : (
            <div className="attempt-list">
              {attempts.map((attempt, index) => {
                const evaluation = attempt.evaluation ?? evaluateQuiz(attempt.answers);
                return (
                  <details className="attempt-record" key={attempt.id}>
                    <summary>
                      <span className="attempt-index">{formatNumber(index + 1)}</span>
                      <strong>{attempt.name}</strong>
                      <span>{formatNumber(evaluation.score)} / {formatNumber(evaluation.maxPoints)}</span>
                      <span>{formatNumber(evaluation.percentage)}٪</span>
                      <ChevronIcon direction="down" />
                    </summary>
                    <ResultDetails attempt={attempt} />
                  </details>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function PrintResultSheet({ attempts }: { attempts: Attempt[] }) {
  return (
    <section className="print-sheet print-sheet-results" dir="rtl">
      <h1>نتائج اختبار قواعد اللغة العربية — الصف الخامس الأساسي</h1>
      {attempts.length === 0 ? (
        <p>لا توجد محاولات محفوظة.</p>
      ) : (
        attempts.map((attempt) => <ResultDetails attempt={attempt} key={attempt.id} />)
      )}
    </section>
  );
}

function TeacherPrintSheets({ attempts }: { attempts: Attempt[] }) {
  return (
    <>
      <ExamPrintSheet />
      <PrintResultSheet attempts={attempts} />
    </>
  );
}

function App() {
  const [session, setSession] = useState<Session>(loadSession);
  const [attempts, setAttempts] = useState<Attempt[]>(() =>
    readStored<Attempt[]>(ATTEMPTS_KEY, [])
  );
  const [muted, setMuted] = useState<boolean>(() => readStored<boolean>(SOUND_KEY, false));
  const [view, setView] = useState<"student" | "teacher-login" | "teacher">("student");
  const [printMode, setPrintMode] = useState<PrintMode>(null);
  const [sendStatus, setSendStatus] = useState<SendStatus>(loadSendStatus);
  const sending = useRef<SubmissionPayload | null>(null);
  const outbox = useRef<SubmissionPayload | null>(null);

  useEffect(() => saveStored(SESSION_KEY, session), [session]);
  useEffect(() => saveStored(ATTEMPTS_KEY, attempts), [attempts]);
  useEffect(() => saveStored(SOUND_KEY, muted), [muted]);

  useEffect(() => {
    const finishPrint = () => {
      setPrintMode(null);
      delete document.body.dataset.printMode;
    };
    window.addEventListener("afterprint", finishPrint);
    return () => window.removeEventListener("afterprint", finishPrint);
  }, []);

  // عند فتح الاختبار: إعادة إرسال أي محاولة معلّقة لهذا الاختبار فقط
  useEffect(() => {
    void retryPending().then((sent) => {
      if (sent > 0) {
        saveSendStatus("success");
        setSendStatus("success");
      }
    });
  }, []);

  const dispatchSend = (payload: SubmissionPayload) => {
    if (sending.current === payload) return;
    sending.current = payload;
    outbox.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sending.current === payload) sending.current = null;
      saveSendStatus(ok ? "success" : "failed");
      setSendStatus(ok ? "success" : "failed");
    });
  };

  const resend = () => {
    if (outbox.current) dispatchSend(outbox.current);
  };

  const activeAttempt = useMemo(() => {
    if (session.result) return session.result;
    if (session.status !== "results") return undefined;
    return {
      id: "current-result",
      name: session.name,
      answers: session.answers,
      evaluation: evaluateQuiz(session.answers),
    };
  }, [session]);

  const updatePosition = (question: number, branch: number) => {
    setSession((current) => ({
      ...current,
      currentQuestion: question,
      currentBranch: branch,
    }));
  };

  const updateAnswer = (branchId: string, answer: AnswerValue) => {
    setSession((current) => ({
      ...current,
      answers: { ...current.answers, [branchId]: answer },
    }));
  };

  const startExam = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!session.name.trim()) return;
    playLocalSound("start", muted);
    saveSendStatus("idle");
    setSendStatus("idle");
    outbox.current = null;
    setSession((current) => ({
      ...current,
      name: current.name.trim(),
      status: "test",
      currentQuestion: 0,
      currentBranch: 0,
      startAt: new Date().toISOString(),
      submitAt: undefined,
      sheetAttemptId: undefined,
    }));
  };

  const openReview = () => {
    setSession((current) => ({ ...current, status: "review" }));
    window.scrollTo({ top: 0 });
  };

  const backToTest = () => {
    setSession((current) => ({ ...current, status: "test" }));
    window.scrollTo({ top: 0 });
  };

  const editQuestion = (question: number) => {
    setSession((current) => ({
      ...current,
      status: "test",
      currentQuestion: question,
      currentBranch: 0,
    }));
    window.scrollTo({ top: 0 });
  };

  const submitExam = () => {
    const attempt: Attempt = {
      id: createAttemptId(),
      name: session.name.trim(),
      answers: session.answers,
      evaluation: evaluateQuiz(session.answers),
    };
    const nextAttempts = [...attempts, attempt];
    setAttempts(nextAttempts);
    saveStored(ATTEMPTS_KEY, nextAttempts);
    const submitAt = new Date();
    const startAt = session.startAt ? new Date(session.startAt) : submitAt;
    const sheetAttemptId = session.sheetAttemptId ?? newAttemptId();
    setSession((current) => ({
      ...current,
      status: "results",
      result: attempt,
      submitAt: submitAt.toISOString(),
      sheetAttemptId,
    }));
    playLocalSound("submit", muted);
    dispatchSend(
      buildPayload({
        attemptId: sheetAttemptId,
        studentName: attempt.name,
        startAt,
        submitAt,
        answers: attempt.answers,
        reportText: buildTextReport(attempt),
      })
    );
  };

  const beginNewAttempt = () => {
    setSession(emptySession());
    setView("student");
  };

  const enterTeacher = () => setView("teacher-login");
  const leaveTeacher = () => setView("student");

  const loginTeacher = (password: string) => {
    if (password !== TEACHER_PASSWORD) return false;
    setView("teacher");
    return true;
  };

  const logoutTeacher = () => setView("teacher-login");

  const requestPrint = (mode: Exclude<PrintMode, null>) => {
    setPrintMode(mode);
    document.body.dataset.printMode = mode;
    window.requestAnimationFrame(() => window.print());
  };

  const toggleMuted = () => setMuted((current) => !current);

  if (view === "teacher-login") {
    return (
      <div className="app-shell" dir="rtl">
        <TeacherLogin onLogin={loginTeacher} onBack={leaveTeacher} />
      </div>
    );
  }

  if (view === "teacher") {
    return (
      <div className="app-shell teacher-app" dir="rtl">
        <TeacherDashboard
          attempts={attempts}
          onLogout={logoutTeacher}
          onBack={leaveTeacher}
          onPrint={requestPrint}
        />
        {printMode && <TeacherPrintSheets attempts={attempts} />}
      </div>
    );
  }

  if (session.status === "test") {
    return (
      <div className="app-shell" dir="rtl">
        <TestScreen
          session={session}
          muted={muted}
          onPosition={updatePosition}
          onAnswer={updateAnswer}
          onSubmit={openReview}
          onToggleMuted={toggleMuted}
          onTeacher={enterTeacher}
        />
      </div>
    );
  }

  if (session.status === "review") {
    return (
      <div className="app-shell" dir="rtl">
        <ReviewScreen
          session={session}
          muted={muted}
          onEdit={editQuestion}
          onBack={backToTest}
          onConfirm={submitExam}
          onToggleMuted={toggleMuted}
          onTeacher={enterTeacher}
        />
      </div>
    );
  }

  if (session.status === "results" && activeAttempt) {
    return (
      <div className="app-shell" dir="rtl">
        <ResultsScreen
          attempt={activeAttempt}
          muted={muted}
          sendStatus={sendStatus}
          onResend={resend}
          onNewAttempt={beginNewAttempt}
          onToggleMuted={toggleMuted}
          onTeacher={enterTeacher}
        />
      </div>
    );
  }

  return (
    <div className="app-shell" dir="rtl">
      <StartScreen
        session={session}
        muted={muted}
        onNameChange={(name) => setSession((current) => ({ ...current, name }))}
        onStart={startExam}
        onToggleMuted={toggleMuted}
        onTeacher={enterTeacher}
      />
    </div>
  );
}

function BookMarkIcon() {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <path d="M6 8.4c4.3-1.3 8.3-.8 12 1.6v18c-3.7-2.4-7.7-2.9-12-1.6v-18Z" />
      <path d="M30 8.4c-4.3-1.3-8.3-.8-12 1.6v18c3.7-2.4 7.7-2.9 12-1.6v-18Z" />
      <path d="M18 10v18" />
      <path d="M10 13.5c1.6-.2 3.1 0 4.5.6M10 17c1.6-.2 3.1 0 4.5.6M26 13.5c-1.6-.2-3.1 0-4.5.6M26 17c-1.6-.2-3.1 0-4.5.6" />
    </svg>
  );
}

function BookIllustration() {
  return (
    <svg viewBox="0 0 520 410" fill="none" aria-hidden="true">
      <circle cx="259" cy="201" r="164" fill="#EEE9FB" />
      <path d="M84 293c39-24 91-24 154 1 63-25 115-25 198-1v32c-75-21-134-17-198 11-64-28-123-32-154-11v-32Z" fill="#D8D1EF" />
      <path d="M116 253c40-19 81-16 124 6v87c-43-21-84-25-124-6v-87Z" fill="#FFFDF8" stroke="#5E547C" strokeWidth="5" strokeLinejoin="round" />
      <path d="M240 259c44-22 84-25 124-6v87c-40-19-80-16-124 6v-87Z" fill="#FFFDF8" stroke="#5E547C" strokeWidth="5" strokeLinejoin="round" />
      <path d="M240 261v84" stroke="#5E547C" strokeWidth="4" />
      <path d="M138 276c20-6 43-4 65 4M138 295c20-6 43-4 65 4M138 314c20-6 43-4 65 4M273 280c22-8 45-10 68-6M273 299c22-8 45-10 68-6M273 318c22-8 45-10 68-6" stroke="#B8AFD4" strokeWidth="4" strokeLinecap="round" />
      <path d="m348 106 37 13-54 152-37-13 54-152Z" fill="#F5B58E" stroke="#5E547C" strokeWidth="5" strokeLinejoin="round" />
      <path d="m348 106 19-14 37 13-19 14-37-13Z" fill="#F4D576" stroke="#5E547C" strokeWidth="5" strokeLinejoin="round" />
      <path d="m294 258-4 36 26-23-22-13Z" fill="#F5DDBD" stroke="#5E547C" strokeWidth="5" strokeLinejoin="round" />
      <path d="m290 294 12-17 14-6-26 23Z" fill="#5E547C" />
      <path d="m143 100 7 17 18 2-14 12 4 18-15-9-16 9 5-18-14-12 18-2 7-17Z" fill="#F4D576" />
      <path d="m408 191 5 12 13 1-10 9 3 13-11-7-11 7 4-13-10-9 13-1 4-12Z" fill="#9ACCC6" />
      <path d="M105 190h21M115.5 179.5v21M392 75h20M402 65v20" stroke="#5E547C" strokeWidth="4" strokeLinecap="round" />
      <path d="M173 221c8-13 20-19 35-18" stroke="#D78F72" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
      {muted ? <path d="m17 9 5 6m0-6-5 6" /> : <><path d="M16 9a4 4 0 0 1 0 6" /><path d="M18.5 6a8 8 0 0 1 0 12" /></>}
    </svg>
  );
}

function ArrowLeftIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6" /></svg>;
}

function ArrowRightIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
}

function ChevronIcon({ direction }: { direction: "up" | "down" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`chevron-icon chevron-${direction}`}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function StarIcon() {
  return <svg viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="m14 3 3.1 7.1 7.7.7-5.8 5.1 1.7 7.5-6.7-3.9-6.7 3.9 1.7-7.5-5.8-5.1 7.7-.7L14 3Z" /></svg>;
}

function CheckIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7" /></svg>;
}

function DownloadIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" /></svg>;
}

function PrintIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 8V4h10v4M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v6H7v-6Z" /><path d="M17 11h.01" /></svg>;
}

function PhoneIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3h3l1.4 4.2-2 1.6a15 15 0 0 0 5.8 5.8l1.6-2L21 14v3c0 1.1-.9 2-2 2A16 16 0 0 1 5 5c0-1.1.9-2 2-2Z" /></svg>;
}

function ExternalLinkIcon() {
  return <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M11 3h6v6M17 3l-8 8M15 11v5H4V5h5" /></svg>;
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="currentColor" />
      <path
        fill="#fff"
        d="M16.02 5.25a10.57 10.57 0 0 0-9.06 16.02L5.6 26.4l5.26-1.38a10.62 10.62 0 0 0 5.16 1.33h.01a10.56 10.56 0 0 0-.01-21.1Zm0 19.3a8.76 8.76 0 0 1-4.47-1.22l-.32-.19-3.12.82.83-3.04-.21-.33a8.75 8.75 0 1 1 7.29 3.96Zm4.8-6.56c-.26-.13-1.55-.77-1.8-.86-.24-.09-.42-.13-.6.13-.18.27-.68.86-.83 1.04-.16.18-.31.2-.58.07-.26-.13-1.1-.4-2.1-1.28-.78-.7-1.3-1.55-1.46-1.81-.15-.27-.01-.41.12-.54.12-.11.26-.31.4-.46.13-.16.17-.27.26-.45.09-.18.04-.34-.03-.47-.07-.13-.6-1.43-.82-1.96-.21-.51-.43-.44-.6-.45h-.51c-.18 0-.47.07-.72.34-.25.26-.94.92-.94 2.22s.97 2.57 1.1 2.75c.13.18 1.91 2.92 4.63 4.09.65.28 1.15.45 1.54.57.65.21 1.24.18 1.7.11.52-.08 1.55-.63 1.77-1.24.22-.61.22-1.13.15-1.24-.07-.11-.25-.18-.51-.31Z"
      />
    </svg>
  );
}

export default App;