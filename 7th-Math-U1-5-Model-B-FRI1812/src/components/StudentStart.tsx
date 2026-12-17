import { useState, type FormEvent } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { ContactFooter } from "./ContactFooter";

interface StudentStartProps {
  onStart: (name: string) => void;
  onTeacher: () => void;
  muted: boolean;
  onToggleSound: () => void;
}

export function StudentStart({ onStart, onTeacher, muted, onToggleSound }: StudentStartProps) {
  const [name, setName] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedName = name.trim();
    if (normalizedName) onStart(normalizedName);
  };

  return (
    <div className="start-screen" dir="rtl">
      <header className="start-header">
        <a className="quiet-mark" href="#main" aria-label="العودة إلى بداية الاختبار">
          <svg viewBox="0 0 40 40" role="img" aria-label="علامة هندسية">
            <path d="M20 4.5 35.5 13.5v13L20 35.5 4.5 26.5v-13L20 4.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M11 26 20 10l9 16H11Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="20" cy="22" r="2.1" fill="currentColor" />
          </svg>
        </a>
        <div className="start-header-actions">
          <button className="sound-button" type="button" onClick={onToggleSound} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}>
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            <span>{muted ? "الصوت مكتوم" : "الصوت يعمل"}</span>
          </button>
          <button className="teacher-entry-link" type="button" onClick={onTeacher}>منطقة المعلم</button>
        </div>
      </header>

      <main className="start-main" id="main">
        <div className="start-copy rise-in">
          <p className="start-eyebrow">الصف السابع</p>
          <h1>اختبار الرياضيات – الصف السابع – الوحدات الأولى إلى الخامسة (الدروس المحددة)</h1>
          <p className="start-description">لكل فرع مساحة مستقلة، ويمكنك التنقل بين الأسئلة والعودة إلى إجاباتك.</p>
          <form className="start-form" onSubmit={submit}>
            <label htmlFor="student-name">اسم الطالبة</label>
            <input
              id="student-name"
              name="studentName"
              type="text"
              autoComplete="name"
              maxLength={70}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="اكتبي اسمك"
            />
            <button className="primary-button start-submit" type="submit">
              ابدئي الاختبار
              <span aria-hidden="true">←</span>
            </button>
          </form>
        </div>
      </main>

      <ContactFooter />
    </div>
  );
}