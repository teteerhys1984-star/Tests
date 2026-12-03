/** شريط القياس: المؤقّت + حلقة التقدّم + فهرس الأسئلة + التسليم (سطح المكتب) والشريط السفلي (الجوال). */

import { formatHMS } from "../lib/physics";

export function ProgressRing({
  answered,
  total,
  size = 92,
  stroke = 7,
}: {
  answered: number;
  total: number;
  size?: number;
  stroke?: number;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const ratio = total === 0 ? 0 : answered / total;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`أُجيب عن ${answered} من ${total}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(168,121,216,0.22)" strokeWidth={stroke} />
        <circle
          className="ring-progress"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#A879D8"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - ratio)}
        />
      </svg>
      <span className="absolute text-[0.8rem] font-semibold tnum text-[#F5EFFA]">
        {answered}/{total}
      </span>
    </div>
  );
}

export function MuteButton({
  muted,
  onToggle,
  compact = false,
}: {
  muted: boolean;
  onToggle: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={muted}
      title={muted ? "تشغيل الصوت" : "كتم الصوت"}
      className={
        compact
          ? "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-[rgba(168,121,216,0.3)] bg-[#241735] px-3 text-sm text-[#C3B5D0] transition-colors hover:text-[#F5EFFA]"
          : "inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[rgba(168,121,216,0.3)] bg-[#241735] px-3 text-sm text-[#C3B5D0] transition-colors hover:text-[#F5EFFA]"
      }
    >
      <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
      <span>{muted ? "الصوت مكتوم" : "الصوت يعمل"}</span>
    </button>
  );
}

export function SubmitButton({
  canSubmit,
  onSubmit,
  answered,
  total,
  block = false,
}: {
  canSubmit: boolean;
  onSubmit: () => void;
  answered: number;
  total: number;
  block?: boolean;
}) {
  return (
    <div className={block ? "w-full" : ""}>
      <button
        type="button"
        onClick={onSubmit}
        disabled={!canSubmit}
        className={[
          "rounded-xl px-4 py-3 text-base font-semibold transition-all",
          block ? "w-full" : "w-full",
          canSubmit
            ? "bg-[#A879D8] text-[#171024] shadow-[0_10px_30px_-12px_rgba(168,121,216,0.9)] hover:bg-[#b98ee4]"
            : "cursor-not-allowed border border-[rgba(168,121,216,0.25)] bg-[#241735] text-[#8d7ba6]",
        ].join(" ")}
      >
        تسليم الاختبار
      </button>
      {!canSubmit && (
        <p className="mt-2 text-center text-[0.72rem] leading-relaxed text-[#C3B5D0]">
          أجب عن جميع الأجزاء لتفعيل التسليم ({answered}/{total})
        </p>
      )}
    </div>
  );
}

interface CommonProps {
  elapsed: number;
  answered: number;
  total: number;
  current: number;
  onJump: (index: number) => void;
  muted: boolean;
  onToggleMute: () => void;
  onSubmit: () => void;
  canSubmit: boolean;
  questionCount: number;
}

/** شريط جانبي ثابت على جهة البداية (يمين) لأجهزة سطح المكتب. */
export function Rail({
  elapsed,
  answered,
  total,
  current,
  onJump,
  muted,
  onToggleMute,
  onSubmit,
  canSubmit,
  questionCount,
}: CommonProps) {
  return (
    <aside className="fixed inset-y-0 right-0 z-40 hidden w-[16rem] flex-col border-s border-[rgba(168,121,216,0.2)] bg-[#241735]/85 px-4 py-6 backdrop-blur-sm lg:flex">
      <div className="label-xs">الوحدة الأولى</div>
      <div className="-mt-1 text-[1.05rem] font-semibold leading-snug text-[#F5EFFA]">
        الحركة والتحريك
      </div>

      <div className="mt-6 rounded-xl border border-[rgba(168,121,216,0.22)] bg-[#171024] px-3 py-3 text-center">
        <div className="label-xs">الزمن المنقضي</div>
        <div className="tnum mt-1 text-[1.6rem] font-light tracking-wide text-[#C9A7EA]">
          {formatHMS(elapsed)}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <ProgressRing answered={answered} total={total} />
        <div className="text-[0.8rem] leading-relaxed text-[#C3B5D0]">
          <div className="font-semibold text-[#F5EFFA]">
            {answered} من {total}
          </div>
          <div>أجزاء تمت الإجابة عنها</div>
        </div>
      </div>

      <div className="label-xs mt-6">فهرس الأسئلة</div>
      <div className="mt-2 grid grid-cols-5 gap-2">
        {Array.from({ length: questionCount }, (_, i) => {
          const isActive = i === current;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onJump(i)}
              aria-current={isActive ? "true" : undefined}
              aria-label={`السؤال ${i + 1}`}
              className={[
                "tnum h-10 rounded-lg border text-sm font-semibold transition-colors",
                isActive
                  ? "border-[#A879D8] bg-[#A879D8] text-[#171024]"
                  : "border-[rgba(168,121,216,0.28)] bg-[#302044] text-[#C3B5D0] hover:border-[#C9A7EA] hover:text-[#F5EFFA]",
              ].join(" ")}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-auto space-y-3 pt-6">
        <MuteButton muted={muted} onToggle={onToggleMute} />
        <SubmitButton
          canSubmit={canSubmit}
          onSubmit={onSubmit}
          answered={answered}
          total={total}
          block
        />
      </div>
    </aside>
  );
}

/** الشريط السفلي لأجهزة الجوال: الوقت + التقدّم + التسليم. */
export function MobileBar({
  elapsed,
  answered,
  total,
  onSubmit,
  canSubmit,
}: Pick<
  CommonProps,
  "elapsed" | "answered" | "total" | "onSubmit" | "canSubmit"
>) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[rgba(168,121,216,0.25)] bg-[#241735]/95 px-3 pb-[max(0.7rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <div className="shrink-0 rounded-lg border border-[rgba(168,121,216,0.25)] bg-[#171024] px-2 py-1.5 text-center">
          <div className="label-xs" style={{ fontSize: "0.6rem" }}>
            الزمن
          </div>
          <div className="tnum text-[0.95rem] font-semibold text-[#C9A7EA]">{formatHMS(elapsed)}</div>
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <ProgressRing answered={answered} total={total} size={44} stroke={5} />
          <div className="min-w-0 text-[0.72rem] leading-tight text-[#C3B5D0]">
            <div className="tnum font-semibold text-[#F5EFFA]">
              {answered}/{total}
            </div>
            <div>أجزاء تمت الإجابة</div>
          </div>
        </div>
        <div className="w-[11.5rem] shrink-0">
          <SubmitButton
            canSubmit={canSubmit}
            onSubmit={onSubmit}
            answered={answered}
            total={total}
            block
          />
        </div>
      </div>
    </div>
  );
}
