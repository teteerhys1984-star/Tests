import { useEffect, useState, type ReactNode } from "react";
import { isMuted, setMuted } from "../lib/sound";

/* ───────── أيقونات SVG ───────── */

export function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413" />
    </svg>
  );
}

export function PhoneIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
    </svg>
  );
}

export function SoundIcon({ muted, className = "" }: { muted: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none" />
      {muted ? (
        <path d="M16 9.5l4.5 5M20.5 9.5l-4.5 5" strokeLinecap="round" />
      ) : (
        <>
          <path d="M15.6 9a4.4 4.4 0 0 1 0 6" strokeLinecap="round" />
          <path d="M18.2 6.6a8 8 0 0 1 0 10.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function LockIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="4.5" y="10" width="15" height="10" rx="2.5" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
    </svg>
  );
}

/* ───────── مفتاح الصوت ───────── */

export function SoundToggle() {
  const [muted, setM] = useState(isMuted());
  useEffect(() => setM(isMuted()), []);
  return (
    <button
      type="button"
      onClick={() => {
        const next = !muted;
        setMuted(next);
        setM(next);
      }}
      aria-pressed={muted}
      className="flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] text-ink-soft transition hover:border-violet-soft hover:text-violet"
    >
      <SoundIcon muted={muted} className="h-4 w-4" />
      <span>{muted ? "الصوت مكتوم" : "الصوت يعمل"}</span>
    </button>
  );
}

/* ───────── مسطرة التقدّم ───────── */

interface RailProps {
  count: number;
  current: number;
  answered: boolean[];
  onJump: (i: number) => void;
}

export function RulerRail({ count, current, answered, onJump }: RailProps) {
  return (
    <>
      {/* عمودي — الشاشات المتوسطة والكبيرة */}
      <nav aria-label="التنقل بين الأسئلة" className="sticky top-6 hidden h-max lg:block">
        <div className="relative flex flex-col">
          <span className="absolute start-0 top-2 bottom-2 w-px bg-line" aria-hidden="true" />
          {Array.from({ length: count }).map((_, i) => {
            const active = i === current;
            const done = answered[i];
            const major = (i + 1) % 5 === 0;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onJump(i)}
                aria-current={active ? "step" : undefined}
                aria-label={`السؤال ${i + 1}${done ? " — تمت الإجابة" : " — لم يُجب بعد"}`}
                className="group flex h-10 items-center gap-2"
              >
                <span
                  className={`h-px transition-all duration-200 ${
                    active ? "w-7 bg-violet" : major ? "w-5 bg-violet-soft group-hover:w-7" : "w-3 bg-violet-soft group-hover:w-5"
                  }`}
                />
                <span
                  className={`tnum flex h-6 min-w-6 items-center justify-center rounded-md px-1 text-[12px] font-semibold transition ${
                    active
                      ? "bg-violet text-white"
                      : done
                        ? "bg-mint/25 text-ink"
                        : "text-ink-soft group-hover:text-violet"
                  }`}
                >
                  {i + 1}
                </span>
                <span
                  className={`h-1.5 w-1.5 rounded-full ${done ? "bg-mint" : "border border-line bg-white"}`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </nav>

      {/* أفقي — الجوال */}
      <nav aria-label="التنقل بين الأسئلة" className="lg:hidden">
        <div className="flex items-end justify-between gap-1 overflow-x-auto rounded-2xl border border-line bg-white px-2 py-2">
          {Array.from({ length: count }).map((_, i) => {
            const active = i === current;
            const done = answered[i];
            const major = (i + 1) % 5 === 0;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onJump(i)}
                aria-current={active ? "step" : undefined}
                aria-label={`السؤال ${i + 1}`}
                className="flex min-w-8 flex-1 flex-col items-center gap-1"
              >
                <span className={`${major ? "h-4" : "h-2.5"} w-px ${active ? "bg-violet" : done ? "bg-mint" : "bg-line"}`} />
                <span
                  className={`tnum flex h-6 w-full max-w-7 items-center justify-center rounded-md text-[11.5px] font-semibold transition ${
                    active ? "bg-violet text-white" : done ? "bg-mint/25 text-ink" : "bg-paper-2 text-ink-soft"
                  }`}
                >
                  {i + 1}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}

/* ───────── شريط التواصل ───────── */

export function ContactBar({ onTeacher, teacherOpen }: { onTeacher: () => void; teacherOpen: boolean }) {
  return (
    <footer className="no-print mt-12 border-t border-line bg-paper-2">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 py-7 sm:flex-row sm:justify-between">
        <div className="text-center sm:text-start">
          <div className="text-[11.5px] tracking-wide text-ink-soft">للتواصل والاستفسار</div>
          <div className="font-display text-[15.5px] font-semibold text-ink">المهندس سومر شاهين</div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <a
            href="tel:0930215022"
            className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[14px] text-ink transition hover:border-violet-soft hover:text-violet"
          >
            <PhoneIcon className="h-4 w-4 text-violet" />
            <span className="ltr tnum font-semibold tracking-wide">0930215022</span>
          </a>

          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noreferrer"
            aria-label="التواصل عبر واتساب"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-mint/30 text-ink transition hover:bg-mint/60"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>

          <button
            type="button"
            onClick={onTeacher}
            className="flex items-center gap-1.5 rounded-full px-3 py-2 text-[12.5px] text-ink-soft transition hover:text-violet"
          >
            <LockIcon className="h-3.5 w-3.5" />
            {teacherOpen ? "إغلاق منطقة المعلم" : "منطقة المعلم"}
          </button>
        </div>
      </div>
    </footer>
  );
}

/* ───────── رأس الصفحة ───────── */

export function PageHeader({
  name,
  meta,
  right,
}: {
  name?: string;
  meta?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <BrandMark />
          <div className="hidden h-6 w-px bg-line sm:block" />
          <div className="hidden sm:block">
            {name && <div className="max-w-40 truncate text-[13.5px] font-medium text-ink">{name}</div>}
            {meta && <div className="text-[11.5px] text-ink-soft">{meta}</div>}
          </div>
          {name && <div className="text-[13.5px] font-medium text-ink sm:hidden">{name}</div>}
        </div>
        <div className="flex items-center gap-2">{right}</div>
      </div>
    </header>
  );
}

export function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 34 34" className="h-8 w-8" aria-hidden="true">
        <rect x="1" y="1" width="32" height="32" rx="9" fill="#7664A8" />
        <path d="M8 22.5C11.5 12 22.5 12 26 22.5" fill="none" stroke="#F8F7FC" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="17" cy="11" r="3" fill="#E5B4C9" />
        <path d="M6.5 26.5h21" stroke="#B6A8D8" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="leading-tight">
        <div className="font-display text-[14.5px] font-semibold text-ink">اختبار الفيزياء</div>
        <div className="text-[11px] text-ink-soft">الصف السابع</div>
      </div>
    </div>
  );
}
