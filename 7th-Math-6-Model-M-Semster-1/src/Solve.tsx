import { useRef, useState } from "react";
import { Calculator, Delete, PenLine, Undo2 } from "lucide-react";
import type { Branch, Group, Part, Pt } from "./exams";
import type { Ans, Val } from "./grade";
import { Text, Tex, Written, toTex } from "./MathText";
import { GridFigure } from "./Figures";

const AR = ["أ", "ب", "ج", "د", "هـ"];
const NUMS = ["7", "8", "9", "÷", "(", ")", "4", "5", "6", "×", "^", "/", "1", "2", "3", "−", "+", "=", "0", ".", "x", "y", "°", "%"];
const SYMS = ["a/b", "×10^", "^2", "[", "]", "<", ">", "∠", "∥", "⊥", "A", "B", "C", "D", "E", "F", "M", "O"];

const isText = (p: Part) => p.t === "num" || p.t === "expr" || p.t === "sci" || p.t === "between";
const HINTS: Partial<Record<Part["t"], string>> = {
  num: "مثال للكسر: 5/3-",
  expr: "مثال: 2x+1",
  sci: "الصيغة: a×10^n",
  between: "اكتب عدداً عشرياً أو كسراً",
};

export function Solver({ group, branch, ans, set }: { group: Group; branch: Branch; ans?: Ans; set: (a: Ans) => void }) {
  const values: Val[] = ans?.parts ?? [];
  const put = (i: number, v: Val) =>
    set({ ...ans, parts: branch.parts.map((_, k) => (k === i ? v : values[k])) });
  const hasInput = branch.parts.some(isText) || branch.work;

  const refs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const active = useRef<string>("");
  const history = useRef<{ id: string; v: string }[]>([]);
  const [tab, setTab] = useState(0);

  const read = (id: string) => (id === "steps" ? (ans?.steps ?? "") : ((values[+id] as string) ?? ""));
  const write = (id: string, v: string, record = true) => {
    if (record) history.current.push({ id, v: read(id) });
    if (id === "steps") set({ parts: branch.parts.map((_, k) => values[k]), steps: v });
    else put(+id, v);
  };
  function key(k: string) {
    if (k === "undo") {
      const h = history.current.pop();
      if (h) write(h.id, h.v, false);
      return;
    }
    let id = active.current;
    if (!refs.current[id]) id = Object.keys(refs.current).find((x) => refs.current[x]) ?? "";
    const el = refs.current[id];
    if (!el) return;
    el.focus();
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    if (k === "←" || k === "→") {
      const n = Math.max(0, start + (k === "←" ? -1 : 1));
      el.setSelectionRange(n, n);
      return;
    }
    const from = k === "del" && start === end ? Math.max(0, start - 1) : start;
    const ins = k === "del" ? "" : k === "a/b" ? "()/()" : k;
    write(id, el.value.slice(0, from) + ins + el.value.slice(end));
    const pos = from + (k === "a/b" ? 1 : ins.length);
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }

  const question = (
    <div className="question">
      <small>
        الفرع <Tex s={branch.tab.replace(/\) /g, ")\\;")} /> • <Tex s={String(branch.m)} /> درجة
      </small>
      <h3>
        <Text s={branch.text} />
      </h3>
      {branch.parts.map((p, i) => {
        if (p.t === "one")
          return (
            <fieldset key={i}>
              {p.label && (
                <legend>
                  <Text s={p.label} />
                </legend>
              )}
              <div className={p.label ? "" : "opts"}>
                {p.options.map((o, k) => (
                  <button type="button" aria-pressed={values[i] === k} className={values[i] === k ? "choice picked" : "choice"} key={k} onClick={() => put(i, k)}>
                    <span className="letter">{AR[k]}</span>
                    <span>
                      <Text s={o} />
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
          );
        if (p.t === "many") {
          const picked = (values[i] as number[]) ?? [];
          return (
            <fieldset key={i}>
              <legend>
                <Text s={p.label} />
              </legend>
              {p.options.map((o, k) => (
                <button
                  type="button"
                  aria-pressed={picked.includes(k)}
                  className={picked.includes(k) ? "choice picked" : "choice"}
                  key={k}
                  onClick={() => put(i, picked.includes(k) ? picked.filter((x) => x !== k) : [...picked, k])}
                >
                  <span className="letter box-mark">{picked.includes(k) ? "✓" : ""}</span>
                  <span>
                    <Text s={o} />
                  </span>
                </button>
              ))}
            </fieldset>
          );
        }
        if (p.t === "pts" && group.grid) {
          const drawing = branch.tab === "1";
          return (
            <GridFigure
              key={i}
              grid={group.grid}
              keys={Object.keys(p.ans)}
              value={values[i] as Record<string, Pt>}
              set={(v) => put(i, v)}
              showGiven={!drawing}
              find={drawing ? undefined : p.ans}
            />
          );
        }
        return null;
      })}
    </div>
  );

  if (!hasInput) return <div className="solo">{question}</div>;

  return (
    <div className="solve">
      {question}
      <div className="editor">
        <div className="fields">
          <strong>
            <PenLine size={19} /> مساحة الحل
          </strong>
          {branch.work && (
            <label>
              خطوات الحل <small>(اختياري • يراجعها المعلم)</small>
              <textarea
                dir="auto"
                maxLength={600}
                ref={(el) => {
                  refs.current.steps = el;
                }}
                onFocus={() => (active.current = "steps")}
                value={ans?.steps ?? ""}
                onChange={(e) => write("steps", e.target.value)}
              />
            </label>
          )}
          {branch.parts.map((p, i) =>
            isText(p) && "label" in p ? (
              <label key={i}>
                <Text s={p.label} />
                <input
                  dir="ltr"
                  maxLength={90}
                  placeholder={HINTS[p.t]}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  onFocus={() => (active.current = String(i))}
                  value={(values[i] as string) ?? ""}
                  onChange={(e) => write(String(i), e.target.value)}
                />
                {values[i] ? (
                  <div className="preview">
                    <Written s={values[i] as string} />
                  </div>
                ) : null}
              </label>
            ) : null,
          )}
        </div>
        {branch.parts.some(isText) || branch.work ? (
          <div className="keyboard" onMouseDown={(e) => e.preventDefault()}>
            <strong>
              <Calculator size={19} /> اللوحة العلمية
            </strong>
            <div className="ktabs">
              {["الأعداد والعمليات", "الرموز والهندسة"].map((l, k) => (
                <button type="button" key={k} className={tab === k ? "selected" : ""} onClick={() => setTab(k)}>
                  {l}
                </button>
              ))}
            </div>
            <div className="keys" dir="ltr">
              {(tab ? SYMS : NUMS).map((k) => (
                <button type="button" aria-label={k} key={k} onClick={() => key(k)}>
                  <Tex s={k === "a/b" ? "\\frac{a}{b}" : k === "×10^" ? "\\times10^n" : k === "^" ? "x^n" : k === "^2" ? "x^2" : k === "∠" ? "\\angle" : k === "∥" ? "\\parallel" : k === "⊥" ? "\\perp" : toTex(k)} />
                </button>
              ))}
            </div>
            <div className="ktabs" dir="ltr">
              <button type="button" aria-label="المؤشر لليسار" onClick={() => key("←")}>
                ←
              </button>
              <button type="button" onClick={() => key("undo")}>
                <Undo2 size={16} /> تراجع
              </button>
              <button type="button" onClick={() => key("del")}>
                <Delete size={17} /> حذف
              </button>
              <button type="button" aria-label="المؤشر لليمين" onClick={() => key("→")}>
                →
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
