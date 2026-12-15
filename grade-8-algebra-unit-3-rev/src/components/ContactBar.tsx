export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

export function SpeakerIcon({ muted, className = "h-4 w-4" }: { muted: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" fill="currentColor" stroke="none" />
      {muted ? (
        <>
          <path d="M16 9.5 21 15" />
          <path d="M21 9.5 16 15" />
        </>
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 6a9 9 0 0 1 0 12" />
        </>
      )}
    </svg>
  );
}

/** شريط التواصل الثابت أسفل واجهة الطالب */
export function ContactBar() {
  return (
    <footer className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-hair bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-11 max-w-6xl items-center justify-between gap-3 px-3 text-[13px] sm:px-6">
        <span className="truncate font-medium text-ink-soft">
          المهندس سومر شاهين
        </span>
        <div className="flex shrink-0 items-center gap-4">
          <a
            href="tel:0930215022"
            className="font-medium text-blue underline decoration-blue/40 underline-offset-4 hover:text-blue-dark"
            dir="ltr"
          >
            0930215022
          </a>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noreferrer"
            aria-label="واتساب – المهندس سومر شاهين"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-green text-white transition hover:opacity-85"
          >
            <WhatsAppIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
