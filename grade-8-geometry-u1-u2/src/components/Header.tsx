import { LogoMark, SpeakerIcon, LockIcon } from "./icons";

export function Header({
  muted,
  onToggleMute,
  onTeacher,
  teacherMode,
}: {
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
  teacherMode?: boolean;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-canvas shadow-card">
          <LogoMark className="h-7 w-7" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-base font-bold leading-tight text-ink sm:text-lg">
            Grade 8 Geometry U1 &amp; U2
          </h1>
          <p className="truncate text-[11px] text-soft sm:text-xs">
            الوحدتان الأولى والثانية · متوازيات الأضلاع والانسحاب · مثلثات ومنصفات أضلاع ومستقيمات متوازية
          </p>
        </div>
        <button
          onClick={onToggleMute}
          title={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
          aria-label={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
          className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-surface text-soft transition-all hover:border-secondary hover:text-primary hover:shadow-card active:scale-95"
        >
          <SpeakerIcon muted={muted} />
        </button>
        {!teacherMode && (
          <button
            onClick={onTeacher}
            className="flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-soft transition-all hover:border-secondary hover:text-primary hover:shadow-card active:scale-95"
            title="منطقة المعلم"
          >
            <LockIcon />
            <span className="hidden sm:inline">منطقة المعلم</span>
          </button>
        )}
      </div>
    </header>
  );
}
