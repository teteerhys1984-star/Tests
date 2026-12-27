// محرّر الإجابة ولوحة الكتابة الرياضية — منقول من `src/app/math.tsx` في المصدر.
import { Delete, Sigma } from "lucide-react";
import { useRef, useState } from "react";
import type { Item } from "../data/exam";
import { MathText, Preview, Text } from "./Math";

const rows: [string, string][] = [
  ["رموز", "x a b √() ^() / π ≤ ≥"],
  ["عمليات", "= + − × ÷ ( ) . 0 1 2 3 4 5 6 7 8 9 ⌫"],
  ["هندسة", "A B C D E F M N O P ∠ ∥ ⊥ ≅ ∈ [ ] cm"],
];

const MAX = 500;

export function Editor({
  item,
  value,
  onChange,
}: {
  item: Item;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLTextAreaElement | null)[]>([]);

  const update = (j: number, v: string) =>
    onChange(item.fields.map((_, l) => (l === j ? v : (value[l] ?? ""))));

  function insert(v: string) {
    const el = refs.current[active];
    if (!el) return;
    el.focus();
    let start = el.selectionStart;
    const end = el.selectionEnd;
    if (v === "⌫") {
      if (start === end) start = Math.max(0, start - 1);
      v = "";
    }
    const pos = start + v.length - Number(v.endsWith("()"));
    update(active, (el.value.slice(0, start) + v + el.value.slice(end)).slice(0, MAX));
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }

  if (item.choices) {
    return (
      <div className="choices">
        {item.choices.map((s, j) => (
          <button key={j} aria-pressed={(value[0] ?? "") === String(j)} onClick={() => onChange([String(j)])}>
            <b>{"أبجد"[j]}</b>
            <Text s={s} />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="edit">
      <div className="fields">
        {item.fields.map((s, j) => (
          <label key={j} className={active === j ? "active" : ""}>
            <strong>
              <Text s={s} />
            </strong>
            <div>
              <textarea
                dir="auto"
                ref={(el) => {
                  refs.current[j] = el;
                }}
                onFocus={() => setActive(j)}
                placeholder="اكتب هنا…"
                maxLength={MAX}
                value={value[j] ?? ""}
                // Keep the raw answer: the preview accepts both plain notation and LaTeX.
                onChange={(e) => update(j, e.target.value)}
              />
              <Preview s={value[j] ?? ""} />
            </div>
          </label>
        ))}
      </div>
      <div className="pad">
        <div>
          <Sigma /> لوحة الكتابة الرياضية
        </div>
        {rows.map(([label, row]) => (
          <section key={label}>
            <small>{label}</small>
            <div dir="ltr">
              {row.split(" ").map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-label={v === "⌫" ? "حذف" : v}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => insert(v)}
                >
                  {v === "⌫" ? (
                    <Delete size={19} />
                  ) : (
                    <MathText
                      s={v === "^()" ? "x^2" : v === "√()" ? "√x" : v === "/" ? "a/b" : v}
                    />
                  )}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
