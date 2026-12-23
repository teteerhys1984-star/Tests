import { useRef, useState } from "react";

interface Tok {
  t: string; // النص المُدرج
  c?: number; // موضع المؤشر داخل النص المُدرج
  label?: string;
  title?: string;
  wide?: boolean;
}

const SYMBOLS: Tok[] = [
  { t: "F" }, { t: "F₁" }, { t: "F₂" }, { t: "F₃" }, { t: "F′" },
  { t: "d" }, { t: "d₁" }, { t: "d₂" }, { t: "q" }, { t: "q₁" }, { t: "q₂" },
  { t: "qA" }, { t: "qB" }, { t: "qC" }, { t: "n" }, { t: "e" }, { t: "k" },
  { t: "w" }, { t: "R" }, { t: "O" }, { t: "A" }, { t: "B" }, { t: "C" }, { t: "M" },
  { t: "OM" }, { t: "AB" }, { t: "BC" }, { t: "AC" }, { t: "∑F" }, { t: "θ" },
];

const DIGITS: Tok[] = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", ","].map((t) => ({ t }));

const OPS: Tok[] = [
  { t: " + ", label: "+", title: "جمع" },
  { t: " − ", label: "−", title: "طرح" },
  { t: " × ", label: "×", title: "ضرب" },
  { t: " ÷ ", label: "÷", title: "قسمة" },
  { t: " = ", label: "=", title: "يساوي" },
  { t: " ≈ ", label: "≈", title: "يساوي تقريباً" },
  { t: " ≠ ", label: "≠", title: "لا يساوي" },
  { t: "()", c: 1, label: "( )", title: "أقواس" },
  { t: "()/()", c: 1, label: "□⁄□", title: "كسر: البسط/المقام", wide: true },
  { t: "√()", c: 2, label: "√", title: "جذر تربيعي" },
  { t: "²", label: "x²", title: "تربيع" },
  { t: "³", label: "x³", title: "تكعيب" },
  { t: "^()", c: 2, label: "xⁿ", title: "أس" },
  { t: "×10^()", c: 5, label: "×10ⁿ", title: "الكتابة العلمية", wide: true },
  { t: "⁻" }, { t: "¹" }, { t: "⁰" }, { t: "⁴" }, { t: "⁵" }, { t: "⁶" }, { t: "⁷" }, { t: "⁸" }, { t: "⁹" },
];

const DIRS: Tok[] = [
  { t: "+", title: "شحنة موجبة" }, { t: "−", title: "شحنة سالبة" },
  { t: "↑", title: "نحو الأعلى" }, { t: "↓", title: "نحو الأسفل" }, { t: "←", title: "نحو اليسار" }, { t: "→", title: "نحو اليمين" },
  { t: "⊥", title: "تعامد" }, { t: "∥", title: "توازي" }, { t: "∝", title: "يتناسب" }, { t: "Δ" },
  { t: "تجاذب", wide: true }, { t: "تنافر", wide: true },
  { t: "نحو الأعلى", wide: true }, { t: "نحو الأسفل", wide: true },
  { t: "من O إلى M", wide: true }, { t: "نحو A", wide: true }, { t: "نحو C", wide: true },
];

const UNITS: Tok[] = [
  { t: " N" }, { t: " m" }, { t: " cm" }, { t: " C" }, { t: " µC" },
  { t: " m²" }, { t: " C⁻²" }, { t: " N·m²·C⁻²", wide: true }, { t: "·" },
];

const STEPS: Tok[] = [
  { t: "المعطيات:\n", wide: true },
  { t: "المطلوب:\n", wide: true },
  { t: "القانون:\n", wide: true },
  { t: "التعويض:\n", wide: true },
  { t: "الحساب:\n", wide: true },
  { t: "النتيجة النهائية (مع الوحدة):\n", wide: true },
  { t: "\n", label: "↵ سطر جديد", wide: true },
];

