import { useMemo, useState } from 'react';
import { TEACHER_PASSWORD, examQuestions, TOTAL_MARKS } from '../data/exam';
import type { Attempt } from '../data/types';
import { MathText } from '../components/MathText';
import { Figure } from '../components/figures';
import { QuestionReview } from '../components/QuestionReview';
import { loadAttempts } from '../lib/storage';
import { modelAnswer } from '../lib/grading';
import { formatDateTime, formatDuration, formatMark, formatPercent } from '../lib/format';
import { downloadReport } from '../lib/report';
import { printPage } from '../lib/print';
import { ContactBar } from '../components/ContactBar';
import { STORAGE_PREFIX } from '../config';

/* مفتاح مستقل لهذا الاختبار (EXAM_ID) — لا يتداخل مع أي اختبار آخر. */
const UNLOCK_KEY = `${STORAGE_PREFIX}teacher-unlocked`;

export function TeacherPage({ onExit }: { onExit: () => void }) {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(UNLOCK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'key' | 'attempts'>('key');

  const attempts = useMemo<Attempt[]>(() => (unlocked ? loadAttempts() : []), [unlocked]);

  const unlock = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === TEACHER_PASSWORD) {
      setUnlocked(true);
      setError('');
      setPassword('');
      try {
        sessionStorage.setItem(UNLOCK_KEY, '1');
      } catch {
        /* تجاهل */
      }
    } else {
      setError('كلمة المرور غير صحيحة.');
    }
  };

  if (!unlocked) {
    return (
      <div className="page teacher-page">
        <form className="card gate" onSubmit={unlock}>
          <span className="gate__badge">منطقة المعلم</span>
          <h1 className="gate__title">الدخول إلى منطقة المعلم</h1>
          <p className="gate__text">هذه المنطقة مخصصة للمعلم فقط، وتحتوي مفتاح الإجابة ونتائج الطلاب.</p>
          <label className="field">
            <span className="field__label">كلمة المرور</span>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              autoComplete="current-password"
            />
          </label>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="gate__actions">
            <button type="submit" className="btn btn--primary">
              دخول
            </button>
            <button type="button" className="btn btn--ghost" onClick={onExit}>
              عودة
            </button>
          </div>
          <p className="gate__note">
            ملاحظة تقنية: كلمة المرور هنا حاجز واجهة داخل تطبيق يعمل في المتصفح، وليست حماية خادمية
            أو تشفيراً للبيانات.
          </p>
        </form>
        <ContactBar />
      </div>
    );
  }

  return (
    <div className="page teacher-area">
      <header className="teacher-head no-print">
        <div>
          <span className="teacher-head__badge">منطقة المعلم</span>
          <h1 className="teacher-head__title">مفتاح الإجابة ونتائج الطلاب</h1>
        </div>
        <div className="teacher-head__actions">
          <button type="button" className="btn btn--ghost" onClick={printPage}
          >
            طباعة
          </button>
          <button type="button" className="btn btn--ghost" onClick={onExit}>
            خروج
          </button>
        </div>
      </header>

      <nav className="tabs no-print" aria-label="أقسام منطقة المعلم">
        <button
          type="button"
          className={`tab${tab === 'key' ? ' tab--active' : ''}`}
          onClick={() => setTab('key')}
        >
          بنك الأسئلة ومفتاح الإجابة
        </button>
        <button
          type="button"
          className={`tab${tab === 'attempts' ? ' tab--active' : ''}`}
          onClick={() => setTab('attempts')}
        >
          نتائج الطلاب ({attempts.length})
        </button>
      </nav>

      {tab === 'key' ? (
        <section className="teacher-key">
          <div className="key-summary">
            <span>{examQuestions.length} أسئلة رئيسية</span>
            <span>{TOTAL_MARKS} علامة</span>
            <span>الوحدتان الأولى والثانية — الدروس السبعة المقررة</span>
          </div>

          {examQuestions.map((question, index) => (
            <details className="key-card" key={question.id} open={index === 0}>
              <summary className="key-card__summary">
                <span className="key-card__index">السؤال {index + 1}</span>
                <span className="key-card__title">{question.title}</span>
                <span className="key-card__marks">{question.marks} علامات</span>
              </summary>
              <div className="key-card__body">
                <div className="key-ref">
                  <span>{question.syllabus.unit}</span>
                  <span>{question.syllabus.lesson}</span>
                  <span>الصفحات {question.syllabus.pages}</span>
                  <span className="key-ref__skill">المهارة: {question.syllabus.skill}</span>
                </div>

                <p className="key-prompt">
                  <MathText text={question.prompt} />
                </p>
                {question.figures?.length ? (
                  <div className="key-figures">
                    {question.figures.map((id) => (
                      <Figure key={id} id={id} />
                    ))}
                    {question.figureNote ? <p className="figure__note">{question.figureNote}</p> : null}
                  </div>
                ) : null}

                <div className="key-parts">
                  {question.parts.map((part, pi) => (
                    <div className="key-part" key={part.id}>
                      <div className="key-part__head">
                        <span>الفرع {pi + 1}</span>
                        <span>{part.marks} علامة</span>
                      </div>
                      <p className="key-part__prompt">
                        <MathText text={part.prompt} />
                      </p>
                      <p className="key-part__answer">
                        <strong>الإجابة النموذجية:</strong>{' '}
                        <MathText text={modelAnswer(part)} />
                      </p>
                    </div>
                  ))}
                </div>

                <h4 className="key-h4">الحل التفصيلي</h4>
                <ol className="solution__steps">
                  {question.solution.steps.map((step, si) => (
                    <li key={si}>
                      <MathText text={step} />
                    </li>
                  ))}
                </ol>
                <p className="solution__theory">
                  <strong>النظرية أو الخاصية:</strong> <MathText text={question.solution.theory} />
                </p>
                <div className="key-columns">
                  <div>
                    <h5>معايير توزيع العلامات</h5>
                    <ul>
                      {question.solution.marking.map((m, mi) => (
                        <li key={mi}>
                          <MathText text={m.label} /> — {m.marks} علامة
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5>الأخطاء الشائعة والمفاهيم الخاطئة</h5>
                    <ul>
                      {question.solution.errors.map((e, ei) => (
                        <li key={ei}>
                          <MathText text={e} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </details>
          ))}
        </section>
      ) : (
        <AttemptsPanel attempts={attempts} />
      )}

      <ContactBar compact />
    </div>
  );
}

function AttemptsPanel({ attempts }: { attempts: Attempt[] }) {
  const [selected, setSelected] = useState<string | null>(attempts[0]?.id ?? null);
  const attempt = attempts.find((a) => a.id === selected) ?? null;

  if (attempts.length === 0) {
    return (
      <section className="card empty-state">
        <h2 className="card__title">لا توجد محاولات محفوظة بعد</h2>
        <p>
          تُحفظ نتائج الطلاب في متصفح هذا الجهاز بعد كل تسليم. ستظهر هنا مباشرة بعد أن يسلّم أول
          طالب اختباره على هذا المتصفح.
        </p>
      </section>
    );
  }

  return (
    <section className="attempts">
      <div className="attempts__list no-print">
        <h2 className="section-title">المحاولات</h2>
        {attempts.map((a) => (
          <button
            type="button"
            key={a.id}
            className={`attempt-row${a.id === selected ? ' attempt-row--active' : ''}`}
            onClick={() => setSelected(a.id)}
          >
            <span className="attempt-row__name">{a.studentName}</span>
            <span className="attempt-row__section">{a.section || '—'}</span>
            <span className="attempt-row__date">{formatDateTime(a.submittedAt)}</span>
            <span className="attempt-row__score" dir="ltr">
              {formatMark(a.score)} / {a.total}
            </span>
          </button>
        ))}
      </div>

      {attempt ? (
        <div className="attempt-detail">
          <div className="attempt-summary">
            <div>
              <h2>{attempt.studentName}</h2>
              <p className="attempt-summary__meta">
                {attempt.section ? `الشعبة: ${attempt.section} — ` : ''}
                {formatDateTime(attempt.submittedAt)} — {formatDuration(attempt.elapsedSeconds)}
              </p>
            </div>
            <div className="attempt-summary__score" dir="ltr">
              <strong>{formatMark(attempt.score)}</strong> / {attempt.total}
              <span>{formatPercent(Math.round((attempt.score / attempt.total) * 1000) / 10)}</span>
            </div>
          </div>
          <p className="attempt-summary__counts">
            فروع صحيحة: {attempt.correctParts} — خاطئة: {attempt.wrongParts} — غير مجابة:{' '}
            {attempt.unansweredParts}
          </p>
          <div className="result-actions no-print">
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => downloadReport(attempt, examQuestions)}
            >
              تحميل تقرير الطالب (TXT)
            </button>
            <button type="button" className="btn btn--ghost" onClick={printPage}
            >
              طباعة المحاولة
            </button>
          </div>

          <div className="review-list">
            {examQuestions.map((question, index) => (
              <QuestionReview
                key={question.id}
                question={question}
                index={index}
                score={attempt.questions.find((q) => q.questionId === question.id)}
                answers={attempt.answers}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
