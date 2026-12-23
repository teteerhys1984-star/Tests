import { ELEMENTS } from "../data/questions";

interface Props {
  /** math: أرقام وعمليات | symbol: أرقام ورموز العناصر */
  variant: "math" | "symbol";
  activeLabel: string;
  onInsert: (s: string) => void;
  onBackspace: () => void;
  onClear: () => void;
}

const KEYS: { label: string; value: string; wide?: boolean }[] = [
  { label: "7", value: "7" },
  { label: "8", value: "8" },
  { label: "9", value: "9" },
  { label: "⌫", value: "__back__", wide: true },
  { label: "4", value: "4" },
  { label: "5", value: "5" },
  { label: "6", value: "6" },
  { label: "مسح", value: "__clear__", wide: true },
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "+", value: "+" },
  { label: "0", value: "0" },
  { label: "−", value: "−" },
  { label: "=", value: "=" },
  { label: ".", value: "." },
];

/**
 * لوحة الكتابة العلمية: صغيرة ومدمجة، تظهر بجانب الفرع الذي يحتاجها على
 * الكمبيوتر وتحته على الهاتف. تُدرج الرموز في حقل الفرع نفسه حصراً.
 */
export function Board({ variant, activeLabel, onInsert, onBackspace, onClear }: Props) {
  const press = (value: string) => {
    if (value === "__back__") return onBackspace();
    if (value === "__clear__") return onClear();
    onInsert(value);
  };

  return (
    <div className="rounded-lg border border-ink/20 bg-paper-2/90 p-2.5 shadow-[0_1px_0_rgba(18,48,74,0.06)]">
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-ink/12 pb-1.5">
        <span className="text-[11.5px] font-semibold tracking-wide text-mute">لوحة الكتابة العلمية</span>
        <span className="max-w-[8.5rem] truncate rounded-full bg-white/80 px-2 py-0.5 text-[10.5px] text-ink-2 ring-1 ring-ink/10">
          {activeLabel}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {KEYS.map((k) => (
          <button
            key={k.label}
            type="button"
            aria-label={k.value === "__back__" ? "حذف خانة" : k.value === "__clear__" ? "مسح الحقل" : k.label}
            onClick={() => press(k.value)}
            className={
              "h-9 rounded-md border border-ink/15 bg-white/85 text-[15px] leading-none text-ink transition-colors hover:border-copper/70 hover:bg-white active:bg-copper/10 " +
              (k.wide ? "text-[12.5px] font-medium" : "font-mono tnum")
            }
          >
            {k.label}
          </button>
        ))}
      </div>

      {variant === "symbol" && (
        <div className="mt-2 border-t border-ink/12 pt-2">
          <div className="mb-1.5 text-[11px] text-mute">رموز العناصر المدروسة</div>
          <div className="grid grid-cols-5 gap-1.5">
            {ELEMENTS.map((e) => (
              <button
                key={e.symbol}
                type="button"
                title={e.name}
                aria-label={`إدراج رمز ${e.name}`}
                onClick={() => onInsert(e.symbol)}
                className="h-8 rounded-md border border-ink/15 bg-white/85 font-mono text-[13.5px] text-ink transition-colors hover:border-copper/70 hover:bg-white active:bg-copper/10"
              >
                {e.symbol}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
