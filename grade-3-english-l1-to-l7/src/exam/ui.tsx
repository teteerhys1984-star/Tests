import { EXAM_META, SCHOOL_MAP, TIMETABLE, FLOWER_SCALE, LIKES_CHART, PASSAGE } from "./data";
import { Icon, WhatsAppIcon, Flower } from "./icons";

/* ---------- contact strip (student-facing, bottom) ---------- */

export function ContactStrip() {
  return (
    <footer className="mt-10 border-t border-line/70 pt-5 pb-8">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4 text-sm">
        <span className="inline-flex items-center gap-2 font-display font-semibold tracking-wide text-paper">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-400/15 text-brand-400">
            <Icon name="pencil" size={14} />
          </span>
          {EXAM_META.engineer.name}
        </span>
        <a
          href={`tel:${EXAM_META.engineer.phone}`}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-night-700/60 px-3.5 py-1.5 text-mute transition hover:border-sky-400/60 hover:text-sky-300"
        >
          <Icon name="phone" size={14} className="text-sky-400" />
          <span className="font-semibold tabular-nums tracking-wide">{EXAM_META.engineer.phone}</span>
        </a>
        <a
          href={EXAM_META.engineer.whatsapp}
          target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-night-700/60 px-3.5 py-1.5 text-mute transition hover:border-[#25D366]/70 hover:text-[#4be07f]"
        >
          <WhatsAppIcon size={16} className="text-[#25D366]" />
          <span className="font-semibold">WhatsApp</span>
        </a>
      </div>
    </footer>
  );
}

/* ---------- mute / unmute ---------- */

export function MuteButton({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <button
      type="button" onClick={onToggle} aria-pressed={muted}
      aria-label={muted ? "Unmute sounds" : "Mute sounds"}
      title={muted ? "Unmute sounds" : "Mute sounds"}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-night-700/70 text-mute transition hover:border-brand-400/50 hover:text-brand-300 active:scale-95"
    >
      <Icon name={muted ? "volumeX" : "volume"} size={18} />
    </button>
  );
}

/* ---------- toast ---------- */

export function Toast({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <div role="status" aria-live="polite"
      className="toast-pop fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-line bg-night-600/95 px-4 py-2.5 text-sm font-semibold text-paper shadow-lg shadow-black/40 backdrop-blur">
      {msg}
    </div>
  );
}

/* ---------- stimulus panels ---------- */

const ROOM_ICONS: Record<string, string> = {
  Laboratory: "flask", Library: "book", "Art room": "palette",
  Classroom: "desk", Gym: "ball", Cafeteria: "cup",
};

export function SchoolMapPanel() {
  return (
    <div className="stimulus">
      <div className="mb-3 flex items-center gap-2 text-sm font-display font-semibold text-sky-300">
        <Icon name="map" size={16} />
        {SCHOOL_MAP.name} — school map
      </div>
      {([["Upstairs", SCHOOL_MAP.upstairs], ["Downstairs", SCHOOL_MAP.downstairs]] as const).map(([floor, rooms]) => (
        <div key={floor} className="mb-3 last:mb-0">
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-mute">{floor}</div>
          <div className="grid grid-cols-3 gap-2">
            {rooms.map((room) => (
              <div key={room} className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-night-700/80 px-2 py-3 text-center">
                <span className="text-brand-400"><Icon name={ROOM_ICONS[room]} size={20} /></span>
                <span className="text-xs font-bold text-paper sm:text-sm">{room}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      <p className="mt-2 text-[11px] text-mute">Left and right are as you look at the map.</p>
    </div>
  );
}

export function TimetablePanel() {
  return (
    <div className="stimulus overflow-x-auto">
      <div className="mb-3 flex items-center gap-2 text-sm font-display font-semibold text-sky-300">
        <Icon name="calendar" size={16} />
        Grade 3 — weekly timetable
      </div>
      <table className="w-full min-w-[430px] border-separate border-spacing-0 text-center text-xs sm:text-sm">
        <thead>
          <tr>
            <th className="rounded-tl-lg border border-line bg-night-600 px-2 py-2 font-display text-mute"> </th>
            {TIMETABLE.days.map((d, i) => (
              <th key={d} className={`border border-l-0 border-line bg-night-600 px-2 py-2 font-display font-semibold text-brand-300 ${i === TIMETABLE.days.length - 1 ? "rounded-tr-lg" : ""}`}>
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIMETABLE.rows.map((row, ri) => (
            <tr key={row.label}>
              <td className={`border border-t-0 border-line bg-night-700 px-2 py-2.5 font-bold text-mute ${ri === TIMETABLE.rows.length - 1 ? "rounded-bl-lg" : ""}`}>
                {row.label}
              </td>
              {row.cells.map((c, ci) => (
                <td key={ci} className={`border border-t-0 border-l-0 border-line bg-night-800/70 px-2 py-2.5 font-semibold text-paper ${ri === TIMETABLE.rows.length - 1 && ci === row.cells.length - 1 ? "rounded-br-lg" : ""}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FlowerScalePanel() {
  return (
    <div className="stimulus">
      <div className="mb-3 flex items-center gap-2 text-sm font-display font-semibold text-sky-300">
        <Icon name="star" size={16} />
        Frequency flowers — from most often to never
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {FLOWER_SCALE.map((f) => (
          <div key={f.word} className="flex items-center gap-2">
            <span className="w-[74px] text-sm font-bold text-paper">{f.word}</span>
            <span className="flex gap-0.5">
              {[0, 1, 2, 3, 4].map((i) => <Flower key={i} filled={i < f.flowers} size={15} />)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LikesChartPanel() {
  return (
    <div className="stimulus overflow-x-auto">
      <div className="mb-3 flex items-center gap-2 text-sm font-display font-semibold text-sky-300">
        <Icon name="tv" size={16} />
        What do they like watching?
      </div>
      <table className="w-full min-w-[430px] border-separate border-spacing-0 text-center text-xs sm:text-sm">
        <thead>
          <tr>
            <th className="rounded-tl-lg border border-line bg-night-600 px-2 py-2 font-display text-mute">Name</th>
            {LIKES_CHART.columns.map((c, i) => (
              <th key={c} className={`border border-l-0 border-line bg-night-600 px-2 py-2 font-display font-semibold text-brand-300 ${i === LIKES_CHART.columns.length - 1 ? "rounded-tr-lg" : ""}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {LIKES_CHART.rows.map((r, ri) => (
            <tr key={r.name}>
              <td className={`border border-t-0 border-line bg-night-700 px-2 py-2.5 font-bold text-paper ${ri === LIKES_CHART.rows.length - 1 ? "rounded-bl-lg" : ""}`}>{r.name}</td>
              {r.likes.map((v, ci) => (
                <td key={ci} className={`border border-t-0 border-l-0 border-line bg-night-800/70 px-2 py-2 ${ri === LIKES_CHART.rows.length - 1 && ci === r.likes.length - 1 ? "rounded-br-lg" : ""}`}>
                  <span className={`inline-grid h-6 w-6 place-items-center rounded-full ${v ? "bg-teal-400/15 text-teal-300" : "bg-night-600 text-mute"}`}>
                    <Icon name={v ? "check" : "x"} size={13} />
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2.5 flex items-center gap-4 text-[11px] text-mute">
        <span className="inline-flex items-center gap-1.5"><span className="inline-grid h-4 w-4 place-items-center rounded-full bg-teal-400/15 text-teal-300"><Icon name="check" size={10} /></span> likes</span>
        <span className="inline-flex items-center gap-1.5"><span className="inline-grid h-4 w-4 place-items-center rounded-full bg-night-600 text-mute"><Icon name="x" size={10} /></span> doesn't like</span>
      </p>
    </div>
  );
}

export function PassagePanel() {
  return (
    <div className="stimulus">
      <div className="mb-3 flex items-center gap-2 text-sm font-display font-semibold text-sky-300">
        <Icon name="book" size={16} />
        Reading passage
      </div>
      <h3 className="font-display text-xl font-bold text-brand-300">{PASSAGE.title}</h3>
      <div className="mt-2 space-y-2.5 text-[15px] leading-relaxed text-paper sm:text-base">
        {PASSAGE.text.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </div>
  );
}

export function Stimulus({ kind }: { kind: string }) {
  switch (kind) {
    case "map": return <SchoolMapPanel />;
    case "timetable": return <TimetablePanel />;
    case "flowers": return <FlowerScalePanel />;
    case "likes": return <LikesChartPanel />;
    case "passage": return <PassagePanel />;
    default: return null;
  }
}
