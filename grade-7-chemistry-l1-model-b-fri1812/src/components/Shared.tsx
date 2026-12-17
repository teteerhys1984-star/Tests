import { useEffect } from "react";
import { EXAM_TITLE } from "../data/exam";
import { Icon, WhatsAppIcon } from "./Icons";

export function SoundToggle({ muted, onToggle, dark = false }: { muted: boolean; onToggle: () => void; dark?: boolean }) {
  return (
    <button type="button" onClick={onToggle} className={`icon-button ${dark ? "icon-button-dark" : ""}`} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} title={muted ? "تشغيل الصوت" : "كتم الصوت"} aria-pressed={muted}>
      <Icon name={muted ? "mute" : "sound"} />
      <span className="hidden text-xs font-bold sm:inline">{muted ? "الصوت مكتوم" : "الصوت مفعّل"}</span>
    </button>
  );
}

export function StudentHeader({ muted, onToggleSound, onTeacher, compact = false }: { muted: boolean; onToggleSound: () => void; onTeacher: () => void; compact?: boolean }) {
  return (
    <header className="student-header no-print">
      <div className="site-container flex min-h-[72px] items-center justify-between gap-3 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-indigo-600 text-white"><Icon name="atom" className="h-6 w-6" /></span>
          <div className="min-w-0">
            <p className={`font-extrabold leading-snug text-slate-900 ${compact ? "text-sm" : "text-sm sm:text-base"}`}>{compact ? "اختبار الكيمياء – الصف السابع" : EXAM_TITLE}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-slate-500">الوحدة الرابعة: المادة والطاقة</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <SoundToggle muted={muted} onToggle={onToggleSound} />
          <button type="button" className="icon-button" onClick={onTeacher} title="منطقة المعلم">
            <Icon name="teacher" />
            <span className="hidden text-xs font-bold md:inline">منطقة المعلم</span>
            <span className="sr-only md:hidden">منطقة المعلم</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function ContactBar() {
  return (
    <footer className="contact-bar no-print">
      <div className="site-container flex flex-col items-center justify-between gap-4 py-5 text-center sm:flex-row sm:text-right">
        <div>
          <p className="text-xs font-semibold text-indigo-200">للتواصل والاستفسار</p>
          <p className="mt-1 text-base font-extrabold text-white">المهندس سومر شاهين</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a href="tel:0930215022" className="contact-link" aria-label="الاتصال بالمهندس سومر شاهين على الرقم 0930215022">
            <Icon name="phone" className="h-4 w-4" />
            <span dir="ltr" className="font-bold tracking-wide">0930215022</span>
          </a>
          <a href="https://wa.me/963930215022" target="_blank" rel="noreferrer" className="contact-link contact-whatsapp" aria-label="مراسلة المهندس سومر شاهين عبر WhatsApp">
            <WhatsAppIcon className="h-5 w-5" />
            <span dir="ltr" className="text-sm font-bold">WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

export function useOpenDetailsForPrint() {
  useEffect(() => {
    const open = () => document.querySelectorAll("details").forEach((detail) => { detail.open = true; });
    window.addEventListener("beforeprint", open);
    return () => window.removeEventListener("beforeprint", open);
  }, []);
}
