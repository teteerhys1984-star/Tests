import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Delete, Sigma, X } from "lucide-react";
import type { AnswerValue, Branch } from "../exam/types";
import { texToPlain } from "../exam/report";
import { OptionContent, RichText, Tex, inputToTex } from "./Physics";

interface AnswerInputProps {
  branch: Branch;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

function ChoiceInput({ branch, value, onChange }: AnswerInputProps) {
  return (
    <div className="choice-grid" role="radiogroup" aria-label="خيارات الإجابة">
      {(branch.options ?? []).map((option) => (
        <button
          type="button"
          role="radio"
          aria-checked={value.choice === option.id}
          key={option.id}
          className={`choice-option ${value.choice === option.id ? "selected" : ""}`}
          onClick={() => onChange({ ...value, choice: option.id })}
        >
          <span className="choice-letter" dir="ltr">{option.id}</span>
          <span className="choice-content"><OptionContent option={option} /></span>
          <span className="choice-radio" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

function ClozeInput({ branch, value, onChange }: AnswerInputProps) {
  return (
    <div className="cloze-text">
      <RichText
        parts={branch.prompt}
        blankRenderer={(id) => {
          const blank = branch.blanks?.find((item) => item.id === id);
          if (!blank) return null;
          const selected = blank.options.find((option) => option.id === value.blanks?.[id]);
          return (
            <span className={`inline-blank ${selected ? "filled" : ""}`}>
              <select
                aria-label="اختر الكلمة المناسبة للفراغ"
                value={value.blanks?.[id] ?? ""}
                onChange={(event) =>
                  onChange({
                    ...value,
                    blanks: { ...(value.blanks ?? {}), [id]: event.target.value },
                  })
                }
              >
                <option value="">اختر الإجابة</option>
                {blank.options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.text ?? (option.tex ? texToPlain(option.tex) : option.id)}
                  </option>
                ))}
              </select>
              <span className="blank-preview" aria-hidden="true">
                {selected ? <OptionContent option={selected} /> : "اختر الإجابة"}
              </span>
            </span>
          );
        }}
      />
    </div>
  );
}

function TrueFalseInput({ branch, value, onChange }: AnswerInputProps) {
  return (
    <div className="tf-wrap">
      <div className="tf-question"><RichText parts={branch.prompt} /></div>
      <div className="tf-buttons" role="group" aria-label="صح أم خطأ">
        <button
          type="button"
          className={value.boolean === true ? "selected" : ""}
          aria-pressed={value.boolean === true}
          onClick={() => onChange({ ...value, boolean: true, correction: "" })}
        >
          <Check size={19} /> صح
        </button>
        <button
          type="button"
          className={value.boolean === false ? "selected" : ""}
          aria-pressed={value.boolean === false}
          onClick={() => onChange({ ...value, boolean: false })}
        >
          <X size={19} /> خطأ
        </button>
      </div>
      {value.boolean === false && (
        <label className="correction-select enter-animation">
          <span>اختر التصحيح المناسب</span>
          <select
            value={value.correction ?? ""}
            onChange={(event) => onChange({ ...value, correction: event.target.value })}
          >
            <option value="">اختر الإجابة</option>
            {(branch.correctionOptions ?? []).map((option) => (
              <option key={option.id} value={option.id}>{option.text}</option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}

type WorkField = "law" | "substitution" | "result";

const symbolTokens = ["F", "F_1", "F_2", "F_A", "F_B", "w", "m", "g", "W", "P", "d", "t", "v", "L", "k"];
const operatorTokens = ["=", "+", "-", "×", "÷", "(", ")", "/", "."];
const unitTokens = ["N", "kg", "J", "W", "m", "s", "m/s", "km/h", "N/kg", "cm"];

function Workpad({ branch, value, onChange }: AnswerInputProps) {
  const [activeField, setActiveField] = useState<WorkField>("law");
  const inputRefs = {
    law: useRef<HTMLInputElement>(null),
    substitution: useRef<HTMLInputElement>(null),
    result: useRef<HTMLInputElement>(null),
  };

  const insertToken = (token: string) => {
    const input = inputRefs[activeField].current;
    const current = value[activeField] ?? "";
    const start = input?.selectionStart ?? current.length;
    const end = input?.selectionEnd ?? current.length;
    const next = `${current.slice(0, start)}${token}${current.slice(end)}`;
    onChange({ ...value, [activeField]: next });
    requestAnimationFrame(() => {
      input?.focus();
      const cursor = start + token.length;
      input?.setSelectionRange(cursor, cursor);
    });
  };

  const backspace = () => {
    const input = inputRefs[activeField].current;
    const current = value[activeField] ?? "";
    const start = input?.selectionStart ?? current.length;
    const end = input?.selectionEnd ?? current.length;
    const next = start === end
      ? `${current.slice(0, Math.max(0, start - 1))}${current.slice(end)}`
      : `${current.slice(0, start)}${current.slice(end)}`;
    const cursor = start === end ? Math.max(0, start - 1) : start;
    onChange({ ...value, [activeField]: next });
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(cursor, cursor);
    });
  };

  const field = (name: WorkField, label: string, placeholder: string) => (
    <div className={`work-line ${activeField === name ? "active" : ""}`} onClick={() => setActiveField(name)}>
      <label htmlFor={`${branch.id}-${name}`}>{label}</label>
      <div className="work-input-wrap">
        <input
          ref={inputRefs[name]}
          id={`${branch.id}-${name}`}
          dir="ltr"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          value={value[name] ?? ""}
          placeholder={placeholder}
          onFocus={() => setActiveField(name)}
          onChange={(event) => onChange({ ...value, [name]: event.target.value })}
        />
        <div className="work-preview" dir="ltr">
          <Tex tex={inputToTex(value[name] ?? "")} />
          {name === "result" && value.unit && <Tex tex={`\\,\\mathrm{${value.unit}}`} />}
        </div>
      </div>
    </div>
  );

  return (
    <div className="workpad">
      <div className="work-lines">
        {field("law", "القانون", "Write the relation")}
        {field("substitution", "التعويض", "Substitute the values")}
        {field("result", "النتيجة", "Final value")}
      </div>
      <div className="keypad" aria-label="لوحة الرموز العلمية">
        <div className="keypad-heading"><Sigma size={17} /><span>لوحة الكتابة العلمية</span><small>اضغط الحقل ثم أدرج الرموز</small></div>
        <div className="key-group">
          <span className="key-group-label">رموز</span>
          <div className="key-row">
            {symbolTokens.map((token) => (
              <button type="button" key={token} onClick={() => insertToken(token)} aria-label={`إدراج ${token}`}>
                <Tex tex={token} />
              </button>
            ))}
          </div>
        </div>
        <div className="key-group">
          <span className="key-group-label">عمليات</span>
          <div className="key-row">
            {operatorTokens.map((token) => (
              <button type="button" key={token} onClick={() => insertToken(token)} dir="ltr">{token}</button>
            ))}
            {Array.from({ length: 10 }, (_, index) => (
              <button type="button" key={index} onClick={() => insertToken(String(index))} dir="ltr">{index}</button>
            ))}
            <button type="button" className="key-delete" onClick={backspace} aria-label="حذف رمز"><Delete size={17} /></button>
          </div>
        </div>
        <div className="unit-picker">
          <span className="key-group-label">وحدة النتيجة</span>
          <div className="key-row">
            {(branch.calc?.unitOptions ?? unitTokens).map((unit) => (
              <button
                type="button"
                key={unit}
                className={value.unit === unit ? "selected" : ""}
                onClick={() => {
                  setActiveField("result");
                  onChange({ ...value, unit });
                }}
              >
                <Tex tex={`\\mathrm{${unit}}`} />
              </button>
            ))}
          </div>
        </div>
        {branch.calc?.directionOptions && (
          <div className="unit-picker">
            <span className="key-group-label">الجهة المطلوبة</span>
            <div className="direction-options">
              {branch.calc.directionOptions.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={value.direction === option.id ? "selected" : ""}
                  onClick={() => onChange({ ...value, direction: option.id })}
                >
                  {option.text}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function VectorInput({ branch, value, onChange }: AnswerInputProps) {
  const spec = branch.vector!;
  const length = value.length ?? 0;
  const direction = value.direction ?? "";
  const origin = 360;
  const pixelsPerCm = 45;
  const end = direction === "left" ? origin - length * pixelsPerCm : origin + length * pixelsPerCm;
  return (
    <div className="vector-input">
      <div className="vector-prompt"><RichText parts={branch.prompt} /></div>
      <div className="vector-controls">
        <div className="direction-buttons" role="group" aria-label="جهة الشعاع">
          <button type="button" className={direction === "right" ? "selected" : ""} onClick={() => onChange({ ...value, direction: "right" })}>
            <ArrowRight size={19} /> نحو اليمين
          </button>
          <button type="button" className={direction === "left" ? "selected" : ""} onClick={() => onChange({ ...value, direction: "left" })}>
            <ArrowLeft size={19} /> نحو اليسار
          </button>
        </div>
        <label className="length-control">
          <span>طول الشعاع وفق مقياس الرسم</span>
          <input
            dir="ltr"
            type="range"
            min="0"
            max={spec.maxLength}
            step="0.5"
            value={length}
            onChange={(event) => onChange({ ...value, length: Number(event.target.value) })}
            aria-label="طول الشعاع بالسنتيمتر"
          />
          <span className="length-value"><Tex tex={`L=${length}\\,\\mathrm{cm}`} /></span>
        </label>
      </div>
      <div className="vector-canvas">
        <svg viewBox="0 0 720 190" role="img" aria-label="لوحة رسم شعاع القوة">
          <defs>
            <marker id="student-vector-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" fill="#e85d4a" />
            </marker>
          </defs>
          <line x1="55" y1="90" x2="665" y2="90" stroke="#9fb4bc" strokeWidth="2" strokeDasharray="8 6" />
          {Array.from({ length: spec.maxLength + 1 }, (_, index) => (
            <g key={index}>
              <line x1={origin + index * pixelsPerCm} y1="118" x2={origin + index * pixelsPerCm} y2="126" stroke="#b9cbd2" />
              <line x1={origin - index * pixelsPerCm} y1="118" x2={origin - index * pixelsPerCm} y2="126" stroke="#b9cbd2" />
            </g>
          ))}
          <circle cx={origin} cy="90" r="8" fill="#19354a" />
          {direction && length > 0 && (
            <line x1={origin} y1="90" x2={end} y2="90" stroke="#e85d4a" strokeWidth="6" markerEnd="url(#student-vector-arrow)" className="vector-draw-animation" />
          )}
        </svg>
        <span className="vector-origin"><Tex tex="O" /></span>
        <div className="vector-scale"><Tex tex="1\\,\\mathrm{cm}\\longrightarrow5\\,\\mathrm{N}" /></div>
      </div>
    </div>
  );
}

export function AnswerInput(props: AnswerInputProps) {
  const { branch } = props;
  if (branch.kind === "mcq") return <><div className="branch-prompt"><RichText parts={branch.prompt} /></div><ChoiceInput {...props} /></>;
  if (branch.kind === "cloze") return <ClozeInput {...props} />;
  if (branch.kind === "tf") return <TrueFalseInput {...props} />;
  if (branch.kind === "vector") return <VectorInput {...props} />;
  return <><div className="branch-prompt"><RichText parts={branch.prompt} /></div><Workpad {...props} /></>;
}

function SelectedOption({ options, id }: { options: { id: string; text?: string; tex?: string }[]; id?: string }) {
  const option = options.find((item) => item.id === id);
  return option ? <OptionContent option={option} /> : <span className="empty-answer">غير مجاب</span>;
}

export function StudentAnswerView({ branch, value = {} }: { branch: Branch; value?: AnswerValue }): ReactNode {
  if (branch.kind === "mcq") return <SelectedOption options={branch.options ?? []} id={value.choice} />;
  if (branch.kind === "cloze") {
    return (
      <ol className="answer-blank-list">
        {(branch.blanks ?? []).map((blank) => (
          <li key={blank.id}><SelectedOption options={blank.options} id={value.blanks?.[blank.id]} /></li>
        ))}
      </ol>
    );
  }
  if (branch.kind === "tf") {
    return (
      <div className="answer-stack">
        <div>{value.boolean === undefined ? <span className="empty-answer">غير مجاب</span> : value.boolean ? "صح" : "خطأ"}</div>
        {value.boolean === false && <div><SelectedOption options={branch.correctionOptions ?? []} id={value.correction} /></div>}
      </div>
    );
  }
  if (branch.kind === "vector") {
    return value.direction || value.length ? (
      <div dir="rtl">
        {value.direction === "left" ? "نحو اليسار" : value.direction === "right" ? "نحو اليمين" : "الجهة غير محددة"}، <Tex tex={`L=${value.length ?? 0}\\,\\mathrm{cm}`} />
      </div>
    ) : <span className="empty-answer">غير مجاب</span>;
  }
  const rows: [string, string | undefined][] = [["القانون", value.law], ["التعويض", value.substitution], ["النتيجة", value.result]];
  const any = rows.some(([, text]) => text?.trim()) || value.unit || value.direction;
  if (!any) return <span className="empty-answer">غير مجاب</span>;
  return (
    <div className="student-work-view">
      {rows.map(([label, text]) => (
        <div key={label}><span>{label}</span><span dir="ltr">{text ? <Tex tex={inputToTex(text)} /> : "—"}</span></div>
      ))}
      <div><span>الوحدة</span><span>{value.unit ? <Tex tex={`\\mathrm{${value.unit}}`} /> : "—"}</span></div>
      {branch.calc?.directionOptions && <div><span>الجهة</span><SelectedOption options={branch.calc.directionOptions} id={value.direction} /></div>}
    </div>
  );
}
