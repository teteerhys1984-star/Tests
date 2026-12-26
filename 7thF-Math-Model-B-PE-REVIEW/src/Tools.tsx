/// <reference lib="es2022" />
import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Calculator, Delete, Undo2, PenLine } from "lucide-react";
import { items, stages, units } from "./exam";
import type { Work } from "./grade";
export function MathText({ s }: { s: string }) {
  const value = s
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/[\\${}]/g, "")
    .replace(
      /(\([^()]*\)|\d+(?:\.\d+)?|[a-z])\/(\([^()]*\)|\d+(?:\.\d+)?|[a-z])(?![a-z])/gi,
      (all, a, b) => (all === "m/h" ? all : `\\dfrac{${a}}{${b}}`),
    )
    .replace(/∛\(([^()]*)\)/g, "\\sqrt[3]{$1}")
    .replace(/↔\(([A-Z]{2})\)/g, "\\overleftrightarrow{$1}")
    .replace(/¯\(([A-Z]{2})\)/g, "\\overline{$1}")
    .replace(/√\(([^()]*)\)/g, "\\sqrt{$1}")
    .replaceAll("√", "\\surd ")
    .replaceAll("−", "-")
    .replaceAll("×", "\\times ")
    .replaceAll("*", "\\times ")
    .replaceAll("÷", "\\div ")
    .replaceAll("%", "\\%")
    .replaceAll("°", "^{\\circ}")
    .replaceAll("₁", "_1")
    .replaceAll("₂", "_2")
    .replaceAll("²", "^2")
    .replace(/\^\(([^()]*)\)/g, "^{$1}")
    .replace(/\^(\d+)/g, "^{$1}")
    .replace(/(\d) (?=\d)/g, "$1\\,")
    .replace(/ ?(km\/h|km|h)$/, " \\,\\mathrm{$1}");
  try {
    return (
      <bdi
        dir="ltr"
        dangerouslySetInnerHTML={{
          __html: katex.renderToString(value, {
            strict: "ignore",
            output: "html",
          }),
        }}
      />
    );
  } catch {
    return <bdi dir="ltr">{s.replace(/[$\\]/g, "")}</bdi>;
  }
}
export function Text({ s }: { s: string }) {
  return (
    <>{s.split("|").map((t, i) => (i % 2 ? <MathText s={t} key={i} /> : t))}</>
  );
}
export function Written({ s = "" }: { s?: string }) {
  return !s ? (
    "—"
  ) : /[\u0600-\u06ff]/.test(s) ? (
    <bdi>{s}</bdi>
  ) : (
    <>
      {s.split("\n").map((line, k) => (
        <div key={k} style={{ display: s.includes("\n") ? "block" : "inline" }}>
          <MathText s={line} />
        </div>
      ))}
    </>
  );
}
const nums = [
  "7",
  "8",
  "9",
  "÷",
  "(",
  ")",
  "4",
  "5",
  "6",
  "×",
  "+",
  "−",
  "1",
  "2",
  "3",
  "=",
  "<",
  ">",
  "0",
  ".",
  ",",
  "%",
  "/",
  "x",
];
export function Editor({
  i,
  w,
  set,
}: {
  i: number;
  w: Work;
  set: (w: Work) => void;
}) {
  const labels = stages(i),
    [active, focus] = useState(0),
    [tab, switchTab] = useState(0),
    inputs = useRef<(HTMLInputElement | HTMLTextAreaElement | null)[]>([]),
    history = useRef<{ a: number; v: string }[]>([]);
  function change(a: number, v: string, save = true) {
    if (save) history.current.push({ a, v: w.fields[a] || "" });
    const fields = labels.map((_, k) => (k === a ? v : w.fields[k] || ""));
    set({ ...w, fields });
  }
  function put(k: string) {
    if (k === "undo") {
      const h = history.current.pop();
      if (h) {
        change(h.a, h.v, false);
        inputs.current[h.a]?.focus();
      }
      return;
    }
    const el = inputs.current[active]!;
    let p = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? p;
    if (k === "←" || k === "→") {
      el.focus();
      const next = Math.max(
        0,
        Math.min(el.value.length, p + (k === "←" ? -1 : 1)),
      );
      el.setSelectionRange(next, next);
      return;
    }
    if (k === "del") {
      if (end === p) p = Math.max(0, p - 1);
      k = "";
    }
    const ins: Record<string, string> = {
      "a/b": "()/()",
      xⁿ: "^()",
      "√": "√()",
      "a b/c": " ()/()",
      "¯(AB)": "¯()",
      "↔(AB)": "↔()",
      "∛": "∛()",
    };
    const v = ins[k] ?? k;
    const pos =
      p +
      (k === "a/b"
        ? 1
        : k === "a b/c"
          ? 2
          : v.endsWith("()")
            ? v.length - 1
            : v.length);
    change(active, el.value.slice(0, p) + v + el.value.slice(end));
    el.focus();
    requestAnimationFrame(() => el.setSelectionRange(pos, pos));
  }
  const geo = items[i].q === 4;
  const symbols = geo
    ? ["¯(AB)", "A", "B", "C", "D", "M", "h", "b", "S", "²", "×", "="]
    : [
        "a/b",
        "xⁿ",
        "²",
        "√",
        "∛",
        "≠",
        "≤",
        "≥",
        "x",
        "y",
        "[",
        "]",
      ];
  const Stage = (l: string) =>
    l === "خطوات الحل" || l === "الإجابة" ? "textarea" : "input";
  return (
    <div className={items[i].math ? "editor" : "editor plain"}>
      <div className="fields">
        <strong>
          <PenLine size={19} /> مساحة الحل
        </strong>
        {labels.map((l, a) => {
          const Field = Stage(l);
          return (
            <label key={a}>
              {l}
              {a === labels.length - 1 && units[i] && ` (${units[i]})`}
              <Field
                maxLength={450}
                ref={(el: HTMLInputElement | HTMLTextAreaElement | null) => {
                  inputs.current[a] = el;
                }}
                dir="auto"
                onFocus={() => focus(a)}
                value={w.fields[a] || ""}
                onChange={(e) =>
                  change(a, e.target.value.replace(/[$\\]/g, ""))
                }
                placeholder={l === "الإجابة" ? "اكتب إجابتك هنا" : "…"}
              />
              {w.fields[a] && items[i].math && (
                <div className="preview">
                  <Written s={w.fields[a]} />
                </div>
              )}
            </label>
          );
        })}
      </div>
      {items[i].math && (
      <div className="keyboard" onMouseDown={(e) => e.preventDefault()}>
        <strong>
          <Calculator size={19} /> اللوحة العلمية
        </strong>
        <div className="tabs">
          {[
            "الأعداد والعمليات",
            geo ? "الرموز والحروف" : "الكسور والرموز",
          ].map((l, k) => (
            <button
              key={k}
              className={tab === k ? "selected" : ""}
              onClick={() => switchTab(k)}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="keys" dir="ltr">
          {(tab ? symbols : nums).map((k) => (
            <button aria-label={k} key={k} onClick={() => put(k)}>
              <MathText s={k} />
            </button>
          ))}
        </div>
        <div className="tabs">
          <button aria-label="تحريك لليمين" onClick={() => put("→")}>
            →
          </button>
          <button onClick={() => put("undo")}>
            <Undo2 size={16} />
            تراجع
          </button>
          <button onClick={() => put("del")}>
            <Delete size={17} />
            حذف
          </button>
          <button aria-label="تحريك لليسار" onClick={() => put("←")}>
            ←
          </button>
        </div>
      </div>
      )}
    </div>
  );
}
export function Diagram({ q }: { q: number }) {
  if (q !== 4) return null;
  const P = { A: [70, 24], B: [205, 24], C: [175, 118], D: [40, 118], M: [70, 118] };
  return (
    <svg direction="ltr" viewBox="0 0 250 150" className="diagram" role="img" aria-label="متوازي الأضلاع ABCD">
      <path
        d="M70 24H205L175 118H40Z"
        fill="#fff6e0"
        stroke="#7a1d22"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M70 24V118" stroke="#d62828" strokeWidth="2" />
      <path d="M70 108H80V118" fill="none" stroke="#7a1d22" strokeWidth="1.5" />
      {Object.entries(P).map(([k, [x, y]]) => (
        <circle key={k} cx={x} cy={y} r="2.6" fill="#7a1d22" />
      ))}
      <g fontWeight="700" fontSize="17">
        <text x="56" y="20">A</text>
        <text x="209" y="20">B</text>
        <text x="180" y="136">C</text>
        <text x="20" y="136">D</text>
        <text x="64" y="138">M</text>
      </g>
      <g fontWeight="700" fontSize="16" fill="#d62828">
        <text x="134" y="15" style={{ fill: "#d62828" }}>5</text>
        <text x="76" y="76" style={{ fill: "#d62828" }}>3</text>
      </g>
    </svg>
  );
}
