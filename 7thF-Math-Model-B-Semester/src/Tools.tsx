/// <reference lib="es2022" />
import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Calculator, Delete, Undo2, PenLine } from "lucide-react";
import { items, units } from "./exam";
import type { Work } from "./grade";
export function MathText({ s }: { s: string }) {
  const value = s
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/[\\${}]/g, "")
    .replace(/hat\(([A-Z]+)\)/g, "\\widehat{$1}")
    .replace(/⟨([^;⟩]*);([^⟩]*)⟩/g, "\\dfrac{$1}{$2}")
    .replace(
      /(\([^()]*\)|\d+(?:\.\d+)?|[a-z])\/(\([^()]*\)|\d+(?:\.\d+)?|[a-z])(?![a-z])/gi,
      (all, a, b) => (all === "m/h" ? all : `\\dfrac{${a}}{${b}}`),
    )
    .replace(/∛\(([^()]*)\)/g, "\\sqrt[3]{$1}")
    .replace(/↔\(([A-Z]{2})\)/g, "\\overleftrightarrow{$1}")
    .replace(/¯\(([A-Z]{2})\)/g, "\\overline{$1}")
    .replace(/√\(([^()]*)\)/g, "\\sqrt{$1}")
    .replaceAll("√", "\\surd ")
    .replaceAll("…", "\\quad\\ldots\\ldots\\quad ")
    .replaceAll("−", "-")
    .replaceAll("×", "\\times ")
    .replaceAll("*", "\\times ")
    .replaceAll("÷", "\\div ")
    .replaceAll("∥", "\\parallel ")
    .replaceAll("%", "\\%")
    .replaceAll("°", "^{\\circ}")
    .replaceAll("₁", "_1")
    .replaceAll("₂", "_2")
    .replaceAll("²", "^2")
    .replace(/\^\(([^()]*)\)/g, "^{$1}")
    .replace(/\^(\d+)/g, "^{$1}")
    .replace(/(\d) (?=\d)/g, "$1\\,");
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
  const it = items[i],
    labels = it.f,
    geo = it.kb === 2,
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
    ...(geo
      ? [
          "∠",
          "°",
          "∥",
          "⊥",
          "△",
          "≅",
          "¯(AB)",
          "↔(AB)",
          "O",
          "C",
          "D",
          "G",
          "H",
          "M",
          "A",
          "B",
        ]
      : ["%", "+", "−", "×", "÷", "="]),
  ];
  const isArea = (l: string) => l.includes("خطوات") || l.includes("التعليل") || l.includes("البرهان");
  return (
    <div className={it.kb ? "editor" : "editor single"}>
      <div className="fields">
        <strong>
          <PenLine size={19} /> مساحة الحل
        </strong>
        {labels.map((l, a) => {
          const Field = isArea(l) ? "textarea" : "input";
          return (
            <label key={a}>
              {l}
              {a === labels.length - 1 && units[i] && units[i] !== "°"
                ? ` (${units[i]})`
                : ""}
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
                placeholder={isArea(l) ? "اكتب هنا" : "…"}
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
      {it.kb > 0 && (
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
const ink = "#3b2a1f",
  accent = "#c2551e",
  teal = "#1f6b66";
function arc(
  cx: number,
  cy: number,
  r: number,
  a1: number,
  a2: number,
  sweep: 0 | 1,
) {
  const p = (a: number) =>
    `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return `M${p(a1)}A${r} ${r} 0 0 ${sweep} ${p(a2)}`;
}
export function Diagram({ q }: { q: number }) {
  if (q === 5) {
    const M = [30, 170],
      A = [113.3, 41.7],
      R = [290, 170];
    return (
      <svg
        direction="ltr"
        viewBox="0 0 380 205"
        className="diagram fig"
        role="img"
        aria-label="مثلث رأسه العلوي 87 درجة وزاوية خارجية 144 درجة وفي رأسه الأيسر M"
      >
        <path
          d={`M${M}L${A}L${R}M${M}L350 170`}
          stroke={ink}
          strokeWidth="2.5"
          fill="none"
          strokeLinejoin="round"
        />
        <path d={arc(A[0], A[1], 28, 123, 36, 0)} stroke={accent} strokeWidth="2" fill="none" />
        <path d={arc(R[0], R[1], 34, 0, 216, 0)} stroke={accent} strokeWidth="2" fill="none" />
        <path d={arc(M[0], M[1], 30, -57, 0, 1)} stroke={teal} strokeWidth="2" fill="none" />
        <text x="104" y="98" fill={accent} fontWeight="bold">
          87°
        </text>
        <text x="300" y="118" fill={accent} fontWeight="bold">
          144°
        </text>
        <text x="8" y="190" fill={ink} fontWeight="bold" fontSize="19">
          M
        </text>
      </svg>
    );
  }
  if (q === 7) {
    const D = [30, 25],
      C = [180, 25],
      O = [144.9, 66.8],
      G = [109.8, 108.6],
      H = [259.8, 108.6];
    return (
      <svg
        direction="ltr"
        viewBox="0 0 300 140"
        className="diagram fig"
        role="img"
        aria-label="شكل التناظر المركزي: النقطة O مركز التناظر، الزاوية عند D تساوي 20 درجة والزاوية عند C تساوي 50 درجة"
      >
        <path
          d={`M${D}L${C}M${G}L${H}M${D}L${H}M${C}L${G}`}
          stroke={ink}
          strokeWidth="2.2"
          fill="none"
        />
        <path d={arc(D[0], D[1], 45, 0, 20, 1)} stroke={accent} strokeWidth="2" fill="none" />
        <path d={arc(C[0], C[1], 28, 180, 130, 0)} stroke={accent} strokeWidth="2" fill="none" />
        {[D, C, G, H, O].map((p, k) => (
          <circle key={k} cx={p[0]} cy={p[1]} r="3.4" fill={teal} />
        ))}
        <g fontWeight="bold" fill={ink} fontSize="16">
          <text x="12" y="22">D</text>
          <text x="177" y="17">C</text>
          <text x="95" y="127">G</text>
          <text x="258" y="127">H</text>
          <text x="151" y="92" fill={teal}>O</text>
        </g>
        <g fontWeight="bold" fill={accent} fontSize="13">
          <text x="80" y="37">20°</text>
          <text x="126" y="50">50°</text>
        </g>
      </svg>
    );
  }
  return null;
}
