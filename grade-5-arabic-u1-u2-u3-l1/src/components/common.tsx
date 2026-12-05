/**
 * عناصر واجهة مشتركة بين الشاشات — كلها بوسوم وأصناف المصدر الأصلية نفسها
 * (app-header / app-footer / toast / بطاقات الأقسام) دون أي قالب عام للمنصة.
 */
import { useEffect, useRef, useState } from "react";
import { ExamFooter } from "./chrome";

/* ---------------- الرأس والبحث عن الصوت ---------------- */

export function AppHeader({
  muted,
  onToggleMute,
  onTeacher,
}: {
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
}) {
  return (
    <header className="app-header">
      <div className="inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            ض
          </div>
          <div style={{ minWidth: 0 }}>
            <h1>اختبار اللغة العربية – الصف الخامس الأساسي</h1>
            <small>الفهم القرائي · قواعد اللغة · الإملاء</small>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            id="soundBtn"
            aria-label="كتم الصوت أو تشغيله"
            title="الصوت"
            aria-pressed={!muted}
            onClick={onToggleMute}
          >
            {muted ? <IconSoundOffInline /> : <IconSoundOnInline />}
          </button>
          <button type="button" className="icon-btn" id="teacherBtn" aria-label="منطقة المعلم" title="منطقة المعلم" onClick={onTeacher}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}

function IconSoundOnInline() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

function IconSoundOffInline() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  );
}

/* ---------------- التوست ---------------- */

export function Toast({ message }: { message: string | null }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!message) {
      setShown(false);
      return;
    }
    setShown(false);
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, [message]);
  return (
    <div className={"toast" + (shown && message ? " show" : "")} id="toast" role="status">
      {message}
    </div>
  );
}

/* ---------------- تسجيل صوتي محلي (WebAudio) نفس نغمة المصدر ---------------- */

export function useChime(muted: boolean) {
  const acRef = useRef<AudioContext | null>(null);
  return (seq: [number, number, number][]) => {
    if (muted) return;
    try {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const AC = (acRef.current ??= new Ctor());
      if (AC.state === "suspended") void AC.resume();
      const t0 = AC.currentTime + 0.02;
      seq.forEach(([f, dur, off]) => {
        const o = AC.createOscillator();
        const g = AC.createGain();
        o.type = "sine";
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + off);
        g.gain.linearRampToValueAtTime(0.16, t0 + off + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + dur);
        o.connect(g);
        g.connect(AC.destination);
        o.start(t0 + off);
        o.stop(t0 + off + dur + 0.06);
      });
    } catch {
      /* الصوت تحسين اختياري */
    }
  };
}

/* ---------------- حاوية الصفحة ---------------- */

export function PageShell({ muted, onToggleMute, onTeacher, toast, children }: {
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
  toast: string | null;
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="ambient" aria-hidden="true" />
      <div className="glyphs" aria-hidden="true">
        <span>ض</span>
        <span>ع</span>
        <span>ق</span>
      </div>
      <AppHeader muted={muted} onToggleMute={onToggleMute} onTeacher={onTeacher} />
      <main>{children}</main>
      <ExamFooter />
      <Toast message={toast} />
      <div id="printRoot" />
    </>
  );
}

