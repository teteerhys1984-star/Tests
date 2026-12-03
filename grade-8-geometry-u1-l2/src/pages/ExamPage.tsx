import { useEffect, useMemo, useState } from 'react';
import { ContactBar } from '../components/ContactBar';
import type { AnswerValue, ExamQuestion } from '../data/types';
import type { ActiveSession } from '../lib/storage';
import { EXAM_TITLE } from '../data/exam';
import { partIsAnswered } from '../lib/grading';
import { formatDuration } from '../lib/format';
import { MathText } from '../components/MathText';
import { PartInput } from '../components/PartInput';
import { Figure } from '../components/figures';
import { SubmitReview } from '../components/SubmitReview';

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M4 9.5v5h3.2L12 18.6V5.4L7.2 9.5H4Zm11.1-1.9v8.8a4.6 4.6 0 0 0 0-8.8Zm0-2.3v2.1a6.8 6.8 0 0 1 0 13.2V23c5 0 9-4.5 9-10S19.9 3 15.1 3v2.3Z"
      />
      {muted ? <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M3 21 21 3" fill="none" /> : null}
    </svg>
  );
}

export function ExamPage({
  session,
  questions,
  onAnswer,
  onNavigate,
  onSubmit,
  muted,
  onToggleMute,
}: {
  session: ActiveSession;
  questions: ExamQuestion[];
  onAnswer: (partId: string, value: AnswerValue) => void;
  onNavigate: (index: number) => void;
  onSubmit: () => void;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  /* شاشة المراجعة قبل التسليم: لا تسليم نهائي إلا بعد تأكيدها صراحة. */
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const elapsed = Math.max(0, Math.floor((now - session.startedAt) / 1000));
  const index = Math.min(Math.max(session.currentIndex, 0), questions.length - 1);
  const question = questions[index];

  const { answeredCount, totalParts } = useMemo(() => {
    let answered = 0;
    let total = 0;
    questions.forEach((q) => {
      q.parts.forEach((p) => {
        total += 1;
        if (partIsAnswered(p, session.answers[p.id])) answered += 1;
      });
    });
    return { answeredCount: answered, totalParts: total };
  }, [questions, session.answers]);

  const progress = Math.round((answeredCount / totalParts) * 100);

  return (
    <div className="page exam-page">
      <header className="exam-bar">
        <div className="exam-bar__identity">
          <span className="exam-bar__title">{EXAM_TITLE}</span>
          <span className="exam-bar__student">{session.studentName}</span>
        </div>
        <div className="exam-bar__tools">
          <div className="timer" aria-live="off">
            <span className="timer__label">الوقت</span>
            <span className="timer__value" dir="ltr">
              {formatDuration(elapsed)}
            </span>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--square"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          >
            <SpeakerIcon muted={muted} />
          </button>
        </div>
      </header>

      <div className="progress" aria-hidden="true">
        <div className="progress__bar" style={{ width: `${progress}%` }} />
      </div>
      <div className="progress-meta">
        <span>
          أُجيب عن {answeredCount} من {totalParts} فرعاً
        </span>
        <span>{progress}%</span>
      </div>

      <div className="exam-layout">
        <nav className="qnav" aria-label="التنقل بين الأسئلة">
          <span className="qnav__label">الأسئلة</span>
          <div className="qnav__chips">
            {questions.map((q, qi) => {
              const answered = q.parts.some((p) => partIsAnswered(p, session.answers[p.id]));
              return (
                <button
                  key={q.id}
                  type="button"
                  className={`qchip${qi === index ? ' qchip--active' : ''}${answered ? ' qchip--answered' : ''}`}
                  onClick={() => onNavigate(qi)}
                  aria-current={qi === index ? 'true' : undefined}
                  aria-label={`السؤال ${qi + 1}${answered ? ' — تمت الإجابة جزئياً' : ''}`}
                >
                  {qi + 1}
                </button>
              );
            })}
          </div>
        </nav>

        <main className="question-card card">
          <div className="question-card__head">
            <div>
              <span className="question-card__index">السؤال {index + 1} من {questions.length}</span>
              <h2 className="question-card__title">{question.title}</h2>
            </div>
            <span className="question-card__marks">{question.marks} علامات</span>
          </div>

          <p className="question-card__prompt">
            <MathText text={question.prompt} />
          </p>

          {question.figures?.length ? (
            <div className="question-card__figures">
              {question.figures.map((id) => (
                <Figure key={id} id={id} />
              ))}
              {question.figureNote ? (
                <p className="figure__note">{question.figureNote}</p>
              ) : null}
            </div>
          ) : null}

          <div className="parts">
            {question.parts.map((part, pi) => (
              <PartInput
                key={part.id}
                part={part}
                index={pi}
                value={session.answers[part.id]}
                onChange={(value) => onAnswer(part.id, value)}
              />
            ))}
          </div>

          <div className="question-card__nav">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => onNavigate(index - 1)}
              disabled={index === 0}
            >
              السؤال السابق
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => onNavigate(index + 1)}
              disabled={index === questions.length - 1}
            >
              السؤال التالي
            </button>
            <button type="button" className="btn btn--primary" onClick={() => setReviewing(true)}>
              تسليم الاختبار
            </button>
          </div>
        </main>
      </div>

      {reviewing ? (
        <SubmitReview
          questions={questions}
          answers={session.answers}
          onCancel={() => setReviewing(false)}
          onConfirm={() => {
            setReviewing(false);
            onSubmit();
          }}
        />
      ) : null}

      <ContactBar compact />
    </div>
  );
}
