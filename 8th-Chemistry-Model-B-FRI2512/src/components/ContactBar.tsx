import React from "react";

/* Real WhatsApp brand glyph (SVG), not an emoji. */
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
    <path d="M16.04 3.2c-7.06 0-12.8 5.72-12.8 12.77 0 2.25.6 4.45 1.73 6.4L3.2 28.8l6.6-1.72a12.83 12.83 0 0 0 6.24 1.6h.01c7.05 0 12.79-5.73 12.79-12.78 0-3.41-1.33-6.62-3.75-9.03a12.68 12.68 0 0 0-9.05-3.67zm0 1.86h.01c2.92 0 5.66 1.14 7.72 3.2a10.8 10.8 0 0 1 3.2 7.7c0 6.02-4.9 10.92-10.93 10.92-1.94 0-3.85-.53-5.52-1.53l-.4-.23-4.5 1.18 1.2-4.38-.26-.42a10.75 10.75 0 0 1-1.66-5.72c0-6.02 4.9-10.92 10.14-10.92zm-4.9 5.03c-.2 0-.52.07-.79.36-.27.29-1.04 1.01-1.04 2.47 0 1.46 1.07 2.87 1.22 3.07.15.2 2.1 3.35 5.1 4.55 2.5 1 3.01.8 3.56.75.55-.05 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.56-.35-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.18-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.5h-.56z" />
  </svg>
);

export const ContactBar: React.FC = () => (
  <footer className="no-print mt-10 border-t border-sky-200/10 bg-slate-950/55 px-4 py-5 backdrop-blur">
    <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-4 sm:flex-row">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-aqua-400/25 bg-aqua-400/10 text-aqua-300">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            <path d="M10 3h4v3.2l2.6 1.5 2.8-.8 2 3.4-2.2 2.1v3.2l2.2 2.1-2 3.4-2.8-.8L14 21.8H10l-2.6-1.5-2.8.8-2-3.4 2.2-2.1v-3.2L2.6 10.3l2-3.4 2.8.8L10 6.2V3z" />
          </svg>
        </span>
        <div className="text-right">
          <div className="text-[0.95rem] font-semibold text-slate-100">المهندس سومر شاهين</div>
          <a
            href="tel:0930215022"
            dir="ltr"
            className="text-[0.9rem] font-medium tracking-wide text-aqua-300 transition hover:text-aqua-200"
          >
            0930215022
          </a>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <a
          href="tel:0930215022"
          className="btn-ghost !px-3.5 !py-2 text-[0.85rem]"
          aria-label="الاتصال هاتفياً"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
            <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
          </svg>
          اتصال
        </a>
        <a
          href="https://wa.me/963930215022"
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 rounded-[0.9rem] bg-[#25D366] px-4 py-2 text-[0.85rem] font-semibold text-[#04231a] shadow-[0_10px_24px_-12px_rgba(37,211,102,0.75)] transition hover:brightness-105"
          aria-label="مراسلة واتساب"
        >
          <WhatsAppIcon className="h-4.5 w-4.5" />
          واتساب
        </a>
      </div>
    </div>
  </footer>
);
