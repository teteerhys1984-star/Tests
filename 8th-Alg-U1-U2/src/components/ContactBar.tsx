/** شريط التواصل أسفل الواجهة — بيانات المهندس والتواصل. */

export function ContactBar() {
  return (
    <footer className="mt-14 border-t border-hair bg-sheet no-print">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <div className="flex items-baseline gap-3">
          <span className="smallcaps text-muted">Engineer</span>
          <span className="text-[15px] font-medium text-txt">المهندس سومر شاهين</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[14px]">
          <a
            href="tel:0930215022"
            className="num rounded-md border border-hair px-3 py-1.5 font-medium text-ink transition-colors hover:border-ink2 hover:bg-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
            dir="ltr"
          >
            0930215022
          </a>

          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="واتساب"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-hair text-mint transition-colors hover:border-mint hover:bg-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-mint/40"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413" />
            </svg>
          </a>

          <a
            href="#teacher"
            className="rounded-md border border-hair px-3 py-1.5 text-muted transition-colors hover:border-ink2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
          >
            منطقة المعلم
          </a>
        </div>
      </div>
    </footer>
  );
}
