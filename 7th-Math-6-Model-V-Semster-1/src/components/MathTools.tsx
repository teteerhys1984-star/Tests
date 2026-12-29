/// <reference lib="es2022" />
import { useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Calculator, Delete, Undo2, PenLine } from "lucide-react";
import type { FlattenedBranch } from "../data";
import type { Work } from "../types";

export function MathText({ s }: { s: string }) {
  const value = s
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/[\\${}]/g, "")
    .replace(
      /(\([^()]+\)|\d+(?:\.\d+)?|[a-zA-Z])\s*\/\s*(\([^()]+\)|\d+(?:\.\d+)?|[a-zA-Z])(?![a-zA-Z])/g,
      (all, a, b) => (all.includes("m/h") ? all : `\\dfrac{${a}}{${b}}`),
    )
    .replace(/∛\(([^()]*)\)/g, "\\sqrt[3]{$1}")
    .replace(/↔\(([^()]*)\)/g, "\\overleftrightarrow{$1}")
    .replace(/¯\(([^()]*)\)/g, "\\overline{$1}")
    .replace(/√\(([^()]*)\)/g, "\\sqrt{$1}")
    .replaceAll("√", "\\surd ")
    .replaceAll("−", "-")
    .replaceAll("×", "\\times ")
    .replaceAll("*", "\\times ")
    .replaceAll("÷", "\\div ")
    .replaceAll("%", "\\%")
    .replaceAll("°", "^{\\circ}")
    .replaceAll("∠", "\\angle ")
    .replaceAll("∥", "\\parallel ")
    .replaceAll("⊥", "\\perp ")
    .replaceAll("∈", "\\in ")
    .replaceAll("∉", "\\notin ")
    .replaceAll("≅", "\\cong ")
    .replaceAll("≠", "\\neq ")
    .replaceAll("≤", "\\le ")
    .replaceAll("≥", "\\ge ")
    .replaceAll("₁", "_1")
    .replaceAll("₂", "_2")
    .replaceAll("²", "^2")
    .replaceAll("³", "^3")
    .replace(/\^\(([^()]*)\)/g, "^{$1}")
    .replace(/\^(-?\d+)/g, "^{$1}")
    .replace(/(\d) (?=\d)/g, "$1\\,")
    .replace(/ ?(km\/h|cm²|cm2|cm|km|h|g)$/, " \\,\\mathrm{$1}");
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
  item,
  w,
  set,
}: {
  item: FlattenedBranch;
  w: Work;
  set: (w: Work) => void;
}) {
  const labels = item.stages;
  const [active, focus] = useState(0);
  const [tab, switchTab] = useState(0);
  const inputs = useRef<(HTMLInputElement | HTMLTextAreaElement | null)[]>([]);
  const history = useRef<{ a: number; v: string }[]>([]);

  if (labels.length === 0) {
    return (
      <div className="fields" style={{ alignSelf: "start" }}>
        <strong>
          <PenLine size={19} /> اختيار الإجابة
        </strong>
        <p style={{ marginTop: 12, fontSize: 15, color: "var(--soft)" }}>
          اختر إحدى الإجابات الأربع (أ، ب، ج، د) من بطاقة السؤال المجاورة. يتم
          حفظ اختيارك تلقائياً.
        </p>
        <div className="submitted" style={{ marginTop: 14 }}>
          {w.choice != null && item.options ? (
            <>
              الإجابة المختارة:{" "}
              <strong>
                {"أبجد"[w.choice]}. <Text s={item.options[w.choice]} />
              </strong>
            </>
          ) : (
            "لم يتم تحديد خيار بعد"
          )}
        </div>
      </div>
    );
  }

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
    const el = inputs.current[active];
    if (!el) return;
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
      "xⁿ": "^()",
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

  const geo = Boolean(item.geo);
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
          "O",
          "△",
          "¯(AB)",
          "↔(AB)",
          "∈",
          "∉",
          "≅",
          "'",
        ]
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
              {a === labels.length - 1 && item.unit && ` (${item.unit})`}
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
              type="button"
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
            <button type="button" aria-label={k} key={k} onClick={() => put(k)}>
              <MathText s={k} />
            </button>
          ))}
        </div>
        <div className="tabs">
          <button type="button" aria-label="تحريك لليمين" onClick={() => put("→")}>
            →
          </button>
          <button type="button" onClick={() => put("undo")}>
            <Undo2 size={16} />
            تراجع
          </button>
          <button type="button" onClick={() => put("del")}>
            <Delete size={17} />
            حذف
          </button>
          <button type="button" aria-label="تحريك لليسار" onClick={() => put("←")}>
            ←
          </button>
        </div>
      </div>
    </div>
  );
}
