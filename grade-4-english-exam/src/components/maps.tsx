/* SVG maps — crisp, minimal, adventure-inspired. No external images. */

export function Street9Map() {
  // Lesson 9 street map layout:
  // NW: School + Museum | NE: Park | SW: Library + Bakery | SE: Cinema
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#f7fafc]">
      <div className="flex items-center justify-between border-b border-slate-200 bg-[#0a2f52] px-4 py-2">
        <span className="font-display text-[13px] font-extrabold tracking-wide text-white">
          EXPLORER STREET MAP
        </span>
        <span className="flex items-center gap-1 text-[11px] font-semibold tracking-wider text-cyan-200">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-cyan-300 text-[10px] font-black">
            N
          </span>
          NORTH UP
        </span>
      </div>
      <div className="overflow-x-auto">
      <svg viewBox="0 0 640 420" className="h-auto w-full min-w-[540px]" role="img" aria-label="Street map with school and museum at top left, park at top right, library and bakery at bottom left, and cinema at bottom right">
        {/* ground */}
        <rect x="0" y="0" width="640" height="420" fill="#f2f6f3" />
        {/* blocks */}
        <rect x="14" y="14" width="282" height="168" rx="14" fill="#ffffff" stroke="#d7e1ea" strokeWidth="2" />
        <rect x="344" y="14" width="282" height="168" rx="14" fill="#e9f6ef" stroke="#bfe3cf" strokeWidth="2" />
        <rect x="14" y="238" width="282" height="168" rx="14" fill="#ffffff" stroke="#d7e1ea" strokeWidth="2" />
        <rect x="344" y="238" width="282" height="168" rx="14" fill="#ffffff" stroke="#d7e1ea" strokeWidth="2" />
        {/* roads */}
        <rect x="0" y="196" width="640" height="28" fill="#dfe7ef" />
        <rect x="306" y="0" width="28" height="420" fill="#dfe7ef" />
        {/* road dashes */}
        <line x1="0" y1="210" x2="640" y2="210" stroke="#ffffff" strokeWidth="3" strokeDasharray="14 10" />
        <line x1="320" y1="0" x2="320" y2="420" stroke="#ffffff" strokeWidth="3" strokeDasharray="14 10" />
        {/* road labels */}
        <rect x="238" y="199" width="92" height="22" rx="11" fill="#0a2f52" />
        <text x="284" y="214" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff" letterSpacing="1">MAIN ST</text>
        <g transform="rotate(90 320 320)">
          <rect x="272" y="309" width="96" height="22" rx="11" fill="#0a2f52" />
          <text x="320" y="324" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff" letterSpacing="1">PARK ST</text>
        </g>

        {/* NW: School */}
        <g>
          <rect x="30" y="34" width="118" height="86" rx="10" fill="#e6f4fd" stroke="#0a2f52" strokeWidth="2" />
          <text x="89" y="58" textAnchor="middle" fontSize="26">🏫</text>
          <text x="89" y="92" textAnchor="middle" fontSize="15" fontWeight="900" fill="#0a2f52">School</text>
          <text x="89" y="109" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5b7186">TOP LEFT</text>
        </g>
        {/* NW: Museum */}
        <g>
          <rect x="160" y="34" width="118" height="86" rx="10" fill="#fdf3e7" stroke="#b45309" strokeWidth="2" />
          <text x="219" y="58" textAnchor="middle" fontSize="26">🏛</text>
          <text x="219" y="92" textAnchor="middle" fontSize="15" fontWeight="900" fill="#7c3f0c">Museum</text>
          <text x="219" y="109" textAnchor="middle" fontSize="10" fontWeight="700" fill="#a07c4f">NEXT TO SCHOOL</text>
        </g>
        <text x="155" y="152" textAnchor="middle" fontSize="11" fontWeight="800" fill="#64748b" letterSpacing="1.5">SCHOOL · MUSEUM BLOCK</text>

        {/* NE: Park */}
        <g>
          <rect x="360" y="34" width="250" height="110" rx="10" fill="#dcf3e5" stroke="#059669" strokeWidth="2" />
          <text x="485" y="66" textAnchor="middle" fontSize="30">🌳</text>
          <text x="485" y="100" textAnchor="middle" fontSize="17" fontWeight="900" fill="#065f46">Park</text>
          <text x="485" y="120" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3f7d63">TOP RIGHT · TREES</text>
        </g>
        <text x="485" y="168" textAnchor="middle" fontSize="11" fontWeight="800" fill="#3f7d63" letterSpacing="1.5">PARK BLOCK</text>

        {/* SW: Library */}
        <g>
          <rect x="30" y="258" width="118" height="86" rx="10" fill="#e9eefb" stroke="#334155" strokeWidth="2" />
          <text x="89" y="282" textAnchor="middle" fontSize="26">📚</text>
          <text x="89" y="316" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1e293b">Library</text>
          <text x="89" y="333" textAnchor="middle" fontSize="10" fontWeight="700" fill="#64748b">BOOKS</text>
        </g>
        {/* SW: Bakery */}
        <g>
          <rect x="160" y="258" width="118" height="86" rx="10" fill="#fef3e2" stroke="#ea580c" strokeWidth="2" />
          <text x="219" y="282" textAnchor="middle" fontSize="26">🥖</text>
          <text x="219" y="316" textAnchor="middle" fontSize="15" fontWeight="900" fill="#9a3412">Bakery</text>
          <text x="219" y="333" textAnchor="middle" fontSize="10" fontWeight="700" fill="#c07a3e">NEXT TO LIBRARY</text>
        </g>
        <text x="155" y="376" textAnchor="middle" fontSize="11" fontWeight="800" fill="#64748b" letterSpacing="1.5">LIBRARY · BAKERY BLOCK</text>

        {/* SE: Cinema */}
        <g>
          <rect x="360" y="258" width="250" height="110" rx="10" fill="#f1e8fb" stroke="#7c3aed" strokeWidth="2" />
          <text x="485" y="290" textAnchor="middle" fontSize="30">🎬</text>
          <text x="485" y="324" textAnchor="middle" fontSize="17" fontWeight="900" fill="#4c1d95">Cinema</text>
          <text x="485" y="344" textAnchor="middle" fontSize="10" fontWeight="700" fill="#8b7bb8">BOTTOM RIGHT · FILMS</text>
        </g>
      </svg>
      </div>
      <div className="border-t border-slate-200 bg-white px-4 py-2 text-center text-[12px] font-medium text-slate-500">
        Main Street runs across the map. Park Street runs up and down. Use next to and opposite to describe each place.
      </div>
    </div>
  );
}

