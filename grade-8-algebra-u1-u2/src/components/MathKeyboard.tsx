import { useRef, useState } from "react";
import { BackspaceIcon } from "./icons";

interface KeyboardProps {
  open: boolean;
  targetLabel: string;
  onClose: () => void;
  onInsert: (text: string) => void;
  onDelete: () => void;
  onClear: () => void;
}

const KEYS: { k: string; label: string; wide?: boolean }[] = [
  { k: "7", label: "7" },
  { k: "8", label: "8" },
  { k: "9", label: "9" },
  { k: "÷", label: "÷" },
  { k: "(", label: "(" },
  { k: "4", label: "4" },
  { k: "5", label: "5" },
  { k: "6", label: "6" },
  { k: "×", label: "×" },
  { k: ")", label: ")" },
  { k: "1", label: "1" },
  { k: "2", label: "2" },
  { k: "3", label: "3" },
  { k: "−", label: "−" },
  { k: "^", label: "^" },
  { k: "0", label: "0" },
  { k: ".", label: "." },
  { k: "+", label: "+" },
  { k: "=", label: "=" },
  { k: "00", label: "00" },
];

/**
 * Interactive mathematical symbol keyboard.
 * Digits, operators, parentheses, fraction entry (separate numerator and
 * denominator fields), delete and clear — inserted at the caret of the
 * focused answer field.
 */
export function MathKeyboard({
  open,
  targetLabel,
  onClose,
  onInsert,
  onDelete,
  onClear,
}: KeyboardProps) {
  const [fracOpen, setFracOpen] = useState(false);
  const [num, setNum] = useState("");
  const [den, setDen] = useState("");
  const numRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const insertFraction = () => {
    const n = num.trim() || "0";
    const d = den.trim() || "1";
    onInsert(`${n}/${d}`);
    setNum("");
    setDen("");
    setFracOpen(false);
  };

  return (
    <div
      dir="rtl"
      className="dock-up fixed inset-x-0 bottom-0 z-50 border-t border-line bg-panel/97 backdrop-blur-md supports-[backdrop-filter]:bg-panel/95"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      role="region"
      aria-label="لوحة المفاتيح الرياضية"
    >
      <div className="mx-auto w-full max-w-3xl px-2 pt-2 pb-2">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="micro shrink-0 rounded-full bg-mint/15 px-2 py-1 text-mint">
              لوحة المفاتيح
            </span>
            <span className="truncate text-xs text-muted">
              الإدخال في: <span className="text-ink">{targetLabel}</span>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setFracOpen((v) => !v);
                if (!fracOpen) setTimeout(() => numRef.current?.focus(), 40);
              }}
              className={`h-10 rounded-md border px-3 text-sm font-semibold transition-colors ${
                fracOpen
                  ? "border-mint bg-mint/20 text-mint"
                  : "border-line bg-raise text-ink hover:border-mint/50"
              }`}
              aria-pressed={fracOpen}
            >
              كسر ‎a/b
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق لوحة المفاتيح"
              className="h-10 w-10 rounded-md border border-line bg-raise text-lg leading-none text-muted hover:text-ink"
            >
              ✕
            </button>
          </div>
        </div>

        {fracOpen && (
          <div className="mb-2 flex flex-wrap items-end gap-2 rounded-lg border border-mint/30 bg-raise/70 p-2">
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
              البسط
              <input
                ref={numRef}
                value={num}
                onChange={(e) => setNum(e.target.value)}
                inputMode="numeric"
                dir="ltr"
                className="h-11 w-20 rounded-md border border-line bg-bench px-2 text-center font-mono text-base text-ink"
                placeholder="a"
              />
            </label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
              المقام
              <input
                value={den}
                onChange={(e) => setDen(e.target.value)}
                inputMode="numeric"
                dir="ltr"
                className="h-11 w-20 rounded-md border border-line bg-bench px-2 text-center font-mono text-base text-ink"
                placeholder="b"
              />
            </label>
            <button
              type="button"
              onClick={insertFraction}
              className="h-11 flex-1 rounded-md bg-mint px-4 text-sm font-bold text-bench"
            >
              إدراج الكسر في موضع المؤشر
            </button>
          </div>
        )}

        <div dir="ltr" className="grid grid-cols-5 gap-1 sm:grid-cols-10">
          {KEYS.map((key) => (
            <button
              key={key.k}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                onInsert(key.k);
              }}
              className="h-11 rounded-md border border-line bg-raise font-mono text-xl font-medium text-ink transition-colors active:bg-mint active:text-bench hover:border-mint/50"
              aria-label={`إدراج ${key.label}`}
            >
              {key.label}
            </button>
          ))}
        </div>

        <div className="mt-1.5 grid grid-cols-3 gap-1.5 pb-1">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onDelete();
            }}
            className="flex h-12 items-center justify-center gap-2 rounded-md border border-line bg-raise text-sm font-semibold text-ink active:bg-mint active:text-bench"
          >
            <BackspaceIcon className="h-4 w-4" />
            حذف
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onClear();
            }}
            className="h-12 rounded-md border border-line bg-raise text-sm font-semibold text-ink active:bg-mint active:text-bench"
          >
            مسح الكل
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onClose();
            }}
            className="h-12 rounded-md border border-mint/40 bg-mint/10 text-sm font-semibold text-mint"
          >
            إخفاء
          </button>
        </div>
      </div>
    </div>
  );
}
