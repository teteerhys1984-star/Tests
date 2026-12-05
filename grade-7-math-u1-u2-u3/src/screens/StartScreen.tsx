import { useState } from "react";
import type { Attempt } from "../lib/types";
import { EXAM_META, UNIT_TITLES } from "../data/exam";
import { K } from "../components/Math";
import { ContactBar } from "../components/ContactBar";
import { fmtTime } from "../lib/report";

function HeroVisual() {
  return (
    <div className="hero-visual" aria-hidden>
      <div className="hv-paper">
        <svg viewBox="0 0 300 210" className="hv-svg">
          <defs>
            <pattern id="hvgrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0H0V20" fill="none" stroke="rgba(18,54,95,0.10)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="300" height="210" fill="url(#hvgrid)" />
          <polygon points="55,165 195,165 245,60 105,60" fill="rgba(14,116,144,0.08)" stroke="#12365f" strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="55" y1="165" x2="245" y2="60" stroke="#7c93ad" strokeWidth="1.5" />
          <line x1="195" y1="165" x2="105" y2="60" stroke="#7c93ad" strokeWidth="1.5" />
          <circle cx="150" cy="112.5" r="4.5" fill="#0e7490" />
          <line x1="105" y1="60" x2="105" y2="165" stroke="#0e7490" strokeWidth="1.8" strokeDasharray="6 4" />
          <polyline points="105,153 117,153 117,165" fill="none" stroke="#0e7490" strokeWidth="1.6" />
        </svg>
        <span className="hv-chip hv-c1"><K t="(-7)+(+12)" /></span>
        <span className="hv-chip hv-c2"><K t="3x+5=-4" /></span>
        <span className="hv-chip hv-c3"><K t="-\frac{3}{4} < -\frac{2}{3}" /></span>
        <span className="hv-chip hv-c4"><K t="S = B \times h" /></span>
        <span className="hv-chip hv-c5"><K t="(2,-3)" /></span>
      </div>
    </div>
  );
}

export function StartScreen({ attempt, muted, onToggleMute, onStart, onResume, onDiscard, onTeacher }: {
  attempt: Attempt | null;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
  onResume: () => void;
  onDiscard: () => void;
  onTeacher: () => void;
}) {
  const [name, setName] = useState("");
  const active = attempt && !attempt.submitted ? attempt : null;
  const remaining = active ? Math.max(0, Math.ceil((active.endsAt - Date.now()) / 1000)) : 0;
  const unitLessons: Record<number, number> = { 1: 6, 2: 2, 3: 5 };

  return (
    <div className="screen start-screen">
      <header className="start-top no-print">
        <span className="brand">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M4 19V5a1 1 0 0 1 1-1h6v16H5a1 1 0 0 1-1-1zM13 4h6a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-6M7 8h2M7 12h2M16 8h1M16 12h1" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          اختبار الرياضيات — السابع
        </span>
        <button type="button" className="icon-btn" onClick={onToggleMute} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} title={muted ? "تشغيل الصوت" : "كتم الصوت"}>
          {muted ? (
            <svg viewBox="0 0 24 24" width="19" height="19"><path d="M11 5L6 9H3v6h3l5 4V5zM16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="19" height="19"><path d="M11 5L6 9H3v6h3l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          )}
        </button>
      </header>

      <main className="start-main">
        <section className="start-copy reveal">
          <span className="kicker">{EXAM_META.curriculum} · {EXAM_META.grade}</span>
          <h1 className="display-title">اختبار الرياضيات<br /><span className="title-accent">التفاعلي</span></h1>
          <p className="start-sub">الوحدات الأولى والثانية والثالثة — يغطي الدروس الثلاثة عشر المنشورة كاملة، بمزيج من الحساب والجبر والهندسة.</p>

          <ul className="units-list">
            {[1, 2, 3].map((u) => (
              <li key={u} className="unit-row">
                <span className="unit-n"><K t={String(u)} /></span>
                <span className="unit-t">{UNIT_TITLES[u]}</span>
                <span className="unit-c"><K t={String(unitLessons[u])} /> دروس</span>
              </li>
            ))}
          </ul>

          <div className="meta-strip">
            <span className="meta-item"><K t={String(EXAM_META.questionCount)} /> أسئلة</span>
            <span className="meta-sep" />
            <span className="meta-item"><K t={String(EXAM_META.branchCount)} /> فرعاً</span>
            <span className="meta-sep" />
            <span className="meta-item"><K t={String(EXAM_META.totalMarks)} /> علامة</span>
            <span className="meta-sep" />
            <span className="meta-item"><K t={String(EXAM_META.durationMin)} /> دقيقة</span>
          </div>

          {active ? (
            <div className="resume-card">
              <p className="resume-title">لديك محاولة محفوظة باسم «{active.name}»</p>
              <p className="resume-time">الوقت المتبقي: <K t={fmtTime(remaining)} /></p>
              <div className="resume-actions">
                <button type="button" className="btn btn-primary" onClick={onResume}>استئناف المحاولة</button>
                <button type="button" className="btn btn-ghost" onClick={onDiscard}>التخلي عنها وبدء جديدة</button>
              </div>
            </div>
          ) : (
            <form className="start-form" onSubmit={(e) => { e.preventDefault(); if (name.trim()) onStart(name.trim()); }}>
              <label className="field-label" htmlFor="student-name">اسم الطالب <span className="req">(إلزامي)</span></label>
              <div className="start-form-row">
                <input
                  id="student-name"
                  className="name-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اكتب اسمك الكامل"
                  autoComplete="off"
                  maxLength={60}
                />
                <button type="submit" className="btn btn-primary btn-start" disabled={!name.trim()}>
                  بدء الاختبار
                  <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden><path d="M14 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>
              <ul className="start-notes">
                <li>يبدأ المؤقت عند الضغط على «بدء الاختبار» فقط.</li>
                <li>تُحفظ إجاباتك تلقائياً، ويمكنك استئناف المحاولة بعد إغلاق الصفحة.</li>
                <li>لا تظهر الحلول أو مفاتيح الإجابة أثناء الاختبار.</li>
                <li>راجع إجاباتك قبل التسليم؛ يمكنك العودة لتعديلها.</li>
              </ul>
            </form>
          )}
        </section>

        <section className="start-visual reveal reveal-2">
          <HeroVisual />
        </section>
      </main>

      <div className="start-foot no-print">
        <button type="button" className="teacher-link" onClick={onTeacher}>
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden><path d="M12 3l9 5-9 5-9-5 9-5zM6 10.5V15c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          منطقة المعلم
        </button>
      </div>
      <ContactBar />
    </div>
  );
}
