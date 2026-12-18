import React from "react";
import { Phone } from "lucide-react";
import { WhatsAppIcon } from "./Illustrations";

export const ContactBar: React.FC = () => {
  return (
    <footer className="no-print mt-10 border-t border-rose-100 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 text-sm font-bold text-[#4b3869]">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-gradient-to-r from-rose-400 to-violet-500" />
          <span>Engineer Somer Shaheen</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:0930215022"
            className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50/70 px-4 py-1.5 text-sm font-semibold text-violet-800 transition hover:border-violet-300 hover:bg-violet-100"
          >
            <Phone className="h-4 w-4 text-violet-600" />
            <span>0930215022</span>
          </a>

          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5 text-sm font-semibold text-emerald-800 transition hover:border-emerald-300 hover:bg-emerald-100"
          >
            <WhatsAppIcon className="h-5 w-5" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
