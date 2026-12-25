/// <reference lib="es2022" />
import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Calculator, Delete, Undo2, PenLine } from "lucide-react";
import { stages, units } from "./exam";
import type { Attempt, Work } from "./grade";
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
  const geo = (i >= 20 && i <= 27) || i === 3 || i === 5 || i === 9;
  const symbols = [
    "a/b",
    "a b/c",
    "xⁿ",
    "²",
    "√",
    "∛",
    "[",
    "]",
    "≠",
    "≤",
    "≥",
    "x",
    "y",
    "A",
    "B",
    "C",
    "D",
    "I",
    ...(geo
      ? [
          "∠",
          "°",
          "∥",
          "⊥",
          "E",
          "F",
          "L",
          "△",
          "¯(AB)",
          "↔(AB)",
          "O",
          "∈",
          "∉",
          "≅",
        ]
      : i >= 28
        ? ["v", "t", "d", "km", "h", "km/h"]
        : ["%", "+", "−", "×", "÷", "="]),
  ];
  const Stage = (l: string) =>
    l === "خطوات الحل والحساب" || l === "التعليل" ? "textarea" : "input";
  return (
    <div className="editor">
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
                placeholder={l === "التعليل" ? "اكتب التعليل هنا" : "…"}
              />
              {w.fields[a] && (
                <div className="preview">
                  <Written s={w.fields[a]} />
                </div>
              )}
            </label>
          );
        })}
      </div>
      <div className="keyboard" onMouseDown={(e) => e.preventDefault()}>
        <strong>
          <Calculator size={19} /> اللوحة العلمية
        </strong>
        <div className="tabs">
          {[
            "الأعداد والعمليات",
            geo ? "الرموز والهندسة" : "الكسور والرموز",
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
    </div>
  );
}
export function Diagram({
  i,
  a,
  set,
}: {
  i: number;
  a?: Attempt;
  set?: (p: Attempt["points"]) => void;
}) {
  const [point, choose] = useState(i === 21 ? "I" : "A");
  const pts = a?.points || {},
    edit = set && i <= 21;
  if (i >= 24 && i <= 27)
    return (
      <svg direction="ltr" viewBox="0 0 400 210" className="diagram">
        <path d="M12 60H356 M12 156H356" stroke="#631b3a" strokeWidth="3" />
        <path d="M108.62 15L176.32 201" stroke="#a8520e" strokeWidth="2.5" />
        <circle cx="125" cy="60" r="4" />
        <circle cx="159.94" cy="156" r="4" />
        {["(L)", "110°", "E", "1", "F", "2", "3", "(d₁)", "(d₂)"].map(
          (s, k) => (
            <text
              key={k}
              x={[81, 125, 134, 104, 169, 169, 136, 360, 360][k]}
              y={[15, 38, 77, 86, 174, 142, 146, 66, 162][k]}
              fill={k === 2 || k === 4 ? "#b32522" : "#531832"}
            >
              {s}
            </text>
          ),
        )}
      </svg>
    );
  if (i < 20 || i > 23) return null;
  const xy = (p: number[]) => [32 + p[0] * 36, 240 - p[1] * 36];
  return (
    <div>
      {edit && (
        <div className="row">
          اختر نقطة ثم موضعها:
          {"ABCDI".split("").map((k) => (
            <button
              className={point === k ? "selected" : ""}
              key={k}
              onClick={() => choose(k)}
            >
              {k}
            </button>
          ))}
          <button
            onClick={() => {
              const p = { ...pts };
              delete p[point];
              set(p);
            }}
          >
            مسح
          </button>
        </div>
      )}
      <svg
        className="diagram"
        direction="ltr"
        viewBox="0 0 354 272"
        style={{ cursor: edit ? "crosshair" : "default" }}
        onClick={(e) => {
          if (!edit) return;
          const b = e.currentTarget.getBoundingClientRect(),
            x = Math.round((((e.clientX - b.left) * 354) / b.width - 32) / 36),
            y = Math.round((240 - ((e.clientY - b.top) * 272) / b.height) / 36);
          if (x >= 0 && x <= 8 && y >= 0 && y <= 6) {
            set({ ...pts, [point]: [x, y] });
            choose("ABCDI"["ABCDI".indexOf(point) + 1] || "I");
          }
        }}
      >
        {Array.from({ length: 8 }, (_, j) => (
          <g key={j}>
            <path
              stroke="#e4cad5"
              d={
                `M${68 + 36 * j} 24V240` +
                (j < 6 ? ` M32 ${204 - 36 * j}H320` : "")
              }
            />
            <text x={64 + j * 36} y={260}>
              {j + 1}
            </text>
            {j < 6 && (
              <text x={10} y={209 - j * 36}>
                {j + 1}
              </text>
            )}
          </g>
        ))}
        <path
          d="M32 10V240H336 M330 236L336 240L330 244 M28 16L32 10L36 16"
          fill="none"
          stroke="black"
          strokeWidth="2"
        />
        <text x={15} y={255}>
          O
        </text>
        <text x={16} y={12}>
          y
        </text>
        <text x={342} y={250}>
          x
        </text>
        {["AB", "BC", "CD", "DA", "AC", "BD"].map(([u, v], j) =>
          pts[u] && pts[v] && (j < 4 || pts.I) ? (
            <path
              key={j}
              d={`M${xy(pts[u])}L${xy(pts[v])}`}
              stroke="#e9458c"
              strokeWidth={2}
              strokeDasharray={j >= 4 ? "4 3" : ""}
            />
          ) : null,
        )}
        {Object.entries(pts).map(([k, p]) => (
          <g key={k} transform={`translate(${xy(p)})`} fill="#c91b66">
            <circle r={5} />
            <text x={6} y={-6}>
              {k}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
