import { useTeacherEntry } from "@/lib/teacherEntry";

const PHONE = "0930215022";
const WHATSAPP = "https://wa.me/963930215022";

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

/** شريط التواصل الإلزامي — أسفل كل الواجهات. */
export function ContactBar({ compact = false }: { compact?: boolean }) {
  const openTeacher = useTeacherEntry();
  return (
    <footer
      className={`no-print mt-auto border-t border-line bg-paper2 ${compact ? "py-3" : "py-4"}`}
      dir="rtl"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 text-[13px] text-muted sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2.5">
            <span className="inline-block h-4 w-1 rounded-sm bg-ink" aria-hidden="true" />
            <span className="font-medium text-body">المهندس سومر شاهين</span>
          </span>

          <button
            type="button"
            onClick={openTeacher}
            title="منطقة المعلم"
            aria-label="منطقة المعلم"
            className="flex h-7 w-7 items-center justify-center rounded-md border border-line bg-card text-muted transition-colors hover:border-azure hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 12v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href={`tel:${PHONE}`}
            className="group flex items-center gap-2 transition-colors hover:text-ink"
            dir="ltr"
            style={{ direction: "ltr", unicodeBidi: "isolate" }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-azure" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 6.75c0 8.284 6.716 15 15 15h1.5a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.224.38a12.035 12.035 0 01-7.143-7.143c-.162-.455.004-.942.38-1.224l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
              />
            </svg>
            <span className="tnum font-mono text-[13px] tracking-wide group-hover:text-ink">{PHONE}</span>
          </a>

          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-[#2F7A76] transition-colors hover:text-ink"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>واتساب</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
