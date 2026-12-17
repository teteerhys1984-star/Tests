import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { MathText, MathValue } from "./MathText";
import type { PartAnswer } from "../lib/exam-types";

interface MathAnswerEditorProps {
  value: PartAnswer;
  onChange: (value: PartAnswer) => void;
  label: string;
}

const SYMBOLS = [
  { tex: "+", label: "جمع", insert: "+", caret: 1 },
  { tex: "-", label: "طرح", insert: "-", caret: 1 },
  { tex: "\\times", label: "ضرب", insert: "\\times", caret: 6 },
  { tex: "\\div", label: "قسمة", insert: "\\div", caret: 4 },
  { tex: "\\frac{a}{b}", label: "كسر", insert: "\\frac{}{}", caret: 6 },
  { tex: "(a+b)", label: "أقواس", insert: "()", caret: 1 },
  { tex: "x^{2}", label: "أس", insert: "^{}", caret: 2 },
  { tex: "=", label: "يساوي", insert: "=", caret: 1 },
  { tex: "<", label: "أصغر من", insert: "<", caret: 1 },
  { tex: "\\le", label: "أصغر من أو يساوي", insert: "\\le", caret: 3 },
  { tex: "x", label: "المتغير x", insert: "x", caret: 1 },
  { tex: "y", label: "المتغير y", insert: "y", caret: 1 },
  { tex: "n", label: "المتغير n", insert: "n", caret: 1 },
];

export function MathAnswerEditor({ value, onChange, label }: MathAnswerEditorProps) {
  const [activeField, setActiveField] = useState("final");
  const inputRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const steps = value.steps ?? [];
  const activeText = activeField === "final" ? value.final ?? "" : steps[Number(activeField.slice(5))] ?? "";

  const updateField = (field: string, next: string) => {
    if (field === "final") {
      onChange({ ...value, final: next });
      return;
    }
    const index = Number(field.slice(5));
    const nextSteps = [...steps];
    nextSteps[index] = next;
    onChange({ ...value, steps: nextSteps });
  };

  const insertSymbol = (insert: string, caretOffset: number) => {
    const target = inputRefs.current[activeField];
    const current = activeText;
    const start = target?.selectionStart ?? current.length;
    const end = target?.selectionEnd ?? start;
    const next = `${current.slice(0, start)}${insert}${current.slice(end)}`;
    updateField(activeField, next);
    requestAnimationFrame(() => {
      const nextTarget = inputRefs.current[activeField];
      if (!nextTarget) return;
      nextTarget.focus();
      const position = start + caretOffset;
      nextTarget.setSelectionRange(position, position);
    });
  };

  const addStep = () => {
    const nextSteps = [...steps, ""];
    onChange({ ...value, steps: nextSteps });
    const nextIndex = nextSteps.length - 1;
    setActiveField(`step-${nextIndex}`);
    requestAnimationFrame(() => inputRefs.current[`step-${nextIndex}`]?.focus());
  };

  const removeStep = (index: number) => {
    const nextSteps = steps.filter((_, currentIndex) => currentIndex !== index);
    onChange({ ...value, steps: nextSteps });
    if (activeField === `step-${index}`) setActiveField("final");
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    const destination = index + direction;
    if (destination < 0 || destination >= steps.length) return;
    const nextSteps = [...steps];
    [nextSteps[index], nextSteps[destination]] = [nextSteps[destination], nextSteps[index]];
    onChange({ ...value, steps: nextSteps });
    setActiveField(`step-${destination}`);
  };

  const renderField = (field: string, fieldLabel: string, text: string, rows: number) => (
    <div className="math-entry" key={field}>
      <label className="math-entry-label" htmlFor={`${label}-${field}`}>
        {fieldLabel}
      </label>
      <textarea
        id={`${label}-${field}`}
        ref={(element) => { inputRefs.current[field] = element; }}
        rows={rows}
        dir="ltr"
        spellCheck={false}
        inputMode="decimal"
        autoComplete="off"
        aria-label={`${label}: ${fieldLabel}`}
        placeholder="اكتبي تعبيرك الرياضي هنا"
        value={text}
        onFocus={() => setActiveField(field)}
        onChange={(event) => updateField(field, event.target.value)}
      />
      {text.trim() && (
        <div className="math-preview" dir="ltr" aria-label="معاينة رياضية">
          <span className="math-preview-caption">المعاينة</span>
          <MathValue value={text} />
        </div>
      )}
    </div>
  );

  return (
    <div className="math-editor">
      <div className="math-editor-heading">
        <div>
          <span className="math-editor-kicker">مساحة الحل</span>
          <p>اكتبي خطواتك بنفسك، ثم أضيفي النتيجة.</p>
        </div>
        <span className="math-editor-mark">LTR</span>
      </div>

      <div className="math-keyboard" aria-label="إدراج الرموز الرياضية">
        {SYMBOLS.map((symbol) => (
          <button
            className="math-key"
            type="button"
            key={symbol.label}
            aria-label={`إدراج ${symbol.label}`}
            title={`إدراج ${symbol.label}`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => insertSymbol(symbol.insert, symbol.caret)}
          >
            <MathValue value={symbol.tex} />
          </button>
        ))}
      </div>

      <div className="math-steps">
        {steps.map((step, index) => (
          <div className="math-step-row" key={`step-${index}`}>
            <span className="step-index">{String(index + 1).padStart(2, "0")}</span>
            <div className="math-step-field">
              {renderField(`step-${index}`, `خطوة ${index + 1}`, step, 2)}
            </div>
            <div className="math-step-actions">
              <button
                type="button"
                className="icon-button quiet"
                aria-label={`تحريك الخطوة ${index + 1} للأعلى`}
                disabled={index === 0}
                onClick={() => moveStep(index, -1)}
              >
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                className="icon-button quiet"
                aria-label={`تحريك الخطوة ${index + 1} للأسفل`}
                disabled={index === steps.length - 1}
                onClick={() => moveStep(index, 1)}
              >
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                className="icon-button quiet destructive"
                aria-label={`حذف الخطوة ${index + 1}`}
                onClick={() => removeStep(index)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button className="add-step-button" type="button" onClick={addStep}>
        <Plus size={16} />
        <span>إضافة خطوة</span>
      </button>

      <div className="final-answer-field">
        {renderField("final", "النتيجة النهائية", value.final ?? "", 2)}
      </div>
      <p className="math-editor-note">
        <MathText>يمكن إدراج قالب الكسر من لوحة الرموز، وتعديل خطوات الحل أو ترتيبها.</MathText>
      </p>
    </div>
  );
}