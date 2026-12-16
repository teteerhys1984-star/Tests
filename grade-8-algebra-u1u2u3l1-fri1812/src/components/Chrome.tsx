import { useEffect, useState } from "react";
import { EXAM_TITLE } from "../data/questions";
import { isMuted, setMuted } from "../lib/storage";
import { IconVolume, IconVolumeOff, LogoMark } from "./Icons";

export function useKeys() {
  const [mod, setMod] = useState<typeof import("../data/key") | null>(null);
  useEffect(() => {
    let alive = true;
    import("../data/key").then((m) => alive && setMod(m));
    return () => {
      alive = false;
    };
  }, []);
  return mod;
}

export function MuteButton() {
  const [muted, setM] = useState(isMuted());
  return (
    <button
      type="button"
      className="btn btn-ghost !min-h-10 !px-3"
      aria-pressed={muted}
      aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
      title={muted ? "تشغيل الصوت" : "كتم الصوت"}
      onClick={() => {
        setMuted(!muted);
        setM(!muted);
      }}
    >
      {muted ? <IconVolumeOff /> : <IconVolume />}
      <span className="hidden sm:inline text-sm">{muted ? "الصوت مكتوم" : "الصوت يعمل"}</span>
    </button>
  );
}

export function BrandHeader({ right }: { right?: React.ReactNode }) {
  return (
    <header className="no-print border-b border-ink-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2.5 sm:px-4">
        <LogoMark className="shrink-0" />
        <h1 className="min-w-0 flex-1 text-[0.82rem] font-bold leading-snug text-ink-900 sm:text-base">{EXAM_TITLE}</h1>
        {right}
      </div>
    </header>
  );
}
