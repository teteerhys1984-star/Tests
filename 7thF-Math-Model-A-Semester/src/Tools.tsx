/// <reference lib="es2022" />
import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Calculator, Delete, Undo2, PenLine } from "lucide-react";
import { stages, units, items, keyboard } from "./exam";
import type { Work } from "./grade";
export function MathText({ s }: { s: string }) {
  const raw = s.startsWith("TEX:");
  const value = raw
    ? s.slice(4)
    : s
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
    .replaceAll("′", "'")
    .replaceAll("∥", "\\parallel ")
    .replaceAll("△", "\\triangle ")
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
  const kb = keyboard(i);
  const geo = kb === "geo";
  const symbols = geo
    ? [
        "∠",
        "°",
        "′",
        "∥",
        "⊥",
        "△",
        "A",
        "B",
        "M",
        "A′",
        "B′",
        "x",
        "¯(AB)",
        "↔(AB)",
        "=",
        "≠",
        "[",
        "]",
      ]
    : [
        "a/b",
        "a b/c",
        "xⁿ",
        "²",
        "√",
        "[",
        "]",
        "≠",
        "≤",
        "≥",
        "x",
        "y",
        "z",
        "+",
        "−",
        "×",
        "÷",
        "=",
      ];
  const Stage = (l: string) =>
    l.includes("خطوات") || l.includes("التعليل") ? "textarea" : "input";
  return (
    <div className={kb === "none" ? "editor one" : "editor"}>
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
                placeholder={l.includes("التعليل") ? "اكتب التعليل هنا" : "…"}
              />
              {w.fields[a] && kb !== "none" && (
                <div className="preview">
                  <Written s={w.fields[a]} />
                </div>
              )}
            </label>
          );
        })}
      </div>
      {kb !== "none" && (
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
      )}
    </div>
  );
}
const ink = "#22302e",
  line = "#17706d",
  fill = "#e6c79b",
  edge = "#b7794a";
function Arrowheads() {
  return (
    <defs>
      <marker
        id="arr"
        viewBox="0 0 10 10"
        refX="8"
        refY="5"
        markerWidth="6"
        markerHeight="6"
        orient="auto-start-reverse"
      >
        <path d="M0 0L10 5L0 10z" fill={line} />
      </marker>
    </defs>
  );
}
export function Diagram({ i }: { i: number }) {
  const q = items[i].q;
  if (q === 5)
    return (
      <svg
        direction="ltr"
        viewBox="0 0 300 200"
        className="diagram"
        role="img"
        aria-label="شكل التمرين الرابع"
      >
        <Arrowheads />
        <path d="M127.5 119.8L150 100L120 100A30 30 0 0 0 127.5 119.8Z" fill={fill} stroke={edge} />
        <path d="M150 100L175.5 77.6A34 34 0 0 0 120.5 83.1Z" fill="none" stroke={edge} strokeWidth="1.5" />
        <path d="M150 100L190 100A40 40 0 0 0 180 73.6Z" fill="none" stroke={edge} strokeWidth="1.5" />
        <g stroke={line} strokeWidth="2.2" fill="none">
          <line x1="20" y1="100" x2="280" y2="100" markerStart="url(#arr)" markerEnd="url(#arr)" />
          <line x1="45" y1="40" x2="255" y2="160" markerStart="url(#arr)" markerEnd="url(#arr)" />
          <line x1="65" y1="175" x2="235" y2="25" markerStart="url(#arr)" markerEnd="url(#arr)" />
        </g>
        <circle cx="150" cy="100" r="3.2" fill={ink} />
        <g fill={ink} fontStyle="italic">
          <text x="6" y="122">P</text>
          <text x="150" y="124">K</text>
          <text x="268" y="122">R</text>
          <text x="238" y="22">Q</text>
          <text x="116" y="64" fontStyle="normal">125°</text>
          <text x="196" y="94" fontStyle="normal">42°</text>
          <text x="104" y="122">x</text>
        </g>
      </svg>
    );
  if (q === 7)
    return (
      <svg
        direction="ltr"
        viewBox="0 0 400 210"
        className="diagram"
        role="img"
        aria-label="شكل المسألة الثالثة"
      >
        <path d="M140 40L118.9 46.2A22 22 0 0 0 155 56.1Z" fill={fill} stroke={edge} />
        <path d="M260 170L281.1 163.8A22 22 0 0 0 245 153.9Z" fill={fill} stroke={edge} />
        <g stroke={line} strokeWidth="2" fill="none" strokeLinejoin="round">
          <path d="M140 40L55 65L62 140L140 170L200 105Z" />
          <path d="M260 170L345 145L338 70L260 40L200 105Z" />
        </g>
        <g fill={ink}>
          {[
            [200, 105],
            [140, 40],
            [55, 65],
            [62, 140],
            [140, 170],
            [260, 170],
            [345, 145],
            [338, 70],
            [260, 40],
          ].map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r={k ? 2.6 : 3.4} />
          ))}
        </g>
        <g fill={ink} fontStyle="italic">
          <text x="134" y="30">A</text>
          <text x="32" y="62">B</text>
          <text x="38" y="152">D</text>
          <text x="136" y="190">C</text>
          <text x="206" y="124">M</text>
          <text x="264" y="192">A′</text>
          <text x="350" y="156">B′</text>
          <text x="346" y="66">D′</text>
          <text x="262" y="30">C′</text>
          <text x="120" y="82" fontStyle="normal">35°</text>
        </g>
      </svg>
    );
  return null;
}
