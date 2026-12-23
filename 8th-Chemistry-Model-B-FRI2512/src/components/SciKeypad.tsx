import React from "react";

/* ============================================================================
   Scientific keypad — appears ONLY for input parts that require writing a
   formula / distribution. It inserts into the answer field of its own part
   (never into question text or dropdown blanks).
============================================================================ */

const ELEMENTS = ["Al", "O", "S", "C", "H", "N", "Fe", "Cu", "Zn", "Ca", "Mg", "Cl", "Na", "K"];

const FormulaKeys: React.FC<{
  onInsert: (t: string) => void;
  onBackspace: () => void;
  onClear: () => void;
}> = ({ onInsert, onBackspace, onClear }) => (
  <>
    <div className="grid grid-cols-7 gap-1.5">
      {ELEMENTS.map((el) => (
        <button key={el} type="button" className="keypad-key" onClick={() => onInsert(el)}>
          {el}
        </button>
      ))}
    </div>
    <div className="mt-1.5 grid grid-cols-10 gap-1.5">
      {["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
        <button key={d} type="button" className="keypad-key" onClick={() => onInsert(d)}>
          {d}
        </button>
      ))}
    </div>
    <div className="mt-1.5 grid grid-cols-5 gap-1.5">
      <button
        type="button"
        className="keypad-key !bg-aqua-400/15 !border-aqua-400/40"
        title="رقم سفلي (أس الستة)"
        onClick={() => onInsert("_")}
      >
        <span dir="ltr">
          x<sub>2</sub>
        </span>
      </button>
      <button type="button" className="keypad-key" onClick={() => onInsert("(")}>
        ( )
      </button>
      <button type="button" className="keypad-key" onClick={() => onInsert("+")}>
        +
      </button>
      <button type="button" className="keypad-key" onClick={() => onInsert("-")}>
        −
      </button>
      <button type="button" className="keypad-key" onClick={() => onBackspace()}>
        ⌫
      </button>
      <button type="button" className="keypad-key col-span-2 !text-[0.8rem]" onClick={() => onInsert("->")}>
        سهم التفاعل →
      </button>
      <button type="button" className="keypad-key col-span-2 !text-[0.8rem]" onClick={() => onClear()}>
        مسح الحقل
      </button>
      <button type="button" className="keypad-key" onClick={() => onInsert(" ")}>
        مسافة
      </button>
    </div>
  </>
);

const DistributionKeys: React.FC<{
  onInsert: (t: string) => void;
  onBackspace: () => void;
  onClear: () => void;
}> = ({ onInsert, onBackspace, onClear }) => (
  <>
    <div className="grid grid-cols-6 gap-1.5">
      {["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((d) => (
        <button key={d} type="button" className="keypad-key" onClick={() => onInsert(d)}>
          {d}
        </button>
      ))}
      <button type="button" className="keypad-key !bg-aqua-400/15 !border-aqua-400/40" onClick={() => onInsert("-")}>
        −
      </button>
      <button type="button" className="keypad-key" onClick={() => onBackspace()}>
        ⌫
      </button>
    </div>
    <div className="mt-1.5">
      <button type="button" className="keypad-key w-full" onClick={() => onClear()}>
        مسح الحقل
      </button>
    </div>
  </>
);

export const SciKeypad: React.FC<{
  variant: "formula" | "distribution";
  onInsert: (t: string) => void;
  onBackspace: () => void;
  onClear: () => void;
}> = ({ variant, onInsert, onBackspace, onClear }) => (
  <div className="surface-soft p-2.5 no-print">
    <div className="mb-2 flex items-center gap-2 text-[0.72rem] text-aqua-300/80">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="5" width="18" height="16" rx="2.5" />
        <path d="M3 10h18M8 5v5M16 5v5" />
      </svg>
      لوحة الكتابة العلمية
    </div>
    {variant === "formula" ? (
      <FormulaKeys onInsert={onInsert} onBackspace={onBackspace} onClear={onClear} />
    ) : (
      <DistributionKeys onInsert={onInsert} onBackspace={onBackspace} onClear={onClear} />
    )}
  </div>
);

export { ELEMENTS };
