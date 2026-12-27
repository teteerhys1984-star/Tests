import { BookOpen, FlaskConical, Heart, Music, Palette } from "lucide-react";
import type { ReactNode } from "react";

function Tile({ children, tone }: { children: ReactNode; tone: string }) {
  return <span className={`grid h-14 w-14 place-items-center rounded-2xl ${tone}`}>{children}</span>;
}

/** Picture-only timetable: icons are never labelled, so the subject names are not given away. */
export function Timetable() {
  const Day = ({ name, children }: { name: string; children: ReactNode }) => (
    <div className="rounded-2xl bg-white p-3 text-center ring-1 ring-lav-100">
      <p className="mb-2 text-sm font-bold uppercase tracking-wide text-lav-600">{name}</p>
      <div className="flex items-center justify-center gap-2">{children}</div>
    </div>
  );
  return (
    <div className="mb-4 rounded-3xl bg-lav-50 p-3 ring-1 ring-lav-100" role="group" aria-label="Picture timetable: Sunday has a flask and music notes; Monday has an English book and maths symbols; the palette has a heart.">
      <div className="grid gap-2 sm:grid-cols-3">
        <Day name="Sunday">
          <Tile tone="bg-aqua-100 text-aqua-700"><FlaskConical size={30} /></Tile>
          <Tile tone="bg-blush-100 text-blush-600"><Music size={30} /></Tile>
        </Day>
        <Day name="Monday">
          <Tile tone="bg-lav-100 text-lav-600"><BookOpen size={30} /></Tile>
          <Tile tone="bg-sun-100 text-ink"><span className="text-xl font-black leading-none">+ − <br />× ÷</span></Tile>
        </Day>
        <Day name="Favourite">
          <Tile tone="bg-blush-100 text-blush-600"><Palette size={30} /></Tile>
          <Heart size={28} className="fill-blush-500 text-blush-500" aria-hidden="true" />
        </Day>
      </div>
    </div>
  );
}
