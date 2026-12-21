// محرّر الإجابة ولوحة الكتابة الرياضية — منقول من `Editor` في `src/app/page.tsx`.
import { Delete, Sigma } from "lucide-react";
import { useRef, useState } from "react";
import type { Item } from "../data/content";
import { Answer, MathText, Text } from "./Math";

const letters = ["أ", "ب", "ج", "د"];

const keysFor = (i: number): string[] => [
  i >= 18 ? "A B C M N I J K E F G ∠ ∥ ⊥ ∈ cm" : "x A C ² ³ ± % cm",
  "+ - × ÷ / ( ) = < > ≤ ≥ √ ^ : .",
  "0 1 2 3 4 5 6 7 8 9 ⌫",
];

const glyph = (v: string) =>
  v === "^" ? "x^n" : v === "/" ? "1/2" : v === "²" ? "x^2" : v === "³" ? "x^3" : v;

export function Editor({
  item,
  idx,
  value,
  onChange,
}: {
  item: Item;
  idx: number;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const refs = useRef<(HTMLTextAreaElement | null)[]>([]);
  const [active, setActive] = useState(0);

  const update = (j: number, v: string) =>
    onChange(item.fields.map((_, l) => (l === j ? v : (value[l] ?? ""))));

  const cleanTyped = (s: string) =>
    s.replace(/[$\\{}]/g, "").replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632));

  function insert(key: string) {
    const el = refs.current[active];
    if (!el) return;
    let start = el.selectionStart;
    const end = el.selectionEnd;
    let v = key;
    let offset = v.length;
    if (key === "⌫") {
      if (start === end) start = Math.max(start - 1, 0);
      v = "";
      offset = 0;
    }
    if (key === "√" || key === "^") {
      v = key + "(" + el.value.slice(start, end) + ")";
      offset = 2;
    }
    const next = cleanTyped(el.value.slice(0, start) + v + el.value.slice(end));
    if (next.length > 400) return;
    update(active, next);
    el.focus({ preventScroll: true });
    requestAnimationFrame(() => el.setSelectionRange(start + offset, start + offset));
  }

  if (item.choices) {
    return (
      <div className="options">
        {item.choices.map((o, j) => (
          <button
            type="button"
            className={letters[j] === value[0] ? "picked" : ""}
            aria-pressed={letters[j] === value[0]}
            key={j}
            onClick={() => onChange([letters[j]!])}
          >
            <strong>{letters[j]}</strong>
            <Text s={o} />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="workspace">
      <div className="fields">
        {item.fields.map((l, j) => (
          <label key={j} className={j === active ? "selected" : ""}>
            <strong>
              <Text s={l} />
              <small>{item.marks[j]} درجة</small>
            </strong>
            <div>
              <textarea
                ref={(el) => {
                  refs.current[j] = el;
                }}
                aria-label={l.replace(/~/g, "")}
                onFocus={() => setActive(j)}
                value={value[j] ?? ""}
                maxLength={400}
                dir="auto"
                placeholder="اكتب هنا"
                onChange={(e) => update(j, cleanTyped(e.target.value))}
              />
              <div className="preview" dir="auto">
                <Answer s={(value[j] ?? "") || "—"} />
              </div>
            </div>
          </label>
        ))}
      </div>
      <aside>
        <b>
          <Sigma />
          لوحة الكتابة الرياضية
        </b>
        {keysFor(idx).map((line, j) => (
          <div className="keys" dir="ltr" key={j}>
            {line.split(" ").map((v) => (
              <button
                key={v}
                type="button"
                aria-label={v === "⌫" ? "حذف" : v}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insert(v)}
              >
                {v === "⌫" ? <Delete /> : <MathText s={glyph(v)} />}
              </button>
            ))}
          </div>
        ))}
      </aside>
    </div>
  );
}