export function MiniBetween() {
  return (
    <svg viewBox="0 0 360 96" className="h-auto w-full max-w-[360px]" role="img" aria-label="Museum, cinema and post office in a row">
      <rect x="4" y="14" width="108" height="68" rx="10" fill="#fdf3e7" stroke="#b45309" strokeWidth="2" />
      <text x="58" y="46" textAnchor="middle" fontSize="22">🏛</text>
      <text x="58" y="68" textAnchor="middle" fontSize="12" fontWeight="900" fill="#7c3f0c">Museum</text>
      <rect x="126" y="14" width="108" height="68" rx="10" fill="#f1e8fb" stroke="#7c3aed" strokeWidth="2.5" />
      <text x="180" y="46" textAnchor="middle" fontSize="22">🎬</text>
      <text x="180" y="68" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4c1d95">Cinema</text>
      <rect x="248" y="14" width="108" height="68" rx="10" fill="#e6f4fd" stroke="#0a2f52" strokeWidth="2" />
      <text x="302" y="46" textAnchor="middle" fontSize="22">✉️</text>
      <text x="302" y="68" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0a2f52">Post Office</text>
    </svg>
  );
}

export function MiniBehind() {
  return (
    <svg viewBox="0 0 220 150" className="h-auto w-full max-w-[220px]" role="img" aria-label="Library behind the park">
      <rect x="30" y="8" width="160" height="56" rx="10" fill="#e9eefb" stroke="#334155" strokeWidth="2.5" />
      <text x="110" y="32" textAnchor="middle" fontSize="18">📚</text>
      <text x="110" y="52" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1e293b">Library</text>
      <line x1="110" y1="64" x2="110" y2="80" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 4" />
      <rect x="30" y="82" width="160" height="60" rx="10" fill="#dcf3e5" stroke="#059669" strokeWidth="2" />
      <text x="110" y="108" textAnchor="middle" fontSize="20">🌳</text>
      <text x="110" y="130" textAnchor="middle" fontSize="12" fontWeight="900" fill="#065f46">Park</text>
    </svg>
  );
}

export function MiniNextTo() {
  return (
    <svg viewBox="0 0 240 96" className="h-auto w-full max-w-[240px]" role="img" aria-label="School next to the house">
      <rect x="4" y="14" width="112" height="68" rx="10" fill="#e6f4fd" stroke="#0a2f52" strokeWidth="2.5" />
      <text x="60" y="46" textAnchor="middle" fontSize="22">🏫</text>
      <text x="60" y="68" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0a2f52">School</text>
      <rect x="124" y="14" width="112" height="68" rx="10" fill="#fef3e2" stroke="#ea580c" strokeWidth="2" />
      <text x="180" y="46" textAnchor="middle" fontSize="22">🏠</text>
      <text x="180" y="68" textAnchor="middle" fontSize="12" fontWeight="900" fill="#9a3412">House</text>
    </svg>
  );
}

export function CompassRose({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Compass">
      <circle cx="32" cy="32" r="29" fill="#0a2f52" />
      <circle cx="32" cy="32" r="24" fill="#ffffff" />
      <polygon points="32,8 36,32 32,56 28,32" fill="#ea580c" />
      <polygon points="8,32 32,28 56,32 32,36" fill="#06b6d4" />
      <circle cx="32" cy="32" r="5" fill="#0a2f52" />
      <circle cx="32" cy="32" r="2" fill="#ffffff" />
      <text x="32" y="15" textAnchor="middle" fontSize="8" fontWeight="900" fill="#0a2f52">N</text>
    </svg>
  );
}
