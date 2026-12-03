import { useState } from 'react';
import { EXAM_TITLE, TOTAL_MARKS, examQuestions } from '../data/exam';
import { ContactBar } from '../components/ContactBar';

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M4 9.5v5h3.2L12 18.6V5.4L7.2 9.5H4Zm11.1-1.9v8.8a4.6 4.6 0 0 0 0-8.8Zm0-2.3v2.1a6.8 6.8 0 0 1 0 13.2V23c5 0 9-4.5 9-10S19.9 3 15.1 3v2.3Z"
      />
      {muted ? (
        <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M3 21 21 3" fill="none" />
      ) : null}
    </svg>
  );
}

export function StartPage({
  onStart,
  onTeacher,
  muted,
  onToggleMute,
}: {
  onStart: (name: string, section: string) => void;
  onTeacher: () => void;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const [name, setName] = useState('');
  const [section, setSection] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError('يُرجى كتابة اسم الطالب الكامل قبل بدء الاختبار.');
      return;
    }
    setError('');
    onStart(name.trim(), section.trim());
  };

  return (
    <div className="page start-page">
      <header className="hero">
        <div className="hero__badge">الهندسة</div>
        <h1 className="hero__title">{EXAM_TITLE}</h1>
        <p className="hero__subtitle">
          اختبار شامل في الوحدة الأولى (متوازيات الأضلاع والانسحاب) والدروس الثلاثة الأولى من
          الوحدة الثانية (المثلثات والمنصفات والمستقيمات المتوازية).
        </p>
        <div className="hero__meta">
          <span>{examQuestions.length} أسئلة رئيسية</span>
          <span>{TOTAL_MARKS} علامة</span>
          <span>مؤقت تصاعدي</span>
        </div>
      </header>

      <div className="start-grid">
        <form className="card start-form" onSubmit={handleSubmit} noValidate>
          <h2 className="card__title">بيانات الطالب</h2>
          <label className="field">
            <span className="field__label">
              اسم الطالب <span className="required">*</span>
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="اكتب اسمك الكامل"
              autoComplete="name"
            />
          </label>
          <label className="field">
            <span className="field__label">الشعبة (اختياري)</span>
            <input
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              placeholder="مثال: الثامن أ"
            />
          </label>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="start-form__actions">
            <button type="submit" className="btn btn--primary btn--lg">
              بدء الاختبار
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--icon"
              onClick={onToggleMute}
              aria-pressed={muted}
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            >
              <SpeakerIcon muted={muted} />
              <span>{muted ? 'الصوت مكتوم' : 'الصوت مفعّل'}</span>
            </button>
          </div>
          <p className="hint-line">
            يبدأ المؤقت بعد الضغط على «بدء الاختبار»، وتُحفظ إجاباتك تلقائياً على هذا الجهاز.
          </p>
        </form>

        <section className="card instructions">
          <h2 className="card__title">تعليمات الاختبار</h2>
          <ul className="instructions__list">
            <li>عدد الأسئلة اثنا عشر، وعلامة كل سؤال عشر علامات، والمجموع 120 علامة.</li>
            <li>يمكن أن يتضمن السؤال أكثر من فرع، وتُحسب علامة كل فرع بشكل مستقل.</li>
            <li>تنقّل بين الأسئلة بحرية، ولا يظهر أي تصحيح قبل تسليم الاختبار.</li>
            <li>الرسومات الهندسية جزء من السؤال؛ اقرأ المعطيات والعلامات عليها بعناية.</li>
            <li>اكتب الإجابات العددية بالأرقام، ويمكن استعمال الفاصلة العشرية أو الكسر.</li>
            <li>عند إعادة تحميل الصفحة تُستعاد إجاباتك والوقت المستغرق.</li>
            <li>لا توجد أسئلة إلزامية منفصلة؛ يمكنك تسليم الاختبار في أي وقت.</li>
          </ul>
        </section>
      </div>

      <ContactBar />
      <div className="teacher-entry">
        <button type="button" className="link-btn" onClick={onTeacher}>
          دخول المعلم
        </button>
      </div>
    </div>
  );
}