const TABS: { id: string; name: string; toks: Tok[]; cls?: string }[] = [
  { id: "sym", name: "رموز", toks: SYMBOLS },
  { id: "calc", name: "حساب", toks: [...DIGITS, ...OPS] },
  { id: "dir", name: "شحنات واتجاهات", toks: DIRS },
  { id: "unit", name: "وحدات", toks: UNITS },
  { id: "steps", name: "خطوات الحل", toks: STEPS },
];

export function AnswerEditor({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const history = useRef<string[]>([]);
  const [tab, setTab] = useState("sym");
  const [open, setOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const commit = (next: string, caret?: number) => {
    history.current.push(value);
    if (history.current.length > 60) history.current.shift();
    onChange(next);
    if (caret !== undefined) {
      requestAnimationFrame(() => {
        const el = ref.current;
        if (el) {
          el.focus();
          el.setSelectionRange(caret, caret);
        }
      });
    }
  };

  const insert = (tok: Tok) => {
    const el = ref.current;
    const s = el ? el.selectionStart : value.length;
    const e = el ? el.selectionEnd : value.length;
    const next = value.slice(0, s) + tok.t + value.slice(e);
    commit(next, s + (tok.c ?? tok.t.length));
  };

  const backspace = () => {
    const el = ref.current;
    const s = el ? el.selectionStart : value.length;
    const e = el ? el.selectionEnd : value.length;
    if (s === e) {
      if (s === 0) return;
      commit(value.slice(0, s - 1) + value.slice(e), s - 1);
    } else {
      commit(value.slice(0, s) + value.slice(e), s);
    }
  };

  const undo = () => {
    const prev = history.current.pop();
    if (prev === undefined) return;
    onChange(prev);
    requestAnimationFrame(() => ref.current?.focus());
  };

  const clear = () => {
    if (!value) return;
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 2500);
      return;
    }
    setConfirmClear(false);
    commit("");
  };

  const cur = TABS.find((t) => t.id === tab)!;

  return (
    <div className="editor">
      <div className="editor-field">
        <textarea
          id={id}
          ref={ref}
          dir="auto"
          value={value}
          rows={7}
          spellCheck={false}
          onChange={(e) => {
            history.current.push(value);
            if (history.current.length > 60) history.current.shift();
            onChange(e.target.value);
          }}
          placeholder={"اكتب حلّك هنا بخطوات مرتبة:\nالمعطيات ← المطلوب ← القانون ← التعويض ← الحساب ← النتيجة مع الوحدة"}
          aria-label="حقل الإجابة"
          className="answer-ta"
        />
        <div className="editor-actions">
          <button type="button" className="mini-btn" onMouseDown={(e) => e.preventDefault()} onClick={undo} title="تراجع عن آخر تعديل">
            ↶ تراجع
          </button>
          <button type="button" className="mini-btn" onMouseDown={(e) => e.preventDefault()} onClick={backspace} title="حذف الرمز السابق">
            ⌫ حذف
          </button>
          <button type="button" className={`mini-btn ${confirmClear ? "warn" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={clear} title="مسح كامل الحقل">
            {confirmClear ? "اضغط للتأكيد" : "مسح الكل"}
          </button>
          <button type="button" className="mini-btn panel-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? "إغلاق لوحة الرموز" : "لوحة الكتابة العلمية"}
          </button>
        </div>
      </div>
      <div className={`sci-panel ${open ? "open" : ""}`} aria-label="لوحة الكتابة العلمية" data-for={id}>
        <div className="sci-tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={`sci-tab ${tab === t.id ? "on" : ""}`} onClick={() => setTab(t.id)}>
              {t.name}
            </button>
          ))}
        </div>
        <div className={`sci-keys keys-${cur.id}`} dir="ltr">
          {cur.toks.map((tok, i) => (
            <button
              key={cur.id + i}
              type="button"
              className={`sci-key ${tok.wide ? "wide" : ""}`}
              title={tok.title}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(tok)}
              dir={/[\u0600-\u06FF]/.test(tok.t) ? "rtl" : "ltr"}
            >
              {tok.label ?? tok.t.replace(/\n/g, "").trim() ?? tok.t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
