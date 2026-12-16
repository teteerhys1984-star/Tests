import { useState } from 'react';
import { EXAM_TITLE, EXAM_TITLE_AR, QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from '../data/exam';
import { ContactBar } from './Contact';
import { LogoIcon, MuteButton } from './Common';

export function Landing({ initialName, onStart }: { initialName: string; onStart: (name: string) => void }) {
  const [name, setName] = useState(initialName);
  const [touched, setTouched] = useState(false);
  const ok = name.trim().length > 0;
  return (
    <div className="app landing">
      <header className="hero">
        <div className="hero-in">
          <div className="hero-top">
            <LogoIcon size={40} />
            <div className="spacer" />
            <MuteButton light />
          </div>
          <h1>{EXAM_TITLE}</h1>
          <p className="muted small" style={{ color: '#cfe6ee', marginTop: 6 }}>{EXAM_TITLE_AR}</p>
          <ul className="hero-facts" aria-label="بنية الاختبار">
            <li>
              <b dir="ltr">{QUESTIONS.length}</b> أسئلة رئيسية
            </li>
            <li>
              <b dir="ltr">{TOTAL_PARTS}</b> فرعاً
            </li>
            <li>
              العلامة الكاملة <b dir="ltr">{TOTAL_MARKS}</b>
            </li>
          </ul>
        </div>
      </header>

      <main className="wrap narrow">
        <form
          className="start-card"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (ok) onStart(name.trim());
          }}
        >
          <label htmlFor="student-name" className="f-label big">
            اسم الطالب
          </label>
          <input
            id="student-name"
            className={`text-field ${touched && !ok ? 'invalid' : ''}`}
            type="text"
            autoComplete="off"
            maxLength={80}
            placeholder="اكتب اسمك الكامل"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {touched && !ok && (
            <p className="err" role="alert">
              يرجى كتابة اسم الطالب للمتابعة.
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-lg">
            ابدأ الاختبار
          </button>
          <ul className="notes">
            <li>الاسم هو الحقل الوحيد المطلوب قبل البدء.</li>
            <li>تُحفظ إجاباتك تلقائياً على هذا الجهاز ويمكنك العودة إليها والتنقل بين الأسئلة والفروع.</li>
            <li>لا تظهر النتيجة ولا الحلول إلا بعد الضغط على «تسليم الاختبار».</li>
          </ul>
        </form>
        <p className="teacher-link no-print">
          <a href="#/teacher">منطقة المعلم</a>
        </p>
      </main>
      <ContactBar />
    </div>
  );
}
